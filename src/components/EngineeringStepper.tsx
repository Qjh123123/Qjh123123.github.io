import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Lang, ProjectItem } from '../data/portfolioData'
import { PROJECTS } from '../data/portfolioData'
import { ScrambleText } from './ScrambleText'

interface ArchitectureStep {
  num: string
  projectId: string
  statusLabel: { en: string; zh: string }
  title: { en: string; zh: string }
  summary: { en: string; zh: string }
  pipelineNodes: string[]
  tags: string[]
  image: string
  imageCaption: { en: string; zh: string }
}

const STEPS: ArchitectureStep[] = [
  {
    num: '01',
    projectId: 'naughty-cat',
    statusLabel: { en: 'VR INTERACTION · META QUEST 3S', zh: 'VR 交互架构 · META QUEST 3S' },
    title: {
      en: 'Decoupled VR Wrist UI & Physics Progression',
      zh: '解耦 VR 腕部交互与物理任务推进',
    },
    summary: {
      en: 'In Naughty Cat, runtime Auto Hand layer changes broke nested wrist triggers and hold-to-open UI made reading impossible. Moving the trigger outside the hand hierarchy via a Parent Constraint and switching to a stateful toggle made the wrist Scroll View rock-solid on Quest 3S.',
      zh: '在 Naughty Cat 中，Auto Hand 运行时修改手部物理 Layer 会导致嵌套腕部触发器失效。通过将触发器移出手部层级并改用 Parent Constraint 跟随，同时将交互迭代为单触开关式 Scroll View，彻底保证了 Quest 3S 真机交互的稳定性与可读性。',
    },
    pipelineNodes: ['WatchAnchorRef', 'ParentConstraint', 'External Trigger', 'Toggle ScrollView', 'LevelTaskManager'],
    tags: ['UNITY XR', 'AUTO HAND', 'PHYSICS JOINTS'],
    image: './assets/naughty-cat/fig-2.webp',
    imageCaption: {
      en: 'In-headset capture of the toggleable left-wrist mission Scroll View staying open hands-free.',
      zh: '头显实机画面：左手腕任务面板在触发手移开后保持清晰可读。',
    },
  },
  {
    num: '02',
    projectId: 'ilmyrna',
    statusLabel: { en: '3D TRAVERSAL · ANIMATOR & TOOLING', zh: '3D 动作穿越 · 状态机与工具' },
    title: {
      en: 'State-Machine Climbing & Custom Unity Editor Tools',
      zh: '动画状态机驱动攀爬与 Unity 编辑器工具',
    },
    summary: {
      en: 'For The Liberation of Ilmyrna, I replaced a mismatched store climbing plugin with project-specific ledge logic, calibrated climb-anchor offsets so palms meet wooden beams cleanly, structured the three-island quest graph, and wrote Unity Editor batch tools to streamline five-person collaboration.',
      zh: '在 The Liberation of Ilmyrna 中，我针对卡通角色比例重构攀爬行为并校准手掌与木质锚点的偏移对齐，统筹三座岛屿的主线任务流，并编写自定义 Unity 编辑器批处理工具以提升五人团队的场景协作效率。',
    },
    pipelineNodes: ['Ledge Detection', 'Climb Anchor Calibration', 'Animator State Tree', '3-Island Quest Graph'],
    tags: ['ANIMATOR', 'IK OFFSET', 'EDITOR TOOLS'],
    image: './assets/ilmyrna/climb-tree.webp',
    imageCaption: {
      en: 'Unity Animator state machine governing climb entry, hang, directional traversal, and dismount.',
      zh: '控制攀爬进入、悬挂、多向横移与退出的 Unity Animator 动画状态机。',
    },
  },
  {
    num: '03',
    projectId: 'duneshard',
    statusLabel: { en: 'NETWORKED CO-OP · REPEATABLE AI LOOP', zh: '联机合作 · 可复用 AI 协作闭环' },
    title: {
      en: 'Dual-Client Synchronization, Object Pooling & AI Workflow',
      zh: '双端同步、对象池优化与结构化 AI 开发闭环',
    },
    summary: {
      en: 'Built solo in roughly one week over Photon PUN 2 and MFPS, DUNESHARD demonstrates disciplined rapid prototyping: separating blocking and damage hitboxes, recycling enemy waves via object pooling, and running a transparent 5-step Codex iteration loop grounded in two-client testing and direct C# debugging.',
      zh: '约 1 周独立完成的 DUNESHARD 展示了严谨的快速原型工程方法：分离阻挡与受击碰撞盒、以对象池回收复用多波次怪物，并在双客户端实测中建立“需求定义 → 代码生成 → 联机实测 → 缺陷反馈 → 亲自读码”的透明迭代闭环。',
    },
    pipelineNodes: ['Rule Spec', 'Codex Draft', '2-Client Test', 'Mismatch Feedback', 'Object Pool & Code Fix'],
    tags: ['PHOTON PUN 2', 'OBJECT POOL', 'CODEX LOOP'],
    image: './assets/duneshard/fig-5.webp',
    imageCaption: {
      en: 'Final desert boss encounter combining dual-client room gating, separated damage hitboxes, and pooled waves.',
      zh: '最终沙漠 Boss 战：检验双客户端同步、独立受击区与对象池波次调度。',
    },
  },
]

