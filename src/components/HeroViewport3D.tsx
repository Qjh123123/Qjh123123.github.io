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
}

// Smooth Gaussian helper for anatomical facial region weights
function gauss2D(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  const dx = (x - cx) / sx
  const dy = (y - cy) / sy
  return Math.exp(-0.5 * (dx * dx + dy * dy))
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

  // Displacement scale proportional to mesh raw size so amplitudes stay subtle & sculptural
  const amp = normDiv

  for (let i = 0; i < count; i++) {
    const x = basePos[i * 3]
    const y = basePos[i * 3 + 1]
    const z = basePos[i * 3 + 2]

    // Normalized face coordinates matching our Python landmark scan:
    //   brows: y ~ +0.09..+0.19, |x| ~ 0.06..0.24
    //   eyes:  y ~ +0.02..+0.09, |x| ~ 0.08..0.21
    //   cheeks:y ~ -0.14..+0.02, |x| ~ 0.12..0.28
    //   mouth: y ~ -0.27..-0.17, |x| ~ 0.00..0.18
    const nx = (x - vCenter.x) / normDiv
    const ny = (y - vCenter.y) / normDiv
    const nz = (z - vCenter.z) / normDiv

    // Only deform front-facing facial regions (avoid moving back/ears)
    const frontMask = Math.max(0, Math.min(1, (nz - 0.04) / 0.16))
    if (frontMask <= 0.001) continue

    const signX = nx >= 0 ? 1 : -1

    // 1. Subtle Confident Smile: mouth corners lift & widen slightly, upper cheeks softly puff
    const wCornerL = gauss2D(nx, ny, -0.12, -0.22, 0.075, 0.055)
    const wCornerR = gauss2D(nx, ny, 0.12, -0.22, 0.075, 0.055)
    const wCorner = Math.max(wCornerL, wCornerR) * frontMask
    const wCheekL = gauss2D(nx, ny, -0.17, -0.07, 0.09, 0.075)
    const wCheekR = gauss2D(nx, ny, 0.17, -0.07, 0.09, 0.075)
    const wCheek = Math.max(wCheekL, wCheekR) * frontMask

    smileDelta[i * 3] = signX * wCorner * 0.014 * amp
    smileDelta[i * 3 + 1] = (wCorner * 0.024 + wCheek * 0.011) * amp
    smileDelta[i * 3 + 2] = (-wCorner * 0.012 + wCheek * 0.012) * amp

    // 2. Curious Brow Raise: left & right brow ridges lift smoothly
    const wBrowL = gauss2D(nx, ny, -0.13, 0.12, 0.095, 0.055)
    const wBrowR = gauss2D(nx, ny, 0.13, 0.12, 0.095, 0.055)
    const wBrow = Math.max(wBrowL, wBrowR) * frontMask
    browDelta[i * 3 + 1] = wBrow * 0.022 * amp
    browDelta[i * 3 + 2] = wBrow * 0.008 * amp

    // 3. Subtle Thoughtful Pucker / Purse (RigX signature micro-expression)
    const wLips = gauss2D(nx, ny, 0.0, -0.225, 0.11, 0.055) * frontMask
    puckerDelta[i * 3] = -nx * wLips * 0.12 * amp
    puckerDelta[i * 3 + 1] = wLips * 0.004 * amp
    puckerDelta[i * 3 + 2] = wLips * 0.024 * amp

    // 4. Gentle Blink / Eye-Squint: upper eyelids dip slightly
    const wEyeL = gauss2D(nx, ny, -0.14, 0.065, 0.065, 0.032)
    const wEyeR = gauss2D(nx, ny, 0.14, 0.065, 0.065, 0.032)
    const wEye = Math.max(wEyeL, wEyeR) * frontMask
    blinkDelta[i * 3 + 1] = -wEye * 0.015 * amp
    blinkDelta[i * 3 + 2] = wEye * 0.005 * amp
  }

  return { geometry, basePos, smileDelta, browDelta, puckerDelta, blinkDelta }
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.28
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100)
    camera.position.set(0, 0.04, 5.45)
    camera.lookAt(0, 0.0, 0)

    // =========================================================================
    // RIGX-INSPIRED SCULPTURAL STUDIO PMREM DOME (NO CRUSHED BLACK VOIDS!)
    // Broad luminous cool-steel softboxes so every facial plane reads clearly
    // =========================================================================
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    pmremGenerator.compileEquirectangularShader()

    const envScene = new THREE.Scene()
    // Mid-dark cool studio dome base (rich depth without crushing facial planes)
    envScene.background = new THREE.Color(0x0d1522)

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

    // Large upper-front beauty dish illuminating forehead, nose bridge, cheekbones & lips
    addSoftbox(7.0, 4.8, 0xd8eeff, 1.2, [0.4, 3.2, 5.8])
    // Soft frontal fill card directly in front so front-facing skin planes stay sculpted & readable
    addSoftbox(6.0, 5.5, 0x5d88b3, 0.56, [0, 0.2, 6.8])
    // Left icy-cyan wraparound softbox
    addSoftbox(5.5, 9.0, 0x7bd4ff, 1.9, [-5.4, 0.6, 0.5])
    // Right cool-blue wraparound softbox
    addSoftbox(5.5, 9.0, 0x62b7f7, 2.0, [5.4, 0.8, 0.7])
    // Overhead cool-white specular crown strip
    addSoftbox(6.0, 3.2, 0xe8f6ff, 1.4, [0, 6.2, 0.8])
    // Gentle chin/neck upward bounce
    addSoftbox(7.0, 5.0, 0x2d5074, 0.75, [0, -5.2, 2.5])

    const envRT = pmremGenerator.fromScene(envScene, 0.06)
    scene.environment = envRT.texture

    // Direct sculptural studio lights (balanced key + fill + strong icy-blue dual rims)
    const hemi = new THREE.HemisphereLight(0xb2d8fa, 0x162940, 0.58)
    scene.add(hemi)

    const frontKey = new THREE.DirectionalLight(0xeaf5ff, 1.45)
    frontKey.position.set(1.4, 2.2, 4.8)
    scene.add(frontKey)

    const softFill = new THREE.DirectionalLight(0x7cb6e6, 0.65)
    softFill.position.set(-2.6, 0.4, 4.0)
    scene.add(softFill)

    const leftRim = new THREE.SpotLight(0x6bd0ff, 26, 18, Math.PI * 0.42, 0.75, 1.3)
    leftRim.position.set(-3.6, 1.0, -1.2)
    scene.add(leftRim)

    const rightRim = new THREE.SpotLight(0x4ea8f5, 28, 18, Math.PI * 0.42, 0.75, 1.3)
    rightRim.position.set(3.6, 1.1, -1.0)
    scene.add(rightRim)

    // Subtle pointer-following sheen light
    const pointerLight = new THREE.PointLight(0xa3dcff, 3.8, 12, 1.6)
    pointerLight.position.set(0.4, 0.4, 3.8)
    scene.add(pointerLight)

    // =========================================================================
    // SCULPTURAL SATIN GUNMETAL / DARK TITANIUM MATERIAL (RIGX LOOK)
    // Moody charcoal-steel tone with crisp specular planes & icy-blue edge rim
    // =========================================================================
    const satinTitaniumMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x253445),
      metalness: 0.76,
      roughness: 0.28,
      clearcoat: 0.5,
      clearcoatRoughness: 0.22,
      reflectivity: 0.92,
      envMapIntensity: 1.38,
      side: THREE.DoubleSide,
    })

    // Subtle icy-blue Fresnel edge lift via onBeforeCompile so facial silhouette glows softly
    satinTitaniumMat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - clamp(abs(dot(normalize(normal), viewDir)), 0.0, 1.0), 2.8);
        gl_FragColor.rgb += vec3(0.24, 0.62, 0.92) * fresnel * 0.48;
        #include <dithering_fragment>
        `
      )
    }

    // Pivot group controlled by mouse gaze & subtle breathing
    const pivot = new THREE.Group()
    scene.add(pivot)

    // Measured from face-scan.glb midline profile:
    // Chin (z=+0.37) projects ahead of forehead (z=+0.18) by ~19 deg.
    // Pitching the inner mesh forward (+0.32 rad = +18.3 deg) aligns the face
    // DEAD STRAIGHT when mouse is centered, so moving mouse DOWN looks DOWN!
    const BASE_PITCH_X = 0.32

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

      // Apply neutral pitch calibration inside wrapper so pivot (0,0) = dead-straight gaze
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
          m.material = satinTitaniumMat

          // Compute mesh-local bounds for accurate anatomical deformation
          m.geometry.computeBoundingBox()
          const mb = m.geometry.boundingBox!
          const mc = mb.getCenter(new THREE.Vector3())
          const ms = mb.getSize(new THREE.Vector3())
          const mMax = Math.max(ms.x, ms.y, ms.z) || 1
          morphMeshes.push(buildProceduralMorphs(m.geometry, mc, mMax))
        }
      })
    })

    // Resize observer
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

    // Smooth global window cursor gaze tracking
    // Right-handed Three.js (+Y up, +Z toward camera):
    //   cursor RIGHT (nx > 0) -> pivot.rotation.y > 0 (turn right)
    //   cursor DOWN  (ny > 0) -> pivot.rotation.x > 0 (tilt chin down, look down!)
    //   cursor UP    (ny < 0) -> pivot.rotation.x < 0 (tilt chin up, look up!)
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
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    // Smooth bell pulse helper for autonomous micro-expressions
    const pulse = (phase: number, center: number, width: number): number => {
      const d = (phase - center) / width
      if (Math.abs(d) >= 1) return 0
      return 0.5 * (1 + Math.cos(Math.PI * d))
    }

    let animId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Smooth cursor gaze follow + subtle organic idle micro-drift
      const idleY = Math.sin(t * 0.42) * 0.055
      const idleX = Math.sin(t * 0.31) * 0.025
      const targetY = (pointer.active ? pointer.nx * 0.44 : 0) + idleY
      const targetX = (pointer.active ? pointer.ny * 0.28 : 0) + idleX

      pointer.rotY += (targetY - pointer.rotY) * 0.075
      pointer.rotX += (targetX - pointer.rotX) * 0.075

      pivot.rotation.y = Math.max(-0.55, Math.min(0.55, pointer.rotY))
      pivot.rotation.x = Math.max(-0.32, Math.min(0.36, pointer.rotX))
      // Subtle natural roll when looking side-to-side
      pivot.rotation.z = -pointer.rotY * 0.06

      // Calm living breathing float
      if (headWrapper) {
        headWrapper.position.y = Math.sin(t * 1.15) * 0.032
      }

      // Soft roving highlight tracking cursor
      const targetLX = pointer.active ? pointer.nx * 2.4 : Math.cos(t * 0.55) * 1.6
      const targetLY = pointer.active ? -pointer.ny * 1.8 + 0.5 : Math.sin(t * 0.45) * 0.8 + 0.5
      pointerLight.position.x += (targetLX - pointerLight.position.x) * 0.06
      pointerLight.position.y += (targetLY - pointerLight.position.y) * 0.06

      // Autonomous periodic facial micro-expressions (14s expression cycle + ~4.8s blink)
      const exprCycle = t % 14.0
      const wSmile = pulse(exprCycle, 3.2, 2.2) * 0.9
      const wBrow = pulse(exprCycle, 7.6, 1.8) * 0.85
      const wPucker = pulse(exprCycle, 11.4, 1.9) * 0.8
      const blinkCycle = t % 4.8
      const wBlink = pulse(blinkCycle, 4.3, 0.18)

      const hasDeform = wSmile + wBrow + wPucker + wBlink > 0.002
      if (morphMeshes.length > 0 && (hasDeform || t < 0.2)) {
        for (const md of morphMeshes) {
          const posAttr = md.geometry.attributes.position as THREE.BufferAttribute
          const arr = posAttr.array as Float32Array
          const base = md.basePos
          const sm = md.smileDelta
          const br = md.browDelta
          const pk = md.puckerDelta
          const bl = md.blinkDelta
          const n = arr.length
          for (let i = 0; i < n; i++) {
            arr[i] = base[i] + sm[i] * wSmile + br[i] * wBrow + pk[i] * wPucker + bl[i] * wBlink
          }
          posAttr.needsUpdate = true
          md.geometry.computeVertexNormals()
        }
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      isDisposed = true
      cancelAnimationFrame(animId)
      ro.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      morphMeshes.forEach((md) => md.geometry.dispose())
      satinTitaniumMat.dispose()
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
