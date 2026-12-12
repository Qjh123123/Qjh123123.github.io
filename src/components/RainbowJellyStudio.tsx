import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Hand, Scissors, Flame, RotateCcw, Plus, Sparkles } from 'lucide-react'
import type { Lang } from '../data/portfolioData'
import { bisectSolidGeometry } from '../utils/meshSlicer'

type JellyTool = 'hand' | 'knife' | 'torch'
type FlavorPreset = 'rainbow' | 'pastel' | 'citrus'

interface RainbowJellyStudioProps {
  lang: Lang
}

const FLAVOR_PALETTES: Record<FlavorPreset, number[]> = {
  rainbow: [0xff2e55, 0xff7f1a, 0xffd21f, 0x35cc58, 0x1ea8f0, 0x8e4dff],
  pastel: [0xff7da0, 0xffa878, 0xffe066, 0x6ee0a4, 0x6ac8ff, 0xba8cff],
  citrus: [0xff3b5c, 0xff6e1a, 0xffbe00, 0x8ae010, 0x26a83a, 0x00a8e8],
}

const MAX_PIECES = 12
const HEAL_IDLE_DELAY = 1.15 // Brisk ~1.15s idle window after stopping; resets on every cut & pauses while dragging!

interface SharedBearGeos {
  sphere: THREE.SphereGeometry
  ear: THREE.SphereGeometry
  limb: THREE.CapsuleGeometry
}

/**
 * Builds a plump, glossy translucent Gummy Bear using shared geometries & zero-FBO glossy shading
 * (no expensive WebGL transmission render pass -> 60+ FPS even with 24+ bears!)
 */
