import React, { useState } from 'react'
import {
  Hand,
  Mountain,
  Users,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Crosshair,
  Play,
} from 'lucide-react'
import type { Lang } from '../data/portfolioData'

export type LabTabId = 'vr' | 'climb' | 'coop'

interface InteractiveMechanicsLabProps {
  lang: Lang
  activeTab: LabTabId
  onTabChange: (tab: LabTabId) => void
}

export const InteractiveMechanicsLab: React.FC<InteractiveMechanicsLabProps> = ({
  lang,
  activeTab,
  onTabChange,
}) => {
  return (
    <section id="mechanics-lab" className="relative py-24 sm:py-32 border-t border-white/[0.07]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Dual-tone RigX-style section header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400/90 mb-3">
              {lang === 'en' ? '02 / INTERACTIVE ENGINEERING SANDBOX' : '02 / 可交互工程机制沙盒'}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              <span className="text-white">
                {lang === 'en' ? 'Real bugs, solved.' : '真实难题，实时拆解。'}
              </span>{' '}
              <span className="text-slate-500">
                {lang === 'en' ? 'Test them live.' : '亲手操控验证。'}
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
              {lang === 'en'
                ? 'Interactive simplified simulations of three real gameplay engineering challenges from Naughty Cat, The Liberation of Ilmyrna, and DUNESHARD.'
                : '将我在 Naughty Cat、The Liberation of Ilmyrna 与 DUNESHARD 中真实排错并解决的三个核心机制，做成可直接上手对比的轻量化网页沙盒。'}
            </p>
          </div>

          {/* Minimal 999px segmented pill selector */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-[#090c12] p-1.5 self-start lg:self-end">
            {[
              {
                id: 'vr' as LabTabId,
                icon: Hand,
                label: lang === 'en' ? 'VR Wrist UI' : 'VR 腕部层级',
              },
              {
                id: 'climb' as LabTabId,
                icon: Mountain,
                label: lang === 'en' ? 'Climb Anchor' : '攀爬锚点',
              },
              {
                id: 'coop' as LabTabId,
                icon: Users,
                label: lang === 'en' ? 'Co-op Gate & Pool' : '双端锁房与对象池',
              },
            ].map((t) => {
              const Icon = t.icon
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTabChange(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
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

        {/* Corner-bracket technical sandbox viewport */}
        <div className="corner-brackets rounded-2xl border border-white/[0.08] bg-[#080b11] p-6 sm:p-8">
          {activeTab === 'vr' && <VRWristSimulator lang={lang} />}
          {activeTab === 'climb' && <ClimbAnchorSimulator lang={lang} />}
          {activeTab === 'coop' && <CoopGatePoolSimulator lang={lang} />}
        </div>
      </div>
    </section>
  )
}

/* ============================================================================
   SIMULATOR 1: Naughty Cat — VR Wrist Trigger & Toggle Ergonomics
   ============================================================================ */
const VRWristSimulator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [mode, setMode] = useState<'buggy' | 'fixed'>('buggy')
  const [handLayerGrabbing, setHandLayerGrabbing] = useState(true)
  const [isTouching, setIsTouching] = useState(false)
  const [panelToggledOpen, setPanelToggledOpen] = useState(false)
  const [completedTasks, setCompletedTasks] = useState<number[]>([0])
  const [log, setLog] = useState<string>(
    'Try touching the left-wrist watch sensor with the right hand.'
  )

  const isPanelVisible =
    mode === 'buggy' ? isTouching && !handLayerGrabbing : panelToggledOpen

  const handleTouchStart = () => {
    setIsTouching(true)
    if (mode === 'buggy') {
      if (handLayerGrabbing) {
        setLog(
          lang === 'en'
            ? 'BLOCKED: Trigger sits inside WatchHand hierarchy → inherited Grabbing Layer → collision ignored.'
            : '触发失败：触发器嵌套在手部层级内 → 继承运行时抓取 Layer → 碰撞检测失效。'
        )
      } else {
        setLog(
          lang === 'en'
            ? 'Opened while holding hand still… release hand and it closes immediately.'
            : '按住手腕时面板打开……松手移开即刻消失，无法自然阅读。'
        )
      }
    } else {
      setPanelToggledOpen((prev) => {
        const next = !prev
        setLog(
          next
            ? lang === 'en'
              ? 'TOGGLED OPEN: External trigger + Parent Constraint ignores hand-layer changes; move hand away freely.'
              : '切换开启：外置触发器 + Parent Constraint 免疫手部 Layer 变化，移开手即可从容浏览。'
            : lang === 'en'
            ? 'TOGGLED CLOSED: Second wrist tap cleanly dismissed the Mission Panel.'
            : '切换关闭：再次轻触手腕，任务面板收起。'
        )
        return next
      })
    }
  }

  const handleTouchEnd = () => {
    setIsTouching(false)
    if (mode === 'buggy' && !handLayerGrabbing) {
      setLog(
        lang === 'en'
          ? 'PANEL LOST ON EXIT: Player moved hand away to read → OnTriggerExit closed the UI.'
          : '移开即消失：玩家移开手准备阅读 → OnTriggerExit 瞬间关闭界面。'
      )
    }
  }

  const tasks = [
    { en: 'Rescue the fish back into the aquarium', zh: '把小鱼救回水族箱鱼缸' },
    { en: 'Open constrained kitchen drawer & inspect', zh: '拉开受限关节厨房抽屉' },
    { en: 'Climb the wall and knock down the vase', zh: '攀爬墙面并推落花瓶' },
    { en: 'Complete mini-golf shot to unlock portal', zh: '完成高尔夫击球解锁传送点' },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
          <span className="text-sky-400">Naughty Cat · Quest 3S</span>
          <span className="text-slate-500">Auto Hand VR</span>
        </div>

        <h3 className="font-display text-xl font-semibold text-white">
          {lang === 'en'
            ? 'VR Wrist Trigger Hierarchy & Toggle Fix'
            : 'VR 腕部触发器层级解耦与切换式界面修复'}
        </h3>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#05070a] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode('buggy')
              setPanelToggledOpen(false)
              setLog(
                lang === 'en'
                  ? 'BEFORE: Trigger nested in hand hierarchy + Hold-to-Open.'
                  : '【修复前】：触发器嵌套在手部层级 + 按住才显示。'
              )
            }}
            className={`rounded-full py-2 px-3 text-xs font-medium transition-all cursor-pointer ${
              mode === 'buggy'
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/35'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Before (Buggy)' : '修复前'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('fixed')
              setLog(
                lang === 'en'
                  ? 'AFTER: External Trigger + Parent Constraint + Toggle.'
                  : '【修复后】：外置触发器 + Parent Constraint + 单触开关。'
              )
            }}
            className={`rounded-full py-2 px-3 text-xs font-medium transition-all cursor-pointer ${
              mode === 'fixed'
                ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'After (Fixed)' : '修复后'}
          </button>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#0b0f17] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-300">
              {lang === 'en' ? 'Auto Hand Runtime Layer' : '运行时手部 Layer'}
            </span>
            <button
              type="button"
              onClick={() => setHandLayerGrabbing((v) => !v)}
              className={`rounded-full px-3 py-1 font-mono text-[10px] border cursor-pointer transition-all ${
                handLayerGrabbing
                  ? 'border-sky-400/40 bg-sky-400/10 text-sky-200'
                  : 'border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              {handLayerGrabbing ? 'Layer: Grabbing' : 'Layer: Default'}
            </button>
          </div>

          <div className="font-mono text-[11px] leading-relaxed rounded-lg bg-[#05070a] p-3 text-slate-400 border border-white/[0.05]">
            {mode === 'buggy' ? (
              <>
                <div>LeftHand (Layer: {handLayerGrabbing ? 'Grabbing' : 'Default'})</div>
                <div className="pl-4 text-rose-300">
                  └─ WatchTrigger <span className="text-rose-400/70">[inherits Layer]</span>
                </div>
              </>
            ) : (
              <>
                <div>LeftHand (Layer: {handLayerGrabbing ? 'Grabbing' : 'Default'})</div>
                <div className="pl-4 text-slate-600">└─ WatchAnchorRef</div>
                <div className="text-sky-300">
                  WatchTrigger_External <span className="text-sky-400/70">[ParentConstraint]</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
            mode === 'buggy'
              ? 'border-rose-500/25 bg-rose-500/[0.07] text-rose-200'
              : 'border-sky-400/25 bg-sky-400/[0.07] text-sky-100'
          }`}
        >
          {mode === 'buggy' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-sky-400" />
          )}
          <span>{log}</span>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#05070a] p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center min-h-[260px]">
          <div className="flex flex-col items-center justify-center gap-5">
            <div className="relative flex items-center justify-center w-44 h-44 rounded-full border border-white/[0.08] bg-[#0a0e16]">
              <div className="w-28 h-11 rounded-full bg-gradient-to-r from-slate-600 to-slate-400 flex items-center justify-center relative">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                    isTouching
                      ? 'scale-110 border-sky-300 bg-sky-400/30 shadow-[0_0_24px_rgba(82,178,232,0.5)]'
                      : 'border-white/20 bg-[#05070a]'
                  }`}
                >
                  <div className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                </div>
              </div>
              <span className="absolute bottom-3.5 font-mono text-[10px] tracking-wider text-slate-500">
                WRIST SENSOR
              </span>
            </div>

            <button
              type="button"
              onMouseDown={handleTouchStart}
              onMouseUp={handleTouchEnd}
              onMouseLeave={() => isTouching && handleTouchEnd()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="w-full max-w-[230px] flex items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-200 active:scale-95 text-[#05070a] font-semibold text-xs py-3 px-4 transition-all cursor-pointer select-none"
            >
              <Hand className="h-4 w-4" />
              <span>
                {mode === 'buggy'
                  ? lang === 'en'
                    ? 'Hold to Touch Wrist'
                    : '按住触碰左手腕'
                  : lang === 'en'
                  ? 'Tap Wrist to Toggle'
                  : '轻触切换任务面板'}
              </span>
            </button>
          </div>

          <div className="flex flex-col justify-center">
            <div
              className={`rounded-xl border p-4 transition-all duration-300 ${
                isPanelVisible
                  ? 'opacity-100 translate-y-0 border-sky-400/40 bg-[#0b1019] shadow-[0_0_30px_rgba(82,178,232,0.12)]'
                  : 'opacity-20 translate-y-2 border-white/10 bg-[#090c12] pointer-events-none'
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-sky-300">
                  MISSIONS · SCROLL VIEW
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {completedTasks.length}/{tasks.length}
                </span>
              </div>
              <div className="space-y-2">
                {tasks.map((t, idx) => {
                  const done = completedTasks.includes(idx)
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setCompletedTasks((prev) =>
                          prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                        )
                      }
                      className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-all cursor-pointer ${
                        done
                          ? 'bg-sky-400/15 text-sky-200 line-through'
                          : 'bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          done ? 'text-sky-400' : 'text-slate-600'
                        }`}
                      />
                      <span>{t[lang]}</span>
                    </button>
                  )
                })}
              </div>
              {completedTasks.length === tasks.length && (
                <div className="mt-3 rounded-lg bg-sky-400/15 border border-sky-400/35 px-2.5 py-1.5 font-mono text-[10px] text-sky-200 text-center">
                  {lang === 'en'
                    ? 'LevelTaskManager: Teleport Portal Unlocked'
                    : 'LevelTaskManager：关卡传送点已解锁'}
                </div>
              )}
            </div>
            {!isPanelVisible && (
              <p className="mt-2 text-center font-mono text-[10px] tracking-wider text-slate-600">
                {lang === 'en' ? '[ PANEL HIDDEN ]' : '[ 面板当前不可见 ]'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
   SIMULATOR 2: The Liberation of Ilmyrna — Climb-Anchor & Palm Alignment
   ============================================================================ */
const ClimbAnchorSimulator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [offsetX, setOffsetX] = useState(28)
  const [offsetY, setOffsetY] = useState(-24)
  const [anchorIndex, setAnchorIndex] = useState(0)
  const [animState, setAnimState] = useState<'Hang' | 'LedgeMove' | 'Calibrated'>('Hang')

  const anchors = [
    { x: 140, y: 120, label: 'Anchor A' },
    { x: 260, y: 102, label: 'Anchor B' },
    { x: 375, y: 124, label: 'Anchor C' },
  ]
  const currentAnchor = anchors[anchorIndex]
  const alignmentError = Math.round(Math.hypot(offsetX, offsetY))
  const isAligned = alignmentError <= 6

  const applyCalibration = () => {
    setOffsetX(0)
    setOffsetY(0)
    setAnimState('Calibrated')
  }

  const nextAnchor = () => {
    setAnimState('LedgeMove')
    setAnchorIndex((prev) => (prev + 1) % anchors.length)
    setTimeout(() => {
      setAnimState(isAligned ? 'Calibrated' : 'Hang')
    }, 450)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
          <span className="text-sky-400">Ilmyrna · 3D RPG</span>
          <span className="text-slate-500">Animator + IK Offset</span>
        </div>

        <h3 className="font-display text-xl font-semibold text-white">
          {lang === 'en'
            ? 'Climb-Anchor Calibration & Ledge Traversal'
            : '攀爬手掌锚点校准与跨点状态机'}
        </h3>

        <p className="text-xs text-slate-400 leading-relaxed">
          {lang === 'en'
            ? 'Adjust player offsets to recreate the palm misalignment from the raw store plugin, then calibrate the anchor and traverse between ledge points.'
            : '拖动偏移滑块复现原始插件的手掌悬空/穿模问题，再一键校准并测试跨点连续横移过渡。'}
        </p>

        <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#0b0f17] p-4">
          <div>
            <div className="flex justify-between font-mono text-xs mb-1.5">
              <span className="text-slate-300">Player Offset X</span>
              <span className={Math.abs(offsetX) <= 4 ? 'text-sky-300' : 'text-rose-300'}>
                {offsetX > 0 ? `+${offsetX}` : offsetX} cm
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              value={offsetX}
              onChange={(e) => setOffsetX(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between font-mono text-xs mb-1.5">
              <span className="text-slate-300">Player Offset Y</span>
              <span className={Math.abs(offsetY) <= 4 ? 'text-sky-300' : 'text-rose-300'}>
                {offsetY > 0 ? `+${offsetY}` : offsetY} cm
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              value={offsetY}
              onChange={(e) => setOffsetY(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={applyCalibration}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-white hover:bg-slate-200 py-2.5 px-3 text-xs font-semibold text-[#05070a] cursor-pointer transition-all"
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'Apply Calibration' : '应用锚点校准'}</span>
            </button>
            <button
              type="button"
              onClick={nextAnchor}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] py-2.5 px-3 text-xs font-medium text-white cursor-pointer transition-all"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'Next Anchor' : '横移下一点'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 font-mono text-[11px]">
          <div className="rounded-xl border border-white/[0.08] bg-[#05070a] p-3">
            <div className="text-[10px] text-slate-500">ERROR</div>
            <div className={isAligned ? 'text-sky-300 font-semibold' : 'text-rose-400 font-semibold'}>
              {alignmentError} cm
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#05070a] p-3">
            <div className="text-[10px] text-slate-500">STATE</div>
            <div className="text-slate-200 font-semibold">{animState}</div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#05070a] p-3">
            <div className="text-[10px] text-slate-500">TARGET</div>
            <div className="text-slate-200 font-semibold">{currentAnchor.label}</div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#05070a] p-4">
        <svg viewBox="0 0 520 280" className="w-full h-auto rounded-xl bg-[#080c14]">
          <rect x="40" y="90" width="440" height="170" rx="8" fill="#0f1522" stroke="#1e293b" />
          <path
            d="M55 120 L140 120 L260 102 L375 124 L465 118 L465 134 L375 140 L260 118 L140 136 L55 136 Z"
            fill="#273449"
            stroke="#475569"
            strokeWidth="1"
          />
          <polyline
            points="140,120 260,102 375,124"
            fill="none"
            stroke="#52b2e8"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            opacity="0.55"
          />

          {anchors.map((a, idx) => {
            const active = idx === anchorIndex
            return (
              <g key={a.label} onClick={() => setAnchorIndex(idx)} className="cursor-pointer">
                <circle
                  cx={a.x}
                  cy={a.y}
                  r={active ? 13 : 8}
                  fill={active ? 'rgba(82,178,232,0.18)' : 'rgba(255,255,255,0.04)'}
                  stroke={active ? '#52b2e8' : '#475569'}
                  strokeWidth="1.5"
                />
                <circle cx={a.x} cy={a.y} r="3" fill={active ? '#7dd3fc' : '#64748b'} />
                <text
                  x={a.x}
                  y={a.y - 20}
                  textAnchor="middle"
                  fill={active ? '#93c5fd' : '#64748b'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {a.label}
                </text>
              </g>
            )
          })}

          <g
            style={{
              transform: `translate(${currentAnchor.x + offsetX}px, ${currentAnchor.y + offsetY}px)`,
              transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {!isAligned && (
              <line
                x1={0}
                y1={0}
                x2={-offsetX}
                y2={-offsetY}
                stroke="#fb7185"
                strokeWidth="1.8"
                strokeDasharray="3 3"
              />
            )}
            <circle
              cx={-14}
              cy={0}
              r={5.5}
              fill={isAligned ? '#52b2e8' : '#fb7185'}
              stroke="#05070a"
              strokeWidth="1.5"
            />
            <circle
              cx={14}
              cy={0}
              r={5.5}
              fill={isAligned ? '#52b2e8' : '#fb7185'}
              stroke="#05070a"
              strokeWidth="1.5"
            />
            <line x1={-14} y1={4} x2={-10} y2={38} stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
            <line x1={14} y1={4} x2={10} y2={38} stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx={0} cy={22} r={11.5} fill="#e2e8f0" />
            <rect x={-12} y={36} width={24} height={35} rx={7} fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            <line x1={-6} y1={71} x2={-9} y2={105} stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
            <line x1={6} y1={71} x2={9} y2={105} stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
          </g>

          <rect x="16" y="16" width="230" height="26" rx="13" fill="#05070a" opacity="0.9" />
          <text
            x="28"
            y="33"
            fill={isAligned ? '#7dd3fc' : '#fb7185'}
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
          >
            {isAligned ? '✓ PALM CONTACT CALIBRATED' : '✕ PALM MISALIGNED FROM ANCHOR'}
          </text>
        </svg>
      </div>
    </div>
  )
}

/* ============================================================================
   SIMULATOR 3: DUNESHARD — Dual-Client Room Gate & Enemy Object Pool
   ============================================================================ */
const CoopGatePoolSimulator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [syncMode, setSyncMode] = useState<'buggy' | 'fixed'>('fixed')
  const [p1InRoom, setP1InRoom] = useState(true)
  const [p2InRoom, setP2InRoom] = useState(false)
  const [activeEnemies, setActiveEnemies] = useState(0)
  const [pooledEnemies, setPooledEnemies] = useState(6)
  const [totalInstantiated, setTotalInstantiated] = useState(6)
  const [wave, setWave] = useState(0)

  const gateLocked =
    syncMode === 'buggy'
      ? (p1InRoom || p2InRoom) && activeEnemies > 0
      : p1InRoom && p2InRoom && activeEnemies > 0

  const isPlayerLockedOut = syncMode === 'buggy' && gateLocked && (!p1InRoom || !p2InRoom)

  const startWave = () => {
    const canStart = syncMode === 'buggy' ? p1InRoom || p2InRoom : p1InRoom && p2InRoom
    if (!canStart) return
    const spawnCount = 4
    setWave((w) => w + 1)
    if (syncMode === 'fixed') {
      const reused = Math.min(pooledEnemies, spawnCount)
      const newlyCreated = spawnCount - reused
      setPooledEnemies((p) => p - reused)
      setTotalInstantiated((t) => t + newlyCreated)
      setActiveEnemies((a) => a + spawnCount)
    } else {
      setTotalInstantiated((t) => t + spawnCount)
      setActiveEnemies((a) => a + spawnCount)
    }
  }

  const clearWave = () => {
    if (activeEnemies === 0) return
    if (syncMode === 'fixed') {
      setPooledEnemies((p) => p + activeEnemies)
    }
    setActiveEnemies(0)
  }

  const resetSim = () => {
    setP1InRoom(true)
    setP2InRoom(false)
    setActiveEnemies(0)
    setPooledEnemies(6)
    setTotalInstantiated(6)
    setWave(0)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
          <span className="text-sky-400">DUNESHARD · Photon PUN 2</span>
          <span className="text-slate-500">2-Client Sync + Pool</span>
        </div>

        <h3 className="font-display text-xl font-semibold text-white">
          {lang === 'en'
            ? 'Dual-Client Encounter Gate & Enemy Object Pool'
            : '双客户端联机封门同步与敌人对象池复用'}
        </h3>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#05070a] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setSyncMode('buggy')
              setActiveEnemies(0)
            }}
            className={`rounded-full py-2 px-3 text-xs font-medium transition-all cursor-pointer ${
              syncMode === 'buggy'
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/35'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? '1-Client Bug' : '早期单人误封门'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSyncMode('fixed')
              setActiveEnemies(0)
            }}
            className={`rounded-full py-2 px-3 text-xs font-medium transition-all cursor-pointer ${
              syncMode === 'fixed'
                ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Dual-Sync + Pool' : '双端同步 + 对象池'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => !gateLocked && setP1InRoom((v) => !v)}
            disabled={gateLocked}
            className={`rounded-xl border p-3 text-left transition-all cursor-pointer disabled:opacity-45 ${
              p1InRoom
                ? 'border-sky-400/45 bg-sky-400/10 text-sky-100'
                : 'border-white/10 bg-[#0b0f17] text-slate-400'
            }`}
          >
            <div className="font-mono text-[10px] text-sky-300">CLIENT 1 (EDITOR)</div>
            <div className="text-xs font-medium mt-0.5">
              {p1InRoom
                ? lang === 'en'
                  ? 'Inside Room'
                  : '已进入战区'
                : lang === 'en'
                ? 'Outside Gate'
                : '仍在门外'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => !gateLocked && setP2InRoom((v) => !v)}
            disabled={gateLocked}
            className={`rounded-xl border p-3 text-left transition-all cursor-pointer disabled:opacity-45 ${
              p2InRoom
                ? 'border-sky-400/45 bg-sky-400/10 text-sky-100'
                : 'border-white/10 bg-[#0b0f17] text-slate-400'
            }`}
          >
            <div className="font-mono text-[10px] text-slate-300">CLIENT 2 (BUILD)</div>
            <div className="text-xs font-medium mt-0.5">
              {p2InRoom
                ? lang === 'en'
                  ? 'Inside Room'
                  : '已进入战区'
                : lang === 'en'
                ? 'Outside Gate'
                : '仍在门外'}
            </div>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startWave}
            disabled={syncMode === 'fixed' ? !(p1InRoom && p2InRoom) : !(p1InRoom || p2InRoom)}
            className="flex-1 rounded-full bg-white hover:bg-slate-200 disabled:bg-white/10 disabled:text-slate-500 text-[#05070a] font-semibold text-xs py-2.5 px-4 cursor-pointer transition-all"
          >
            {lang === 'en' ? 'Trigger Wave (+4)' : '触发刷怪 (+4)'}
          </button>
          <button
            type="button"
            onClick={clearWave}
            disabled={activeEnemies === 0}
            className="rounded-full border border-sky-400/35 bg-sky-400/10 hover:bg-sky-400/20 disabled:opacity-35 text-sky-200 font-medium text-xs py-2.5 px-4 cursor-pointer transition-all"
          >
            {lang === 'en' ? 'Clear Wave' : '清怪回收'}
          </button>
          <button
            type="button"
            onClick={resetSim}
            className="rounded-full border border-white/10 bg-[#0b0f17] hover:border-white/25 p-2.5 text-slate-300 cursor-pointer"
            title="Reset"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {isPlayerLockedOut && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>
              {lang === 'en'
                ? 'DESYNC REPRODUCED: Barrier sealed on single-client entry—teammate stranded outside.'
                : '已复现缺陷：仅单人踏入即封锁屏障，队友被锁死在战区外。'}
            </span>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#05070a] p-5">
          <div className="flex items-center justify-between mb-4 font-mono text-[11px]">
            <span className="text-slate-400">ENCOUNTER ROOM #{Math.max(1, wave)}</span>
            <span
              className={`px-2.5 py-0.5 rounded-full border text-[10px] ${
                gateLocked
                  ? 'border-rose-400/45 bg-rose-500/10 text-rose-200'
                  : 'border-sky-400/40 bg-sky-400/10 text-sky-200'
              }`}
            >
              {gateLocked ? 'BARRIER SEALED' : 'ROUTE OPEN'}
            </span>
          </div>

          <div className="grid grid-cols-12 gap-3 items-center min-h-[145px]">
            <div className="col-span-4 rounded-xl border border-dashed border-white/12 bg-[#090c12] p-3 h-full flex flex-col justify-center gap-2">
              <div className="font-mono text-[10px] text-slate-500 text-center">CORRIDOR</div>
              <div className="flex flex-wrap justify-center gap-2">
                {!p1InRoom && (
                  <span className="rounded-full bg-sky-400/15 border border-sky-400/50 px-2.5 py-0.5 font-mono text-[11px] text-sky-200">
                    P1
                  </span>
                )}
                {!p2InRoom && (
                  <span className="rounded-full bg-white/10 border border-white/25 px-2.5 py-0.5 font-mono text-[11px] text-slate-200">
                    P2
                  </span>
                )}
                {p1InRoom && p2InRoom && (
                  <span className="font-mono text-[10px] text-slate-600">Empty</span>
                )}
              </div>
            </div>

            <div className="col-span-1 flex items-center justify-center h-full">
              <div
                className={`w-2 h-24 rounded-full transition-all duration-300 ${
                  gateLocked
                    ? 'bg-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.75)]'
                    : 'bg-sky-400/25 border border-dashed border-sky-400/45'
                }`}
              />
            </div>

            <div className="col-span-7 rounded-xl border border-white/10 bg-[#0b1019] p-3.5 h-full flex flex-col justify-between">
              <div className="font-mono text-[10px] text-slate-500">SHARED COMBAT ARENA</div>
              <div className="flex flex-wrap items-center gap-2 my-2">
                {p1InRoom && (
                  <span className="rounded-full bg-sky-400/20 border border-sky-400/50 px-2.5 py-0.5 font-mono text-[11px] text-sky-100">
                    P1 Ready
                  </span>
                )}
                {p2InRoom && (
                  <span className="rounded-full bg-white/12 border border-white/25 px-2.5 py-0.5 font-mono text-[11px] text-slate-100">
                    P2 Ready
                  </span>
                )}
                {Array.from({ length: activeEnemies }).map((_, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-rose-500/20 border border-rose-400/45 px-2 py-0.5 font-mono text-[10px] text-rose-200"
                  >
                    Mob#{i + 1}
                  </span>
                ))}
              </div>
              <div className="font-mono text-[10px] text-slate-500">
                {syncMode === 'fixed' && !(p1InRoom && p2InRoom)
                  ? lang === 'en'
                    ? 'Waiting for both clients before sealing…'
                    : '等待双客户端全部进入后封锁…'
                  : activeEnemies > 0
                  ? lang === 'en'
                    ? 'Clear enemies to recycle into pool.'
                    : '击败敌人以回收至对象池。'
                  : lang === 'en'
                  ? 'Ready for next wave.'
                  : '已就绪。'}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 font-mono text-xs">
          <div className="rounded-xl border border-white/[0.08] bg-[#05070a] p-3.5">
            <div className="text-[10px] text-slate-500">ACTIVE</div>
            <div className="text-lg font-semibold text-rose-300 mt-0.5">{activeEnemies}</div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#05070a] p-3.5">
            <div className="text-[10px] text-slate-500">POOLED</div>
            <div className="text-lg font-semibold text-sky-300 mt-0.5">
              {syncMode === 'fixed' ? pooledEnemies : 'N/A'}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#05070a] p-3.5">
            <div className="text-[10px] text-slate-500">INSTANTIATED</div>
            <div
              className={`text-lg font-semibold mt-0.5 ${
                totalInstantiated > 10 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {totalInstantiated}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
