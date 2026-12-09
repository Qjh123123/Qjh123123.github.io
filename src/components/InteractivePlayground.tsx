import React, { useEffect, useRef, useState } from 'react'
import { Sparkles, Scissors, Orbit, RotateCcw } from 'lucide-react'
import type { Lang } from '../data/portfolioData'

type PlaygroundToy = 'jelly' | 'magic' | 'fluid'

interface InteractivePlaygroundProps {
  lang: Lang
}

export const InteractivePlayground: React.FC<InteractivePlaygroundProps> = ({ lang }) => {
  const [activeToy, setActiveToy] = useState<PlaygroundToy>('jelly')

  return (
    <section
      id="playground"
      className="relative bg-[#05070a] text-[#f3f6fa] py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400/90 mb-3">
              {lang === 'en' ? '02 / INTERACTIVE PLAYGROUND' : '02 / 实时物理与手势游乐场'}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              <span className="text-white">
                {lang === 'en' ? 'Play with physics.' : '动手玩点好玩的。'}
              </span>{' '}
              <span className="text-slate-500">
                {lang === 'en' ? 'Slice, cast, disturb.' : '切开、施法、扰动流体。'}
              </span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
              {lang === 'en'
                ? 'Real-time canvas experiments exploring tactile game feel—soft-body slicing & elastic healing, gesture-driven spellcasting, and magnetic particle fields.'
                : '直接在画布里体验三组实时交互实验：软体果冻切开与弹性愈合、手势画符释放魔法特效，以及磁力星尘流体场。'}
            </p>
          </div>

          {/* Crisp Pill Switcher */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/12 bg-[#0b0f17] p-1.5 self-start lg:self-end">
            {[
              {
                id: 'jelly' as PlaygroundToy,
                icon: Scissors,
                label: lang === 'en' ? '01 · Jelly Slice' : '01 · 果冻切开复原',
              },
              {
                id: 'magic' as PlaygroundToy,
                icon: Sparkles,
                label: lang === 'en' ? '02 · Gesture Magic' : '02 · 手势施法',
              },
              {
                id: 'fluid' as PlaygroundToy,
                icon: Orbit,
                label: lang === 'en' ? '03 · Magnetic Fluid' : '03 · 磁力星尘',
              },
            ].map((t) => {
              const Icon = t.icon
              const active = activeToy === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveToy(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] tracking-wide transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#05070a] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Viewfinder Canvas Container */}
        <div className="corner-brackets rounded-2xl border border-white/10 bg-[#080b12] p-2 sm:p-3">
          {activeToy === 'jelly' && <JellySliceToy lang={lang} />}
          {activeToy === 'magic' && <GestureMagicToy lang={lang} />}
          {activeToy === 'fluid' && <MagneticFluidToy lang={lang} />}
        </div>
      </div>
    </section>
  )
}

/* ============================================================================
   TOY 1: SOFT-BODY JELLY SLICE & ELASTIC HEALING
   Fast mouse swipe slices the wobbly translucent jelly into two halves along
   the exact blade angle; they recoil with droplets and magnetically fuse back!
   ============================================================================ */
interface JellyDroplet {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  life: number
  maxLife: number
}

interface SlashPoint {
  x: number
  y: number
  life: number
}

const JellySliceToy: React.FC<{ lang: Lang }> = ({ lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [status, setStatus] = useState<'INTACT' | 'SLICED' | 'HEALING'>('INTACT')
  const [sliceCount, setSliceCount] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = canvas.clientWidth || 960
    let height = canvas.clientHeight || 480
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = canvas.clientWidth || 960
      height = canvas.clientHeight || 480
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Soft-body ring spring nodes (28 angular control points around the jelly)
    const N = 28
    const baseRadius = () => Math.min(width, height) * 0.255
    const rOff = new Float32Array(N)
    const rVel = new Float32Array(N)

    // Split state
    let splitAmount = 0 // 0 = whole, >0 = separated pixels along normal
    let splitVel = 0
    let cutAngle = -0.35 // angle of blade cut line in radians
    let healDelay = 0
    let wobblePhase = 0
    let uiStatus: 'INTACT' | 'SLICED' | 'HEALING' = 'INTACT'

    const droplets: JellyDroplet[] = []
    const slashTrail: SlashPoint[] = []

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      prevX: width * 0.5,
      prevY: height * 0.5,
      inside: false,
    }

    const triggerSlice = (angle: number, cx: number, cy: number, speed: number) => {
      cutAngle = angle
      splitVel = Math.min(18, Math.max(10, speed * 0.34))
      healDelay = 1.05
      uiStatus = 'SLICED'
      setStatus('SLICED')
      setSliceCount((c) => c + 1)

      // Excite vigorous jiggle along the whole contour
      for (let i = 0; i < N; i++) {
        const theta = (i / N) * Math.PI * 2
        const align = Math.sin((theta - angle) * 2)
        rVel[i] += align * 9.5 + (Math.random() - 0.5) * 4.5
      }

      // Burst glossy cyan-white jelly droplets along the cut seam
      const cosA = Math.cos(angle)
      const sinA = Math.sin(angle)
      const R = baseRadius()
      for (let i = 0; i < 20; i++) {
        const along = (Math.random() - 0.5) * R * 1.9
        const side = Math.random() < 0.5 ? -1 : 1
        const px = cx + cosA * along
        const py = cy + sinA * along
        const nx = -sinA * side
        const ny = cosA * side
        const spd = 2.2 + Math.random() * 6.5
        droplets.push({
          x: px,
          y: py,
          vx: nx * spd + cosA * (Math.random() - 0.5) * 3,
          vy: ny * spd + sinA * (Math.random() - 0.5) * 3 - 1.2,
          r: 2.5 + Math.random() * 5.2,
          life: 1,
          maxLife: 0.7 + Math.random() * 0.55,
        })
      }
    }

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const onPointerMove = (e: PointerEvent) => {
      const pt = toLocal(e)
      const dx = pt.x - pointer.x
      const dy = pt.y - pointer.y
      const speed = Math.hypot(dx, dy)

      pointer.prevX = pointer.x
      pointer.prevY = pointer.y
      pointer.x = pt.x
      pointer.y = pt.y
      pointer.inside = true

      if (speed > 4) {
        slashTrail.push({ x: pt.x, y: pt.y, life: 1.0 })
        if (slashTrail.length > 26) slashTrail.shift()
      }

      const cx = width * 0.5
      const cy = height * 0.5
      const R = baseRadius()

      // Check segment-to-center distance for slicing
      const segLenSq = dx * dx + dy * dy
      let closestDist = Math.hypot(pt.x - cx, pt.y - cy)
      if (segLenSq > 1) {
        const t = Math.max(
          0,
          Math.min(1, ((cx - pointer.prevX) * dx + (cy - pointer.prevY) * dy) / segLenSq)
        )
        const projX = pointer.prevX + t * dx
        const projY = pointer.prevY + t * dy
        closestDist = Math.hypot(projX - cx, projY - cy)
      }

      // Fast swipe through the jelly core triggers a clean slice!
      if (speed > 17 && closestDist < R * 0.72 && splitAmount < 8 && healDelay <= 0) {
        triggerSlice(Math.atan2(dy, dx), cx, cy, speed)
      } else if (closestDist < R * 1.25) {
        // Gentle squish & elastic surface ripple when brushing the jelly
        const hitAngle = Math.atan2(pt.y - cy, pt.x - cx)
        for (let i = 0; i < N; i++) {
          const theta = (i / N) * Math.PI * 2
          let diff = theta - hitAngle
          while (diff > Math.PI) diff -= Math.PI * 2
          while (diff < -Math.PI) diff += Math.PI * 2
          const w = Math.exp(-diff * diff * 5.2)
          rVel[i] -= w * Math.min(4.2, speed * 0.16)
        }
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      const pt = toLocal(e)
      const cx = width * 0.5
      const cy = height * 0.5
      const R = baseRadius()
      const d = Math.hypot(pt.x - cx, pt.y - cy)
      if (d < R * 1.15) {
        // Poke / squish impulse
        for (let i = 0; i < N; i++) {
          const theta = (i / N) * Math.PI * 2
          rVel[i] += Math.cos(theta * 3 + wobblePhase) * 6.5
        }
      }
    }

    const onPointerLeave = () => {
      pointer.inside = false
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerleave', onPointerLeave)

    // Helper: draw smooth closed Catmull-Rom jelly contour
    const traceJellyPath = (cx: number, cy: number, R: number) => {
      const pts: Array<{ x: number; y: number }> = []
      for (let i = 0; i < N; i++) {
        const theta = (i / N) * Math.PI * 2
        const rad = R + rOff[i]
        pts.push({ x: cx + Math.cos(theta) * rad, y: cy + Math.sin(theta) * rad })
      }
      ctx.beginPath()
      for (let i = 0; i < N; i++) {
        const p0 = pts[(i - 1 + N) % N]
        const p1 = pts[i]
        const p2 = pts[(i + 1) % N]
        const p3 = pts[(i + 2) % N]
        if (i === 0) ctx.moveTo(p1.x, p1.y)
        const cp1x = p1.x + (p2.x - p0.x) / 6
        const cp1y = p1.y + (p2.y - p0.y) / 6
        const cp2x = p2.x - (p3.x - p1.x) / 6
        const cp2y = p2.y - (p3.y - p1.y) / 6
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y)
      }
      ctx.closePath()
    }

    const drawJellyBody = (cx: number, cy: number, R: number) => {
      // Soft ambient outer bloom
      const aura = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 1.45)
      aura.addColorStop(0, 'rgba(82, 178, 232, 0.22)')
      aura.addColorStop(0.6, 'rgba(37, 150, 198, 0.06)')
      aura.addColorStop(1, 'rgba(5, 7, 10, 0)')
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2)
      ctx.fill()

      // Main translucent jelly fill (luminous subsurface depth)
      traceJellyPath(cx, cy, R)
      const grad = ctx.createRadialGradient(
        cx - R * 0.28,
        cy - R * 0.32,
        R * 0.08,
        cx,
        cy,
        R * 1.15
      )
      grad.addColorStop(0, 'rgba(186, 234, 255, 0.92)')
      grad.addColorStop(0.28, 'rgba(72, 169, 230, 0.78)')
      grad.addColorStop(0.68, 'rgba(18, 62, 108, 0.84)')
      grad.addColorStop(1, 'rgba(9, 24, 46, 0.94)')
      ctx.fillStyle = grad
      ctx.fill()

      // Crisp luminous rim edge
      ctx.lineWidth = 1.6
      ctx.strokeStyle = 'rgba(165, 224, 255, 0.62)'
      ctx.stroke()

      // Internal gelatinous specular highlight lobe
      ctx.save()
      ctx.clip()
      const spec = ctx.createRadialGradient(
        cx - R * 0.32,
        cy - R * 0.36,
        2,
        cx - R * 0.28,
        cy - R * 0.32,
        R * 0.56
      )
      spec.addColorStop(0, 'rgba(255, 255, 255, 0.72)')
      spec.addColorStop(0.45, 'rgba(175, 230, 255, 0.22)')
      spec.addColorStop(1, 'rgba(175, 230, 255, 0)')
      ctx.fillStyle = spec
      ctx.beginPath()
      ctx.ellipse(cx - R * 0.28, cy - R * 0.32, R * 0.48, R * 0.3, -0.45, 0, Math.PI * 2)
      ctx.fill()

      // Lower subsurface caustic bounce
      const caustic = ctx.createRadialGradient(
        cx + R * 0.22,
        cy + R * 0.38,
        2,
        cx + R * 0.2,
        cy + R * 0.34,
        R * 0.55
      )
      caustic.addColorStop(0, 'rgba(125, 211, 252, 0.42)')
      caustic.addColorStop(1, 'rgba(56, 189, 248, 0)')
      ctx.fillStyle = caustic
      ctx.beginPath()
      ctx.arc(cx + R * 0.2, cy + R * 0.34, R * 0.55, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    let animId = 0
    let lastTime = performance.now()

    const render = (now: number) => {
      animId = requestAnimationFrame(render)
      const dt = Math.min(0.033, (now - lastTime) / 1000)
      lastTime = now
      wobblePhase += dt * 3.0

      const cx = width * 0.5
      const cy = height * 0.5
      const R = baseRadius()

      // 1. Update soft-body spring-mass contour with neighbor coupling (elastic gel!)
      const stiffness = 0.085
      const neighborPull = 0.24
      const damping = 0.87
      for (let i = 0; i < N; i++) {
        const prev = rOff[(i - 1 + N) % N]
        const next = rOff[(i + 1) % N]
        const idleTarget = Math.sin(wobblePhase + (i / N) * Math.PI * 4) * 2.2
        const force =
          (idleTarget - rOff[i]) * stiffness + ((prev + next) * 0.5 - rOff[i]) * neighborPull
        rVel[i] = (rVel[i] + force) * damping
      }
      for (let i = 0; i < N; i++) {
        rOff[i] += rVel[i]
      }

      // 2. Update slice separation & magnetic elastic healing
      if (healDelay > 0) {
        healDelay -= dt
        splitAmount += splitVel
        splitVel *= 0.88
        splitAmount = Math.min(R * 0.52, Math.max(0, splitAmount))
      } else if (splitAmount > 0.25 || Math.abs(splitVel) > 0.15) {
        if (uiStatus !== 'HEALING') {
          uiStatus = 'HEALING'
          setStatus('HEALING')
        }
        // Spring pull back toward 0 with juicy overshoot wobble on fuse!
        const healForce = -splitAmount * 0.072
        splitVel = (splitVel + healForce) * 0.82
        splitAmount += splitVel
        if (splitAmount <= 0) {
          // Fuse impact ripple!
          splitAmount = 0
          const impact = Math.abs(splitVel)
          splitVel = 0
          for (let i = 0; i < N; i++) {
            const theta = (i / N) * Math.PI * 2
            rVel[i] += Math.cos((theta - cutAngle) * 2) * Math.min(9, impact * 1.4)
          }
          uiStatus = 'INTACT'
          setStatus('INTACT')
        }
      } else {
        splitAmount = 0
        splitVel = 0
        if (uiStatus !== 'INTACT') {
          uiStatus = 'INTACT'
          setStatus('INTACT')
        }
      }

      // 3. Clear & subtle background studio spotlight
      ctx.clearRect(0, 0, width, height)
      const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.6)
      bg.addColorStop(0, '#0b1524')
      bg.addColorStop(0.55, '#05080f')
      bg.addColorStop(1, '#04060a')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      // 4. Render either whole jelly OR two cleanly sliced wobbling halves!
      if (splitAmount < 0.8) {
        drawJellyBody(cx, cy, R)
      } else {
        const nx = -Math.sin(cutAngle)
        const ny = Math.cos(cutAngle)

        // Draw each half clipped by the exact blade half-plane, offset along cut normal
        for (const side of [-1, 1]) {
          const ox = cx + nx * side * splitAmount
          const oy = cy + ny * side * splitAmount

          ctx.save()
          // Clip half-plane in rotated cut frame
          ctx.translate(ox, oy)
          ctx.rotate(cutAngle)
          ctx.beginPath()
          if (side === -1) {
            ctx.rect(-R * 2, -R * 2, R * 4, R * 2)
          } else {
            ctx.rect(-R * 2, 0, R * 4, R * 2)
          }
          ctx.clip()
          ctx.rotate(-cutAngle)
          ctx.translate(-ox, -oy)

          drawJellyBody(ox, oy, R)

          // Glowing fresh cut seam highlight
          ctx.translate(ox, oy)
          ctx.rotate(cutAngle)
          ctx.strokeStyle = 'rgba(186, 238, 255, 0.82)'
          ctx.lineWidth = 2.4
          ctx.beginPath()
          ctx.moveTo(-R * 1.1, 0)
          ctx.lineTo(R * 1.1, 0)
          ctx.stroke()
          ctx.restore()
        }

        // Elastic healing energy filaments bridging the two halves as they pull back
        if (uiStatus === 'HEALING' && splitAmount < R * 0.42) {
          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(cutAngle)
          const alpha = Math.max(0, 1 - splitAmount / (R * 0.42)) * 0.6
          ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`
          ctx.lineWidth = 1.5
          for (let k = -3; k <= 3; k++) {
            const bx = k * (R * 0.22)
            ctx.beginPath()
            ctx.moveTo(bx, -splitAmount)
            ctx.quadraticCurveTo(bx + Math.sin(wobblePhase * 2 + k) * 8, 0, bx, splitAmount)
            ctx.stroke()
          }
          ctx.restore()
        }
      }

      // 5. Render bouncing jelly droplets
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i]
        d.x += d.vx
        d.y += d.vy
        d.vy += 0.14
        d.vx *= 0.985
        d.life -= dt / d.maxLife
        if (d.life <= 0) {
          droplets.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r * d.life, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(155, 226, 255, ${(d.life * 0.85).toFixed(3)})`
        ctx.fill()
      }

      // 6. Render glowing katana/laser slash trail
      for (let i = slashTrail.length - 1; i >= 0; i--) {
        slashTrail[i].life -= dt * 4.5
        if (slashTrail[i].life <= 0) slashTrail.splice(i, 1)
      }
      if (slashTrail.length > 1) {
        ctx.save()
        ctx.lineCap = 'round'
        for (let i = 1; i < slashTrail.length; i++) {
          const p0 = slashTrail[i - 1]
          const p1 = slashTrail[i]
          ctx.strokeStyle = `rgba(186, 238, 255, ${(p1.life * 0.85).toFixed(3)})`
          ctx.lineWidth = Math.max(1, p1.life * 4.5)
          ctx.beginPath()
          ctx.moveTo(p0.x, p0.y)
          ctx.lineTo(p1.x, p1.y)
          ctx.stroke()
        }
        ctx.restore()
      }
    }

    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <div className="relative aspect-[16/9] sm:aspect-[16/8.2] w-full rounded-xl overflow-hidden bg-[#04060a]">
      <canvas
        ref={canvasRef}
        className="h-full w-full block cursor-crosshair touch-none"
        aria-label="Interactive soft-body jelly slice canvas"
      />
      {/* Minimal corner telemetry */}
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-full bg-[#05070a]/80 border border-white/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-200 backdrop-blur-md">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            status === 'SLICED'
              ? 'bg-rose-400'
              : status === 'HEALING'
              ? 'bg-sky-300 animate-ping'
              : 'bg-sky-400'
          }`}
        />
        <span>STATE · {status}</span>
        {sliceCount > 0 && <span className="text-slate-500">· CUTS {sliceCount}</span>}
      </div>

      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-[#05070a]/80 border border-white/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-300 backdrop-blur-md whitespace-nowrap">
        {lang === 'en'
          ? 'SWIPE FAST ACROSS JELLY TO SLICE · WATCH IT ELASTICALLY HEAL'
          : '快速划过果冻即可切开 · 稍等片刻观察弹性回吸复原'}
      </div>
    </div>
  )
}

/* ============================================================================
   TOY 2: GESTURE MAGIC SPELLCASTER (INSPIRED BY SMALL MAGIC)
   Draw gestures (Circle -> Frost Nova, Triangle/Up -> Arcane Bolt,
   Line -> Blade Wave, Click -> Singularity) or quick-cast with rune buttons!
   ============================================================================ */
type SpellType = 'FROST NOVA' | 'ARCANE BOLT' | 'BLADE WAVE' | 'SINGULARITY'

interface MagicParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  maxLife: number
  hue: string
}

interface Shockwave {
  x: number
  y: number
  r: number
  maxR: number
  life: number
  hex: boolean
}

interface LightningBolt {
  pts: Array<{ x: number; y: number }>
  life: number
}

const GestureMagicToy: React.FC<{ lang: Lang }> = ({ lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const castFnRef = useRef<((type: SpellType, x?: number, y?: number, angle?: number) => void) | null>(null)
  const [lastSpell, setLastSpell] = useState<string>('DRAW A RUNE')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = canvas.clientWidth || 960
    let height = canvas.clientHeight || 480
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = canvas.clientWidth || 960
      height = canvas.clientHeight || 480
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const particles: MagicParticle[] = []
    const shockwaves: Shockwave[] = []
    const bolts: LightningBolt[] = []
    let strokePts: Array<{ x: number; y: number }> = []
    let drawing = false
    let flashAlpha = 0

    const castSpell = (type: SpellType, sx?: number, sy?: number, slashAngle = 0) => {
      const cx = sx ?? width * 0.5
      const cy = sy ?? height * 0.5
      setLastSpell(type)
      flashAlpha = 0.22

      if (type === 'FROST NOVA') {
        shockwaves.push({ x: cx, y: cy, r: 12, maxR: 220, life: 1, hex: true })
        shockwaves.push({ x: cx, y: cy, r: 6, maxR: 140, life: 1, hex: false })
        for (let i = 0; i < 65; i++) {
          const a = (i / 65) * Math.PI * 2 + Math.random() * 0.2
          const spd = 2.5 + Math.random() * 6.5
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 2 + Math.random() * 3.5,
            life: 1,
            maxLife: 0.9 + Math.random() * 0.5,
            hue: i % 3 === 0 ? '#e0f4ff' : '#56b4e9',
          })
        }
      } else if (type === 'ARCANE BOLT') {
        // Generate 3 branching jagged lightning bolts from top to cast apex
        for (let b = 0; b < 3; b++) {
          const pts: Array<{ x: number; y: number }> = []
          const startX = cx + (Math.random() - 0.5) * 180
          const startY = 0
          const steps = 11
          for (let s = 0; s <= steps; s++) {
            const t = s / steps
            const jitter = s === 0 || s === steps ? 0 : (Math.random() - 0.5) * 48
            pts.push({
              x: startX + (cx - startX) * t + jitter,
              y: startY + (cy - startY) * t,
            })
          }
          bolts.push({ pts, life: 1 })
        }
        shockwaves.push({ x: cx, y: cy, r: 8, maxR: 130, life: 1, hex: false })
        for (let i = 0; i < 48; i++) {
          const a = Math.random() * Math.PI * 2
          const spd = 1.8 + Math.random() * 7.2
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 1.5,
            size: 1.8 + Math.random() * 3,
            life: 1,
            maxLife: 0.6 + Math.random() * 0.45,
            hue: i % 2 === 0 ? '#ffffff' : '#7dd3fc',
          })
        }
      } else if (type === 'BLADE WAVE') {
        const dirX = Math.cos(slashAngle)
        const dirY = Math.sin(slashAngle)
        const perpX = -dirY
        const perpY = dirX
        for (let i = 0; i < 72; i++) {
          const along = (Math.random() - 0.5) * 140
          const spd = 5 + Math.random() * 7
          particles.push({
            x: cx + perpX * along,
            y: cy + perpY * along,
            vx: dirX * spd + perpX * (Math.random() - 0.5) * 1.4,
            vy: dirY * spd + perpY * (Math.random() - 0.5) * 1.4,
            size: 2 + Math.random() * 3.5,
            life: 1,
            maxLife: 0.65 + Math.random() * 0.45,
            hue: i % 3 === 0 ? '#bae6fd' : '#38bdf8',
          })
        }
        shockwaves.push({ x: cx, y: cy, r: 10, maxR: 165, life: 1, hex: false })
      } else {
        // SINGULARITY starburst
        shockwaves.push({ x: cx, y: cy, r: 15, maxR: 195, life: 1, hex: true })
        for (let i = 0; i < 75; i++) {
          const a = Math.random() * Math.PI * 2
          const spd = 1.5 + Math.random() * 8
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 1.8 + Math.random() * 3.8,
            life: 1,
            maxLife: 0.8 + Math.random() * 0.6,
            hue: i % 4 === 0 ? '#a78bfa' : '#7dd3fc',
          })
        }
      }
    }

    castFnRef.current = castSpell

    // Lightweight geometric gesture classifier
    const classifyAndCast = (pts: Array<{ x: number; y: number }>) => {
      if (pts.length < 4) {
        const p = pts[0] ?? { x: width * 0.5, y: height * 0.5 }
        castSpell('SINGULARITY', p.x, p.y)
        return
      }
      let pathLen = 0
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        if (p.x < minX) minX = p.x
        if (p.x > maxX) maxX = p.x
        if (p.y < minY) minY = p.y
        if (p.y > maxY) maxY = p.y
        if (i > 0) pathLen += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y)
      }
      const first = pts[0]
      const last = pts[pts.length - 1]
      const endDist = Math.hypot(last.x - first.x, last.y - first.y)
      const cx = (minX + maxX) * 0.5
      const cy = (minY + maxY) * 0.5
      const span = Math.hypot(maxX - minX, maxY - minY)

      if (pathLen < 28) {
        castSpell('SINGULARITY', cx, cy)
      } else if (endDist < span * 0.48 && pathLen > span * 2.1) {
        // Closed loop / Circle -> Frost Nova
        castSpell('FROST NOVA', cx, cy)
      } else if (endDist > pathLen * 0.78) {
        // Straight slash -> Blade Wave
        castSpell('BLADE WAVE', cx, cy, Math.atan2(last.y - first.y, last.x - first.x))
      } else {
        // Peaked V / Triangle / Zigzag -> Arcane Bolt
        castSpell('ARCANE BOLT', cx, cy)
      }
    }

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const onDown = (e: PointerEvent) => {
      drawing = true
      canvas.setPointerCapture(e.pointerId)
      const p = toLocal(e)
      strokePts = [p]
    }
    const onMove = (e: PointerEvent) => {
      if (!drawing) return
      const p = toLocal(e)
      const prev = strokePts[strokePts.length - 1]
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 4) {
        strokePts.push(p)
        // Subtle arcane trail sparks while drawing
        particles.push({
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          size: 1.8 + Math.random() * 2,
          life: 1,
          maxLife: 0.42,
          hue: '#93c5fd',
        })
      }
    }
    const onUp = (e: PointerEvent) => {
      if (!drawing) return
      drawing = false
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
      classifyAndCast(strokePts)
      strokePts = []
    }

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    let animId = 0
    let lastTime = performance.now()

    const render = (now: number) => {
      animId = requestAnimationFrame(render)
      const dt = Math.min(0.033, (now - lastTime) / 1000)
      lastTime = now

      ctx.fillStyle = 'rgba(5, 7, 11, 0.26)'
      ctx.fillRect(0, 0, width, height)

      if (flashAlpha > 0.005) {
        ctx.fillStyle = `rgba(82, 178, 232, ${flashAlpha.toFixed(3)})`
        ctx.fillRect(0, 0, width, height)
        flashAlpha *= 0.86
      }

      // Draw active rune stroke
      if (strokePts.length > 1) {
        ctx.save()
        ctx.strokeStyle = '#bae6fd'
        ctx.shadowColor = '#38bdf8'
        ctx.shadowBlur = 14
        ctx.lineWidth = 3
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.beginPath()
        ctx.moveTo(strokePts[0].x, strokePts[0].y)
        for (let i = 1; i < strokePts.length; i++) {
          ctx.lineTo(strokePts[i].x, strokePts[i].y)
        }
        ctx.stroke()
        ctx.restore()
      }

      // Draw expanding shockwaves & hex runes
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i]
        sw.r += (sw.maxR - sw.r) * 0.12
        sw.life -= dt * 1.45
        if (sw.life <= 0) {
          shockwaves.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.strokeStyle = `rgba(125, 211, 252, ${(sw.life * 0.85).toFixed(3)})`
        ctx.lineWidth = 1.8
        ctx.beginPath()
        if (sw.hex) {
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + (1 - sw.life) * 0.8
            const hx = sw.x + Math.cos(a) * sw.r
            const hy = sw.y + Math.sin(a) * sw.r
            if (k === 0) ctx.moveTo(hx, hy)
            else ctx.lineTo(hx, hy)
          }
          ctx.closePath()
        } else {
          ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2)
        }
        ctx.stroke()
        ctx.restore()
      }

      // Draw procedural lightning bolts
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]
        b.life -= dt * 2.6
        if (b.life <= 0) {
          bolts.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.strokeStyle = `rgba(224, 244, 255, ${b.life.toFixed(3)})`
        ctx.shadowColor = '#38bdf8'
        ctx.shadowBlur = 18
        ctx.lineWidth = 2.6 * b.life
        ctx.beginPath()
        b.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
        ctx.stroke()
        ctx.restore()
      }

      // Draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.965
        p.vy *= 0.965
        p.life -= dt / p.maxLife
        if (p.life <= 0) {
          particles.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = p.hue
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }
    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
    }
  }, [])

  return (
    <div className="relative aspect-[16/9] sm:aspect-[16/8.2] w-full rounded-xl overflow-hidden bg-[#04060a]">
      <canvas
        ref={canvasRef}
        className="h-full w-full block cursor-crosshair touch-none"
        aria-label="Gesture Magic Spellcaster canvas"
      />
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-full bg-[#05070a]/80 border border-white/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-sky-300 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
        <span>CAST · {lastSpell}</span>
      </div>

      {/* Interactive quick-cast rune bar at bottom */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-wrap justify-center gap-1.5 px-3">
        {(
          [
            { type: 'FROST NOVA', label: lang === 'en' ? '○ Circle · Frost Nova' : '○ 画圆 · 冰霜新星' },
            { type: 'ARCANE BOLT', label: lang === 'en' ? '^ Peak · Arcane Bolt' : '^ 折线 · 秘法雷击' },
            { type: 'BLADE WAVE', label: lang === 'en' ? '— Slash · Blade Wave' : '— 直线 · 剑气斩' },
            { type: 'SINGULARITY', label: lang === 'en' ? '✦ Click · Singularity' : '✦ 点击 · 引力奇点' },
          ] as Array<{ type: SpellType; label: string }>
        ).map((r) => (
          <button
            key={r.type}
            type="button"
            onClick={() => castFnRef.current?.(r.type)}
            className="rounded-full bg-[#05070a]/85 hover:bg-white hover:text-[#05070a] border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-300 backdrop-blur-md transition-colors cursor-pointer"
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ============================================================================
   TOY 3: MAGNETIC FLUID PARTICLE FIELD
   Move cursor to ripple liquid-mercury particles; press & hold to pull them
   into a spinning gravitational vortex and release to detonate outward!
   ============================================================================ */
interface FluidParticle {
  x: number
  y: number
  ox: number
  oy: number
  vx: number
  vy: number
  r: number
}

const MagneticFluidToy: React.FC<{ lang: Lang }> = ({ lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const resetRef = useRef<(() => void) | null>(null)
  const [holding, setHolding] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = canvas.clientWidth || 960
    let height = canvas.clientHeight || 480
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let particles: FluidParticle[] = []

    const initParticles = () => {
      particles = []
      const cx = width * 0.5
      const cy = height * 0.5
      const count = 620
      const goldenAngle = Math.PI * (3 - Math.sqrt(5))
      const maxR = Math.min(width, height) * 0.42

      for (let i = 0; i < count; i++) {
        const radius = Math.sqrt(i / count) * maxR
        const theta = i * goldenAngle
        const ox = cx + Math.cos(theta) * radius
        const oy = cy + Math.sin(theta) * radius
        particles.push({
          x: ox,
          y: oy,
          ox,
          oy,
          vx: 0,
          vy: 0,
          r: 1.3 + (i % 3) * 0.55,
        })
      }
    }
    resetRef.current = initParticles

    const resize = () => {
      width = canvas.clientWidth || 960
      height = canvas.clientHeight || 480
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initParticles()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const ptr = { x: width * 0.5, y: height * 0.5, active: false, down: false }

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const onMove = (e: PointerEvent) => {
      const p = toLocal(e)
      ptr.x = p.x
      ptr.y = p.y
      ptr.active = true
    }
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e)
      ptr.x = p.x
      ptr.y = p.y
      ptr.active = true
      ptr.down = true
      setHolding(true)
    }
    const onUp = () => {
      if (ptr.down) {
        // Release burst impulse outward!
        for (const pt of particles) {
          const dx = pt.x - ptr.x
          const dy = pt.y - ptr.y
          const d = Math.hypot(dx, dy) + 1
          if (d < 220) {
            const push = (1 - d / 220) * 14
            pt.vx += (dx / d) * push
            pt.vy += (dy / d) * push
          }
        }
      }
      ptr.down = false
      setHolding(false)
    }
    const onLeave = () => {
      ptr.active = false
      ptr.down = false
      setHolding(false)
    }

    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointerleave', onLeave)

    let animId = 0
    const render = () => {
      animId = requestAnimationFrame(render)
      ctx.fillStyle = 'rgba(5, 7, 11, 0.25)'
      ctx.fillRect(0, 0, width, height)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        // Elastic return toward phyllotaxis home
        p.vx += (p.ox - p.x) * 0.032
        p.vy += (p.oy - p.y) * 0.032

        if (ptr.active) {
          const dx = p.x - ptr.x
          const dy = p.y - ptr.y
          const dist = Math.hypot(dx, dy) + 0.001
          if (ptr.down && dist < 280) {
            // Spinning gravitational vortex!
            const pull = (1 - dist / 280) * 1.45
            p.vx += (-dx / dist) * pull - (dy / dist) * pull * 0.85
            p.vy += (-dy / dist) * pull + (dx / dist) * pull * 0.85
          } else if (!ptr.down && dist < 135) {
            // Smooth liquid-mercury parting ripple
            const push = (1 - dist / 135) * 1.85
            p.vx += (dx / dist) * push
            p.vy += (dy / dist) * push
          }
        }

        p.vx *= 0.88
        p.vy *= 0.88
        p.x += p.vx
        p.y += p.vy

        const spd = Math.hypot(p.vx, p.vy)
        const bright = Math.min(1, 0.35 + spd * 0.14)
        ctx.fillStyle =
          spd > 2.2
            ? `rgba(186, 238, 255, ${bright.toFixed(2)})`
            : `rgba(86, 180, 233, ${bright.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className="relative aspect-[16/9] sm:aspect-[16/8.2] w-full rounded-xl overflow-hidden bg-[#04060a]">
      <canvas
        ref={canvasRef}
        className="h-full w-full block cursor-pointer touch-none"
        aria-label="Magnetic fluid particle field"
      />
      <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 rounded-full bg-[#05070a]/80 border border-white/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-200 backdrop-blur-md">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            holding ? 'bg-sky-300 animate-ping' : 'bg-sky-400'
          }`}
        />
        <span>{holding ? 'GRAVITY VORTEX ACTIVE' : '620 PARTICLES · 60FPS'}</span>
      </div>

      <button
        type="button"
        onClick={() => resetRef.current?.()}
        className="absolute top-4 right-4 rounded-full bg-[#05070a]/80 hover:bg-white hover:text-[#05070a] border border-white/15 p-2 text-slate-300 backdrop-blur-md transition-colors cursor-pointer"
        title="Reset Field"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>

      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-[#05070a]/80 border border-white/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-300 backdrop-blur-md whitespace-nowrap">
        {lang === 'en'
          ? 'MOVE TO PART FLUID · HOLD CLICK FOR GRAVITY VORTEX · RELEASE TO DETONATE'
          : '滑动拨开粒子流体 · 长按凝聚引力漩涡 · 松开瞬间爆散'}
      </div>
    </div>
  )
}
