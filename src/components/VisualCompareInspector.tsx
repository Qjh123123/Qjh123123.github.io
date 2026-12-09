import React, { useCallback, useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import type { Lang, ProjectItem } from '../data/portfolioData'
import { PROJECTS } from '../data/portfolioData'
import { ScrambleText } from './ScrambleText'

interface CompareCase {
  id: string
  projectId: string
  pillLabel: { en: string; zh: string }
  title: { en: string; zh: string }
  caption: { en: string; zh: string }
  leftLabel: { en: string; zh: string }
  rightLabel: { en: string; zh: string }
  leftSrc: string
  rightSrc: string
  objectFit?: 'cover' | 'contain'
}

const COMPARE_CASES: CompareCase[] = [
  {
    id: 'sniper-optics',
    projectId: 'silent-fang',
    pillLabel: { en: '01 · Sniper Optics', zh: '01 · 狙击镜对齐' },
    title: {
      en: 'Synchronized Scope Transition & Reticle Alignment',
      zh: '狙击枪开镜动画、放大视野与准星弹道同步',
    },
    caption: {
      en: 'Silent Fang — Drag across the viewport to inspect the hip-fire stance versus the integrated Realistic Sniper Scope magnified view aligned with bullet trajectory.',
      zh: 'Silent Fang —— 左右拖动滑块，直观对比未开镜持枪视角与集成放大瞄准镜、弹道落点校准后的实机画面。',
    },
    leftLabel: { en: 'PRE-AIM STANCE', zh: '开镜前视角' },
    rightLabel: { en: 'MAGNIFIED SCOPE', zh: '放大瞄准视野' },
    leftSrc: './assets/silent-fang/fig-2.webp',
    rightSrc: './assets/silent-fang/fig-3.webp',
    objectFit: 'cover',
  },
  {
    id: 'coop-sync',
    projectId: 'duneshard',
    pillLabel: { en: '02 · Dual-Client Sync', zh: '02 · 双端联机同步' },
    title: {
      en: 'Networked Encounter Gate Across Two Live Clients',
      zh: 'Photon PUN 2 双客户端遭遇战屏障同步',
    },
    caption: {
      en: 'DUNESHARD — Simultaneous Unity Editor + Windows Build capture verifying that temple barriers seal only after both players enter, and reopen together once cleared.',
      zh: 'DUNESHARD —— Unity 编辑器与独立构建包双端同框实测：验证双人全部入场后封锁屏障，清怪后双端同步开放路线。',
    },
    leftLabel: { en: 'BARRIER SEALED (2 CLIENTS)', zh: '双端封门战斗中' },
    rightLabel: { en: 'ROUTE REOPENED (2 CLIENTS)', zh: '双端清怪开路' },
    leftSrc: './assets/duneshard/fig-2.webp',
    rightSrc: './assets/duneshard/fig-3.webp',
    objectFit: 'contain',
  },
  {
    id: 'climb-calibration',
    projectId: 'ilmyrna',
    pillLabel: { en: '03 · Climb Calibration', zh: '03 · 攀爬锚点校准' },
    title: {
      en: 'In-Game Ledge Contact vs Unity Detection View',
      zh: '游戏实机手掌贴合 vs Unity 攀爬表面检测视图',
    },
    caption: {
      en: 'The Liberation of Ilmyrna — Scrub between calibrated palm-to-ledge contact in gameplay and the underlying Unity climb-surface detection configuration.',
      zh: 'The Liberation of Ilmyrna —— 拖动对比校准后的木质墙面手掌接触实机与底层 Unity 攀爬检测及锚点配置。',
    },
    leftLabel: { en: 'IN-GAME PALM CONTACT', zh: '实机手掌贴合' },
    rightLabel: { en: 'UNITY ANCHOR DETECTION', zh: 'Unity 攀爬检测' },
    leftSrc: './assets/ilmyrna/fig-3.webp',
    rightSrc: './assets/ilmyrna/climb-detection.webp',
    objectFit: 'cover',
  },
  {
    id: 'hud-continuity',
    projectId: 'silent-fang',
    pillLabel: { en: '04 · Scene Persistence', zh: '04 · 跨关卡状态延续' },
    title: {
      en: 'Restored Cross-Level HUD & Equipment Continuity',
      zh: '跨关卡切换后恢复 HUD 与武器弹药连续性',
    },
    caption: {
      en: 'Silent Fang — After isolating and removing a scene-transition UI bug through direct code inspection, HUD and carried weapons persist cleanly from Level 1 into Level 2.',
      zh: 'Silent Fang —— 亲自阅读代码定位并修复场景切换语句后，界面 HUD 与持有武器状态从第 1 关地下据点完整延续至第 2 关都市。',
    },
    leftLabel: { en: 'LEVEL 1 · UNDERGROUND HUD', zh: '第 1 关地下 HUD' },
    rightLabel: { en: 'LEVEL 2 · CITY HUD', zh: '第 2 关都市 HUD' },
    leftSrc: './assets/silent-fang/fig-4.webp',
    rightSrc: './assets/silent-fang/fig-5.webp',
    objectFit: 'cover',
  },
]

interface VisualCompareInspectorProps {
  lang: Lang
  onOpenProject: (p: ProjectItem) => void
}

export const VisualCompareInspector: React.FC<VisualCompareInspectorProps> = ({
  lang,
  onOpenProject,
}) => {
  const [activeId, setActiveId] = useState(COMPARE_CASES[0].id)
  const [splitPct, setSplitPct] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const stageRef = useRef<HTMLDivElement | null>(null)

  const current = COMPARE_CASES.find((c) => c.id === activeId) ?? COMPARE_CASES[0]
  const linkedProject = PROJECTS.find((p) => p.id === current.projectId)

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSplitPct(Math.max(4, Math.min(96, pct)))
  }, [])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    updateSplitFromClientX(e.clientX)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    updateSplitFromClientX(e.clientX)
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  return (
    <section
      id="inspector"
      className="relative bg-[#05070a] text-[#f3f6fa] py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top Split Header (RigX compare-sec cadence) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400/90 mb-3">
              {lang === 'en' ? '03 / INTERACTIVE VISUAL INSPECTOR' : '03 / 交互式实机对比检视'}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              <span className="text-white">
                {lang === 'en' ? 'Drag to compare.' : '拖动对比细节。'}
              </span>{' '}
              <span className="text-slate-500">
                {lang === 'en' ? 'Engineered states, verified live.' : '实机状态一目了然。'}
              </span>
            </h2>
          </div>

          {/* Crisp Pill Selector (RigX View Toggle) */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/12 bg-[#0b0f17] p-1.5 self-start lg:self-end">
            {COMPARE_CASES.map((item) => {
              const active = item.id === activeId
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveId(item.id)
                    setSplitPct(50)
                  }}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-wide transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#05070a] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {item.pillLabel[lang]}
                </button>
              )
            })}
          </div>
        </div>

        {/* Viewfinder-Framed Draggable Split-Slider Stage */}
        <div className="corner-brackets rounded-2xl border border-white/10 bg-[#080b12] p-2 sm:p-3">
          <div
            ref={stageRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#04060a] select-none touch-none cursor-ew-resize"
            role="slider"
            aria-label="Before and after comparison slider"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(splitPct)}
          >
            {/* Right / After Base Layer */}
            <img
              src={current.rightSrc}
              alt={current.rightLabel[lang]}
              draggable={false}
              className={`absolute inset-0 h-full w-full ${
                current.objectFit === 'contain' ? 'object-contain' : 'object-cover'
              }`}
            />

            {/* Left / Before Clipped Layer */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <img
                src={current.leftSrc}
                alt={current.leftLabel[lang]}
                draggable={false}
                className={`absolute inset-0 h-full w-full ${
                  current.objectFit === 'contain' ? 'object-contain' : 'object-cover'
                }`}
              />
            </div>

            {/* Corner State Pills (RigX OFF / ON style) */}
            <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-full bg-[#05070a]/80 border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-200 backdrop-blur-md">
              {current.leftLabel[lang]}
            </div>
            <div className="pointer-events-none absolute top-4 right-4 z-10 rounded-full bg-[#05070a]/80 border border-sky-400/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-sky-300 backdrop-blur-md">
              {current.rightLabel[lang]}
            </div>

            {/* Vertical Split Divider + Circular < > Handle */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 z-20 w-[1.5px] bg-white/85 shadow-[0_0_16px_rgba(82,178,232,0.8)]"
              style={{ left: `${splitPct}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#05070a] shadow-xl ring-4 ring-black/30">
                <MoveHorizontal className="h-4 w-4" />
              </div>
            </div>

            {/* Subtle Bottom Drag Hint */}
            <div className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 rounded-full bg-[#05070a]/75 border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 backdrop-blur-md">
              {lang === 'en' ? 'DRAG SLIDER TO COMPARE' : '左右拖动滑块对比'}
            </div>
          </div>
        </div>

        {/* Bottom Caption & Case Study Link */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h3 className="font-display text-lg font-semibold text-white">
              {current.title[lang]}
            </h3>
            <p className="mt-1 text-sm text-slate-400 leading-relaxed">
              {current.caption[lang]}
            </p>
          </div>
          {linkedProject && (
            <button
              type="button"
              onClick={() => onOpenProject(linkedProject)}
              className="self-start sm:self-center shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <ScrambleText
                text={lang === 'en' ? 'OPEN FULL CASE STUDY ⟶' : '查看完整项目复盘 ⟶'}
              />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
