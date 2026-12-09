import React, { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  Copy,
  Check,
  Mail,
  Phone,
  MapPin,
  Github,
  Globe,
  Search,
  Award,
  Briefcase,
  GraduationCap,
  FlaskConical,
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
import { ScrambleText } from './components/ScrambleText'
import { MarqueeTicker } from './components/MarqueeTicker'

const MARQUEE_ITEMS_EN = [
  'UNITY C#',
  'META QUEST 3S VR',
  'PHOTON PUN 2 CO-OP',
  'AUTODESK MAYA',
  'REAL-TIME SYSTEMS',
  'CMU ETC & NTU GDAT PORTFOLIO',
  'AR EDTECH RESEARCH',
  '4× TEAM LEAD',
]

const MARQUEE_ITEMS_ZH = [
  'UNITY C# 玩法系统',
  'META QUEST 3S VR 实测',
  'PHOTON PUN 2 双端联机',
  'AUTODESK MAYA 动画与建模',
  'AR 环保教育科研',
  'CMU ETC & NTU GDAT 申请作品集',
  '4× 五人团队负责人',
]

const SECTIONS = [
  { id: 'top', label: '01' },
  { id: 'works', label: '02' },
  { id: 'mechanics-lab', label: '03' },
  { id: 'experience', label: '04' },
  { id: 'contact', label: '05' },
]

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [lens, setLens] = useState<AdmissionsLens>('default')
  const [category, setCategory] = useState<ProjectCategory>('all')
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [labTab, setLabTab] = useState<LabTabId>('vr')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [activeSection, setActiveSection] = useState('top')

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

  // Track active section for minimal right-edge scroll indicator
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { threshold: 0.35 }
    )
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const filteredProjects = PROJECTS.filter((p) => {
    if (category === 'all') return true
    return p.category === category
  })

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jumpToLab = (tab: LabTabId) => {
    setLabTab(tab)
    scrollToSection('mechanics-lab')
  }

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 1800)
  }

  return (
    <div className="min-h-screen bg-[#05070a] text-[#f3f6fa] relative overflow-x-hidden">
      {/* Ultra-thin top scroll progress hairline */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#2596c6] via-[#5bb8f0] to-[#9edbff] origin-left z-50"
      />

      {/* RigX-style minimal right-edge vertical section ticks */}
      <aside
        aria-label="Section navigation"
        className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-3"
      >
        {SECTIONS.map((s) => {
          const active = activeSection === s.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              title={s.id}
              className="group py-1 px-1.5 cursor-pointer"
            >
              <span
                className={`block w-[2px] rounded-full transition-all duration-300 ${
                  active
                    ? 'h-7 bg-sky-400 shadow-[0_0_10px_rgba(82,178,232,0.8)]'
                    : 'h-3.5 bg-white/20 group-hover:bg-white/50'
                }`}
              />
            </button>
          )
        })}
      </aside>

      {/* ====================================================================
          MINIMALIST TOP NAVBAR (RIGX PROPORTIONS & RESTRAINT)
         ==================================================================== */}
      <header className="fixed top-0 left-0 right-0 z-40 h-[72px] bg-[#05070a]/70 backdrop-blur-xl border-b border-white/[0.05]">
        <div className="mx-auto max-w-[1400px] h-full px-5 sm:px-8 flex items-center justify-between gap-4">
          {/* Left Minimal Brand Mark */}
          <a href="#top" className="flex items-center gap-2.5 group">
            <span className="font-display text-base font-bold tracking-tight text-white">
              Jiahao<span className="text-sky-400">Q</span>
            </span>
          </a>

          {/* Center-Left Calm Nav Links (subtle pill hover like RigX) */}
          <nav className="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-300">
            {[
              { id: 'works', label: lang === 'en' ? 'Works' : '作品' },
              { id: 'mechanics-lab', label: lang === 'en' ? 'Mechanics Lab' : '机制沙盒' },
              { id: 'experience', label: lang === 'en' ? 'Experience' : '履历与科研' },
              { id: 'contact', label: lang === 'en' ? 'Contact' : '联系' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="rounded-full px-3.5 py-1.5 hover:bg-white/[0.07] hover:text-white transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Minimal Utilities + Solid White Pill CTA (RigX signature) */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex items-center justify-center rounded-full border border-white/12 bg-white/[0.02] hover:bg-white/[0.08] p-2 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Command Palette (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.02] hover:bg-white/[0.08] px-3 py-1.5 font-mono text-[11px] text-slate-200 transition-colors cursor-pointer"
            >
              <Globe className="h-3 w-3 text-slate-400" />
              <span>{lang === 'en' ? '中文' : 'EN'}</span>
            </button>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 hover:border-white/35 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>

            <a
              href={lang === 'en' ? PROFILE.cvEnUrl : PROFILE.cvZhUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-200 pl-4 pr-1.5 py-1.5 text-xs font-semibold text-[#05070a] transition-colors"
            >
              <span>{lang === 'en' ? 'Resume / CV' : '查看简历'}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#05070a] text-white">
                <ArrowRight className="h-3 w-3" />
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* ====================================================================
          FULL-BLEED RIGX-STYLE MINIMALIST HERO (FRAMELESS CENTERED 3D HEAD)
         ==================================================================== */}
      <section
        id="top"
        className="relative min-h-screen w-full flex flex-col justify-between pt-[92px] pb-7 sm:pb-9 overflow-hidden"
      >
        {/* Soft obsidian-to-ice-blue atmospheric mist seamlessly cradling the 3D head */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 62% 52% at 50% 47%, rgba(36, 118, 178, 0.13) 0%, rgba(12, 24, 42, 0.24) 38%, rgba(5, 7, 10, 0.98) 74%)',
          }}
        />

        {/* RigX signature whisper-thin sweeping SVG cubic Bezier horizon lines */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
          aria-hidden="true"
        >
          <path
            d="M -60 660 C 320 560, 1080 730, 1500 410"
            fill="none"
            stroke="rgba(125, 211, 252, 0.11)"
            strokeWidth="1"
          />
          <path
            d="M -60 735 C 400 695, 1020 795, 1500 540"
            fill="none"
            stroke="rgba(255, 255, 255, 0.055)"
            strokeWidth="1"
          />
        </svg>

        {/* Centered Editorial Headline above the frameless 3D face */}
        <div className="relative z-20 mx-auto max-w-5xl px-5 text-center mt-2 sm:mt-4">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-4xl sm:text-6xl lg:text-[72px] font-bold tracking-[-0.03em] leading-[1.06]"
          >
            {lang === 'en' ? (
              <>
                <span className="text-[#f5f7fa]">Crafting playable </span>
                <span className="bg-gradient-to-r from-[#2c93c9] via-[#5cb8ed] to-[#a2ddff] bg-clip-text text-transparent">
                  worlds.
                </span>
              </>
            ) : (
              <>
                <span className="text-[#f5f7fa]">构建可玩的 </span>
                <span className="bg-gradient-to-r from-[#2c93c9] via-[#5cb8ed] to-[#a2ddff] bg-clip-text text-transparent">
                  数字世界。
                </span>
              </>
            )}
          </motion.h1>
        </div>

        {/* FRAMELESS, BORDERLESS CENTERED 3D FACE STAGE (NO BUTTONS, NO BOX!) */}
        <div className="relative z-10 flex-1 flex items-center justify-center w-full my-1">
          <div className="relative w-full max-w-[700px] h-[46vh] min-h-[320px] max-h-[520px]">
            <HeroViewport3D />
          </div>
        </div>

        {/* HERO FOOTER BAR: Marquee + Scramble Links (Left) | Next Page Button (Center) | Editorial Bio (Right) */}
        <div className="relative z-20 mx-auto w-full max-w-[1400px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            {/* Bottom-Left: Scrolling Marquee Ticker + Scramble-on-Hover Monospace CTAs */}
            <div className="lg:col-span-5 space-y-3.5">
              <MarqueeTicker
                items={lang === 'en' ? MARQUEE_ITEMS_EN : MARQUEE_ITEMS_ZH}
                className="max-w-md"
              />
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] sm:text-xs uppercase tracking-[0.14em]">
                <button
                  type="button"
                  onClick={() => scrollToSection('works')}
                  className="text-[#56b4e9] hover:text-[#96d8ff] transition-colors cursor-pointer"
                >
                  <ScrambleText
                    text={lang === 'en' ? 'EXPLORE SELECTED WORKS ⟶' : '探索精选作品 ⟶'}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('mechanics-lab')}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ScrambleText
                    text={lang === 'en' ? 'HOW THE SYSTEMS WORK ⟶' : '体验交互机制沙盒 ⟶'}
                  />
                </button>
              </div>
            </div>

            {/* Bottom-Center: Minimalist Next-Page / Scroll-Down Button */}
            <div className="lg:col-span-2 flex justify-start lg:justify-center">
              <button
                type="button"
                onClick={() => scrollToSection('works')}
                aria-label="Scroll to next section"
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.09] hover:border-sky-400/45 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300 hover:text-white transition-all backdrop-blur-md cursor-pointer"
              >
                <ScrambleText
                  text={lang === 'en' ? 'NEXT' : '下翻'}
                  durationMs={420}
                />
                <ArrowDown className="h-3.5 w-3.5 text-sky-400 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>

            {/* Bottom-Right: Calm 4-line Editorial Description (RigX cadence) */}
            <div className="lg:col-span-5 lg:text-right flex lg:justify-end">
              <p className="max-w-[44ch] text-[13px] sm:text-sm text-[#8b97a8] leading-[1.6] text-left">
                {lang === 'en'
                  ? 'Jiahao Qian — Digital Media Technology engineer building gameplay systems, Meta Quest VR interactions, and networked Unity prototypes where movement, feedback, and spatial rules agree in real time.'
                  : '钱佳豪 —— 厦门大学马来西亚分校数字媒体技术（荣誉）在读。聚焦 Unity 玩法系统、Meta Quest VR 物理交互、联机原型与 3D 管线，打造机制与反馈彼此自洽的实时互动作品。'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          01 / SELECTED WORKS SHOWCASE
         ==================================================================== */}
      <section id="works" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400/90 mb-3">
                {lang === 'en' ? '01 / SELECTED PORTFOLIO (2025–2026)' : '01 / 精选作品（2025–2026）'}
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
                <span className="text-white">
                  {lang === 'en' ? 'Selected works.' : '精选作品。'}
                </span>{' '}
                <span className="text-slate-500">
                  {lang === 'en' ? 'Engineered to play.' : '从原型到完整交付。'}
                </span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
                {PROFILE.statement[lang]}
              </p>
            </div>

            {/* Clean pill filter tabs */}
            <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-[#090c12] p-1.5 self-start lg:self-end">
              {[
                { id: 'all' as ProjectCategory, label: lang === 'en' ? 'All (7)' : '全部 (7)' },
                { id: 'games' as ProjectCategory, label: lang === 'en' ? 'Games & XR (5)' : '游戏与 XR (5)' },
                { id: '3d' as ProjectCategory, label: lang === 'en' ? '3D & Maya (2)' : '3D 与动画 (2)' },
              ].map((cat) => {
                const active = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#05070a] font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Discreet Admissions Reviewer Lens Bar */}
          <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-[#080b11] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                {lang === 'en' ? 'Reviewer Lens' : '院校评审视角'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['default', 'cmu', 'ntu'] as AdmissionsLens[]).map((lKey) => {
                  const active = lens === lKey
                  return (
                    <button
                      key={lKey}
                      type="button"
                      onClick={() => setLens(lKey)}
                      className={`rounded-full px-3 py-1 font-mono text-[11px] transition-all cursor-pointer ${
                        active
                          ? 'bg-sky-400/15 text-sky-300 border border-sky-400/40'
                          : 'text-slate-400 hover:text-white border border-transparent'
                      }`}
                    >
                      {ADMISSIONS_LENSES[lKey].label[lang]}
                    </button>
                  )
                })}
              </div>
            </div>
            <p className="text-xs text-slate-500 max-w-md sm:text-right">
              {ADMISSIONS_LENSES[lens].description[lang]}
            </p>
          </div>

          {/* Minimalist Project Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                lang={lang}
                lens={lens}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          02 / INTERACTIVE ENGINEERING SANDBOX
         ==================================================================== */}
      <InteractiveMechanicsLab lang={lang} activeTab={labTab} onTabChange={setLabTab} />

      {/* ====================================================================
          03 / RESEARCH, EXPERIENCE & TECHNICAL STACK
         ==================================================================== */}
      <section id="experience" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-14 max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400/90 mb-3">
              {lang === 'en' ? '03 / BACKGROUND & CAPABILITIES' : '03 / 科研、经历与技术栈'}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              <span className="text-white">
                {lang === 'en' ? 'Research & track record.' : '跨学科履历。'}
              </span>{' '}
              <span className="text-slate-500">
                {lang === 'en' ? 'Code meets craft.' : '技术与审美并行。'}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Timeline */}
            <div className="lg:col-span-7 space-y-4">
              {EXPERIENCES.map((exp, idx) => {
                const Icon =
                  exp.category === 'research'
                    ? FlaskConical
                    : exp.category === 'industry'
                    ? Briefcase
                    : exp.category === 'award'
                    ? Award
                    : GraduationCap

                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/[0.07] bg-[#080b11] p-6 hover:border-white/15 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                        <Icon className="h-3.5 w-3.5" />
                        <span>{exp.period}</span>
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {exp.title[lang]}
                    </h3>
                    <div className="text-xs text-slate-500 mt-1">{exp.org[lang]}</div>
                    <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                      {exp.summary[lang]}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {exp.bullets.map((b, bi) => (
                        <li key={bi} className="text-xs text-slate-400 flex items-start gap-2.5">
                          <span className="mt-1.5 h-1 w-1 rounded-full bg-sky-400/70 shrink-0" />
                          <span>{b[lang]}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {exp.tags.map((tg) => (
                        <span
                          key={tg}
                          className="rounded-full border border-white/[0.07] bg-white/[0.02] px-2.5 py-0.5 font-mono text-[10px] text-slate-400"
                        >
                          {tg}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Right Capabilities + Vision */}
            <div className="lg:col-span-5 space-y-5">
              {SKILL_GROUPS.map((grp) => (
                <div
                  key={grp.title.en}
                  className="rounded-2xl border border-white/[0.07] bg-[#080b11] p-5 space-y-4"
                >
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                    {grp.title[lang]}
                  </h3>
                  <div className="space-y-3.5">
                    {grp.items.map((item) => (
                      <div key={item.name} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-200">{item.name}</span>
                          <span className="font-mono text-slate-500">{item.level}%</span>
                        </div>
                        <div className="h-[3px] w-full rounded-full bg-white/[0.07] overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${item.level}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-gradient-to-r from-[#2596c6] to-[#7dd3fc]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="rounded-2xl border border-white/[0.07] bg-[#080b11] p-6 space-y-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-400">
                  {lang === 'en' ? 'DIRECTION & VISION' : '长期愿景'}
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {lang === 'en'
                    ? 'Starting in gameplay systems and design to master cross-disciplinary collaboration—growing toward producing culturally resonant interactive worlds that pair tight mechanics with sustainable production.'
                    : '从游戏玩法系统开发与策划起步，深入理解程序、策划与美术的协同落地过程；未来希望成长为兼具审美、技术与制作管理能力的制作人，参与打造讲述中国故事的精品游戏。'}
                </p>
                <div className="pt-3 border-t border-white/[0.06] font-mono text-[10px] tracking-wider text-slate-500">
                  {lang === 'en'
                    ? 'OFF-SCREEN · BASKETBALL · SCUBA DIVING · HIKING · SKIING'
                    : '课余探索 · 篮球 · 水肺潜水 · 徒步 · 滑雪'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          04 / MINIMALIST CONTACT & ADMISSIONS FOOTER
         ==================================================================== */}
      <footer id="contact" className="border-t border-white/[0.07] bg-[#040609] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-14 border-b border-white/[0.07]">
            <div className="space-y-4 max-w-xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400">
                {lang === 'en' ? '04 / CONTACT' : '04 / 联系与资料'}
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
                <span className="text-white">
                  {lang === 'en' ? 'Let’s connect.' : '欢迎交流。'}
                </span>{' '}
                <span className="text-slate-500">
                  {lang === 'en' ? '2027 Graduate Applicant.' : '2027 研究生申请。'}
                </span>
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                {lang === 'en'
                  ? 'Available for CMU ETC, NTU GDAT, Edinburgh, and PolyU admissions interviews, XR research collaborations, and gameplay development roles.'
                  : '欢迎 CMU ETC、NTU GDAT、爱丁堡大学、香港理工大学等院校面试交流、XR 科研合作与游戏系统开发沟通。'}
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 font-mono text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {PROFILE.location[lang]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {lang === 'en' ? PROFILE.phoneMY : PROFILE.phoneCN}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2.5 rounded-full bg-white hover:bg-slate-200 px-5 py-3 text-xs sm:text-sm font-semibold text-[#05070a] transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>{PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.09] p-3 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Copy Email"
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-sky-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-4 pt-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-400 hover:text-sky-300 transition-colors"
                >
                  <ScrambleText text="GITHUB PROFILE ⟶" />
                </a>
                <a
                  href={PROFILE.cvEnUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  <ScrambleText text="ENGLISH CV ⟶" />
                </a>
                <a
                  href={PROFILE.cvZhUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <ScrambleText text="中文简历 ⟶" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[11px] text-slate-600">
            <div>© 2026 Jiahao Qian (钱佳豪) · React · TypeScript · Three.js</div>
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="hover:text-slate-300 transition-colors cursor-pointer uppercase tracking-wider"
            >
              <ScrambleText text={lang === 'en' ? 'BACK TO TOP ↑' : '返回顶部 ↑'} />
            </button>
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
