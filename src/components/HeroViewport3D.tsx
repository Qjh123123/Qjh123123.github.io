import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

interface HeroViewport3DProps {
  className?: string
}

interface MorphData {
  geometry: THREE.BufferGeometry
  basePos: Float32Array
  smileDelta: Float32Array
  browDelta: Float32Array
  puckerDelta: Float32Array
  blinkDelta: Float32Array
  activeIndices: Int32Array
}

// Smooth Gaussian helper for anatomical facial region weights
function gauss2D(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  const dx = (x - cx) / sx
  const dy = (y - cy) / sy
  return Math.exp(-0.5 * (dx * dx + dy * dy))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Smooth 3D geometric feather tailored to the cleaned full-crown MH head mesh.
 * Preserves the full rounded hair crown, ears, and sculpted facial features,
 * while softly dissolving the bottom neck edge and back-of-head scan boundary
 * into the dark #05070a studio void.
 */
function attachGeometricEdgeFeather(
  geometry: THREE.BufferGeometry,
  vCenter: THREE.Vector3,
  normDiv: number
) {
  const posAttr = geometry.attributes.position as THREE.BufferAttribute
  const count = posAttr.count
  const fade = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const nx = (posAttr.getX(i) - vCenter.x) / normDiv
    const ny = (posAttr.getY(i) - vCenter.y) / normDiv
    const nz = (posAttr.getZ(i) - vCenter.z) / normDiv

    // 1. Preserve full rounded hair crown; gently soften extreme top-back fringe
    const topFade = 1.0 - smoothstep(0.39, 0.50, ny) * 0.55

    // 2. Smooth RigX-style bottom neck/jaw fade into obsidian void
    const bottomFade = smoothstep(-0.49, -0.32, ny)

    // 3. Soft dissolve on the open back-of-head perimeter behind ears (z < -0.04)
    const depthFade = smoothstep(-0.34, -0.02, nz)

    // 4. Gently feather far lateral outer perimeter for a liquid-smooth silhouette
    const sideFade = 1.0 - smoothstep(0.32, 0.43, Math.abs(nx)) * 0.72

    fade[i] = topFade * bottomFade * depthFade * sideFade
  }

  geometry.setAttribute('aEdgeFade', new THREE.BufferAttribute(fade, 1))
}