interface EngineeringStepperProps {
  lang: Lang
  onOpenProject: (p: ProjectItem) => void
}

export const EngineeringStepper: React.FC<EngineeringStepperProps> = ({
  lang,
  onOpenProject,
}) => {
  const [activeIdx, setActiveIdx] = useState(0)
  const current = STEPS[activeIdx]
  const linkedProject = PROJECTS.find((p) => p.id === current.projectId)

  return (
    <section
      id="architecture"
      className="relative bg-[#070a10] text-[#f3f6fa] py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-14 max-w-2xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400/90 mb-3">
            {lang === 'en' ? '04 / SYSTEMS & ENGINEERING PROCESS' : '04 / 系统架构与工程方法'}
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
            <span className="text-white">
              {lang === 'en' ? 'How the systems hold.' : '从机制到稳定运行。'}
            </span>{' '}
            <span className="text-slate-500">
              {lang === 'en' ? 'Three core disciplines.' : '三套核心工程实践。'}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: RigX-style Numbered Accordion Stepper (01 / 02 / 03) */}
          <div className="lg:col-span-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {STEPS.map((step, idx) => {
              const active = idx === activeIdx
              return (
                <div key={step.num} className="py-5">
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className="w-full flex items-start gap-4 text-left group cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs transition-all ${
                        active
                          ? 'bg-sky-400 text-[#05070a] font-bold shadow-[0_0_18px_rgba(82,178,232,0.5)]'
                          : 'border border-white/15 text-slate-400 group-hover:border-white/35 group-hover:text-white'
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 mb-1">
                        {step.statusLabel[lang]}
                      </div>
                      <h3
                        className={`font-display text-lg sm:text-xl font-semibold transition-colors ${
                          active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        {step.title[lang]}
                      </h3>

                      {active && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-3 space-y-4"
                        >
                          <p className="text-sm text-slate-400 leading-relaxed">
                            {step.summary[lang]}
                          </p>

                          {/* Clean Architecture Flow Strip */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {step.pipelineNodes.map((node, ni) => (
                              <React.Fragment key={node}>
                                <span className="rounded-md border border-sky-400/25 bg-sky-400/[0.07] px-2.5 py-1 font-mono text-[10px] text-sky-200">
                                  {node}
                                </span>
                                {ni < step.pipelineNodes.length - 1 && (
                                  <span className="font-mono text-[10px] text-slate-600">→</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>

                          {linkedProject && (
                            <div className="pt-1">
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onOpenProject(linkedProject)
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') onOpenProject(linkedProject)
                                }}
                                className="inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-sky-400 hover:text-sky-300 cursor-pointer"
                              >
                                <ScrambleText
                                  text={lang === 'en' ? 'INSPECT PROJECT ⟶' : '查看完整项目 ⟶'}
                                />
                              </span>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </button>
                </div>
              )
            })}
          </div>

          {/* Right: Synced Rounded Preview Viewport (RigX `how` style) */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="corner-brackets rounded-2xl border border-white/10 bg-[#05070a] p-3">
              <div className="relative aspect-[16/11] w-full rounded-xl overflow-hidden bg-[#04060a]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={current.image}
                    src={current.image}
                    alt={current.title[lang]}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="h-full w-full object-contain bg-[#04060a]"
                  />
                </AnimatePresence>

                {/* Top-left glowing status pill */}
                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full bg-[#05070a]/85 border border-white/15 px-3 py-1 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-200">
                    {current.statusLabel[lang]}
                  </span>
                </div>

                {/* Bottom-left translucent tag pills (RigX SKIN / FOLDS / VOLUME style) */}
                <div className="absolute bottom-3.5 left-3.5 flex flex-wrap gap-1.5">
                  {current.tags.map((tg) => (
                    <span
                      key={tg}
                      className="rounded-full bg-[#05070a]/80 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-200 backdrop-blur-md"
                    >
                      {tg}
                    </span>
                  ))}
                </div>
              </div>

              <div className="px-2 pt-3 pb-1 text-xs text-slate-400 leading-relaxed">
                {current.imageCaption[lang]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
