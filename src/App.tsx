import React, { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import {
  Search,
  Globe,
  FileDown,
  ArrowDown,
  Sparkles,
  Copy,
  Check,
  Mail,
  Phone,
  MapPin,
  Award,
  Briefcase,
  GraduationCap,
  FlaskConical,
  Gamepad2,
  Box,
  Layers,
  Zap,
  Compass,
  Github,
} from 'lucide-react'
import {
  ADMISSIONS_LENSES,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from './data/portfolioData'
import type { AdmissionsLens, Lang, ProjectCategory, ProjectItem } from './data/portfolioData'
import { HeroViewport3D } from './components/HeroViewport3D'
import { ProjectCard } from './components/ProjectCard'
import { ProjectModal } from './components/ProjectModal'
import { InteractiveMechanicsLab } from './components/InteractiveMechanicsLab'
import type { LabTabId } from './components/InteractiveMechanicsLab'
import { CommandPalette } from './components/CommandPalette'

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [lens, setLens] = useState<AdmissionsLens>('default')
  const [category, setCategory] = useState<ProjectCategory>('all')
  const [hoveredProject, setHoveredProject] = useState<ProjectItem>(PROJECTS[0])
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [labTab, setLabTab] = useState<LabTabId>('vr')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28 })

  // Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const filteredProjects = PROJECTS.filter((p) => {
    if (category === 'all') return true
    return p.category === category
  })

  const jumpToLab = (tab: LabTabId) => {
    setLabTab(tab)
    const el = document.getElementById('mechanics-lab')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 1800)
  }

  const activeAccent = hoveredProject?.accent ?? '#f5a623'

  return (
    <div className="min-h-screen bg-[#090b10] text-[#f4f1ea] bg-engine-grid relative overflow-x-hidden">
      {/* Top Scroll Progress Telemetry Bar */}
      <motion.div
        style={{ scaleX, backgroundColor: activeAccent }}
        className="fixed top-0 left-0 right-0 h-[2.5px] origin-left z-50"
      />

      {/* Sticky Glass Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#090b10]/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <a href="#top" className="flex items-center gap-2.5 group">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-bold text-[#090b10] transition-colors duration-500"
              style={{ backgroundColor: activeAccent }}
            >
              JQ
            </span>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold text-white tracking-tight">
                {lang === 'en' ? PROFILE.nameEn : `${PROFILE.nameZh} · ${PROFILE.nameEn}`}
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                {lang === 'en' ? 'GAMEPLAY & XR PORTFOLIO' : '游戏系统与 XR 作品集'}
              </div>
            </div>
          </a>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#works" className="hover:text-white transition-colors">
              {lang === 'en' ? 'Works (7)' : '精选作品 (7)'}
            </a>
            <a href="#mechanics-lab" className="hover:text-white transition-colors">
              {lang === 'en' ? 'Interactive Lab' : '可玩机制沙盒'}
            </a>
            <a href="#experience" className="hover:text-white transition-colors">
              {lang === 'en' ? 'Research & CV' : '科研与履历'}
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              {lang === 'en' ? 'Contact' : '联系与下载'}
            </a>
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 text-xs text-slate-300 transition-colors cursor-pointer"
              title="Command Palette (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden lg:inline">{lang === 'en' ? 'Quick Jump' : '快速跳转'}</span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 font-mono text-xs text-slate-200 transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span>{lang === 'en' ? '中文' : 'EN'}</span>
            </button>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 font-mono text-xs text-slate-200 transition-colors"
              title="GitHub Profile"
            >
              <Github className="h-3.5 w-3.5 text-slate-300" />
              <span className="hidden lg:inline">{PROFILE.githubHandle}</span>
            </a>

            <a
              href={lang === 'en' ? PROFILE.cvEnUrl : PROFILE.cvZhUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#090b10] transition-all shadow-md"
              style={{ backgroundColor: activeAccent }}
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>CV</span>
            </a>
          </div>
        </div>
      </header>

      {/* ====================================================================
          HERO SECTION + LIVE THREE.JS VIEWPORT
         ==================================================================== */}
      <section id="top" className="relative pt-10 pb-16 sm:pt-16 sm:pb-24">
        {/* Ambient radial backdrop */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[850px] rounded-full blur-[140px] opacity-15 transition-colors duration-700"
          style={{ backgroundColor: activeAccent }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Editorial Hero */}
            <div className="lg:col-span-7 space-y-6">
              {/* Target Programs Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-200 backdrop-blur-md">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeAccent }}
                />
                <span>{PROFILE.goalNote[lang]}</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.06]">
                  {lang === 'en' ? (
                    <>
                      Crafting Playable
                      <span
                        className="block transition-colors duration-500"
                        style={{ color: activeAccent }}
                      >
                        Systems &amp; XR Worlds.
                      </span>
                    </>
                  ) : (
                    <>
                      构建机制自洽的
                      <span
                        className="block transition-colors duration-500"
                        style={{ color: activeAccent }}
                      >
                        游戏系统与 XR 体验。
                      </span>
                    </>
                  )}
                </h1>
                <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                  {PROFILE.subheadline[lang]}
                </p>
              </div>

              {/* Admissions Reviewer Lens Switcher */}
              <div className="rounded-2xl border border-white/10 bg-[#0e121b]/90 p-3.5 space-y-2.5 max-w-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <Compass className="h-3.5 w-3.5 text-slate-300" />
                    {lang === 'en' ? 'Admissions Reviewer Lens' : '院校评审聚焦切换'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(['default', 'cmu', 'ntu'] as AdmissionsLens[]).map((lKey) => {
                      const active = lens === lKey
                      return (
                        <button
                          key={lKey}
                          type="button"
                          onClick={() => setLens(lKey)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#090b10]'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {ADMISSIONS_LENSES[lKey].label[lang]}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {ADMISSIONS_LENSES[lens].description[lang]}
                </p>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#works"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#090b10] transition-transform hover:scale-[1.02] shadow-lg"
                  style={{ backgroundColor: activeAccent }}
                >
                  <span>{lang === 'en' ? 'Explore Selected Works' : '浏览精选作品'}</span>
                  <ArrowDown className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => jumpToLab('vr')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] px-5 py-3 text-sm font-semibold text-white transition-all cursor-pointer"
                >
                  <Zap className="h-4 w-4 text-amber-400" />
                  <span>{lang === 'en' ? 'Try Live Mechanics Lab' : '体验可交互机制沙盒'}</span>
                </button>
              </div>

              {/* Compact Verified Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 max-w-2xl">
                {[
                  {
                    value: '5 Games',
                    label: { en: 'VR · Co-op · RPG · FPS', zh: 'VR / 联机 / RPG / FPS' },
                  },
                  {
                    value: '4× Lead',
                    label: { en: '5-Person Team Integration', zh: '5 人跨职能团队带队整合' },
                  },
                  {
                    value: '3.43 GPA',
                    label: { en: 'XMUM Digital Media Eng.', zh: '厦大马校 数字媒体技术' },
                  },
                  {
                    value: 'MCM M-Prize',
                    label: { en: 'LSTM + XGBoost Lead', zh: '美赛一等奖 队长' },
                  },
                ].map((stat) => (
                  <div
                    key={stat.value}
                    className="rounded-xl border border-white/8 bg-[#0e121b]/80 px-3.5 py-2.5"
                  >
                    <div className="font-display text-base sm:text-lg font-bold text-white">
                      {stat.value}
                    </div>
                    <div className="text-[11px] text-slate-400">{stat.label[lang]}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive 3D WebGL Engine Viewport */}
            <div className="lg:col-span-5 min-w-0 w-full">
              <HeroViewport3D
                accentHex={activeAccent}
                activeProjectTitle={hoveredProject.title}
                lang={lang}
              />
              {/* Interactive accent quick switcher below viewport */}
              <div className="mt-3 flex items-center justify-between gap-2 px-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {lang === 'en' ? 'Scene Theme Sync:' : '视口配色联动：'}
                </span>
                <div className="flex items-center gap-1.5">
                  {PROJECTS.slice(0, 5).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setHoveredProject(p)}
                      title={p.title}
                      className={`h-4 w-4 rounded-full border transition-transform cursor-pointer ${
                        hoveredProject.id === p.id
                          ? 'scale-125 border-white'
                          : 'border-white/20 opacity-65 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: p.accent }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SELECTED WORKS SHOWCASE
         ==================================================================== */}
      <section id="works" className="py-20 border-t border-white/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
                <Sparkles className="h-3.5 w-3.5" style={{ color: activeAccent }} />
                <span>{lang === 'en' ? 'CURATED PORTFOLIO (2025–2026)' : '精选作品集（2025–2026）'}</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {lang === 'en' ? 'Selected Works & Technical Case Studies' : '精选作品与工程技术复盘'}
              </h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
                {PROFILE.statement[lang]}
              </p>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: 'all' as ProjectCategory,
                  icon: Layers,
                  label: lang === 'en' ? 'All Works (7)' : '全部作品 (7)',
                },
                {
                  id: 'games' as ProjectCategory,
                  icon: Gamepad2,
                  label: lang === 'en' ? 'Games & XR (5)' : '游戏与 XR (5)',
                },
                {
                  id: '3d' as ProjectCategory,
                  icon: Box,
                  label: lang === 'en' ? '3D & Animation (2)' : 'Maya 3D 与动画 (2)',
                },
              ].map((cat) => {
                const Icon = cat.icon
                const active = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-white/30 bg-white text-[#090b10]'
                        : 'border-white/10 bg-[#0e121b] text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{cat.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Project Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                lang={lang}
                lens={lens}
                onHover={setHoveredProject}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          INTERACTIVE ENGINEERING SANDBOX (PLAYABLE DEMOS)
         ==================================================================== */}
      <InteractiveMechanicsLab lang={lang} activeTab={labTab} onTabChange={setLabTab} />

      {/* ====================================================================
          RESEARCH, EXPERIENCE & SKILLS MATRIX
         ==================================================================== */}
      <section id="experience" className="py-20 border-t border-white/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left: Research, Industry, Awards & Education Timeline */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
                  {lang === 'en' ? 'ACADEMIC & INDUSTRY TRACK RECORD' : '科研、竞赛、实习与教育背景'}
                </div>
                <h2 className="font-display text-3xl font-bold text-white">
                  {lang === 'en' ? 'Research, Experience & Education' : '跨学科经历与背景'}
                </h2>
              </div>

              <div className="space-y-4">
                {EXPERIENCES.map((exp, idx) => {
                  const Icon =
                    exp.category === 'research'
                      ? FlaskConical
                      : exp.category === 'industry'
                      ? Briefcase
                      : exp.category === 'award'
                      ? Award
                      : GraduationCap
                  const badgeColor =
                    exp.category === 'research'
                      ? 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10'
                      : exp.category === 'industry'
                      ? 'text-sky-300 border-sky-400/30 bg-sky-500/10'
                      : exp.category === 'award'
                      ? 'text-amber-300 border-amber-400/30 bg-amber-500/10'
                      : 'text-violet-300 border-violet-400/30 bg-violet-500/10'

                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-white/10 bg-[#0e121b] p-5 hover:border-white/20 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-mono text-[11px] ${badgeColor}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{exp.period}</span>
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {exp.title[lang]}
                      </h3>
                      <div className="text-xs text-slate-400 mt-0.5">{exp.org[lang]}</div>
                      <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                        {exp.summary[lang]}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {exp.bullets.map((b, bi) => (
                          <li key={bi} className="text-xs text-slate-400 flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-500 shrink-0" />
                            <span>{b[lang]}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {exp.tags.map((tg) => (
                          <span
                            key={tg}
                            className="rounded-md bg-white/[0.04] border border-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {tg}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Right: Technical Capabilities & Creative Philosophy */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
                  {lang === 'en' ? 'CAPABILITIES & TOOLCHAIN' : '核心技能与工具链'}
                </div>
                <h2 className="font-display text-3xl font-bold text-white">
                  {lang === 'en' ? 'Technical & Creative Stack' : '技术与创作能力'}
                </h2>
              </div>

              <div className="space-y-4">
                {SKILL_GROUPS.map((grp) => (
                  <div
                    key={grp.title.en}
                    className="rounded-2xl border border-white/10 bg-[#0e121b] p-5 space-y-4"
                  >
                    <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: grp.accent }}
                      />
                      <span>{grp.title[lang]}</span>
                    </h3>
                    <div className="space-y-3">
                      {grp.items.map((item) => (
                        <div key={item.name} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-200">{item.name}</span>
                            <span className="font-mono text-slate-500">{item.level}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${item.level}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.7, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: grp.accent }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Personal Vision & Direction Card */}
                <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#131826] to-[#0d111a] p-5 space-y-3">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
                    {lang === 'en' ? 'DESIGN DIRECTION & VISION' : '创作方向与长期愿景'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {lang === 'en'
                      ? 'I aim to begin in gameplay systems and design—mastering how programmers, artists, and designers align to ship cohesive mechanics—and grow toward producing culturally resonant games that pair focused mechanical craft with sustainable production.'
                      : '我希望从游戏玩法系统开发与策划起步，深入理解程序、策划与美术的协同落地过程；在夯实开发与审美基础后，逐步成长为兼具制作管理、玩家洞察与商业视野的游戏制作人，参与打造讲述中国故事的精品互动作品。'}
                  </p>
                  <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2 text-[11px] text-slate-400 font-mono">
                    <span>
                      {lang === 'en'
                        ? 'Beyond Engine: Basketball · Scuba Diving · Hiking · Skiing'
                        : '生活探索：篮球 · 水肺潜水 · 徒步 · 滑雪'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          CONTACT & ADMISSIONS DOWNLOAD FOOTER
         ==================================================================== */}
      <footer id="contact" className="border-t border-white/10 bg-[#07090e] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-white/10 bg-[#0e121b] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <div className="font-mono text-xs uppercase tracking-wider text-amber-300">
                {lang === 'en' ? 'GET IN TOUCH' : '联系与申请资料'}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {lang === 'en'
                  ? 'Let’s Build Interactive Worlds Together.'
                  : '欢迎交流游戏开发、XR 交互与研究生申请。'}
              </h2>
              <p className="text-sm text-slate-400">
                {lang === 'en'
                  ? 'Available for graduate admissions interviews (CMU ETC, NTU GDAT, Edinburgh, PolyU), research collaborations, and gameplay development opportunities.'
                  : '欢迎院校招生面试（CMU ETC、NTU GDAT、爱丁堡、香港理工等）、科研项目合作与游戏系统开发交流。'}
              </p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  {PROFILE.location[lang]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  {lang === 'en' ? PROFILE.phoneMY : PROFILE.phoneCN}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#090b10] transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: activeAccent }}
                >
                  <Mail className="h-4 w-4" />
                  <span>{PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 p-3 text-slate-200 transition-colors cursor-pointer"
                  title="Copy Email"
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.cvEnUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>English CV (PDF)</span>
                </a>
                <a
                  href={PROFILE.cvZhUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>中文简历 (PDF)</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-mono">
            <div>© 2026 Jiahao Qian (钱佳豪) · Built with React, TypeScript &amp; Three.js</div>
            <div>
              {lang === 'en'
                ? 'Press Ctrl+K anywhere for Command Palette'
                : '任意页面按 Ctrl+K 打开全局快捷指令面板'}
            </div>
          </div>
        </div>
      </footer>

      {/* Case Study Modal + Lightbox */}
      <ProjectModal
        project={selectedProject}
        lang={lang}
        onClose={() => setSelectedProject(null)}
        onJumpToLab={jumpToLab}
      />

      {/* Global Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
        onSelectProject={setSelectedProject}
        onJumpToLab={jumpToLab}
        onSetLens={setLens}
      />
    </div>
  )
}