function buildProceduralMorphs(
  geometry: THREE.BufferGeometry,
  vCenter: THREE.Vector3,
  normDiv: number
): MorphData {
  const posAttr = geometry.attributes.position as THREE.BufferAttribute
  const count = posAttr.count
  const basePos = new Float32Array(posAttr.array.length)
  basePos.set(posAttr.array as Float32Array)

  const smileDelta = new Float32Array(count * 3)
  const browDelta = new Float32Array(count * 3)
  const puckerDelta = new Float32Array(count * 3)
  const blinkDelta = new Float32Array(count * 3)

  const amp = normDiv

  for (let i = 0; i < count; i++) {
    const x = basePos[i * 3]
    const y = basePos[i * 3 + 1]
    const z = basePos[i * 3 + 2]

    const nx = (x - vCenter.x) / normDiv
    const ny = (y - vCenter.y) / normDiv
    const nz = (z - vCenter.z) / normDiv

    const frontMask = Math.max(0, Math.min(1, (nz - 0.04) / 0.16))
    if (frontMask <= 0.001) continue

    const signX = nx >= 0 ? 1 : -1

    // 1. Subtle Confident Smile (calibrated to MH head landmark heights)
    const wCornerL = gauss2D(nx, ny, -0.115, -0.185, 0.072, 0.052)
    const wCornerR = gauss2D(nx, ny, 0.115, -0.185, 0.072, 0.052)
    const wCorner = Math.max(wCornerL, wCornerR) * frontMask
    const wCheekL = gauss2D(nx, ny, -0.16, -0.04, 0.088, 0.072)
    const wCheekR = gauss2D(nx, ny, 0.16, -0.04, 0.088, 0.072)
    const wCheek = Math.max(wCheekL, wCheekR) * frontMask

    smileDelta[i * 3] = signX * wCorner * 0.014 * amp
    smileDelta[i * 3 + 1] = (wCorner * 0.024 + wCheek * 0.011) * amp
    smileDelta[i * 3 + 2] = (-wCorner * 0.012 + wCheek * 0.012) * amp

    // 2. Curious Brow Raise
    const wBrowL = gauss2D(nx, ny, -0.125, 0.145, 0.09, 0.052)
    const wBrowR = gauss2D(nx, ny, 0.125, 0.145, 0.09, 0.052)
    const wBrow = Math.max(wBrowL, wBrowR) * frontMask
    browDelta[i * 3 + 1] = wBrow * 0.022 * amp
    browDelta[i * 3 + 2] = wBrow * 0.008 * amp

    // 3. Subtle Thoughtful Pucker / Purse
    const wLips = gauss2D(nx, ny, 0.0, -0.19, 0.105, 0.052) * frontMask
    puckerDelta[i * 3] = -nx * wLips * 0.12 * amp
    puckerDelta[i * 3 + 1] = wLips * 0.004 * amp
    puckerDelta[i * 3 + 2] = wLips * 0.024 * amp

    // 4. Gentle Micro-Blink / Squint
    const wEyeL = gauss2D(nx, ny, -0.13, 0.085, 0.062, 0.03)
    const wEyeR = gauss2D(nx, ny, 0.13, 0.085, 0.062, 0.03)
    const wEye = Math.max(wEyeL, wEyeR) * frontMask
    blinkDelta[i * 3 + 1] = -wEye * 0.015 * amp
    blinkDelta[i * 3 + 2] = wEye * 0.005 * amp
  }

  const activeIdxList: number[] = []
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    if (
      Math.abs(smileDelta[i3]) +
        Math.abs(smileDelta[i3 + 1]) +
        Math.abs(smileDelta[i3 + 2]) +
        Math.abs(browDelta[i3 + 1]) +
        Math.abs(puckerDelta[i3]) +
        Math.abs(puckerDelta[i3 + 2]) +
        Math.abs(blinkDelta[i3 + 1]) >
      1e-6
    ) {
      activeIdxList.push(i)
    }
  }

  return {
    geometry,
    basePos,
    smileDelta,
    browDelta,
    puckerDelta,
    blinkDelta,
    activeIndices: new Int32Array(activeIdxList),
  }
}

