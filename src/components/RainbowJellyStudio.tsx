import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Hand, Scissors, Flame, RotateCcw, Plus, Sparkles } from 'lucide-react'
import type { Lang } from '../data/portfolioData'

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

/**
 * Builds a plump, smooth 3D translucent Gummy Bear group (head, 2 ears, snout, belly, 4 limbs)
 */
function createGummyBearMesh(colorHex: number): {
  group: THREE.Group
  mat: THREE.MeshPhysicalMaterial
} {
  const group = new THREE.Group()
  const baseColor = new THREE.Color(colorHex)

  const mat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    emissive: baseColor.clone().multiplyScalar(0.08),
    roughness: 0.1,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transmission: 0.16,
    thickness: 1.2,
    attenuationColor: baseColor,
    attenuationDistance: 0.55,
    ior: 1.46,
    transparent: true,
    opacity: 0.94,
    envMapIntensity: 1.1,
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

  const sphere = new THREE.SphereGeometry(0.16, 18, 14)
  const earGeo = new THREE.SphereGeometry(0.06, 14, 12)
  const limbGeo = new THREE.CapsuleGeometry(0.055, 0.08, 8, 12)

  addPart(sphere, [0, 0.21, 0], [0.95, 1.12, 0.82])
  addPart(sphere, [0, 0.44, 0.01], [0.82, 0.78, 0.78])
  addPart(earGeo, [0, 0.41, 0.135], [1.15, 0.85, 0.9])
  addPart(earGeo, [-0.105, 0.54, 0.0], [1.0, 1.0, 0.68])
  addPart(earGeo, [0.105, 0.54, 0.0], [1.0, 1.0, 0.68])
  addPart(limbGeo, [-0.155, 0.27, 0.04], [0.9, 0.85, 0.9], [0.25, 0, 0.55])
  addPart(limbGeo, [0.155, 0.27, 0.04], [0.9, 0.85, 0.9], [0.25, 0, -0.55])
  addPart(limbGeo, [-0.085, 0.08, 0.07], [1.0, 0.88, 1.0], [1.15, 0.18, 0])
  addPart(limbGeo, [0.085, 0.08, 0.07], [1.0, 0.88, 1.0], [1.15, -0.18, 0])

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

/**
 * Creates a stencil-masking group (BackSide Inc + FrontSide Dec) for a watertight mesh
 * clipped by `plane`, enabling a 100% solid flat cross-section cap in WebGL!
 */
function createStencilGroup(
  geometry: THREE.BufferGeometry,
  plane: THREE.Plane,
  baseRenderOrder: number
): THREE.Group {
  const group = new THREE.Group()

  const backMat = new THREE.MeshBasicMaterial({
    depthWrite: false,
    depthTest: false,
    colorWrite: false,
    stencilWrite: true,
    stencilFunc: THREE.AlwaysStencilFunc,
    side: THREE.BackSide,
    clippingPlanes: [plane],
    stencilFail: THREE.IncrementWrapStencilOp,
    stencilZFail: THREE.IncrementWrapStencilOp,
    stencilZPass: THREE.IncrementWrapStencilOp,
  })
  const backMesh = new THREE.Mesh(geometry, backMat)
  backMesh.renderOrder = baseRenderOrder
  group.add(backMesh)

  const frontMat = new THREE.MeshBasicMaterial({
    depthWrite: false,
    depthTest: false,
    colorWrite: false,
    stencilWrite: true,
    stencilFunc: THREE.AlwaysStencilFunc,
    side: THREE.FrontSide,
    clippingPlanes: [plane],
    stencilFail: THREE.DecrementWrapStencilOp,
    stencilZFail: THREE.DecrementWrapStencilOp,
    stencilZPass: THREE.DecrementWrapStencilOp,
  })
  const frontMesh = new THREE.Mesh(geometry, frontMat)
  frontMesh.renderOrder = baseRenderOrder + 1
  group.add(frontMesh)

  return group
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
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [tool, setTool] = useState<JellyTool>('hand')
  const [flavor, setFlavor] = useState<FlavorPreset>('rainbow')
  const [sliceCount, setSliceCount] = useState(0)
  const [bearCount, setBearCount] = useState(14)
  const [heatPct, setHeatPct] = useState(0)
  const [slicedState, setSlicedState] = useState(false)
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
      const el = document.getElementById('jelly-studio')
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
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        stencil: true, // REQUIRED for solid 3D slice cross-section capping!
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglError(true)
      return
    }

    let width = container.clientWidth || 1280
    let height = container.clientHeight || 820
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.02
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.localClippingEnabled = true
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
    addPanel(10, 6, 0xffffff, 2.2, [0, 7, 2])
    addPanel(7, 8, 0xfff5ec, 1.75, [-6.5, 2.5, 3])
    addPanel(7, 8, 0xe6f4ff, 1.75, [6.5, 2.5, 3])
    addPanel(8, 4, 0xffffff, 1.6, [0, 2.0, -7])
    const envRT = pmremGenerator.fromScene(envScene, 0.04)
    scene.environment = envRT.texture

    const hemi = new THREE.HemisphereLight(0xffffff, 0xc4d0e2, 0.85)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xfffaf5, 1.5)
    keyLight.position.set(3.5, 6.5, 5.0)
    scene.add(keyLight)

    const backRim = new THREE.DirectionalLight(0xdaf0ff, 1.25)
    backRim.position.set(-4.0, 4.2, -5.0)
    scene.add(backRim)

    const torchLight = new THREE.PointLight(0xff7b29, 0, 5.5, 1.6)
    scene.add(torchLight)

    const FLOOR_Y = -1.15
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xf1f3f8,
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.55,
    })
    const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 64), floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.y = FLOOR_Y
    scene.add(floor)

    const glowTex = createRadialGlowTexture()
    const faceShadowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0xa6bad6,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
    const faceShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.1), faceShadowMat)
    faceShadow.rotation.x = -Math.PI / 2
    faceShadow.position.set(0, FLOOR_Y + 0.008, 0.1)
    scene.add(faceShadow)

    // =========================================================================
    // 6-LAYER SOLID RAINBOW JELLY SHADER + SOLID STENCIL CROSS-SECTION CAP
    // =========================================================================
    const shaderUniforms = {
      uTime: { value: 0 },
      uMinY: { value: -1.1 },
      uSpanY: { value: 2.2 },
      uHalfOffsetA: { value: new THREE.Vector3() },
      uHalfOffsetB: { value: new THREE.Vector3() },
      uRootY: { value: 0.28 },
      uC0: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[0]) },
      uC1: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[1]) },
      uC2: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[2]) },
      uC3: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[3]) },
      uC4: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[4]) },
      uC5: { value: new THREE.Color(FLAVOR_PALETTES.rainbow[5]) },
    }

    const RAINBOW_GLSL_FN = `
      uniform float uTime;
      uniform vec3 uC0;
      uniform vec3 uC1;
      uniform vec3 uC2;
      uniform vec3 uC3;
      uniform vec3 uC4;
      uniform vec3 uC5;

      vec3 sampleRainbowLayer(float y01, vec3 p) {
        float wave = sin(p.x * 14.0 + uTime * 1.0) * 0.016 + cos(p.z * 12.0 - uTime * 0.8) * 0.014;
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

    const clipPlaneA = new THREE.Plane(new THREE.Vector3(1, 0, 0), 100)
    const clipPlaneB = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100)

    const createRainbowJellyMaterial = (clipPlane: THREE.Plane) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.1,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transmission: 0.08,
        thickness: 2.0,
        ior: 1.46,
        reflectivity: 0.96,
        envMapIntensity: 1.12,
        transparent: true,
        opacity: 0.96,
        side: THREE.FrontSide, // Watertight solid: FrontSide prevents any hollow look!
        clippingPlanes: [clipPlane],
      })

      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = shaderUniforms.uTime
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
            attribute float aHeat;
            attribute float aLayerCoord;
            varying float vHeat;
            varying float vLayerCoord;
            varying vec3 vObjPos;
            `
          )
          .replace(
            '#include <begin_vertex>',
            `
            #include <begin_vertex>
            vHeat = aHeat;
            vLayerCoord = aLayerCoord;
            vObjPos = position;
            `
          )

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `
            #include <common>
            ${RAINBOW_GLSL_FN}
            varying float vHeat;
            varying float vLayerCoord;
            varying vec3 vObjPos;
            `
          )
          .replace(
            '#include <color_fragment>',
            `
            #include <color_fragment>
            vec3 jellyCol = sampleRainbowLayer(vLayerCoord, vObjPos);
            // Rich translucent Haribo/pokeable gelatin saturation
            jellyCol = pow(max(jellyCol, vec3(0.01)), vec3(1.25)) * 0.87;

            // Tiny suspended internal bubbles
            float bubble = smoothstep(0.955, 0.99, sin(vObjPos.x * 135.0) * sin(vObjPos.y * 135.0) * sin(vObjPos.z * 135.0));
            jellyCol = mix(jellyCol, vec3(1.0), bubble * 0.28);

            // Torch thermal glow & caramelization
            vec3 warmGlow = vec3(1.0, 0.48, 0.08);
            vec3 searedCaramel = vec3(0.22, 0.06, 0.015);
            jellyCol = mix(jellyCol, warmGlow, smoothstep(0.12, 0.55, vHeat) * 0.72);
            jellyCol = mix(jellyCol, searedCaramel, smoothstep(0.55, 1.0, vHeat) * 0.88);

            diffuseColor.rgb *= jellyCol;
            `
          )
          .replace(
            '#include <dithering_fragment>',
            `
            vec3 vDir = normalize(vViewPosition);
            float ndotv = clamp(abs(dot(normalize(normal), vDir)), 0.0, 1.0);
            float fresnel = pow(1.0 - ndotv, 2.4);
            vec3 edgeCol = sampleRainbowLayer(vLayerCoord, vObjPos);
            gl_FragColor.rgb *= mix(0.84, 1.04, 1.0 - ndotv * 0.42);
            gl_FragColor.rgb += edgeCol * fresnel * 0.44;
            gl_FragColor.rgb += vec3(1.0, 0.45, 0.08) * smoothstep(0.2, 0.95, vHeat) * 0.42;
            #include <dithering_fragment>
            `
          )
      }

      return mat
    }

    /**
     * Solid cross-section cap material rendered via stencil buffer (`NotEqualStencilFunc` != 0)
     * so slicing the 3D head reveals a flat, glossy, 6-layer solid rainbow interior!
     */
    const createCapMaterial = (halfOffsetUniform: { value: THREE.Vector3 }) => {
      const capMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.22, // Wet freshly-cut gelatin sheen without grazing white-studio washout!
        metalness: 0.0,
        clearcoat: 0.32,
        clearcoatRoughness: 0.16,
        ior: 1.38,
        reflectivity: 0.38,
        envMapIntensity: 0.26, // Low env reflection so bright studio backdrop never turns flat cut plane white!
        side: THREE.DoubleSide,
        stencilWrite: true,
        stencilRef: 0,
        stencilFunc: THREE.NotEqualStencilFunc,
        stencilFail: THREE.ZeroStencilOp,
        stencilZFail: THREE.ZeroStencilOp,
        stencilZPass: THREE.ZeroStencilOp,
      })

      capMat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = shaderUniforms.uTime
        shader.uniforms.uMinY = shaderUniforms.uMinY
        shader.uniforms.uSpanY = shaderUniforms.uSpanY
        shader.uniforms.uRootY = shaderUniforms.uRootY
        shader.uniforms.uHalfOffset = halfOffsetUniform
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
            varying vec3 vCapWorldPos;
            `
          )
          .replace(
            '#include <begin_vertex>',
            `
            #include <begin_vertex>
            vCapWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
            `
          )

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `
            #include <common>
            ${RAINBOW_GLSL_FN}
            uniform float uMinY;
            uniform float uSpanY;
            uniform float uRootY;
            uniform vec3 uHalfOffset;
            varying vec3 vCapWorldPos;
            `
          )
          .replace(
            '#include <color_fragment>',
            `
            #include <color_fragment>
            // Recover exact local position inside this moved half so rainbow layers align 1:1 with the outer shell!
            vec3 localP = vCapWorldPos - vec3(0.0, uRootY, 0.0) - uHalfOffset;
            float y01 = clamp((localP.y - uMinY) / max(0.001, uSpanY), 0.0, 1.0);
            vec3 cutCol = sampleRainbowLayer(y01, localP);
            // Rich jewel interior core + tiny micro-bubbles across the freshly sliced cross-section!
            cutCol = pow(max(cutCol, vec3(0.01)), vec3(1.38)) * 0.88;
            float bub = smoothstep(0.945, 0.99, sin(localP.x * 95.0) * sin(localP.y * 95.0) * cos(localP.z * 95.0));
            cutCol = mix(cutCol, vec3(1.0), bub * 0.36);
            diffuseColor.rgb *= cutCol;
            `
          )
          .replace(
            '#include <emissivemap_fragment>',
            `
            #include <emissivemap_fragment>
            // Subsurface internal candy glow so cut layers stay vividly colorful at every camera angle!
            vec3 sssLocal = vCapWorldPos - vec3(0.0, uRootY, 0.0) - uHalfOffset;
            float sssY = clamp((sssLocal.y - uMinY) / max(0.001, uSpanY), 0.0, 1.0);
            vec3 sssCol = pow(max(sampleRainbowLayer(sssY, sssLocal), vec3(0.01)), vec3(1.32));
            totalEmissiveRadiance += sssCol * 0.24;
            `
          )
      }

      return capMat
    }

    const jellyMatA = createRainbowJellyMaterial(clipPlaneA)
    const jellyMatB = createRainbowJellyMaterial(clipPlaneB)
    const capMatA = createCapMaterial(shaderUniforms.uHalfOffsetA)
    const capMatB = createCapMaterial(shaderUniforms.uHalfOffsetB)

    const capPlaneGeo = new THREE.PlaneGeometry(5.0, 5.0)
    const capMeshA = new THREE.Mesh(capPlaneGeo, capMatA)
    capMeshA.renderOrder = 3
    capMeshA.visible = false
    scene.add(capMeshA)

    const capMeshB = new THREE.Mesh(capPlaneGeo, capMatB)
    capMeshB.renderOrder = 6
    capMeshB.visible = false
    scene.add(capMeshB)

    // Soft-body root for the solid full 3D head
    const jellyRoot = new THREE.Group()
    jellyRoot.position.set(0, 0.28, 0)
    scene.add(jellyRoot)

    const halfAGroup = new THREE.Group()
    const halfBGroup = new THREE.Group()
    jellyRoot.add(halfAGroup)
    jellyRoot.add(halfBGroup)

    let jellyGeo: THREE.BufferGeometry | null = null
    let basePos: Float32Array | null = null
    let dispPos: Float32Array | null = null
    let velPos: Float32Array | null = null
    let heatArr: Float32Array | null = null
    let meshA: THREE.Mesh | null = null
    let meshB: THREE.Mesh | null = null
    let stencilGroupA: THREE.Group | null = null
    let stencilGroupB: THREE.Group | null = null
    let isDisposed = false

    const loader = new GLTFLoader()
    // Load our 100% WATERTIGHT SOLID FULL HEAD reconstructed in Blender 5.1!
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

      const b2 = g.boundingBox!
      const minY = b2.min.y
      const spanY = Math.max(0.001, b2.max.y - b2.min.y)
      shaderUniforms.uMinY.value = minY
      shaderUniforms.uSpanY.value = spanY

      const posAttr = g.attributes.position as THREE.BufferAttribute
      const count = posAttr.count
      basePos = new Float32Array(posAttr.array.length)
      basePos.set(posAttr.array as Float32Array)
      dispPos = new Float32Array(posAttr.array.length)
      velPos = new Float32Array(posAttr.array.length)
      heatArr = new Float32Array(count)

      const layerCoord = new Float32Array(count)
      for (let i = 0; i < count; i++) {
        layerCoord[i] = (posAttr.getY(i) - minY) / spanY
      }
      g.setAttribute('aHeat', new THREE.BufferAttribute(heatArr, 1))
      g.setAttribute('aLayerCoord', new THREE.BufferAttribute(layerCoord, 1))
      jellyGeo = g

      // Solid outer shells + stencil-buffer solid cross-section mask groups!
      meshA = new THREE.Mesh(g, jellyMatA)
      meshA.renderOrder = 7
      halfAGroup.add(meshA)

      stencilGroupA = createStencilGroup(g, clipPlaneA, 1)
      stencilGroupA.visible = false
      halfAGroup.add(stencilGroupA)

      meshB = new THREE.Mesh(g, jellyMatB)
      meshB.renderOrder = 8
      meshB.visible = false
      halfBGroup.add(meshB)

      stencilGroupB = createStencilGroup(g, clipPlaneB, 4)
      stencilGroupB.visible = false
      halfBGroup.add(stencilGroupB)
    })

    // =========================================================================
    // SCATTERED TRANSLUCENT RAINBOW GUMMY BEARS ON THE STUDIO FLOOR
    // =========================================================================
    const bears: BearPhysics[] = []
    const bearRoot = new THREE.Group()
    scene.add(bearRoot)

    const spawnBear = (
      x: number,
      y: number,
      z: number,
      colorHex: number,
      scaleBase = 0.85 + Math.random() * 0.25
    ) => {
      const { group, mat } = createGummyBearMesh(colorHex)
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
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95 * scaleBase, 0.95 * scaleBase),
        shadowMat
      )
      shadow.rotation.x = -Math.PI / 2
      shadow.position.set(x, FLOOR_Y + 0.012, z)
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
    const outerFlame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xff7a18,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    outerFlame.scale.set(0.62, 0.92, 1)
    const innerFlame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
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

    const drips: DripBlob[] = []
    const steamPuffs: SteamPuff[] = []
    const dripGeo = new THREE.SphereGeometry(0.055, 10, 8)
    const steamGeo = new THREE.SphereGeometry(0.09, 10, 8)

    const spawnDrip = (pos: THREE.Vector3, colorHex: number, burst = false) => {
      const m = new THREE.Mesh(
        dripGeo,
        new THREE.MeshPhysicalMaterial({
          color: colorHex,
          roughness: 0.12,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.92,
        })
      )
      m.position.copy(pos)
      scene.add(m)
      drips.push({
        mesh: m,
        x: pos.x,
        y: pos.y,
        z: pos.z,
        vx: burst ? (Math.random() - 0.5) * 0.12 : (Math.random() - 0.5) * 0.02,
        vy: burst ? 0.04 + Math.random() * 0.06 : -0.01,
        vz: burst ? (Math.random() - 0.5) * 0.1 : (Math.random() - 0.5) * 0.02,
        splatted: false,
        life: 6.0,
      })
      if (drips.length > 48) {
        const old = drips.shift()!
        scene.remove(old.mesh)
        ;(old.mesh.material as THREE.Material).dispose()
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
        maxLife: 0.9 + Math.random() * 0.5,
      })
      if (steamPuffs.length > 32) {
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

    let splitDist = 0
    let splitVel = 0
    let healTimer = 0
    const cutNormal = new THREE.Vector3(1, 0, 0)
    const cutLocalPoint = new THREE.Vector3(0, 0, 0)

    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const tmpHit = new THREE.Vector3()
    const lastDragWorld = new THREE.Vector3()
    const knifeStartWorld = new THREE.Vector3()

    let isDown = false
    let draggingFace = false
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

    const exciteJellyRipple = (localCenter: THREE.Vector3, impulse: THREE.Vector3, radius = 0.65) => {
      if (!basePos || !velPos) return
      const n = basePos.length / 3
      const rSq = radius * radius
      for (let i = 0; i < n; i++) {
        const dx = basePos[i * 3] - localCenter.x
        const dy = basePos[i * 3 + 1] - localCenter.y
        const dz = basePos[i * 3 + 2] - localCenter.z
        const dSq = dx * dx + dy * dy + dz * dz
        if (dSq < rSq * 3.2) {
          const w = Math.exp(-dSq / (2 * rSq * 0.45))
          velPos[i * 3] += impulse.x * w
          velPos[i * 3 + 1] += impulse.y * w
          velPos[i * 3 + 2] += impulse.z * w
        }
      }
    }

    const syncClipPlanesAndCaps = () => {
      // Align world-space clip planes & stencil cross-section caps cleanly with BOTH halves
      const rootPos = jellyRoot.position
      const ptA = rootPos.clone().add(cutLocalPoint).addScaledVector(cutNormal, splitDist)
      const ptB = rootPos.clone().add(cutLocalPoint).addScaledVector(cutNormal, -splitDist)

      clipPlaneA.set(cutNormal, -ptA.dot(cutNormal))
      const negN = cutNormal.clone().negate()
      clipPlaneB.set(negN, -ptB.dot(negN))

      // Position Cap A flush on Half A's cut plane (facing toward -cutNormal / open gap)
      capMeshA.position.copy(ptA)
      capMeshA.lookAt(ptA.clone().sub(cutNormal))

      // Position Cap B flush on Half B's cut plane (facing toward +cutNormal / open gap)
      capMeshB.position.copy(ptB)
      capMeshB.lookAt(ptB.clone().add(cutNormal))

      shaderUniforms.uHalfOffsetA.value.copy(cutNormal).multiplyScalar(splitDist)
      shaderUniforms.uHalfOffsetB.value.copy(cutNormal).multiplyScalar(-splitDist)
    }

    const performSlice = (startW: THREE.Vector3, endW: THREE.Vector3) => {
      const dir = new THREE.Vector3().subVectors(endW, startW)
      if (dir.length() < 0.42) return
      const camDir = new THREE.Vector3()
      camera.getWorldDirection(camDir)
      const nrm = new THREE.Vector3().crossVectors(dir, camDir).normalize()
      if (nrm.lengthSq() < 0.01) nrm.set(1, 0, 0)

      cutNormal.copy(nrm)
      const midWorld = startW.clone().add(endW).multiplyScalar(0.5)
      cutLocalPoint.copy(midWorld).sub(jellyRoot.position)
      // Clamp cut point near head core so slices always bisect cleanly
      cutLocalPoint.clampLength(0, 0.45)

      if (meshB) meshB.visible = true
      if (stencilGroupA) stencilGroupA.visible = true
      if (stencilGroupB) stencilGroupB.visible = true
      capMeshA.visible = true
      capMeshB.visible = true

      splitVel = 0.145
      healTimer = 2.8
      setSlicedState(true)
      setSliceCount((c) => c + 1)
      syncClipPlanesAndCaps()

      exciteJellyRipple(
        cutLocalPoint,
        new THREE.Vector3(cutNormal.x * 0.14, 0.09, 0.05),
        1.15
      )

      const pal = FLAVOR_PALETTES[currentFlavor]
      for (let i = 0; i < 14; i++) {
        const t = i / 13
        const p = startW.clone().lerp(endW, t)
        p.x += (Math.random() - 0.5) * 0.18
        p.y += (Math.random() - 0.5) * 0.18
        p.z = jellyRoot.position.z + (Math.random() - 0.5) * 0.25
        spawnDrip(p, pal[i % pal.length], true)
      }

      bears.forEach((b) => {
        b.vy = Math.max(b.vy, 0.07 + Math.random() * 0.05)
        b.squashVel -= 0.18
      })
    }

    const dom = renderer.domElement

    const onPointerDown = (e: PointerEvent) => {
      isDown = true
      prevClientX = e.clientX
      prevClientY = e.clientY
      updateNdc(e)
      raycaster.setFromCamera(ndc, camera)

      const faceTargets: THREE.Object3D[] = []
      if (meshA) faceTargets.push(meshA)
      if (meshB && meshB.visible) faceTargets.push(meshB)
      const faceHits = raycaster.intersectObjects(faceTargets, false)

      if (currentTool === 'knife') {
        dragPlane.setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()).negate(),
          jellyRoot.position
        )
        raycaster.ray.intersectPlane(dragPlane, knifeStartWorld)
        bladeMat.opacity = 0.9
        dom.setPointerCapture(e.pointerId)
        return
      }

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
        draggingFace = true
        const hitPt = faceHits[0].point
        lastDragWorld.copy(hitPt)
        grabLocalCenter.copy(hitPt).sub(jellyRoot.position)
        dragPlane.setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()).negate(),
          hitPt
        )
        exciteJellyRipple(grabLocalCenter, new THREE.Vector3(0, -0.02, -0.085), 0.55)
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
        if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          const pos = bladeGeo.attributes.position as THREE.BufferAttribute
          pos.setXYZ(0, knifeStartWorld.x, knifeStartWorld.y, knifeStartWorld.z)
          pos.setXYZ(1, tmpHit.x, tmpHit.y, tmpHit.z)
          pos.needsUpdate = true
        }
        return
      }

      if (currentTool === 'torch' && torchActive) {
        const targets: THREE.Object3D[] = []
        if (meshA) targets.push(meshA)
        if (meshB && meshB.visible) targets.push(meshB)
        const hits = raycaster.intersectObjects(targets, false)
        if (hits.length > 0) {
          torchWorldPos.copy(hits[0].point)
        } else if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          torchWorldPos.copy(tmpHit)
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
        // Full 360° orbit now possible because the head is a 100% solid full cranium!
        camBase.az -= dx * 0.006
        camBase.el = Math.max(0.05, Math.min(0.75, camBase.el + dy * 0.0045))
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (currentTool === 'knife' && isDown) {
        raycaster.setFromCamera(ndc, camera)
        if (raycaster.ray.intersectPlane(dragPlane, tmpHit)) {
          performSlice(knifeStartWorld, tmpHit)
        }
        bladeMat.opacity = 0
      }
      isDown = false
      draggingFace = false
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
          b.mat.attenuationColor.setHex(hex)
          b.mat.emissive.setHex(hex).multiplyScalar(0.08)
          ;(b.shadow.material as THREE.MeshBasicMaterial).color.setHex(hex)
        })
      },
      pourBears: () => {
        const pal = FLAVOR_PALETTES[currentFlavor]
        for (let i = 0; i < 5; i++) {
          if (bears.length >= 28) {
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
        splitDist = 0
        splitVel = 0
        healTimer = 0
        clipPlaneA.constant = 100
        clipPlaneB.constant = 100
        if (meshB) meshB.visible = false
        if (stencilGroupA) stencilGroupA.visible = false
        if (stencilGroupB) stencilGroupB.visible = false
        capMeshA.visible = false
        capMeshB.visible = false
        halfAGroup.position.set(0, 0, 0)
        halfBGroup.position.set(0, 0, 0)
        setSlicedState(false)
        setSliceCount(0)
        setHeatPct(0)
        if (dispPos && velPos && heatArr) {
          dispPos.fill(0)
          velPos.fill(0)
          heatArr.fill(0)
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

    let animId = 0
    const clock = new THREE.Clock()
    let uiTick = 0

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min(0.033, clock.getDelta())
      const t = clock.elapsedTime
      shaderUniforms.uTime.value = t

      camCur.az += (camBase.az - camCur.az) * 0.08
      camCur.el += (camBase.el - camCur.el) * 0.08
      updateCamera()

      // Gentle vertical float (pause rotation while sliced so stencil caps align 100% flush!)
      const rootY = 0.28 + Math.sin(t * 1.55) * 0.04
      jellyRoot.position.y = rootY
      shaderUniforms.uRootY.value = rootY
      if (splitDist < 0.004 && healTimer <= 0) {
        jellyRoot.rotation.y += (Math.sin(t * 0.45) * 0.14 - jellyRoot.rotation.y) * 0.08
      } else {
        jellyRoot.rotation.y += (0 - jellyRoot.rotation.y) * 0.18
      }

      // 1. Update solid 3D slice separation + stencil caps + magnetic healing
      if (healTimer > 0) {
        healTimer -= dt
        splitDist += splitVel
        splitVel *= 0.89
        splitDist = Math.min(0.75, Math.max(0, splitDist))
        halfAGroup.position.copy(cutNormal).multiplyScalar(splitDist)
        halfBGroup.position.copy(cutNormal).multiplyScalar(-splitDist)
        syncClipPlanesAndCaps()
      } else if (splitDist > 0.004 || Math.abs(splitVel) > 0.002) {
        const pull = -splitDist * 0.072
        splitVel = (splitVel + pull) * 0.84
        splitDist += splitVel
        if (splitDist <= 0.003) {
          splitDist = 0
          splitVel = 0
          halfAGroup.position.set(0, 0, 0)
          halfBGroup.position.set(0, 0, 0)
          clipPlaneA.constant = 100
          clipPlaneB.constant = 100
          if (meshB) meshB.visible = false
          if (stencilGroupA) stencilGroupA.visible = false
          if (stencilGroupB) stencilGroupB.visible = false
          capMeshA.visible = false
          capMeshB.visible = false
          setSlicedState(false)
          exciteJellyRipple(new THREE.Vector3(0, 0, 0.2), new THREE.Vector3(0, 0.09, 0.05), 1.45)
        } else {
          halfAGroup.position.copy(cutNormal).multiplyScalar(splitDist)
          halfBGroup.position.copy(cutNormal).multiplyScalar(-splitDist)
          syncClipPlanesAndCaps()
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

        if (basePos && heatArr && velPos) {
          const localTorch = torchWorldPos.clone().sub(jellyRoot.position)
          const n = heatArr.length
          for (let i = 0; i < n; i++) {
            const dx = basePos[i * 3] - localTorch.x
            const dy = basePos[i * 3 + 1] - localTorch.y
            const dz = basePos[i * 3 + 2] - localTorch.z
            const dSq = dx * dx + dy * dy + dz * dz
            if (dSq < 0.45) {
              const w = Math.exp(-dSq * 6.0)
              heatArr[i] = Math.min(1.0, heatArr[i] + w * dt * 1.45)
              velPos[i * 3 + 1] -= w * 0.0085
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
              torchWorldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.12, -0.05, 0.05)),
              pal[Math.floor(Math.random() * pal.length)],
              false
            )
          }
        }
      }

      // 3. Soft-body vertex spring integration
      if (jellyGeo && basePos && dispPos && velPos && heatArr) {
        const posAttr = jellyGeo.attributes.position as THREE.BufferAttribute
        const arr = posAttr.array as Float32Array
        const heatAttr = jellyGeo.attributes.aHeat as THREE.BufferAttribute
        const n = heatArr.length
        let maxHeat = 0
        let activeMotion = false

        const kSpring = 0.092
        const damping = 0.87

        for (let i = 0; i < n; i++) {
          const i3 = i * 3
          if (heatArr[i] > 0.001) {
            heatArr[i] = Math.max(0, heatArr[i] - dt * 0.12)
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

          const mag = Math.hypot(dispPos[i3], dispPos[i3 + 1], dispPos[i3 + 2])
          if (mag > 0.45) {
            const s = 0.45 / mag
            dispPos[i3] *= s
            dispPos[i3 + 1] *= s
            dispPos[i3 + 2] *= s
          }
          if (mag > 0.0008 || Math.abs(velPos[i3]) > 0.0005) activeMotion = true

          arr[i3] = basePos[i3] + dispPos[i3]
          arr[i3 + 1] = basePos[i3 + 1] + dispPos[i3 + 1]
          arr[i3 + 2] = basePos[i3 + 2] + dispPos[i3 + 2]
        }

        if (activeMotion) {
          posAttr.needsUpdate = true
          heatAttr.needsUpdate = true
          jellyGeo.computeVertexNormals()
        }

        uiTick += dt
        if (uiTick > 0.15) {
          uiTick = 0
          setHeatPct(Math.round(maxHeat * 100))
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
          const d = Math.hypot(dx, dz)
          const minD = 0.56
          if (d > 0.001 && d < minD) {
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
        const sScale = Math.max(0.45, 1 - heightLift * 0.28)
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
          ;(d.mesh.material as THREE.Material).dispose()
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
    animate()

    return () => {
      isDisposed = true
      cancelAnimationFrame(animId)
      ro.disconnect()
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointercancel', onPointerUp)
      jellyGeo?.dispose()
      jellyMatA.dispose()
      jellyMatB.dispose()
      capPlaneGeo.dispose()
      capMatA.dispose()
      capMatB.dispose()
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
            ? 'Reconstructed as a watertight solid 3D head—drag & stretch it, slice open a solid 6-layer rainbow cross-section, sear it with a torch, or orbit 360° & toss gummy bears.'
            : '自动补全为实心 360° 完整头雕：支持揉捏拉伸、挥刀切开实心六层彩虹断面、火焰炙烤融化，还可 360° 环绕观察并抛掷四周的彩虹软糖小熊。'}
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
          <span>CUTS · {sliceCount}</span>
          {heatPct > 3 && (
            <>
              <span className="text-slate-300">|</span>
              <span className="text-orange-600 font-semibold">HEAT · {heatPct}%</span>
            </>
          )}
          {slicedState && (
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