function createGummyBearMesh(
  colorHex: number,
  geos: SharedBearGeos
): {
  group: THREE.Group
  mat: THREE.MeshPhysicalMaterial
} {
  const group = new THREE.Group()
  const baseColor = new THREE.Color(colorHex)

  const mat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    emissive: baseColor.clone().multiplyScalar(0.14),
    roughness: 0.12,
    metalness: 0.01,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.92,
    transparent: true,
    opacity: 0.89,
    envMapIntensity: 1.0,
  })

  const addPart = (
    geo: THREE.BufferGeometry,
    pos: [number, number, number],
    scale: [number, number, number] = [1, 1, 1],
    rot: [number, number, number] = [0, 0, 0]
  ) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(pos[0], pos[1], pos[2])
    m.scale.set(scale[0], scale[1], scale[2])
    m.rotation.set(rot[0], rot[1], rot[2])
    group.add(m)
  }

  addPart(geos.sphere, [0, 0.21, 0], [0.95, 1.12, 0.82])
  addPart(geos.sphere, [0, 0.44, 0.01], [0.82, 0.78, 0.78])
  addPart(geos.ear, [0, 0.41, 0.135], [1.15, 0.85, 0.9])
  addPart(geos.ear, [-0.105, 0.54, 0.0], [1.0, 1.0, 0.68])
  addPart(geos.ear, [0.105, 0.54, 0.0], [1.0, 1.0, 0.68])
  addPart(geos.limb, [-0.155, 0.27, 0.04], [0.9, 0.85, 0.9], [0.25, 0, 0.55])
  addPart(geos.limb, [0.155, 0.27, 0.04], [0.9, 0.85, 0.9], [0.25, 0, -0.55])
  addPart(geos.limb, [-0.085, 0.08, 0.07], [1.0, 0.88, 1.0], [1.15, 0.18, 0])
  addPart(geos.limb, [0.085, 0.08, 0.07], [1.0, 0.88, 1.0], [1.15, -0.18, 0])

  return { group, mat }
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62)
  g.addColorStop(0, 'rgba(255,255,255,0.75)')
  g.addColorStop(0.42, 'rgba(255,255,255,0.32)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

interface JellyPiece {
  mesh: THREE.Mesh
  homeOffset: THREE.Vector3
  vel: THREE.Vector3
  angVel: THREE.Vector3
  isBase: boolean
}

interface BearPhysics {
  group: THREE.Group
  shadow: THREE.Mesh
  mat: THREE.MeshPhysicalMaterial
  color: THREE.Color
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  rotY: number
  vRotY: number
  squash: number
  squashVel: number
  hopTimer: number
  scaleBase: number
}

interface DripBlob {
  mesh: THREE.Mesh
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  splatted: boolean
  life: number
}

interface SteamPuff {
  mesh: THREE.Mesh
  vx: number
  vy: number
  vz: number
  life: number
  maxLife: number
}

export const RainbowJellyStudio: React.FC<RainbowJellyStudioProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement | null>(null)
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [tool, setTool] = useState<JellyTool>('hand')
  const [flavor, setFlavor] = useState<FlavorPreset>('rainbow')
  const [sliceCount, setSliceCount] = useState(0)
  const [pieceCount, setPieceCount] = useState(1)
  const [bearCount, setBearCount] = useState(14)
  const [heatPct, setHeatPct] = useState(0)
  const [slicePhase, setSlicePhase] = useState<'intact' | 'sliced' | 'healing'>('intact')
  const [webglError, setWebglError] = useState(false)

  const apiRef = useRef<{
    setTool: (t: JellyTool) => void
    setFlavor: (f: FlavorPreset) => void
    pourBears: () => void
    resetAll: () => void
  } | null>(null)

  useEffect(() => {
    apiRef.current?.setTool(tool)
  }, [tool])

  useEffect(() => {
    apiRef.current?.setFlavor(flavor)
  }, [flavor])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.bottom < 120 || rect.top > window.innerHeight - 120) return
      if (e.key === '1') setTool('hand')
      if (e.key === '2') setTool('knife')
      if (e.key === '3') setTool('torch')
      if (e.key.toLowerCase() === 'r') apiRef.current?.resetAll()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const container = mountRef.current
    const sectionEl = sectionRef.current
    if (!container || !sectionEl) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        stencil: false, // Exact mesh bisection renders real solid cap geometry — zero stencil overhead!
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglError(true)
      return
    }

    let width = container.clientWidth || 1280
    let height = container.clientHeight || 820
    // Cap pixel ratio at 1.5 to cut HiDPI fragment load by 44% while staying razor-sharp
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.02
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf3f5f9)
    scene.fog = new THREE.Fog(0xf3f5f9, 10.5, 22)

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60)
    const camBase = { az: 0, el: 0.22, dist: 6.4 }
    const camCur = { az: 0, el: 0.22, dist: 6.4 }

    const updateCamera = () => {
      const r = camCur.dist
      camera.position.set(
        Math.sin(camCur.az) * Math.cos(camCur.el) * r,
        Math.sin(camCur.el) * r + 0.42,
        Math.cos(camCur.az) * Math.cos(camCur.el) * r
      )
      camera.lookAt(0, 0.2, 0)
    }
    updateCamera()

    // =========================================================================
    // BRIGHT EDITORIAL STUDIO PMREM ENVIRONMENT
    // =========================================================================
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    pmremGenerator.compileEquirectangularShader()
    const envScene = new THREE.Scene()
    envScene.background = new THREE.Color(0xeef2f8)

    const addPanel = (
      w: number,
      h: number,
      hex: number,
      mult: number,
      pos: [number, number, number]
    ) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex).multiplyScalar(mult),
          side: THREE.DoubleSide,
        })
      )
      m.position.set(pos[0], pos[1], pos[2])
      m.lookAt(0, 0, 0)
      envScene.add(m)
    }
    addPanel(10, 6, 0xffffff, 2.1, [0, 7, 2])
    addPanel(7, 8, 0xfff5ec, 1.65, [-6.5, 2.5, 3])
    addPanel(7, 8, 0xe6f4ff, 1.65, [6.5, 2.5, 3])
    addPanel(8, 4, 0xffffff, 1.5, [0, 2.0, -7])
    const envRT = pmremGenerator.fromScene(envScene, 0.04)
    scene.environment = envRT.texture

    const hemi = new THREE.HemisphereLight(0xffffff, 0xc4d0e2, 0.88)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfffaf5, 1.48)
    keyLight.position.set(3.5, 6.5, 5.0)
    scene.add(keyLight)

    const backRim = new THREE.DirectionalLight(0xdaf0ff, 1.2)
    backRim.position.set(-4.0, 4.2, -5.0)
    scene.add(backRim)

    const torchLight = new THREE.PointLight(0xff6b1a, 0, 6.5, 1.6)
    scene.add(torchLight)

    const FLOOR_Y = -1.42
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6fa,
      roughness: 0.78,
      metalness: 0.0,
    })
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.y = FLOOR_Y
    scene.add(floor)

    const glowTex = createRadialGlowTexture()
    const faceShadowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0x7c8fa8,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
    const faceShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.8), faceShadowMat)
    faceShadow.rotation.x = -Math.PI / 2
    faceShadow.position.set(0, FLOOR_Y + 0.01, 0)
    scene.add(faceShadow)

    // =========================================================================
    // SINGLE UNIFIED 6-LAYER RAINBOW JELLY MATERIAL (OUTER SHELL + SOLID CUT CAPS!)
    // Zero transmission FBO overhead -> blazing 60-120 FPS even with 12 solid chunks!
    // =========================================================================
    const shaderUniforms = {
      uTime: { value: 0 },
      uMinY: { value: -1.1 },
      uSpanY: { value: 2.2 },
      uC0: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[0]) },
      uC1: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[1]) },
      uC2: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[2]) },
      uC3: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[3]) },
      uC4: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[4]) },
      uC5: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[5]) },
    }

    const rainbowJellyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.01,
      clearcoat: 0.88,
      clearcoatRoughness: 0.07,
      reflectivity: 0.82,
      envMapIntensity: 0.78,
      transparent: false, // Opaque solid + Fresnel candy glow avoids multi-chunk alpha sorting artifacts AND boosts FPS!
      side: THREE.FrontSide,
    })

    rainbowJellyMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shaderUniforms.uTime
      shader.uniforms.uMinY = shaderUniforms.uMinY
      shader.uniforms.uSpanY = shaderUniforms.uSpanY
      shader.uniforms.uC0 = shaderUniforms.uC0
      shader.uniforms.uC1 = shaderUniforms.uC1
      shader.uniforms.uC2 = shaderUniforms.uC2
      shader.uniforms.uC3 = shaderUniforms.uC3
      shader.uniforms.uC4 = shaderUniforms.uC4
      shader.uniforms.uC5 = shaderUniforms.uC5

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `
          #include <common>
          attribute vec3 aOrigPos;
          attribute float aIsCap;
          attribute float aHeat;
          varying vec3 vOrigPos;
          varying float vIsCap;
          varying float vHeat;
          `
        )
        .replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          vOrigPos = aOrigPos;
          vIsCap = aIsCap;
          vHeat = aHeat;
          `
        )

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `
          #include <common>
          uniform float uTime;
          uniform float uMinY;
          uniform float uSpanY;
          uniform vec3 uC0;
          uniform vec3 uC1;
          uniform vec3 uC2;
          uniform vec3 uC3;
          uniform vec3 uC4;
          uniform vec3 uC5;
          varying vec3 vOrigPos;
          varying float vIsCap;
          varying float vHeat;

          vec3 sampleRainbowLayer(vec3 p) {
            float y01 = clamp((p.y - uMinY) / max(0.001, uSpanY), 0.0, 1.0);
            float wave = sin(p.x * 13.5 + uTime * 1.0) * 0.015 + cos(p.z * 11.5 - uTime * 0.8) * 0.013;
            float t = clamp(y01 + wave, 0.0, 1.0) * 5.0;
            float f = fract(t);
            float blend = smoothstep(0.36, 0.64, f);
            if (t < 1.0) return mix(uC5, uC4, blend);
            if (t < 2.0) return mix(uC4, uC3, blend);
            if (t < 3.0) return mix(uC3, uC2, blend);
            if (t < 4.0) return mix(uC2, uC1, blend);
            return mix(uC1, uC0, blend);
          }
          `
        )
        .replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          vec3 rawCol = sampleRainbowLayer(vOrigPos);
          // Rich jewel gelatin color for both outer shell and freshly sliced solid cross-sections!
          vec3 jellyCol = pow(max(rawCol, vec3(0.01)), vec3(mix(1.26, 1.38, vIsCap))) * mix(0.88, 0.86, vIsCap);

          // Tiny suspended micro-bubbles inside the jelly & exposed across sliced faces
          float bubFreq = mix(125.0, 92.0, vIsCap);
          float bubble = smoothstep(0.95, 0.99, sin(vOrigPos.x * bubFreq) * sin(vOrigPos.y * bubFreq) * cos(vOrigPos.z * bubFreq));
          jellyCol = mix(jellyCol, vec3(1.0), bubble * mix(0.24, 0.36, vIsCap));

          // Torch caramelization & heat glow
          vec3 warmGlow = vec3(1.0, 0.48, 0.08);
          vec3 searedCaramel = vec3(0.22, 0.06, 0.015);
          jellyCol = mix(jellyCol, warmGlow, smoothstep(0.12, 0.55, vHeat) * 0.72);
          jellyCol = mix(jellyCol, searedCaramel, smoothstep(0.55, 1.0, vHeat) * 0.88);

          diffuseColor.rgb *= jellyCol;
          `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
          #include <emissivemap_fragment>
          // Subsurface candy glow keeps cut faces & translucent curves vivid without white-glare washout
          vec3 sssCol = pow(max(sampleRainbowLayer(vOrigPos), vec3(0.01)), vec3(1.25));
          totalEmissiveRadiance += sssCol * mix(0.12, 0.26, vIsCap);
          `
        )
        .replace(
          '#include <dithering_fragment>',
          `
          vec3 vDir = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(normalize(normal), vDir)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.5);
          vec3 edgeCol = sampleRainbowLayer(vOrigPos);
          // Suppressed grazing white glare on flat cut caps; luminous rainbow rim on curved outer head!
          gl_FragColor.rgb *= mix(mix(0.86, 1.04, 1.0 - ndotv * 0.38), 0.96, vIsCap);
          gl_FragColor.rgb += edgeCol * fresnel * mix(0.42, 0.14, vIsCap);
          gl_FragColor.rgb += vec3(1.0, 0.45, 0.08) * smoothstep(0.2, 0.95, vHeat) * 0.42;
          #include <dithering_fragment>
          `
        )
    }

    // =========================================================================
    // MULTI-PIECE SOLID 3D HEAD STATE
    // =========================================================================
    const jellyRoot = new THREE.Group()
    jellyRoot.position.set(0, 0.28, 0)
    scene.add(jellyRoot)

    let baseGeo: THREE.BufferGeometry | null = null
    let baseMesh: THREE.Mesh | null = null
    let basePos: Float32Array | null = null
    let dispPos: Float32Array | null = null
    let velPos: Float32Array | null = null
    let heatArr: Float32Array | null = null
    let jellyAwake = false
    let normalSkipCounter = 0

    let pieces: JellyPiece[] = []
    let healTimer = 0
    let isHealing = false
    let isDisposed = false

    const setIntactSinglePiece = () => {
      // Cleanly dispose any sliced chunk geometries (never dispose baseGeo!)
      for (const p of pieces) {
        jellyRoot.remove(p.mesh)
        if (!p.isBase) {
          p.mesh.geometry.dispose()
        }
      }
      pieces = []
      if (baseMesh) {
        baseMesh.position.set(0, 0, 0)
        baseMesh.quaternion.identity()
        jellyRoot.add(baseMesh)
        pieces.push({
          mesh: baseMesh,
          homeOffset: new THREE.Vector3(0, 0, 0),
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          isBase: true,
        })
      }
      healTimer = 0
      isHealing = false
      setPieceCount(1)
      setSlicePhase('intact')
    }

    const loader = new GLTFLoader()
    loader.load('./assets/face-solid.glb', (gltf) => {
      if (isDisposed) return
      let srcMesh: THREE.Mesh | null = null
      gltf.scene.traverse((c) => {
        if ((c as THREE.Mesh).isMesh && !srcMesh) srcMesh = c as THREE.Mesh
      })
      if (!srcMesh) return

      const g = (srcMesh as THREE.Mesh).geometry.clone()
      g.computeBoundingBox()
      const box = g.boundingBox!
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z) || 1
      const scale = 2.22 / maxDim

      g.translate(-center.x, -center.y, -center.z)
      g.scale(scale, scale, scale)
      g.computeVertexNormals()
      g.computeBoundingBox()
      g.computeBoundingSphere()

      const b2 = g.boundingBox!
      shaderUniforms.uMinY.value = b2.min.y
      shaderUniforms.uSpanY.value = Math.max(0.001, b2.max.y - b2.min.y)

      const posAttr = g.attributes.position as THREE.BufferAttribute
      const count = posAttr.count
      basePos = new Float32Array(posAttr.array.length)
      basePos.set(posAttr.array as Float32Array)
      dispPos = new Float32Array(posAttr.array.length)
      velPos = new Float32Array(posAttr.array.length)
      heatArr = new Float32Array(count)

      const origPosArr = new Float32Array(posAttr.array.length)
      origPosArr.set(posAttr.array as Float32Array)
      const isCapArr = new Float32Array(count) // 0.0 on outer intact shell

      g.setAttribute('aOrigPos', new THREE.BufferAttribute(origPosArr, 3))
      g.setAttribute('aIsCap', new THREE.BufferAttribute(isCapArr, 1))
      g.setAttribute('aHeat', new THREE.BufferAttribute(heatArr, 1))

      baseGeo = g
      baseMesh = new THREE.Mesh(g, rainbowJellyMat)
      setIntactSinglePiece()
    })

    // =========================================================================
    // SCATTERED TRANSLUCENT RAINBOW GUMMY BEARS (SHARED GEOS, ZERO-TRANSMISSION)
    // =========================================================================
    const sharedBearGeos: SharedBearGeos = {
      sphere: new THREE.SphereGeometry(0.16, 16, 12),
      ear: new THREE.SphereGeometry(0.06, 12, 10),
      limb: new THREE.CapsuleGeometry(0.055, 0.08, 6, 10),
    }

    const bears: BearPhysics[] = []
    const bearRoot = new THREE.Group()
    const bearShadowGeo = new THREE.PlaneGeometry(1, 1)
    scene.add(bearRoot)

    const spawnBear = (
      x: number,
      y: number,
      z: number,
      colorHex: number,
      scaleBase = 0.85 + Math.random() * 0.25
    ) => {
      const { group, mat } = createGummyBearMesh(colorHex, sharedBearGeos)
      group.position.set(x, y, z)
      group.scale.setScalar(scaleBase)
      const rotY = Math.random() * Math.PI * 2
      group.rotation.y = rotY
      bearRoot.add(group)

      const shadowMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        color: colorHex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
      const shadow = new THREE.Mesh(bearShadowGeo, shadowMat)
      shadow.rotation.x = -Math.PI / 2
      shadow.position.set(x, FLOOR_Y + 0.012, z)
      shadow.scale.setScalar(0.95 * scaleBase)
      bearRoot.add(shadow)

      bears.push({
        group,
        shadow,
        mat,
        color: new THREE.Color(colorHex),
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 0.04,
        vy: 0,
        vz: (Math.random() - 0.5) * 0.04,
        rotY,
        vRotY: (Math.random() - 0.5) * 0.05,
        squash: 0,
        squashVel: 0,
        hopTimer: 1.5 + Math.random() * 5.0,
        scaleBase,
      })
    }

    const scatterInitialBears = (paletteKey: FlavorPreset) => {
      while (bears.length > 0) {
        const b = bears.pop()!
        bearRoot.remove(b.group)
        bearRoot.remove(b.shadow)
        b.mat.dispose()
        ;(b.shadow.material as THREE.Material).dispose()
      }
      const pal = FLAVOR_PALETTES[paletteKey]
      const count = 14
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28
        const radius = 1.9 + Math.random() * 1.45
        const bx = Math.cos(angle) * radius * 1.18
        const bz = Math.sin(angle) * radius * 0.78 + 0.25
        spawnBear(bx, FLOOR_Y, bz, pal[i % pal.length])
      }
      setBearCount(bears.length)
    }
    scatterInitialBears('rainbow')

    // Soft volumetric culinary torch glow sprites
    const torchFlameGroup = new THREE.Group()
    torchFlameGroup.visible = false
    const outerFlameMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xff7a18,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const outerFlame = new THREE.Sprite(outerFlameMat)
    outerFlame.scale.set(0.62, 0.92, 1)
    const innerFlameMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const innerFlame = new THREE.Sprite(innerFlameMat)
    innerFlame.scale.set(0.28, 0.44, 1)
    innerFlame.position.y = -0.1
    torchFlameGroup.add(outerFlame, innerFlame)
    scene.add(torchFlameGroup)

    const bladeGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ])
    const bladeMat = new THREE.LineBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0,
    })
    const bladeLine = new THREE.Line(bladeGeo, bladeMat)
    scene.add(bladeLine)

    // Cached drip materials per color hex (ZERO per-droplet shader allocation!)
    const dripMatCache = new Map<number, THREE.MeshStandardMaterial>()
    const getDripMat = (colorHex: number) => {
      let m = dripMatCache.get(colorHex)
      if (!m) {
        m = new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.16,
          metalness: 0.02,
          transparent: true,
          opacity: 0.92,
        })
        dripMatCache.set(colorHex, m)
      }
      return m
    }

    const drips: DripBlob[] = []
    const steamPuffs: SteamPuff[] = []
    const dripGeo = new THREE.SphereGeometry(0.055, 8, 6)
    const steamGeo = new THREE.SphereGeometry(0.09, 8, 6)

    const spawnDrip = (pos: THREE.Vector3, colorHex: number, burst = false) => {
      const m = new THREE.Mesh(dripGeo, getDripMat(colorHex))
      m.position.copy(pos)
      scene.add(m)
      drips.push({
        mesh: m,
        x: pos.x,
        y: pos.y,
        z: pos.z,
        vx: burst ? (Math.random() - 0.5) * 0.11 : (Math.random() - 0.5) * 0.02,
        vy: burst ? 0.04 + Math.random() * 0.055 : -0.01,
        vz: burst ? (Math.random() - 0.5) * 0.09 : (Math.random() - 0.5) * 0.02,
        splatted: false,
        life: 4.5,
      })
      if (drips.length > 40) {
        const old = drips.shift()!
        scene.remove(old.mesh)
      }
    }

    const spawnSteam = (pos: THREE.Vector3) => {
      const m = new THREE.Mesh(
        steamGeo,
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      )
      m.position.copy(pos)
      scene.add(m)
      steamPuffs.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 0.012,
        vy: 0.024 + Math.random() * 0.015,
        vz: (Math.random() - 0.5) * 0.012,
        life: 1.0,
        maxLife: 0.85 + Math.random() * 0.4,
      })
      if (steamPuffs.length > 24) {
        const old = steamPuffs.shift()!
        scene.remove(old.mesh)
        ;(old.mesh.material as THREE.Material).dispose()
      }
    }

    // =========================================================================
    // INTERACTION & PHYSICS STATE
    // =========================================================================
    let currentTool: JellyTool = 'hand'
    let currentFlavor: FlavorPreset = 'rainbow'

    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const knifeStartNdc = new THREE.Vector2()
    const knifeEndNdc = new THREE.Vector2()
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const tmpHit = new THREE.Vector3()
    const lastDragWorld = new THREE.Vector3()
    const knifeStartWorld = new THREE.Vector3()

    let isDown = false
    let draggingFace = false
    let draggingPiece: JellyPiece | null = null
    let grabbingBear: BearPhysics | null = null
    let orbitingBg = false
    let prevClientX = 0
    let prevClientY = 0
    let grabLocalCenter = new THREE.Vector3()
    let torchActive = false
    let torchWorldPos = new THREE.Vector3()
    let torchDripAccum = 0

    const updateNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    }

    const exciteJellyRipple = (
      localCenter: THREE.Vector3,
      impulse: THREE.Vector3,
      radius = 0.65
    ) => {
      if (!basePos || !velPos) return
      jellyAwake = true
      const n = basePos.length / 3
      const rSq = radius * radius
      const limitSq = rSq * 3.2
      const invDenom = 1 / (2 * rSq * 0.45)
      for (let i = 0; i < n; i++) {
        const i3 = i * 3
        const dx = basePos[i3] - localCenter.x
        const dy = basePos[i3 + 1] - localCenter.y
        const dz = basePos[i3 + 2] - localCenter.z
        const dSq = dx * dx + dy * dy + dz * dz
        if (dSq < limitSq) {
          const w = Math.exp(-dSq * invDenom)
          velPos[i3] += impulse.x * w
          velPos[i3 + 1] += impulse.y * w
          velPos[i3 + 2] += impulse.z * w
        }
      }
    }

    /**
     * Strict hit-tested multi-piece 3D solid slicing:
     * 1. Samples 13 points along the exact 2D swipe path in screen NDC.
     * 2. Only slices pieces actually intersected by the blade stroke — empty-air swipes DO NOTHING!
     * 3. Supports continuous multi-cutting into up to MAX_PIECES solid rainbow jelly chunks;
     *    resets healTimer on every successful cut so active slicing NEVER heals mid-combo!
     */
    const performHitTestedSlice = (startNdc: THREE.Vector2, endNdc: THREE.Vector2) => {
      if (pieces.length === 0) return
      const swipeLenNdc = startNdc.distanceTo(endNdc)
      if (swipeLenNdc < 0.055) return

      jellyRoot.updateMatrixWorld(true)

      const pieceMeshes = pieces.map((p) => p.mesh)
      const meshToPiece = new Map<THREE.Object3D, JellyPiece>()
      for (const p of pieces) meshToPiece.set(p.mesh, p)

      // Collect all actual 3D hit points per intersected piece along the swipe line
      const hitMap = new Map<JellyPiece, THREE.Vector3[]>()
      const sampleNdc = new THREE.Vector2()
      const SAMPLES = 13

      for (let s = 0; s < SAMPLES; s++) {
        const t = s / (SAMPLES - 1)
        sampleNdc.lerpVectors(startNdc, endNdc, t)
        raycaster.setFromCamera(sampleNdc, camera)
        const hits = raycaster.intersectObjects(pieceMeshes, false)
        if (hits.length > 0) {
          // Record every piece pierced along the ray (frontmost first)
          const seenAtSample = new Set<JellyPiece>()
          for (const h of hits) {
            const pc = meshToPiece.get(h.object)
            if (pc && !seenAtSample.has(pc)) {
              seenAtSample.add(pc)
              let arr = hitMap.get(pc)
              if (!arr) {
                arr = []
                hitMap.set(pc, arr)
              }
              arr.push(h.point.clone())
            }
          }
        }
      }

      // STRICT HIT-TEST: If the blade never touched the face or any chunk, do NOT slice!
      if (hitMap.size === 0) return

      const camForward = new THREE.Vector3()
      camera.getWorldDirection(camForward)
      const invRootQuat = jellyRoot.quaternion.clone().invert()
      const pal = FLAVOR_PALETTES[currentFlavor]

      let anySplit = false
      const nextPieces: JellyPiece[] = []
      let currentTotal = pieces.length
      const dripPoints: THREE.Vector3[] = []

      for (const piece of pieces) {
        const pts = hitMap.get(piece)
        if (!pts || pts.length === 0 || currentTotal >= MAX_PIECES) {
          nextPieces.push(piece)
          continue
        }

        // Average world intersection point on this exact piece
        const hitCenterW = new THREE.Vector3()
        for (const pt of pts) hitCenterW.add(pt)
        hitCenterW.divideScalar(pts.length)

        // Project startNdc & endNdc onto camera-facing plane through hitCenterW for exact 3D swipe vector
        const cutProjPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
          camForward.clone().negate(),
          hitCenterW
        )
        const pStartW = new THREE.Vector3()
        const pEndW = new THREE.Vector3()
        raycaster.setFromCamera(startNdc, camera)
        raycaster.ray.intersectPlane(cutProjPlane, pStartW)
        raycaster.setFromCamera(endNdc, camera)
        raycaster.ray.intersectPlane(cutProjPlane, pEndW)

        const swipeDirW = new THREE.Vector3().subVectors(pEndW, pStartW)
        if (swipeDirW.lengthSq() < 1e-4) {
          nextPieces.push(piece)
          continue
        }

        const worldCutNormal = new THREE.Vector3()
          .crossVectors(swipeDirW, camForward)
          .normalize()
        if (worldCutNormal.lengthSq() < 0.01) {
          nextPieces.push(piece)
          continue
        }

        // Transform world cut plane into this piece's exact local geometry space
        piece.mesh.updateMatrixWorld(true)
        const invMat = piece.mesh.matrixWorld.clone().invert()
        const localPoint = hitCenterW.clone().applyMatrix4(invMat)
        const localNormal = worldCutNormal.clone().transformDirection(invMat).normalize()

        const result = bisectSolidGeometry(piece.mesh.geometry, localNormal, localPoint)
        if (!result) {
          nextPieces.push(piece)
          continue
        }

        anySplit = true
        currentTotal += 1

        // Remove parent piece from scene (dispose geometry if it was a temporary chunk)
        jellyRoot.remove(piece.mesh)
        if (!piece.isBase) {
          piece.mesh.geometry.dispose()
        }

        const pushDirInRoot = worldCutNormal.clone().applyQuaternion(invRootQuat).normalize()
        const impulseMag = pieces.length === 1 ? 0.046 : 0.034

        const spawnChild = (
          geo: THREE.BufferGeometry,
          delta: THREE.Vector3,
          sign: 1 | -1
        ): JellyPiece => {
          const m = new THREE.Mesh(geo, rainbowJellyMat)
          const rotatedDelta = delta.clone().applyQuaternion(piece.mesh.quaternion)
          m.position.copy(piece.mesh.position).add(rotatedDelta)
          m.quaternion.copy(piece.mesh.quaternion)
          jellyRoot.add(m)

          const vel = piece.vel
            .clone()
            .multiplyScalar(0.45)
            .addScaledVector(pushDirInRoot, sign * impulseMag)
          vel.y += 0.004

          const angVel = new THREE.Vector3(
            (Math.random() - 0.5) * 0.032,
            (Math.random() - 0.5) * 0.036,
            sign * (0.018 + Math.random() * 0.022)
          )

          return {
            mesh: m,
            homeOffset: piece.homeOffset.clone().add(delta),
            vel,
            angVel,
            isBase: false,
          }
        }

        nextPieces.push(spawnChild(result.posGeo, result.posDelta, 1))
        nextPieces.push(spawnChild(result.negGeo, result.negDelta, -1))

        for (let k = 0; k < Math.min(pts.length, 6); k++) {
          dripPoints.push(pts[k])
        }
      }

      if (!anySplit) {
        // If we already reached MAX_PIECES, still give hit pieces a fun nudge & keep them un-healed!
        if (currentTotal >= MAX_PIECES) {
          healTimer = HEAL_IDLE_DELAY
          isHealing = false
          setSlicePhase('sliced')
          for (const piece of hitMap.keys()) {
            piece.vel.x += (Math.random() - 0.5) * 0.06
            piece.vel.y += 0.03
            piece.angVel.z += (Math.random() - 0.5) * 0.05
          }
        }
        return
      }

      pieces = nextPieces
      // Reset heal delay on EVERY cut — keeps pieces cut as long as the player keeps slicing!
      healTimer = HEAL_IDLE_DELAY
      isHealing = false
      setSliceCount((c) => c + 1)
      setPieceCount(pieces.length)
      setSlicePhase('sliced')

      // Burst droplets right along the intersected cut line on the face/chunks
      const dropTotal = Math.min(12, Math.max(6, dripPoints.length * 2))
      for (let i = 0; i < dropTotal; i++) {
        const basePt = dripPoints[i % dripPoints.length]
        const p = basePt.clone()
        p.x += (Math.random() - 0.5) * 0.14
        p.y += (Math.random() - 0.5) * 0.14
        p.z += (Math.random() - 0.5) * 0.14
        spawnDrip(p, pal[i % pal.length], true)
      }

      bears.forEach((b) => {
        b.vy = Math.max(b.vy, 0.065 + Math.random() * 0.045)
        b.squashVel -= 0.16
      })
    }

    const dom = renderer.domElement

    const onPointerDown = (e: PointerEvent) => {
      isDown = true
      prevClientX = e.clientX
      prevClientY = e.clientY
      updateNdc(e)
      raycaster.setFromCamera(ndc, camera)

      if (currentTool === 'knife') {
        knifeStartNdc.copy(ndc)
        knifeEndNdc.copy(ndc)
        dragPlane.setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()).negate(),
          jellyRoot.position
        )
        raycaster.ray.intersectPlane(dragPlane, knifeStartWorld)
        const pos = bladeGeo.attributes.position as THREE.BufferAttribute
        pos.setXYZ(0, knifeStartWorld.x, knifeStartWorld.y, knifeStartWorld.z)
        pos.setXYZ(1, knifeStartWorld.x, knifeStartWorld.y, knifeStartWorld.z)
        pos.needsUpdate = true
        bladeMat.opacity = 0.85
        dom.setPointerCapture(e.pointerId)
        return
      }

      const pieceMeshes = pieces.map((p) => p.mesh)
      const faceHits = raycaster.intersectObjects(pieceMeshes, false)

      if (currentTool === 'torch') {
        torchActive = true
        if (faceHits.length > 0) {
          torchWorldPos.copy(faceHits[0].point)
        } else {
          dragPlane.setFromNormalAndCoplanarPoint(
            camera.getWorldDirection(new THREE.Vector3()).negate(),
            jellyRoot.position
          )
          raycaster.ray.intersectPlane(dragPlane, torchWorldPos)
        }
        dom.setPointerCapture(e.pointerId)
        return
      }

      if (faceHits.length > 0) {
        const hitObj = faceHits[0].object
        const hitPt = faceHits[0].point
        const hitPiece = pieces.find((p) => p.mesh === hitObj) || null
        lastDragWorld.copy(hitPt)
        dragPlane.setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()).negate(),
          hitPt
        )

        if (hitPiece && !hitPiece.isBase) {
          // Dragging an individual sliced rainbow chunk!
          draggingPiece = hitPiece
          healTimer = Math.max(healTimer, 0.9)
          isHealing = false
        } else {
          draggingFace = true
          grabLocalCenter.copy(hitPt).sub(jellyRoot.position)
          exciteJellyRipple(grabLocalCenter, new THREE.Vector3(0, -0.02, -0.085), 0.55)
        }
        dom.setPointerCapture(e.pointerId)
        return
      }

      const bearGroups = bears.map((b) => b.group)
      const bearHits = raycaster.intersectObjects(bearGroups, true)
      if (bearHits.length > 0) {
        let obj: THREE.Object3D | null = bearHits[0].object
        while (obj && obj.parent !== bearRoot) obj = obj.parent
        const found = bears.find((b) => b.group === obj)
        if (found) {
          grabbingBear = found
          found.squashVel = -0.22
          lastDragWorld.copy(bearHits[0].point)
          dragPlane.setFromNormalAndCoplanarPoint(
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(0, Math.max(FLOOR_Y + 0.35, found.y), 0)
          )
          dom.setPointerCapture(e.pointerId)
          return
        }
      }

      orbitingBg = true
      dom.setPointerCapture(e.pointerId)
    }

    const onPointerMove = (e: PointerEvent) => {
      updateNdc(e)
      if (!isDown) return

      raycaster.setFromCamera(ndc, camera)

      if (currentTool === 'knife') {
        knifeEndNdc.copy(ndc)
        if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          const pos = bladeGeo.attributes.position as THREE.BufferAttribute
          pos.setXYZ(0, knifeStartWorld.x, knifeStartWorld.y, knifeStartWorld.z)
          pos.setXYZ(1, tmpHit.x, tmpHit.y, tmpHit.z)
          pos.needsUpdate = true
        }
        return
      }

      if (currentTool === 'torch' && torchActive) {
        const pieceMeshes = pieces.map((p) => p.mesh)
        const hits = raycaster.intersectObjects(pieceMeshes, false)
        if (hits.length > 0) {
          torchWorldPos.copy(hits[0].point)
        } else if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          torchWorldPos.copy(tmpHit)
        }
        return
      }

      if (draggingPiece) {
        if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          const delta = tmpHit.clone().sub(lastDragWorld)
          lastDragWorld.copy(tmpHit)
          const invRootQ = jellyRoot.quaternion.clone().invert()
          delta.applyQuaternion(invRootQ)
          draggingPiece.mesh.position.add(delta)
          draggingPiece.vel.copy(delta).multiplyScalar(0.35)
          healTimer = Math.max(healTimer, 0.9)
          isHealing = false
        }
        return
      }

      if (draggingFace) {
        if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          const delta = tmpHit.clone().sub(lastDragWorld)
          lastDragWorld.copy(tmpHit)
          exciteJellyRipple(
            grabLocalCenter,
            new THREE.Vector3(delta.x * 0.42, delta.y * 0.42, delta.z * 0.35),
            0.78
          )
          grabLocalCenter.addScaledVector(delta, 0.35)
        }
        return
      }

      if (grabbingBear) {
        if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          const dx = tmpHit.x - grabbingBear.x
          const dz = tmpHit.z - grabbingBear.z
          grabbingBear.vx = dx * 0.35
          grabbingBear.vz = dz * 0.35
          grabbingBear.x = Math.max(-4.5, Math.min(4.5, tmpHit.x))
          grabbingBear.z = Math.max(-2.6, Math.min(3.4, tmpHit.z))
          grabbingBear.y = FLOOR_Y + 0.52
          grabbingBear.vy = 0.04
          grabbingBear.squash = Math.min(0.32, Math.hypot(dx, dz) * 0.25)
        }
        return
      }

      if (orbitingBg) {
        const dx = e.clientX - prevClientX
        const dy = e.clientY - prevClientY
        prevClientX = e.clientX
        prevClientY = e.clientY
        camBase.az -= dx * 0.006
        camBase.el = Math.max(0.05, Math.min(0.75, camBase.el + dy * 0.0045))
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (currentTool === 'knife' && isDown) {
        updateNdc(e)
        knifeEndNdc.copy(ndc)
        performHitTestedSlice(knifeStartNdc, knifeEndNdc)
        bladeMat.opacity = 0
      }
      isDown = false
      draggingFace = false
      draggingPiece = null
      grabbingBear = null
      orbitingBg = false
      torchActive = false
      if (dom.hasPointerCapture(e.pointerId)) dom.releasePointerCapture(e.pointerId)
    }

    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('pointermove', onPointerMove)
    dom.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('pointercancel', onPointerUp)

    apiRef.current = {
      setTool: (t: JellyTool) => {
        currentTool = t
        torchActive = false
        bladeMat.opacity = 0
      },
      setFlavor: (f: FlavorPreset) => {
        currentFlavor = f
        const pal = FLAVOR_PALETTES[f]
        shaderUniforms.uC0.value.setHex(pal[0])
        shaderUniforms.uC1.value.setHex(pal[1])
        shaderUniforms.uC2.value.setHex(pal[2])
        shaderUniforms.uC3.value.setHex(pal[3])
        shaderUniforms.uC4.value.setHex(pal[4])
        shaderUniforms.uC5.value.setHex(pal[5])
        bears.forEach((b, idx) => {
          const hex = pal[idx % pal.length]
          b.color.setHex(hex)
          b.mat.color.setHex(hex)
          b.mat.emissive.setHex(hex).multiplyScalar(0.14)
          ;(b.shadow.material as THREE.MeshBasicMaterial).color.setHex(hex)
        })
      },
      pourBears: () => {
        const pal = FLAVOR_PALETTES[currentFlavor]
        for (let i = 0; i < 5; i++) {
          if (bears.length >= 26) {
            const old = bears.shift()!
            bearRoot.remove(old.group)
            bearRoot.remove(old.shadow)
            old.mat.dispose()
            ;(old.shadow.material as THREE.Material).dispose()
          }
          const angle = Math.random() * Math.PI * 2
          const rad = 1.7 + Math.random() * 1.4
          spawnBear(
            Math.cos(angle) * rad * 1.15,
            2.1 + Math.random() * 1.4,
            Math.sin(angle) * rad * 0.78 + 0.2,
            pal[Math.floor(Math.random() * pal.length)]
          )
        }
        setBearCount(bears.length)
      },
      resetAll: () => {
        setIntactSinglePiece()
        setSliceCount(0)
        setHeatPct(0)
        if (dispPos && velPos && heatArr && baseGeo && basePos) {
          dispPos.fill(0)
          velPos.fill(0)
          heatArr.fill(0)
          const posAttr = baseGeo.attributes.position as THREE.BufferAttribute
          ;(posAttr.array as Float32Array).set(basePos)
          posAttr.needsUpdate = true
          ;(baseGeo.attributes.aHeat as THREE.BufferAttribute).needsUpdate = true
          baseGeo.computeVertexNormals()
          jellyAwake = false
        }
        camBase.az = 0
        camBase.el = 0.22
        scatterInitialBears(currentFlavor)
      },
    }

    const handleResize = () => {
      if (!container) return
      width = container.clientWidth
      height = container.clientHeight
      if (width <= 0 || height <= 0) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)

    // =========================================================================
    // VISIBILITY-GATED ANIMATION LOOP (0% CPU/GPU WHEN OFF-SCREEN OR TAB HIDDEN!)
    // =========================================================================
    let animId = 0
    let isSectionVisible = true
    let isTabVisible = !document.hidden
    let isLoopRunning = false
    const clock = new THREE.Clock()
    let uiTick = 0
    const identityQuat = new THREE.Quaternion()
    const tmpDeltaQ = new THREE.Quaternion()
    const tmpEuler = new THREE.Euler()

    const startLoop = () => {
      if (isDisposed || isLoopRunning || !isSectionVisible || !isTabVisible) return
      isLoopRunning = true
      clock.getDelta() // flush elapsed gap so physics doesn't jump
      animId = requestAnimationFrame(animate)
    }

    const stopLoop = () => {
      if (!isLoopRunning) return
      isLoopRunning = false
      cancelAnimationFrame(animId)
    }

    const io = new IntersectionObserver(
      (entries) => {
        isSectionVisible = entries[0]?.isIntersecting ?? false
        if (isSectionVisible) startLoop()
        else stopLoop()
      },
      { rootMargin: '120px 0px' }
    )
    io.observe(sectionEl)

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden
      if (isTabVisible) startLoop()
      else stopLoop()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    const animate = () => {
      if (!isLoopRunning || isDisposed) return
      animId = requestAnimationFrame(animate)

      const dt = Math.min(0.033, clock.getDelta())
      const t = clock.elapsedTime
      shaderUniforms.uTime.value = t

      camCur.az += (camBase.az - camCur.az) * 0.09
      camCur.el += (camBase.el - camCur.el) * 0.09
      updateCamera()

      // Gentle vertical float
      jellyRoot.position.y = 0.28 + Math.sin(t * 1.55) * 0.04
      if (pieces.length <= 1) {
        jellyRoot.rotation.y += (Math.sin(t * 0.45) * 0.14 - jellyRoot.rotation.y) * 0.08
      } else {
        jellyRoot.rotation.y += (0 - jellyRoot.rotation.y) * 0.12
      }

      // 1. Multi-piece chunk physics + fast magnetic reassembly once player stops slicing!
      if (pieces.length > 1) {
        // Pause heal countdown while actively holding down a knife swipe or dragging a chunk
        const activelyInteracting = (isDown && currentTool === 'knife') || draggingPiece !== null
        if (healTimer > 0) {
          if (!activelyInteracting) {
            healTimer = Math.max(0, healTimer - dt)
          }
          // Chunks drift & tumble freely in mid-air while player keeps slicing
          for (const p of pieces) {
            if (p === draggingPiece) continue
            p.mesh.position.add(p.vel)
            p.vel.multiplyScalar(0.88)
            // Keep chunks nicely framed inside center stage for effortless repeated cutting!
            const offFromHome = p.mesh.position.clone().sub(p.homeOffset)
            if (offFromHome.length() > 0.96) {
              offFromHome.setLength(0.96)
              p.mesh.position.copy(p.homeOffset).add(offFromHome)
              p.vel.multiplyScalar(0.35)
            }
            if (p.mesh.position.y > 0.92) {
              p.mesh.position.y = 0.92
              p.vel.y = Math.min(0, p.vel.y)
            }
            if (p.mesh.position.y < -1.05) {
              p.mesh.position.y = -1.05
              p.vel.y = Math.max(0, p.vel.y)
            }
            tmpEuler.set(p.angVel.x, p.angVel.y, p.angVel.z)
            tmpDeltaQ.setFromEuler(tmpEuler)
            p.mesh.quaternion.multiply(tmpDeltaQ)
            p.angVel.multiplyScalar(0.91)
          }
        } else {
          // Player stopped slicing -> brisk, snappy magnetic healing back into intact head!
          if (!isHealing) {
            isHealing = true
            setSlicePhase('healing')
          }
          let maxDistSq = 0
          let maxAngle = 0
          for (const p of pieces) {
            // Fast damped pull + direct lerp (~0.35s snap back!)
            const toHome = p.homeOffset.clone().sub(p.mesh.position)
            p.vel.addScaledVector(toHome, 0.28).multiplyScalar(0.62)
            p.mesh.position.add(p.vel)
            p.mesh.position.lerp(p.homeOffset, 0.24)
            p.mesh.quaternion.slerp(identityQuat, 0.28)
            p.angVel.multiplyScalar(0.55)

            const dSq = p.mesh.position.distanceToSquared(p.homeOffset)
            if (dSq > maxDistSq) maxDistSq = dSq
            const ang = p.mesh.quaternion.angleTo(identityQuat)
            if (ang > maxAngle) maxAngle = ang
          }

          if (maxDistSq < 0.00028 && maxAngle < 0.03) {
            setIntactSinglePiece()
            exciteJellyRipple(new THREE.Vector3(0, 0, 0.2), new THREE.Vector3(0, 0.085, 0.05), 1.45)
          }
        }
      }

      // 2. Torch flame & thermal field
      torchFlameGroup.visible = torchActive
      torchLight.intensity += ((torchActive ? 8.5 : 0) - torchLight.intensity) * 0.22
      if (torchActive) {
        torchFlameGroup.position.copy(torchWorldPos).add(new THREE.Vector3(0, 0.22, 0.25))
        const flicker = 0.88 + Math.sin(t * 48) * 0.14
        torchFlameGroup.scale.set(flicker, 0.95 + Math.cos(t * 36) * 0.15, flicker)
        torchLight.position.copy(torchWorldPos).add(new THREE.Vector3(0, 0.1, 0.35))

        if (pieces.length === 1 && basePos && heatArr && velPos) {
          jellyAwake = true
          const localTorch = torchWorldPos.clone().sub(jellyRoot.position)
          const n = heatArr.length
          for (let i = 0; i < n; i++) {
            const i3 = i * 3
            const dx = basePos[i3] - localTorch.x
            const dy = basePos[i3 + 1] - localTorch.y
            const dz = basePos[i3 + 2] - localTorch.z
            const dSq = dx * dx + dy * dy + dz * dz
            if (dSq < 0.45) {
              const w = Math.exp(-dSq * 6.0)
              heatArr[i] = Math.min(1.0, heatArr[i] + w * dt * 1.45)
              velPos[i3 + 1] -= w * 0.0085
            }
          }
        }

        torchDripAccum += dt
        if (torchDripAccum > 0.14) {
          torchDripAccum = 0
          spawnSteam(torchWorldPos.clone().add(new THREE.Vector3(0, 0.08, 0.12)))
          if (Math.random() < 0.45) {
            const pal = FLAVOR_PALETTES[currentFlavor]
            spawnDrip(
              torchWorldPos
                .clone()
                .add(new THREE.Vector3((Math.random() - 0.5) * 0.12, -0.05, 0.05)),
              pal[Math.floor(Math.random() * pal.length)],
              false
            )
          }
        }
      }

      // 3. Sleep-aware soft-body vertex spring integration (ZERO CPU cost when intact head is idle!)
      if (jellyAwake && pieces.length === 1 && baseGeo && basePos && dispPos && velPos && heatArr) {
        const posAttr = baseGeo.attributes.position as THREE.BufferAttribute
        const arr = posAttr.array as Float32Array
        const heatAttr = baseGeo.attributes.aHeat as THREE.BufferAttribute
        const n = heatArr.length
        let maxHeat = 0
        let activeMotion = false

        const kSpring = 0.095
        const damping = 0.86

        for (let i = 0; i < n; i++) {
          const i3 = i * 3
          if (heatArr[i] > 0.001) {
            heatArr[i] = Math.max(0, heatArr[i] - dt * 0.14)
            if (heatArr[i] > maxHeat) maxHeat = heatArr[i]
            activeMotion = true
          }

          const sagTargetY = -heatArr[i] * 0.16
          const fx = -dispPos[i3] * kSpring
          const fy = (sagTargetY - dispPos[i3 + 1]) * kSpring
          const fz = -dispPos[i3 + 2] * kSpring

          velPos[i3] = (velPos[i3] + fx) * damping
          velPos[i3 + 1] = (velPos[i3 + 1] + fy) * damping
          velPos[i3 + 2] = (velPos[i3 + 2] + fz) * damping

          dispPos[i3] += velPos[i3]
          dispPos[i3 + 1] += velPos[i3 + 1]
          dispPos[i3 + 2] += velPos[i3 + 2]

          const magSq =
            dispPos[i3] * dispPos[i3] +
            dispPos[i3 + 1] * dispPos[i3 + 1] +
            dispPos[i3 + 2] * dispPos[i3 + 2]
          if (magSq > 0.2025) {
            const s = 0.45 / Math.sqrt(magSq)
            dispPos[i3] *= s
            dispPos[i3 + 1] *= s
            dispPos[i3 + 2] *= s
          }
          if (
            magSq > 0.000001 ||
            Math.abs(velPos[i3]) + Math.abs(velPos[i3 + 1]) + Math.abs(velPos[i3 + 2]) > 0.0008
          ) {
            activeMotion = true
          }

          arr[i3] = basePos[i3] + dispPos[i3]
          arr[i3 + 1] = basePos[i3 + 1] + dispPos[i3 + 1]
          arr[i3 + 2] = basePos[i3 + 2] + dispPos[i3 + 2]
        }

        posAttr.needsUpdate = true
        heatAttr.needsUpdate = true
        normalSkipCounter++
        if (!activeMotion || normalSkipCounter % 2 === 0) {
          baseGeo.computeVertexNormals()
        }
        if (!activeMotion) {
          jellyAwake = false
          setHeatPct(0)
        } else {
          uiTick += dt
          if (uiTick > 0.15) {
            uiTick = 0
            setHeatPct(Math.round(maxHeat * 100))
          }
        }
      }

      // 4. Scattered Gummy Bears physics
      for (let i = 0; i < bears.length; i++) {
        const b = bears[i]
        if (b !== grabbingBear) {
          b.vy -= 0.0075
          b.x += b.vx
          b.y += b.vy
          b.z += b.vz
          b.vx *= 0.94
          b.vz *= 0.94
          b.rotY += b.vRotY
          b.vRotY *= 0.93

          if (b.y <= FLOOR_Y) {
            b.y = FLOOR_Y
            if (b.vy < -0.025) {
              b.squashVel += Math.min(0.28, -b.vy * 1.45)
              b.vy = -b.vy * 0.46
            } else {
              b.vy = 0
            }
          }

          if (Math.abs(b.x) > 4.6) {
            b.x = Math.sign(b.x) * 4.6
            b.vx *= -0.6
          }
          if (b.z > 3.5 || b.z < -2.8) {
            b.z = Math.max(-2.8, Math.min(3.5, b.z))
            b.vz *= -0.6
          }

          b.hopTimer -= dt
          if (b.hopTimer <= 0 && b.y <= FLOOR_Y + 0.01) {
            b.hopTimer = 3.2 + Math.random() * 5.5
            b.vy = 0.085 + Math.random() * 0.045
            b.squashVel = -0.16
            b.vRotY = (Math.random() - 0.5) * 0.08
          }
        }

        for (let j = i + 1; j < bears.length; j++) {
          const o = bears[j]
          const dx = o.x - b.x
          const dz = o.z - b.z
          const dSq = dx * dx + dz * dz
          const minD = 0.56
          if (dSq > 1e-6 && dSq < minD * minD) {
            const d = Math.sqrt(dSq)
            const push = (minD - d) * 0.14
            const nx = dx / d
            const nz = dz / d
            b.vx -= nx * push
            b.vz -= nz * push
            o.vx += nx * push
            o.vz += nz * push
            b.squashVel += 0.03
            o.squashVel += 0.03
          }
        }

        b.squashVel = (b.squashVel - b.squash * 0.16) * 0.82
        b.squash = Math.max(-0.32, Math.min(0.42, b.squash + b.squashVel))
        const sy = b.scaleBase * (1 - b.squash)
        const sxz = b.scaleBase * (1 + b.squash * 0.58)

        b.group.position.set(b.x, b.y, b.z)
        b.group.rotation.y = b.rotY
        b.group.scale.set(sxz, sy, sxz)

        const heightLift = Math.max(0, b.y - FLOOR_Y)
        const sScale = Math.max(0.45, 1 - heightLift * 0.28) * 0.95 * b.scaleBase
        b.shadow.position.set(b.x, FLOOR_Y + 0.012, b.z)
        b.shadow.scale.setScalar(sScale)
        ;(b.shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0.12,
          0.42 - heightLift * 0.14
        )
      }

      // 5. Drips & Steam
      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i]
        d.life -= dt
        if (!d.splatted) {
          d.vy -= 0.006
          d.x += d.vx
          d.y += d.vy
          d.z += d.vz
          if (d.y <= FLOOR_Y + 0.025) {
            d.y = FLOOR_Y + 0.02
            d.splatted = true
            d.mesh.scale.set(1.9, 0.25, 1.9)
          }
          d.mesh.position.set(d.x, d.y, d.z)
        }
        if (d.life <= 0) {
          scene.remove(d.mesh)
          drips.splice(i, 1)
        }
      }

      for (let i = steamPuffs.length - 1; i >= 0; i--) {
        const sp = steamPuffs[i]
        sp.life -= dt / sp.maxLife
        if (sp.life <= 0) {
          scene.remove(sp.mesh)
          ;(sp.mesh.material as THREE.Material).dispose()
          steamPuffs.splice(i, 1)
          continue
        }
        sp.mesh.position.x += sp.vx
        sp.mesh.position.y += sp.vy
        sp.mesh.position.z += sp.vz
        const sc = 0.8 + (1 - sp.life) * 2.2
        sp.mesh.scale.setScalar(sc)
        ;(sp.mesh.material as THREE.MeshBasicMaterial).opacity = sp.life * 0.32
      }

      renderer.render(scene, camera)
    }
    startLoop()

    return () => {
      isDisposed = true
      stopLoop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      ro.disconnect()
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointercancel', onPointerUp)
      for (const p of pieces) {
        if (!p.isBase) p.mesh.geometry.dispose()
      }
      baseGeo?.dispose()
      rainbowJellyMat.dispose()
      sharedBearGeos.sphere.dispose()
      sharedBearGeos.ear.dispose()
      sharedBearGeos.limb.dispose()
      bearShadowGeo.dispose()
      for (const b of bears) {
        b.mat.dispose()
        ;(b.shadow.material as THREE.Material).dispose()
      }
      dripMatCache.forEach((m) => m.dispose())
      bladeGeo.dispose()
      bladeMat.dispose()
      outerFlameMat.dispose()
      innerFlameMat.dispose()
      glowTex.dispose()
      floorMat.dispose()
      faceShadowMat.dispose()
      dripGeo.dispose()
      steamGeo.dispose()
      envRT.dispose()
      pmremGenerator.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="jelly-studio"
      className="relative h-screen min-h-[700px] w-full overflow-hidden bg-[#f3f5f9] text-[#0b111b] border-t border-slate-200/80 select-none"
    >
      {webglError ? (
        <div className="flex h-full w-full items-center justify-center font-mono text-sm text-slate-500">
          3D Rainbow Jelly Studio (WebGL unavailable)
        </div>
      ) : (
        <div
          ref={mountRef}
          className={`absolute inset-0 h-full w-full ${
            tool === 'knife' || tool === 'torch'
              ? 'cursor-crosshair'
              : 'cursor-grab active:cursor-grabbing'
          }`}
          aria-label="3D Solid Rainbow Jelly Head and Gummy Bears Physics Studio"
        />
      )}

      {/* Editorial Top-Left Overlay */}
      <div className="pointer-events-none absolute top-24 left-5 sm:left-10 z-20 max-w-md">
        <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#0e7aad] mb-2">
          <Sparkles className="h-3 w-3" />
          <span>{lang === 'en' ? '02 / INTERACTIVE SOFT-BODY STUDIO' : '02 / 独立整屏实心果冻交互实验室'}</span>
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0b111b] leading-[1.05]">
          {lang === 'en' ? (
            <>
              Rainbow <span className="italic font-medium text-slate-500">Jelly.</span>
            </>
          ) : (
            <>
              彩虹<span className="italic font-medium text-slate-500">果冻实验室。</span>
            </>
          )}
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm">
          {lang === 'en'
            ? 'Watertight solid 3D head—slice directly across it repeatedly into up to 12 solid rainbow chunks (snaps back swiftly once you stop), poke, sear with a torch, or orbit 360°.'
            : '实心 360° 完整头雕：划过头模即可连续切分成多块实心六层彩虹果冻（停手后自动快速回弹复原），支持揉捏、炙烤与抛掷四周小熊。'}
        </p>
      </div>

      {/* Top-Right Flavor Swatches & Live Telemetry */}
      <div className="absolute top-24 right-5 sm:right-10 z-20 flex flex-col items-end gap-2.5">
        <div className="inline-flex items-center gap-1 rounded-full bg-white/85 border border-slate-200/90 p-1 backdrop-blur-md shadow-sm">
          {(
            [
              { id: 'rainbow', label: lang === 'en' ? 'Rainbow' : '彩虹' },
              { id: 'pastel', label: lang === 'en' ? 'Pastel' : '马卡龙' },
              { id: 'citrus', label: lang === 'en' ? 'Citrus' : '柑橘' },
            ] as Array<{ id: FlavorPreset; label: string }>
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFlavor(f.id)}
              className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                flavor === f.id
                  ? 'bg-[#0b111b] text-white font-semibold'
                  : 'text-slate-500 hover:text-[#0b111b]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="pointer-events-none hidden sm:flex items-center gap-3 rounded-full bg-white/80 border border-slate-200/90 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600 backdrop-blur-md shadow-sm">
          <span>BEARS · {bearCount}</span>
          <span className="text-slate-300">|</span>
          <span>PIECES · {pieceCount}</span>
          <span className="text-slate-300">|</span>
          <span>CUTS · {sliceCount}</span>
          {heatPct > 3 && (
            <>
              <span className="text-slate-300">|</span>
              <span className="text-orange-600 font-semibold">HEAT · {heatPct}%</span>
            </>
          )}
          {slicePhase === 'sliced' && (
            <>
              <span className="text-slate-300">|</span>
              <span className="text-indigo-600 font-semibold">MULTI-CUT</span>
            </>
          )}
          {slicePhase === 'healing' && (
            <>
              <span className="text-slate-300">|</span>
              <span className="text-sky-600 font-semibold">HEALING</span>
            </>
          )}
        </div>
      </div>

      {/* Bottom-Center Floating Glass Tool Dock */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white/90 border border-slate-200/95 p-1.5 backdrop-blur-xl shadow-[0_14px_40px_-10px_rgba(15,23,42,0.18)] max-w-[94vw]">
        {(
          [
            {
              id: 'hand' as JellyTool,
              icon: Hand,
              keyNum: '1',
              label: lang === 'en' ? 'Drag & Poke' : '拖拽揉捏',
            },
            {
              id: 'knife' as JellyTool,
              icon: Scissors,
              keyNum: '2',
              label: lang === 'en' ? 'Slice' : '切割',
            },
            {
              id: 'torch' as JellyTool,
              icon: Flame,
              keyNum: '3',
              label: lang === 'en' ? 'Torch' : '炙烤',
            },
          ] as const
        ).map((t) => {
          const Icon = t.icon
          const active = tool === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? t.id === 'torch'
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-[#0b111b] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b111b]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
              <span
                className={`hidden sm:inline font-mono text-[10px] ${
                  active ? 'opacity-65' : 'text-slate-400'
                }`}
              >
                [{t.keyNum}]
              </span>
            </button>
          )
        })}

        <div className="h-5 w-[1px] bg-slate-200 mx-0.5 hidden sm:block" />

        <button
          type="button"
          onClick={() => apiRef.current?.pourBears()}
          className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 px-3.5 py-2 text-xs font-semibold text-[#0e7aad] transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'en' ? 'Pour Bears' : '撒小熊'}</span>
        </button>

        <button
          type="button"
          onClick={() => apiRef.current?.resetAll()}
          className="inline-flex items-center justify-center rounded-full hover:bg-slate-100 p-2 text-slate-500 hover:text-[#0b111b] transition-colors cursor-pointer"
          title={lang === 'en' ? 'Reset Scene [R]' : '重置复原 [R]'}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  )
}