export const HeroViewport3D: React.FC<HeroViewport3DProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [webglError, setWebglError] = useState(false)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglError(true)
      return
    }

    const width = container.clientWidth || 720
    const height = container.clientHeight || 560
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.22
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 100)
    camera.position.set(0, 0.04, 5.55)
    camera.lookAt(0, 0.0, 0)

    // =========================================================================
    // RIGX BALANCED DARK-OBSIDIAN STUDIO PMREM DOME
    // Deep charcoal shadow pockets merge naturally into #05070a while broad
    // cool-silver & icy-blue studio softboxes sculpt every facial plane crisply.
    // =========================================================================
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    pmremGenerator.compileEquirectangularShader()

    const envScene = new THREE.Scene()
    envScene.background = new THREE.Color(0x09101a)

    const addSoftbox = (
      w: number,
      h: number,
      colorHex: number,
      intensity: number,
      pos: [number, number, number]
    ) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(colorHex).multiplyScalar(intensity),
          side: THREE.DoubleSide,
        })
      )
      m.position.set(pos[0], pos[1], pos[2])
      m.lookAt(0, 0, 0)
      envScene.add(m)
    }

    // Upper-front sculpted cool-silver key softbox (carves brow, nose bridge, cheekbones & lips)
    addSoftbox(6.0, 4.4, 0xdfeffc, 1.42, [1.1, 3.1, 5.6])
    // Subtle neutral-cool front fill so eyes, nose sides & cheeks read effortlessly without looking bright blue
    addSoftbox(5.6, 5.0, 0x567799, 0.56, [-0.4, 0.3, 6.8])
    // Left icy-cyan studio rim softbox
    addSoftbox(4.6, 8.8, 0x74ceff, 2.05, [-5.4, 0.5, 0.0])
    // Right cool-blue studio rim softbox
    addSoftbox(4.8, 8.8, 0x5cb4f5, 2.1, [5.4, 0.6, 0.1])
    // Overhead cool-white specular crown strip
    addSoftbox(5.0, 2.4, 0xd8eefc, 1.25, [0, 6.2, 0.8])
    // Subtle slate under-bounce
    addSoftbox(6.0, 4.2, 0x223d59, 0.65, [0, -5.2, 2.4])

    const envRT = pmremGenerator.fromScene(envScene, 0.06)
    scene.environment = envRT.texture

    // Direct studio lights
    const hemi = new THREE.HemisphereLight(0xaad4f5, 0x0c1522, 0.44)
    scene.add(hemi)

    const frontKey = new THREE.DirectionalLight(0xeef6ff, 1.52)
    frontKey.position.set(1.5, 2.3, 4.5)
    scene.add(frontKey)

    const softFill = new THREE.DirectionalLight(0x739fc7, 0.52)
    softFill.position.set(-2.5, 0.3, 4.0)
    scene.add(softFill)

    const leftRim = new THREE.SpotLight(0x69cdff, 23, 18, Math.PI * 0.4, 0.78, 1.35)
    leftRim.position.set(-3.7, 0.9, -1.3)
    scene.add(leftRim)

    const rightRim = new THREE.SpotLight(0x4ba4f2, 25, 18, Math.PI * 0.4, 0.78, 1.35)
    rightRim.position.set(3.7, 1.0, -1.1)
    scene.add(rightRim)

    const pointerLight = new THREE.PointLight(0x9ad8ff, 3.5, 11, 1.65)
    pointerLight.position.set(0.5, 0.4, 3.6)
    scene.add(pointerLight)

    // Load real high-res normal map exported from MH.blend (glTF UVs require flipY = false & linear colorSpace)
    const texLoader = new THREE.TextureLoader()
    const normalTex = texLoader.load('./assets/face-normal.webp')
    normalTex.flipY = false
    normalTex.colorSpace = THREE.NoColorSpace

    // =========================================================================
    // RIGX DARK CHARCOAL-TITANIUM SHADER + REAL MICRO-DETAIL NORMAL MAP
    // =========================================================================
    const obsidianSculptMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x1d2734),
      metalness: 0.78,
      roughness: 0.28,
      clearcoat: 0.52,
      clearcoatRoughness: 0.20,
      reflectivity: 0.92,
      envMapIntensity: 1.38,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.15, 1.15),
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
    })

    obsidianSculptMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `
          #include <common>
          attribute float aEdgeFade;
          varying float vEdgeFade;
          `
        )
        .replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          vEdgeFade = aEdgeFade;
          `
        )

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `
          #include <common>
          varying float vEdgeFade;
          `
        )
        .replace(
          '#include <dithering_fragment>',
          `
          vec3 viewDir = normalize(vViewPosition);
          vec3 nNorm = normalize(normal);
          float ndotv = clamp(abs(dot(nNorm, viewDir)), 0.0, 1.0);

          // Delicate RigX ice-blue grazing rim — suppressed on ragged outer perimeter
          float fresnel = pow(1.0 - ndotv, 3.0);
          float rimMask = smoothstep(0.25, 0.85, vEdgeFade);
          gl_FragColor.rgb += vec3(0.22, 0.58, 0.88) * fresnel * 0.46 * rimMask;

          // Smoothly melt outer scan perimeter into the dark #05070a studio void
          vec3 voidColor = vec3(0.0196, 0.0275, 0.0392);
          float colorBlend = smoothstep(0.06, 0.78, vEdgeFade);
          gl_FragColor.rgb = mix(voidColor, gl_FragColor.rgb, colorBlend);

          // Feather alpha cleanly at outer perimeter (zero hard cutout edge)
          gl_FragColor.a = smoothstep(0.02, 0.52, vEdgeFade);
          #include <dithering_fragment>
          `
        )
    }

    const pivot = new THREE.Group()
    scene.add(pivot)

    // Calibrated rest pitch (+16.0 deg) measured from MH.blend midline profile so center gaze looks dead straight
    const BASE_PITCH_X = 0.28

    const morphMeshes: MorphData[] = []
    let headWrapper: THREE.Group | null = null
    let isDisposed = false

    const loader = new GLTFLoader()
    loader.load('./assets/face-scan.glb', (gltf) => {
      if (isDisposed) return
      const root = gltf.scene
      const box = new THREE.Box3().setFromObject(root)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z)
      const normScale = maxDim > 0 ? 2.48 / maxDim : 1

      root.position.sub(center)
      root.scale.setScalar(normScale)

      const calibratedInner = new THREE.Group()
      calibratedInner.add(root)
      calibratedInner.rotation.x = BASE_PITCH_X

      const wrapper = new THREE.Group()
      wrapper.add(calibratedInner)
      pivot.add(wrapper)
      headWrapper = wrapper

      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh
          m.geometry.computeVertexNormals()
          m.geometry.computeBoundingBox()
          const mb = m.geometry.boundingBox!
          const mc = mb.getCenter(new THREE.Vector3())
          const ms = mb.getSize(new THREE.Vector3())
          const mMax = Math.max(ms.x, ms.y, ms.z) || 1

          attachGeometricEdgeFeather(m.geometry, mc, mMax)
          m.material = obsidianSculptMat

          morphMeshes.push(buildProceduralMorphs(m.geometry, mc, mMax))
        }
      })
    })

    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      if (w <= 0 || h <= 0) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)

    const pointer = {
      nx: 0,
      ny: 0,
      active: false,
      rotY: 0,
      rotX: 0,
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const cx = rect.left + rect.width * 0.5
      const cy = rect.top + rect.height * 0.5
      pointer.nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.48)))
      pointer.ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.48)))
      pointer.active = true
    }
    const resetPointerGaze = () => {
      pointer.nx = 0
      pointer.ny = 0
      pointer.active = false
    }
    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) resetPointerGaze()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', resetPointerGaze)
    window.addEventListener('mouseout', onMouseOut)
    window.addEventListener('blur', resetPointerGaze)

    const pulse = (phase: number, center: number, width: number): number => {
      const d = (phase - center) / width
      if (Math.abs(d) >= 1) return 0
      return 0.5 * (1 + Math.cos(Math.PI * d))
    }

    let animId = 0
    let isHeroVisible = true
    let isTabVisible = !document.hidden
    let isLoopRunning = false
    let morphFrame = 0
    let wasDeforming = false
    const clock = new THREE.Clock()

    const startLoop = () => {
      if (isDisposed || isLoopRunning || !isHeroVisible || !isTabVisible) return
      isLoopRunning = true
      animId = requestAnimationFrame(animate)
    }

    const stopLoop = () => {
      if (!isLoopRunning) return
      isLoopRunning = false
      cancelAnimationFrame(animId)
    }

    const io = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? false
        if (isHeroVisible) startLoop()
        else stopLoop()
      },
      { rootMargin: '80px 0px' }
    )
    io.observe(container)

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden
      if (isTabVisible) startLoop()
      else stopLoop()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    const animate = () => {
      if (!isLoopRunning || isDisposed) return
      animId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      const idleY = Math.sin(t * 0.42) * 0.05
      const idleX = Math.sin(t * 0.31) * 0.022
      const targetY = (pointer.active ? pointer.nx * 0.42 : 0) + idleY
      const targetX = (pointer.active ? pointer.ny * 0.27 : 0) + idleX

      pointer.rotY += (targetY - pointer.rotY) * 0.075
      pointer.rotX += (targetX - pointer.rotX) * 0.075

      pivot.rotation.y = Math.max(-0.52, Math.min(0.52, pointer.rotY))
      pivot.rotation.x = Math.max(-0.30, Math.min(0.35, pointer.rotX))
      pivot.rotation.z = -pointer.rotY * 0.055

      if (headWrapper) {
        headWrapper.position.y = Math.sin(t * 1.15) * 0.028
      }

      const targetLX = pointer.active ? pointer.nx * 2.3 : Math.cos(t * 0.55) * 1.5
      const targetLY = pointer.active ? -pointer.ny * 1.6 + 0.45 : Math.sin(t * 0.45) * 0.7 + 0.45
      pointerLight.position.x += (targetLX - pointerLight.position.x) * 0.06
      pointerLight.position.y += (targetLY - pointerLight.position.y) * 0.06

      // Autonomous periodic facial micro-expressions (sparse active vertices only!)
      const exprCycle = t % 14.0
      const wSmile = pulse(exprCycle, 3.2, 2.2) * 0.9
      const wBrow = pulse(exprCycle, 7.6, 1.8) * 0.85
      const wPucker = pulse(exprCycle, 11.4, 1.9) * 0.8
      const blinkCycle = t % 4.8
      const wBlink = pulse(blinkCycle, 4.3, 0.18)

      const hasDeform = wSmile + wBrow + wPucker + wBlink > 0.002
      if (morphMeshes.length > 0 && (hasDeform || wasDeforming)) {
        wasDeforming = hasDeform
        morphFrame++
        for (const md of morphMeshes) {
          const posAttr = md.geometry.attributes.position as THREE.BufferAttribute
          const arr = posAttr.array as Float32Array
          const base = md.basePos
          const sm = md.smileDelta
          const br = md.browDelta
          const pk = md.puckerDelta
          const bl = md.blinkDelta
          const idxs = md.activeIndices
          for (let k = 0; k < idxs.length; k++) {
            const i3 = idxs[k] * 3
            arr[i3] = base[i3] + sm[i3] * wSmile + br[i3] * wBrow + pk[i3] * wPucker + bl[i3] * wBlink
            arr[i3 + 1] =
              base[i3 + 1] +
              sm[i3 + 1] * wSmile +
              br[i3 + 1] * wBrow +
              pk[i3 + 1] * wPucker +
              bl[i3 + 1] * wBlink
            arr[i3 + 2] =
              base[i3 + 2] +
              sm[i3 + 2] * wSmile +
              br[i3 + 2] * wBrow +
              pk[i3 + 2] * wPucker +
              bl[i3 + 2] * wBlink
          }
          posAttr.needsUpdate = true
          if (!hasDeform || morphFrame % 2 === 0) {
            md.geometry.computeVertexNormals()
          }
        }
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
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('mouseleave', resetPointerGaze)
      window.removeEventListener('mouseout', onMouseOut)
      window.removeEventListener('blur', resetPointerGaze)
      morphMeshes.forEach((md) => md.geometry.dispose())
      normalTex.dispose()
      obsidianSculptMat.dispose()
      envRT.dispose()
      pmremGenerator.dispose()
      renderer.dispose()
    }
  }, [])

  if (webglError) {
    return (
      <div className={`flex items-center justify-center text-xs font-mono text-slate-500 ${className}`}>
        3D Interactive Stage
      </div>
    )
  }

  return (
    <div
      ref={mountRef}
      className={`relative w-full h-full select-none ${className}`}
      aria-label="Interactive 3D Face Sculpture"
    />
  )
}
