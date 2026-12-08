import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Grid3X3, Layers, RotateCcw, Sparkles, Move } from 'lucide-react'
import type { Lang } from '../data/portfolioData'

interface HeroViewport3DProps {
  accentHex: string
  activeProjectTitle: string
  lang: Lang
}

export const HeroViewport3D: React.FC<HeroViewport3DProps> = ({
  accentHex,
  activeProjectTitle,
  lang,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const [wireframe, setWireframe] = useState(false)
  const [showGrid, setShowGrid] = useState(true)
  const [showParticles, setShowParticles] = useState(true)
  const [fps, setFps] = useState(60)
  const [camAngles, setCamAngles] = useState({ az: 38, el: 22 })
  const [isDragging, setIsDragging] = useState(false)
  const [webglError, setWebglError] = useState(false)

  const stateRef = useRef({
    wireframe: false,
    showGrid: true,
    showParticles: true,
    accentColor: new THREE.Color(accentHex),
    targetRotY: 0.65,
    targetRotX: 0.32,
    rotY: 0.65,
    rotX: 0.32,
    isPointerDown: false,
    lastX: 0,
    lastY: 0,
    autoSpin: true,
  })

  useEffect(() => {
    stateRef.current.wireframe = wireframe
  }, [wireframe])

  useEffect(() => {
    stateRef.current.showGrid = showGrid
  }, [showGrid])

  useEffect(() => {
    stateRef.current.showParticles = showParticles
  }, [showParticles])

  useEffect(() => {
    stateRef.current.accentColor = new THREE.Color(accentHex)
  }, [accentHex])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      const k = e.key.toLowerCase()
      if (k === 'w') setWireframe((v) => !v)
      if (k === 'g') setShowGrid((v) => !v)
      if (k === 'p') setShowParticles((v) => !v)
      if (k === 'r') {
        stateRef.current.targetRotY = 0.65
        stateRef.current.targetRotX = 0.32
        stateRef.current.autoSpin = true
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setWebglError(true)
      return
    }

    const width = container.clientWidth || 540
    const height = container.clientHeight || 440
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 0.4, 6.2)

    // Lighting
    const ambient = new THREE.AmbientLight(0xd8e0f0, 0.65)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55)
    keyLight.position.set(5, 6, 5)
    scene.add(keyLight)

    const accentLight = new THREE.PointLight(stateRef.current.accentColor, 4.5, 16)
    accentLight.position.set(-3.2, 2.2, 3.2)
    scene.add(accentLight)

    const rimLight = new THREE.PointLight(0x56ccf2, 2.2, 16)
    rimLight.position.set(3.5, -2.5, -2.5)
    scene.add(rimLight)

    // Root Pivot for orbit
    const pivot = new THREE.Group()
    scene.add(pivot)

    // Central faceted spatial core (represents Real-Time 3D & Gameplay Systems)
    const coreGeo = new THREE.IcosahedronGeometry(1.18, 1)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x161c2b,
      roughness: 0.28,
      metalness: 0.72,
      flatShading: true,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    pivot.add(coreMesh)

    // Glowing edge cage around core
    const edgeGeo = new THREE.EdgesGeometry(coreGeo)
    const edgeMat = new THREE.LineBasicMaterial({
      color: stateRef.current.accentColor,
      transparent: true,
      opacity: 0.85,
    })
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat)
    edgeLines.scale.setScalar(1.015)
    coreMesh.add(edgeLines)

    // Inner glowing octahedron nucleus
    const innerGeo = new THREE.OctahedronGeometry(0.55, 0)
    const innerMat = new THREE.MeshStandardMaterial({
      color: stateRef.current.accentColor,
      emissive: stateRef.current.accentColor,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.4,
      flatShading: true,
    })
    const innerMesh = new THREE.Mesh(innerGeo, innerMat)
    pivot.add(innerMesh)

    // Orbital gyro rings (XR spatial tracking rings)
    const ring1Geo = new THREE.TorusGeometry(1.88, 0.022, 12, 96)
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: stateRef.current.accentColor,
      emissive: stateRef.current.accentColor,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.8,
    })
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat)
    ring1.rotation.x = Math.PI * 0.36
    pivot.add(ring1)

    const ring2Geo = new THREE.TorusGeometry(2.26, 0.014, 12, 96)
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x8ea4d2,
      roughness: 0.35,
      metalness: 0.85,
      transparent: true,
      opacity: 0.65,
    })
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat)
    ring2.rotation.x = -Math.PI * 0.28
    ring2.rotation.y = Math.PI * 0.25
    pivot.add(ring2)

    // 5 orbiting project-domain nodes (VR, Multiplayer, RPG, FPS, 3D/AI)
    const nodeGroup = new THREE.Group()
    pivot.add(nodeGroup)
    const nodeColors = [0xf5a623, 0x56ccf2, 0xff6b8b, 0x00e5ff, 0xa78bfa]
    const nodeMeshes: THREE.Mesh[] = []
    nodeColors.forEach((col, i) => {
      const g =
        i % 2 === 0
          ? new THREE.OctahedronGeometry(0.16, 0)
          : new THREE.BoxGeometry(0.22, 0.22, 0.22)
      const m = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.6,
        flatShading: true,
      })
      const mesh = new THREE.Mesh(g, m)
      const angle = (i / nodeColors.length) * Math.PI * 2
      mesh.position.set(Math.cos(angle) * 2.1, Math.sin(angle * 2) * 0.45, Math.sin(angle) * 2.1)
      nodeGroup.add(mesh)
      nodeMeshes.push(mesh)
    })

    // Engine spatial reference grid
    const grid = new THREE.GridHelper(9, 18, 0x3b4a6b, 0x1a2234)
    grid.position.y = -1.95
    pivot.add(grid)

    // Floating particle field
    const particleCount = 160
    const pPositions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const r = 2.4 + Math.random() * 2.2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pPositions[i * 3 + 1] = r * Math.cos(phi) * 0.72
      pPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3))
    const pMat = new THREE.PointsMaterial({
      color: stateRef.current.accentColor,
      size: 0.045,
      transparent: true,
      opacity: 0.75,
    })
    const particles = new THREE.Points(pGeo, pMat)
    pivot.add(particles)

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

    // Pointer interaction
    const dom = renderer.domElement
    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.isPointerDown = true
      stateRef.current.autoSpin = false
      stateRef.current.lastX = e.clientX
      stateRef.current.lastY = e.clientY
      setIsDragging(true)
      dom.setPointerCapture(e.pointerId)
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.isPointerDown) return
      const dx = e.clientX - stateRef.current.lastX
      const dy = e.clientY - stateRef.current.lastY
      stateRef.current.lastX = e.clientX
      stateRef.current.lastY = e.clientY
      stateRef.current.targetRotY += dx * 0.009
      stateRef.current.targetRotX = Math.max(
        -0.95,
        Math.min(1.05, stateRef.current.targetRotX + dy * 0.007)
      )
    }
    const onPointerUp = (e: PointerEvent) => {
      stateRef.current.isPointerDown = false
      setIsDragging(false)
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId)
      }
    }
    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('pointermove', onPointerMove)
    dom.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('pointercancel', onPointerUp)

    // Render loop
    let animId = 0
    let frames = 0
    let lastFpsTime = performance.now()
    const currentAccent = new THREE.Color(accentHex)
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      if (stateRef.current.autoSpin) {
        stateRef.current.targetRotY += 0.0038
      }
      stateRef.current.rotY += (stateRef.current.targetRotY - stateRef.current.rotY) * 0.08
      stateRef.current.rotX += (stateRef.current.targetRotX - stateRef.current.rotX) * 0.08

      pivot.rotation.y = stateRef.current.rotY
      pivot.rotation.x = stateRef.current.rotX

      // Smooth accent color morphing
      currentAccent.lerp(stateRef.current.accentColor, 0.06)
      accentLight.color.copy(currentAccent)
      edgeMat.color.copy(currentAccent)
      innerMat.color.copy(currentAccent)
      innerMat.emissive.copy(currentAccent)
      ring1Mat.color.copy(currentAccent)
      ring1Mat.emissive.copy(currentAccent)
      pMat.color.copy(currentAccent)

      // Wireframe & visibility toggles
      coreMat.wireframe = stateRef.current.wireframe
      coreMat.opacity = stateRef.current.wireframe ? 0.35 : 1
      coreMat.transparent = stateRef.current.wireframe
      grid.visible = stateRef.current.showGrid
      particles.visible = stateRef.current.showParticles

      // Secondary idle motion
      coreMesh.rotation.y = t * 0.25
      coreMesh.rotation.z = Math.sin(t * 0.6) * 0.08
      innerMesh.rotation.y = -t * 0.7
      innerMesh.rotation.x = t * 0.45
      ring1.rotation.z = t * 0.35
      ring2.rotation.z = -t * 0.22
      nodeGroup.rotation.y = t * 0.28
      particles.rotation.y = -t * 0.06

      nodeMeshes.forEach((m, idx) => {
        m.rotation.x = t * (0.8 + idx * 0.12)
        m.rotation.y = t * (0.6 + idx * 0.1)
        m.position.y = Math.sin(t * 1.4 + idx * 1.3) * 0.48
      })

      renderer.render(scene, camera)

      frames++
      const now = performance.now()
      if (now - lastFpsTime >= 500) {
        setFps(Math.min(120, Math.round((frames * 1000) / (now - lastFpsTime))))
        setCamAngles({
          az: Math.round(((stateRef.current.rotY * 180) / Math.PI) % 360),
          el: Math.round((stateRef.current.rotX * 180) / Math.PI),
        })
        frames = 0
        lastFpsTime = now
      }
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointercancel', onPointerUp)
      renderer.dispose()
      coreGeo.dispose()
      coreMat.dispose()
      edgeGeo.dispose()
      edgeMat.dispose()
      innerGeo.dispose()
      innerMat.dispose()
      ring1Geo.dispose()
      ring1Mat.dispose()
      ring2Geo.dispose()
      ring2Mat.dispose()
      pGeo.dispose()
      pMat.dispose()
    }
  }, [])

  return (
    <div className="relative h-[380px] sm:h-[440px] w-full max-w-full rounded-2xl border border-white/10 bg-[#0d111a]/90 overflow-hidden shadow-2xl">
      {/* Subtle dynamic accent corner aura */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl opacity-25 transition-colors duration-700"
        style={{ backgroundColor: accentHex }}
      />

      {/* Top engine telemetry HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px] text-slate-300/90">
        <div className="flex items-center gap-1.5 rounded-lg bg-[#090b10]/85 border border-white/10 px-2.5 py-1 backdrop-blur-md min-w-0">
          <span
            className="h-2 w-2 rounded-full animate-pulse shrink-0"
            style={{ backgroundColor: accentHex }}
          />
          <span className="uppercase tracking-wider text-slate-200 whitespace-nowrap">
            3D VIEWPORT
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline text-slate-300 truncate max-w-[135px]">
            {activeProjectTitle}
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-[#090b10]/85 border border-white/10 px-2.5 py-1 backdrop-blur-md whitespace-nowrap shrink-0">
          <span>{fps} FPS</span>
          <span className="text-slate-600">·</span>
          <span>
            {camAngles.az}°/{camAngles.el}°
          </span>
        </div>
      </div>

      {/* 3D Canvas mount */}
      {webglError ? (
        <div className="flex h-full w-full items-center justify-center text-sm text-slate-400 font-mono">
          Interactive 3D Viewport (WebGL unavailable in current browser)
        </div>
      ) : (
        <div
          ref={mountRef}
          className={`h-full w-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          aria-label="Interactive 3D Engine Viewport"
        />
      )}

      {/* Bottom interactive viewport controls */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-none flex items-center gap-1.5 rounded-lg bg-[#090b10]/80 border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-300 backdrop-blur-md">
          <Move className="h-3.5 w-3.5 text-slate-400" />
          <span>{lang === 'en' ? 'Drag to Orbit 3D Scene' : '拖拽旋转 3D 视口'}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWireframe((v) => !v)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all cursor-pointer ${
              wireframe
                ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                : 'border-white/10 bg-[#090b10]/80 text-slate-300 hover:border-white/25 hover:text-white'
            }`}
            title="Toggle Wireframe [W]"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>[W] Wire</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all cursor-pointer ${
              showGrid
                ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                : 'border-white/10 bg-[#090b10]/80 text-slate-300 hover:border-white/25 hover:text-white'
            }`}
            title="Toggle Grid [G]"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>[G] Grid</span>
          </button>

          <button
            type="button"
            onClick={() => setShowParticles((v) => !v)}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all cursor-pointer ${
              showParticles
                ? 'border-violet-400/60 bg-violet-400/15 text-violet-200'
                : 'border-white/10 bg-[#090b10]/80 text-slate-300 hover:border-white/25 hover:text-white'
            }`}
            title="Toggle Particles [P]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">[P] FX</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stateRef.current.targetRotY = 0.65
              stateRef.current.targetRotX = 0.32
              stateRef.current.autoSpin = true
            }}
            className="flex items-center justify-center rounded-lg border border-white/10 bg-[#090b10]/80 p-1.5 text-slate-300 hover:border-white/25 hover:text-white transition-all cursor-pointer"
            title="Reset Camera [R]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
