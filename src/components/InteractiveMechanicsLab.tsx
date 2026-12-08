import React, { useState } from 'react'
import {
  Hand,
  Mountain,
  Users,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Zap,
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
    <section id="mechanics-lab" className="relative py-20 border-t border-white/8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-xs text-amber-300 mb-3">
              <Zap className="h-3.5 w-3.5" />
              <span>
                {lang === 'en'
                  ? 'INTERACTIVE ENGINEERING SANDBOX'
                  : '可交互工程机制沙盒'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {lang === 'en'
                ? 'Play the Problems I Solved'
                : '亲手体验我解决过的三个真实工程难题'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
              {lang === 'en'
                ? 'Instead of static text alone, interact directly with simplified simulations of three real engineering challenges from Naughty Cat, The Liberation of Ilmyrna, and DUNESHARD.'
                : '不止于静态图文——直接在网页内操控三段简化交互模拟，直观对比 Naughty Cat、The Liberation of Ilmyrna 与 DUNESHARD 中我真实排查并修复的核心系统机制。'}
            </p>
          </div>

          {/* Tab pills */}
          <div className="flex flex-wrap gap-2">
            {[
              {
                id: 'vr' as LabTabId,
                icon: Hand,
                label: lang === 'en' ? '01 · VR Wrist UI' : '01 · VR 腕部层级',
                sub: 'Naughty Cat',
                color: '#f5a623',
              },
              {
                id: 'climb' as LabTabId,
                icon: Mountain,
                label: lang === 'en' ? '02 · Climb Anchor' : '02 · 攀爬锚点校准',
                sub: 'Ilmyrna',
                color: '#ff6b8b',
              },
              {
                id: 'coop' as LabTabId,
                icon: Users,
                label: lang === 'en' ? '03 · Co-op Gate & Pool' : '03 · 双端锁房与对象池',
                sub: 'DUNESHARD',
                color: '#e69f42',
              },
            ].map((t) => {
              const Icon = t.icon
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTabChange(t.id)}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-white/30 bg-white/10 text-white shadow-lg'
                      : 'border-white/10 bg-[#111520] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{ color: active ? t.color : undefined }}
                  />
                  <div>
                    <div className="text-xs font-semibold leading-tight">{t.label}</div>
                    <div className="font-mono text-[10px] text-slate-400">{t.sub}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Active Sandbox Card */}
        <div className="rounded-2xl border border-white/10 bg-[#0e121b] p-5 sm:p-7 shadow-2xl">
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
            ? 'BLOCKED: Trigger sits inside WatchHand hierarchy → inherited Grabbing Layer → collision ignored!'
            : '触发失败：触发器嵌套在手部层级内 → 继承了运行时抓取 Layer → 碰撞检测失效！'
        )
      } else {
        setLog(
          lang === 'en'
            ? 'Panel opened while holding hand still… release hand and it vanishes immediately!'
            : '持续按住手腕时面板打开……一旦移开手，面板会立刻消失，无法阅读！'
        )
      }
    } else {
      setPanelToggledOpen((prev) => {
        const next = !prev
        setLog(
          next
            ? lang === 'en'
              ? 'TOGGLED OPEN: External trigger + Parent Constraint ignores hand-layer changes; move hand away freely to read.'
              : '切换开启：外置触发器 + Parent Constraint 免疫手部 Layer 变化，移开手即可从容滚动阅读！'
            : lang === 'en'
            ? 'TOGGLED CLOSED: Second wrist tap cleanly dismissed the Mission Panel.'
            : '切换关闭：再次轻触手腕，任务面板干净收起。'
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
          ? 'PANEL LOST ON EXIT: Player moved hand away to read → OnTriggerExit closed the UI!'
          : '移开即消失：玩家移开手准备看任务 → OnTriggerExit 瞬间关闭了界面！'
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls & Explanation */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider text-amber-400">
            Naughty Cat · Meta Quest 3S
          </span>
          <span className="font-mono text-[11px] text-slate-400">Unity + Auto Hand VR</span>
        </div>

        <h3 className="font-display text-xl font-bold text-white">
          {lang === 'en'
            ? 'VR Wrist Trigger Hierarchy & Toggle Fix'
            : 'VR 腕部触发器层级解耦与切换式界面修复'}
        </h3>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#090b10] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode('buggy')
              setPanelToggledOpen(false)
              setLog(
                lang === 'en'
                  ? 'Switched to BEFORE: Trigger nested in hand hierarchy + Hold-to-Open.'
                  : '已切换至【修复前】：触发器嵌套在手部层级 + 按住才显示。'
              )
            }}
            className={`rounded-lg py-2 px-3 text-xs font-semibold transition-all cursor-pointer ${
              mode === 'buggy'
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Before (Buggy)' : '修复前（层级冲突）'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('fixed')
              setLog(
                lang === 'en'
                  ? 'Switched to AFTER: External Trigger + Parent Constraint + Toggle.'
                  : '已切换至【修复后】：外置触发器 + Parent Constraint + 单触开关。'
              )
            }}
            className={`rounded-lg py-2 px-3 text-xs font-semibold transition-all cursor-pointer ${
              mode === 'fixed'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'After (Fixed)' : '修复后（Parent Constraint）'}
          </button>
        </div>

        {/* Runtime Auto Hand Layer simulation */}
        <div className="rounded-xl border border-white/10 bg-[#121723] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-200">
              {lang === 'en' ? 'Auto Hand Runtime Layer' : 'Auto Hand 运行时手部 Layer'}
            </span>
            <button
              type="button"
              onClick={() => setHandLayerGrabbing((v) => !v)}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] border cursor-pointer transition-all ${
                handLayerGrabbing
                  ? 'border-amber-400/40 bg-amber-400/15 text-amber-200'
                  : 'border-slate-600 bg-slate-800 text-slate-300'
              }`}
            >
              {handLayerGrabbing ? 'Layer: Grabbing (Mutated)' : 'Layer: Default'}
            </button>
          </div>

          <div className="font-mono text-[11px] leading-relaxed rounded-lg bg-[#090b10] p-2.5 text-slate-300 border border-white/5">
            {mode === 'buggy' ? (
              <>
                <div className="text-slate-400">LeftHand (Layer: {handLayerGrabbing ? 'Grabbing' : 'Default'})</div>
                <div className="pl-4 text-rose-300">
                  └─ WatchTrigger <span className="text-rose-400/80">[inherits Layer!]</span>
                </div>
              </>
            ) : (
              <>
                <div className="text-slate-400">LeftHand (Layer: {handLayerGrabbing ? 'Grabbing' : 'Default'})</div>
                <div className="pl-4 text-slate-500">└─ WatchAnchorRef</div>
                <div className="text-emerald-300">
                  WatchTrigger_External <span className="text-emerald-400/80">[ParentConstraint → Ref]</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Status Log */}
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
            mode === 'buggy'
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          {mode === 'buggy' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
          )}
          <span>{log}</span>
        </div>
      </div>

      {/* Interactive VR Viewport Area */}
      <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-gradient-to-br from-[#131926] to-[#0b0e16] p-5 relative overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center min-h-[260px]">
          {/* Left Wrist + Touch Button */}
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="relative flex items-center justify-center w-44 h-44 rounded-full border border-dashed border-white/15 bg-[#090b10]/70">
              {/* Stylized VR Paw/Wrist */}
              <div className="w-28 h-12 rounded-full bg-gradient-to-r from-amber-200/80 to-amber-400/80 shadow-inner flex items-center justify-center relative">
                <div
                  className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all ${
                    isTouching
                      ? 'scale-110 border-amber-300 bg-amber-400/30 shadow-[0_0_24px_rgba(245,166,35,0.6)]'
                      : 'border-slate-700 bg-slate-900'
                  }`}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                </div>
              </div>
              <span className="absolute bottom-3 font-mono text-[10px] text-slate-400">
                LEFT WRIST WATCH SENSOR
              </span>
            </div>

            <button
              type="button"
              onMouseDown={handleTouchStart}
              onMouseUp={handleTouchEnd}
              onMouseLeave={() => isTouching && handleTouchEnd()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="w-full max-w-[230px] flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-[#090b10] font-semibold text-xs py-3 px-4 transition-all shadow-lg cursor-pointer select-none"
            >
              <Hand className="h-4 w-4" />
              <span>
                {mode === 'buggy'
                  ? lang === 'en'
                    ? 'Hold to Touch Wrist'
                    : '按住触碰左手腕（松手即断）'
                  : lang === 'en'
                  ? 'Tap Wrist to Toggle Panel'
                  : '轻触左手腕切换任务面板'}
              </span>
            </button>
          </div>

          {/* Floating VR Mission Scroll View */}
          <div className="flex flex-col justify-center">
            <div
              className={`rounded-xl border p-4 transition-all duration-300 ${
                isPanelVisible
                  ? 'opacity-100 translate-y-0 border-amber-400/50 bg-[#1a1610]/95 shadow-[0_0_30px_rgba(245,166,35,0.18)]'
                  : 'opacity-25 translate-y-2 border-white/10 bg-[#0d111a] pointer-events-none'
              }`}
            >
              <div className="flex items-center justify-between border-b border-amber-400/20 pb-2 mb-3">
                <span className="font-mono text-xs font-bold tracking-wider text-amber-300">
                  MISSIONS · SCROLL VIEW
                </span>
                <span className="font-mono text-[10px] text-amber-200/70">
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
                          ? 'bg-emerald-500/15 text-emerald-200 line-through'
                          : 'bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          done ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      />
                      <span>{t[lang]}</span>
                    </button>
                  )
                })}
              </div>
              {completedTasks.length === tasks.length && (
                <div className="mt-3 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1.5 font-mono text-[11px] text-emerald-200 text-center">
                  {lang === 'en'
                    ? 'LevelTaskManager: Teleport Portal Unlocked!'
                    : 'LevelTaskManager：关卡传送点已解锁！'}
                </div>
              )}
            </div>
            {!isPanelVisible && (
              <p className="mt-2 text-center font-mono text-[11px] text-slate-500">
                {lang === 'en' ? '[ Panel Hidden ]' : '[ 面板当前不可见 ]'}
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider text-rose-400">
            The Liberation of Ilmyrna · 3D RPG
          </span>
          <span className="font-mono text-[11px] text-slate-400">Unity Animator + IK Offset</span>
        </div>

        <h3 className="font-display text-xl font-bold text-white">
          {lang === 'en'
            ? 'Climb-Anchor Calibration & Ledge Traversal'
            : '攀爬手掌锚点校准与跨点状态机'}
        </h3>

        <p className="text-xs text-slate-400 leading-relaxed">
          {lang === 'en'
            ? 'Drag the player offset sliders to recreate the floating/clipping palm bug from the raw store plugin, then calibrate the contact anchor and test lateral transitions.'
            : '拖动下方角色偏移滑块重现原始插件的手掌悬空/穿模问题，再一键应用校准并测试跨攀爬点的连续横移过渡。'}
        </p>

        {/* Sliders */}
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#121723] p-4">
          <div>
            <div className="flex justify-between font-mono text-xs mb-1">
              <span className="text-slate-300">Player Offset X</span>
              <span className={Math.abs(offsetX) <= 4 ? 'text-emerald-400' : 'text-rose-300'}>
                {offsetX > 0 ? `+${offsetX}` : offsetX} cm
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              value={offsetX}
              onChange={(e) => setOffsetX(Number(e.target.value))}
              className="w-full accent-rose-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between font-mono text-xs mb-1">
              <span className="text-slate-300">Player Offset Y</span>
              <span className={Math.abs(offsetY) <= 4 ? 'text-emerald-400' : 'text-rose-300'}>
                {offsetY > 0 ? `+${offsetY}` : offsetY} cm
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              value={offsetY}
              onChange={(e) => setOffsetY(Number(e.target.value))}
              className="w-full accent-rose-400 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={applyCalibration}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 py-2 px-3 text-xs font-semibold text-emerald-200 cursor-pointer transition-all"
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'Apply Calibrated Anchor' : '应用锚点校准'}</span>
            </button>
            <button
              type="button"
              onClick={nextAnchor}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 py-2 px-3 text-xs font-semibold text-rose-200 cursor-pointer transition-all"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'Traverse Next Point' : '横移至下一点'}</span>
            </button>
          </div>
        </div>

        {/* Live Telemetry */}
        <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
          <div className="rounded-lg border border-white/10 bg-[#090b10] p-2.5">
            <div className="text-slate-500">ERROR</div>
            <div className={isAligned ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
              {alignmentError} cm
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#090b10] p-2.5">
            <div className="text-slate-500">STATE</div>
            <div className="text-sky-300 font-bold">{animState}</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#090b10] p-2.5">
            <div className="text-slate-500">TARGET</div>
            <div className="text-amber-300 font-bold">{currentAnchor.label}</div>
          </div>
        </div>
      </div>

      {/* Interactive SVG Climb Ledge Canvas */}
      <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0a0e17] p-4">
        <svg viewBox="0 0 520 280" className="w-full h-auto rounded-xl bg-[#0d1422]">
          {/* Sky & Island backdrop */}
          <defs>
            <linearGradient id="ledgeWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6e472b" />
              <stop offset="100%" stopColor="#432918" />
            </linearGradient>
          </defs>
          {/* Wooden fortress wall */}
          <rect x="40" y="90" width="440" height="170" rx="8" fill="#1b2438" stroke="#2c3a57" />
          <path d="M55 120 L140 120 L260 102 L375 124 L465 118 L465 136 L375 142 L260 120 L140 138 L55 138 Z" fill="url(#ledgeWood)" />

          {/* Climb path dotted guide */}
          <polyline
            points="140,120 260,102 375,124"
            fill="none"
            stroke="#ff6b8b"
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity="0.55"
          />

          {/* Climb Anchors */}
          {anchors.map((a, idx) => {
            const active = idx === anchorIndex
            return (
              <g
                key={a.label}
                onClick={() => setAnchorIndex(idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={a.x}
                  cy={a.y}
                  r={active ? 14 : 9}
                  fill={active ? 'rgba(255,107,139,0.22)' : 'rgba(255,255,255,0.06)'}
                  stroke={active ? '#ff6b8b' : '#64748b'}
                  strokeWidth="2"
                />
                <circle cx={a.x} cy={a.y} r="3.5" fill={active ? '#ff6b8b' : '#94a3b8'} />
                <text
                  x={a.x}
                  y={a.y - 20}
                  textAnchor="middle"
                  fill={active ? '#fda4af' : '#64748b'}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {a.label}
                </text>
              </g>
            )
          })}

          {/* Character Rig positioned by currentAnchor + offsets */}
          <g
            style={{
              transform: `translate(${currentAnchor.x + offsetX}px, ${currentAnchor.y + offsetY}px)`,
              transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Error vector line from palm to real anchor */}
            {!isAligned && (
              <line
                x1={0}
                y1={0}
                x2={-offsetX}
                y2={-offsetY}
                stroke="#f43f5e"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
            )}
            {/* Hands / Palms */}
            <circle
              cx={-14}
              cy={0}
              r={5.5}
              fill={isAligned ? '#34d399' : '#f43f5e'}
              stroke="#090b10"
              strokeWidth="1.5"
            />
            <circle
              cx={14}
              cy={0}
              r={5.5}
              fill={isAligned ? '#34d399' : '#f43f5e'}
              stroke="#090b10"
              strokeWidth="1.5"
            />
            {/* Arms */}
            <line x1={-14} y1={4} x2={-10} y2={38} stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
            <line x1={14} y1={4} x2={10} y2={38} stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
            {/* Head + Hat silhouette */}
            <circle cx={0} cy={22} r={12} fill="#cbd5e1" />
            <ellipse cx={0} cy={13} rx={19} ry={5} fill="#334155" stroke="#94a3b8" strokeWidth="1" />
            {/* Torso */}
            <rect x={-13} y={36} width={26} height={36} rx={8} fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Legs */}
            <line x1={-6} y1={72} x2={-9} y2={106} stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
            <line x1={6} y1={72} x2={9} y2={106} stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* Status Banner */}
          <rect x="16" y="16" width="235" height="28" rx="6" fill="#090b10" opacity="0.85" />
          <text
            x="28"
            y="34"
            fill={isAligned ? '#34d399' : '#fb7185'}
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            {isAligned
              ? '✓ PALM CONTACT CALIBRATED'
              : '✕ PALM MISALIGNED FROM ANCHOR'}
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
      // Reuse from pool
      const reused = Math.min(pooledEnemies, spawnCount)
      const newlyCreated = spawnCount - reused
      setPooledEnemies((p) => p - reused)
      setTotalInstantiated((t) => t + newlyCreated)
      setActiveEnemies((a) => a + spawnCount)
    } else {
      // Naive instantiate every wave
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider text-amber-400">
            DUNESHARD · Photon PUN 2 Co-op
          </span>
          <span className="font-mono text-[11px] text-slate-400">2-Client Sync + Pool</span>
        </div>

        <h3 className="font-display text-xl font-bold text-white">
          {lang === 'en'
            ? 'Dual-Client Encounter Gate & Enemy Object Pool'
            : '双客户端联机封门同步与敌人对象池复用'}
        </h3>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#090b10] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setSyncMode('buggy')
              setActiveEnemies(0)
            }}
            className={`rounded-lg py-2 px-3 text-xs font-semibold transition-all cursor-pointer ${
              syncMode === 'buggy'
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Early Build (1-Client Lock)' : '早期版（单人误封门）'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSyncMode('fixed')
              setActiveEnemies(0)
            }}
            className={`rounded-lg py-2 px-3 text-xs font-semibold transition-all cursor-pointer ${
              syncMode === 'fixed'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Fixed (Dual-Sync + Pool)' : '修复版（双端同步+对象池）'}
          </button>
        </div>

        {/* Client movement toggles */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => !gateLocked && setP1InRoom((v) => !v)}
            disabled={gateLocked}
            className={`rounded-xl border p-3 text-left transition-all cursor-pointer disabled:opacity-50 ${
              p1InRoom
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-100'
                : 'border-white/10 bg-[#121723] text-slate-300'
            }`}
          >
            <div className="font-mono text-[10px] text-sky-300">CLIENT 1 (EDITOR)</div>
            <div className="text-xs font-semibold mt-0.5">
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
            className={`rounded-xl border p-3 text-left transition-all cursor-pointer disabled:opacity-50 ${
              p2InRoom
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                : 'border-white/10 bg-[#121723] text-slate-300'
            }`}
          >
            <div className="font-mono text-[10px] text-amber-300">CLIENT 2 (BUILD)</div>
            <div className="text-xs font-semibold mt-0.5">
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
            className="flex-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 text-[#090b10] font-semibold text-xs py-2.5 px-3 cursor-pointer transition-all"
          >
            {lang === 'en' ? 'Trigger Encounter Wave (+4)' : '触发遭遇战刷怪 (+4)'}
          </button>
          <button
            type="button"
            onClick={clearWave}
            disabled={activeEnemies === 0}
            className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 text-emerald-200 font-semibold text-xs py-2.5 px-3 cursor-pointer transition-all"
          >
            {lang === 'en' ? 'Clear Wave' : '清怪开路'}
          </button>
          <button
            type="button"
            onClick={resetSim}
            className="rounded-lg border border-white/10 bg-[#121723] hover:border-white/25 p-2.5 text-slate-300 cursor-pointer"
            title="Reset"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {isPlayerLockedOut && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>
              {lang === 'en'
                ? 'DESYNC BUG REPRODUCED: Barrier closed on single-client entry—teammate is stranded outside!'
                : '已复现早期缺陷：仅单人踏入即封锁屏障，另一名客户端队友被锁死在房间外！'}
            </span>
          </div>
        )}
      </div>

      {/* Tactical Room + Object Pool Visualizer */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-2xl border border-white/10 bg-[#12100d] p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-4 font-mono text-[11px]">
            <span className="text-amber-300/90">TEMPLE ROOM #{Math.max(1, wave)}</span>
            <span
              className={`px-2 py-0.5 rounded border ${
                gateLocked
                  ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  : 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
              }`}
            >
              {gateLocked ? 'BARRIER SEALED' : 'ROUTE OPEN'}
            </span>
          </div>

          <div className="grid grid-cols-12 gap-3 items-center min-h-[145px]">
            {/* Entry Corridor */}
            <div className="col-span-4 rounded-xl border border-dashed border-white/15 bg-[#0a0b10] p-3 h-full flex flex-col justify-center gap-2">
              <div className="font-mono text-[10px] text-slate-500 text-center">OUTSIDE CORRIDOR</div>
              <div className="flex flex-wrap justify-center gap-2">
                {!p1InRoom && (
                  <span className="rounded-full bg-sky-500/20 border border-sky-400/60 px-2.5 py-1 font-mono text-[11px] text-sky-200">
                    P1
                  </span>
                )}
                {!p2InRoom && (
                  <span className="rounded-full bg-amber-500/20 border border-amber-400/60 px-2.5 py-1 font-mono text-[11px] text-amber-200">
                    P2
                  </span>
                )}
                {p1InRoom && p2InRoom && (
                  <span className="font-mono text-[10px] text-slate-600">Empty</span>
                )}
              </div>
            </div>

            {/* Energy Barrier */}
            <div className="col-span-1 flex flex-col items-center justify-center h-full">
              <div
                className={`w-2.5 h-28 rounded-full transition-all duration-300 ${
                  gateLocked
                    ? 'bg-rose-500 shadow-[0_0_18px_rgba(244,63,94,0.8)]'
                    : 'bg-emerald-500/30 border border-dashed border-emerald-400/50'
                }`}
              />
            </div>

            {/* Combat Arena */}
            <div className="col-span-7 rounded-xl border border-amber-500/25 bg-gradient-to-br from-amber-950/30 to-[#0d1018] p-3.5 h-full flex flex-col justify-between">
              <div className="font-mono text-[10px] text-amber-300/70">SHARED ENCOUNTER ARENA</div>
              <div className="flex flex-wrap items-center gap-2 my-2">
                {p1InRoom && (
                  <span className="rounded-full bg-sky-500/25 border border-sky-400 px-2.5 py-1 font-mono text-[11px] text-sky-100">
                    P1 Ready
                  </span>
                )}
                {p2InRoom && (
                  <span className="rounded-full bg-amber-500/25 border border-amber-400 px-2.5 py-1 font-mono text-[11px] text-amber-100">
                    P2 Ready
                  </span>
                )}
                {Array.from({ length: activeEnemies }).map((_, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-rose-500/25 border border-rose-400/60 px-2 py-0.5 font-mono text-[10px] text-rose-200"
                  >
                    Mob#{i + 1}
                  </span>
                ))}
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                {syncMode === 'fixed' && !(p1InRoom && p2InRoom)
                  ? lang === 'en'
                    ? 'Waiting for both clients inside before sealing…'
                    : '等待双客户端全部进入后再封锁屏障…'
                  : activeEnemies > 0
                  ? lang === 'en'
                    ? 'Defeat all enemies to recycle them into pool & reopen route.'
                    : '击败全部敌人将其回收至对象池并重新开放路线。'
                  : lang === 'en'
                  ? 'Ready for next wave.'
                  : '已就绪，可触发下一波遭遇战。'}
              </div>
            </div>
          </div>
        </div>

        {/* Live Object Pool Metrics */}
        <div className="grid grid-cols-3 gap-3 font-mono text-xs">
          <div className="rounded-xl border border-white/10 bg-[#090b10] p-3">
            <div className="text-[10px] text-slate-500">ACTIVE IN ARENA</div>
            <div className="text-lg font-bold text-rose-300 mt-0.5">{activeEnemies}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#090b10] p-3">
            <div className="text-[10px] text-slate-500">IN OBJECT POOL</div>
            <div className="text-lg font-bold text-emerald-300 mt-0.5">
              {syncMode === 'fixed' ? pooledEnemies : 'N/A'}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#090b10] p-3">
            <div className="text-[10px] text-slate-500">TOTAL INSTANTIATED</div>
            <div
              className={`text-lg font-bold mt-0.5 ${
                totalInstantiated > 10 ? 'text-rose-400' : 'text-sky-300'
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
