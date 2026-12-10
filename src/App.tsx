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
} from 'lucide-react'
import {
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from './data/portfolioData'
import type { Lang, ProjectCategory, ProjectItem } from './data/portfolioData'
import { HeroViewport3D } from './components/HeroViewport3D'
import { ProjectCard } from './components/ProjectCard'
import { ProjectModal } from './components/ProjectModal'
import { VisualCompareInspector } from './components/VisualCompareInspector'
import { EngineeringStepper } from './components/EngineeringStepper'
import { RainbowJellyStudio } from './components/RainbowJellyStudio'
import { CommandPalette } from './components/CommandPalette'
import { ScrambleText } from './components/ScrambleText'
import { MarqueeTicker } from './components/MarqueeTicker'

const MARQUEE_ITEMS_EN = [
  'UNITY C#',
  'META QUEST 3S VR',
  'PHOTON PUN 2 CO-OP',
  'AUTODESK MAYA',
  'REAL-TIME GAMEPLAY SYSTEMS',
  'AR INTERACTIVE MEDIA',
  '3D PIPELINE & TOOLING',
  '4× TEAM LEAD',
]

const MARQUEE_ITEMS_ZH = [
  'UNITY C# 玩法系统',
  'META QUEST 3S VR 实测',
  'PHOTON PUN 2 双端联机',
  'AUTODESK MAYA 动画与建模',
  'AR 互动应用研发',
  '3D 管线与编辑器工具',
  '4× 五人团队负责人',
]

const SECTIONS = [
  { id: 'top', label: { en: 'Overview', zh: '首页' } },
  { id: 'works', label: { en: 'Selected Works', zh: '精选作品' } },
  { id: 'jelly-studio', label: { en: 'Rainbow Jelly', zh: '彩虹果冻' } },
  { id: 'inspector', label: { en: 'Visual Inspector', zh: '实机对比' } },
  { id: 'architecture', label: { en: 'Systems', zh: '系统架构' } },
  { id: 'experience', label: { en: 'Experience', zh: '履历与能力' } },
  { id: 'contact', label: { en: 'Contact', zh: '联系' } },
]

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [category, setCategory] = useState<ProjectCategory>('all')
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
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

  // Track active section for RigX-style right-edge vertical scroll spine
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { threshold: 0.28 }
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

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 1800)
  }

  const isLightSection =
    activeSection === 'works' ||
    activeSection === 'jelly-studio' ||
    activeSection === 'experience'

  return (
    <div className="min-h-screen bg-[#05070a] text-[#f3f6fa] relative overflow-x-hidden">
      {/* Ultra-thin top scroll progress hairline */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#0e7aad] via-[#5bb8f0] to-[#9edbff] origin-left z-50"
      />

      {/* RigX-Style Right-Edge Vertical Scroll Spine with Hover Section Pill Tooltips */}
      <aside
        aria-label="Page position"
        className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-end gap-2.5"
      >
        {SECTIONS.map((s) => {
          const active = activeSection === s.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              className="group relative flex items-center gap-2.5 py-1 pl-2 pr-1 cursor-pointer"
            >
              <span className="pointer-events-none opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 rounded-full bg-[#090d14]/95 border border-white/12 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-200 whitespace-nowrap shadow-lg">
                {s.label[lang]}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? 'w-[3px] h-7 bg-[#2596c6] shadow-[0_0_12px_rgba(37,150,198,0.85)]'
                    : isLightSection
                    ? 'w-[2px] h-3.5 bg-slate-900/25 group-hover:bg-slate-900/60'
                    : 'w-[2px] h-3.5 bg-white/20 group-hover:bg-white/60'
                }`}
              />
            </button>
          )
        })}
      </aside>

      {/* ====================================================================
          MINIMALIST TOP NAVBAR (RIGX PROPORTIONS & RESTRAINT)
         ==================================================================== */}
      <header className="fixed top-0 left-0 right-0 z-40 h-[72px] bg-[#05070a]/75 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="mx-auto max-w-[1400px] h-full px-5 sm:px-8 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 group">
            <span className="font-display text-base font-bold tracking-tight text-white">
              Jiahao<span className="text-[#56b4e9]">Q</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-300">
            {[
              { id: 'works', label: lang === 'en' ? 'Works' : '作品' },
              { id: 'jelly-studio', label: lang === 'en' ? 'Jelly Lab' : '彩虹果冻' },
              { id: 'inspector', label: lang === 'en' ? 'Inspector' : '实机对比' },
              { id: 'experience', label: lang === 'en' ? 'Experience' : '履历' },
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
          00 / FULL-BLEED OBSIDIAN HERO (FRAMELESS 3D FACE SCULPTURE)
         ==================================================================== */}
      <section
        id="top"
        className="relative min-h-screen w-full flex flex-col justify-between pt-[92px] pb-7 sm:pb-9 overflow-hidden bg-[#05070a]"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 62% 52% at 50% 47%, rgba(36, 118, 178, 0.13) 0%, rgba(12, 24, 42, 0.24) 38%, rgba(5, 7, 10, 0.98) 74%)',
          }}
        />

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

        {/* Frameless Centered 3D Face Stage */}
        <div className="relative z-10 flex-1 flex items-center justify-center w-full my-1">
          <div className="relative w-full max-w-[700px] h-[46vh] min-h-[320px] max-h-[520px]">
            <HeroViewport3D />
          </div>
        </div>

        {/* Hero Bottom Bar */}
        <div className="relative z-20 mx-auto w-full max-w-[1400px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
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
                  onClick={() => scrollToSection('jelly-studio')}
                  className="text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <ScrambleText
                    text={lang === 'en' ? '3D RAINBOW JELLY LAB ⟶' : '进入 3D 彩虹果冻实验室 ⟶'}
                  />
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 flex justify-start lg:justify-center">
              <button
                type="button"
                onClick={() => scrollToSection('works')}
                aria-label="Scroll to next section"
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.09] hover:border-sky-400/45 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300 hover:text-white transition-all backdrop-blur-md cursor-pointer"
              >
                <ScrambleText text={lang === 'en' ? 'NEXT' : '下翻'} durationMs={420} />
                <ArrowDown className="h-3.5 w-3.5 text-sky-400 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>

            <div className="lg:col-span-5 flex lg:justify-end">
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
          01 / SELECTED WORKS — RIGX LIGHT SHIFT #1 (COOL ICE-GREY #F4F6F8)
         ==================================================================== */}
      <section id="works" className="bg-[#f4f6f8] text-[#0b111b] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0e7aad] mb-3">
                {lang === 'en' ? '01 / SELECTED PORTFOLIO (2025–2026)' : '01 / 精选作品（2025–2026）'}
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
                <span className="text-[#0b111b]">
                  {lang === 'en' ? 'Selected works.' : '精选作品。'}
                </span>{' '}
                <span className="text-slate-400">
                  {lang === 'en' ? 'Engineered to play.' : '从原型到完整交付。'}
                </span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {PROFILE.statement[lang]}
              </p>
            </div>

            {/* Clean Light-Mode Pill Filter */}
            <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-slate-200 bg-white p-1.5 self-start lg:self-end shadow-sm">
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
                        ? 'bg-[#0b111b] text-white font-semibold'
                        : 'text-slate-500 hover:text-[#0b111b]'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                lang={lang}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          02 / STANDALONE 100VH 3D RAINBOW JELLY FACE & GUMMY BEARS STUDIO
         ==================================================================== */}
      <RainbowJellyStudio lang={lang} />

      {/* ====================================================================
          03 / RIGX-STYLE INTERACTIVE BEFORE/AFTER VISUAL INSPECTOR (DARK)
         ==================================================================== */}
      <VisualCompareInspector lang={lang} onOpenProject={setSelectedProject} />

      {/* ====================================================================
          03 / RIGX-STYLE NUMBERED SYSTEMS & PROCESS STEPPER (DEEP OBSIDIAN)
         ==================================================================== */}
      <EngineeringStepper lang={lang} onOpenProject={setSelectedProject} />

      {/* ====================================================================
          04 / EXPERIENCE SPEC TABLE & 2×2 ASYMMETRIC BENTO — LIGHT SHIFT #2
         ==================================================================== */}
      <section id="experience" className="bg-[#f4f6f8] text-[#0b111b] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-20">
          {/* RigX `pipeline`-style Hairline-Ruled Spec Table for Research, Industry & Education */}
          <div>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0e7aad] mb-3">
                  {lang === 'en' ? '05 / EXPERIENCE & RESEARCH' : '05 / 科研、实习与教育背景'}
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
                  <span className="text-[#0b111b]">
                    {lang === 'en' ? 'Track record.' : '跨学科履历。'}
                  </span>{' '}
                  <span className="text-slate-400">
                    {lang === 'en' ? 'Research, industry, honours.' : '科研、实践与竞赛。'}
                  </span>
                </h2>
              </div>

              <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2596c6] shadow-[0_0_8px_rgba(37,150,198,0.65)]" />
                  <span>{lang === 'en' ? 'Active' : '进行中'}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full border border-slate-400" />
                  <span>{lang === 'en' ? 'Completed' : '已完成'}</span>
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="hidden md:grid grid-cols-12 gap-4 border-b border-slate-200 bg-slate-50/80 px-6 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                <div className="col-span-3">{lang === 'en' ? 'Period & Status' : '时间与状态'}</div>
                <div className="col-span-4">{lang === 'en' ? 'Role & Organization' : '角色与机构'}</div>
                <div className="col-span-5">{lang === 'en' ? 'Focus & Outcomes' : '核心工作与成果'}</div>
              </div>

              <div className="divide-y divide-slate-100">
                {EXPERIENCES.map((exp, idx) => {
                  const isActive = exp.period.includes('Present') || exp.period.includes('2027')
                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="md:col-span-3 flex items-start gap-2.5">
                        <span
                          className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${
                            isActive
                              ? 'bg-[#2596c6] shadow-[0_0_8px_rgba(37,150,198,0.65)]'
                              : 'border border-slate-400'
                          }`}
                        />
                        <span className="font-mono text-xs text-slate-600">{exp.period}</span>
                      </div>

                      <div className="md:col-span-4">
                        <div className="font-display text-sm sm:text-base font-semibold text-[#0b111b]">
                          {exp.title[lang]}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">{exp.org[lang]}</div>
                      </div>

                      <div className="md:col-span-5 space-y-2.5">
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {exp.summary[lang]}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {exp.tags.map((tg) => (
                            <span
                              key={tg}
                              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[10px] text-slate-600"
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* RigX `team`-style Asymmetric 2×2 Bento Grid (3 Crisp White Cards + 1 Glowing Dark Card) */}
          <div>
            <div className="mb-10 max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0e7aad] mb-3">
                {lang === 'en' ? 'CORE CAPABILITIES' : '核心能力矩阵'}
              </div>
              <h3 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight">
                <span className="text-[#0b111b]">
                  {lang === 'en' ? 'Technical depth.' : '技术广度与深度。'}
                </span>{' '}
                <span className="text-slate-400">
                  {lang === 'en' ? 'Built across engine and art.' : '横跨引擎程序与三维创作。'}
                </span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SKILL_GROUPS.map((grp, gIdx) => (
                <div
                  key={grp.title.en}
                  className="rounded-3xl border border-slate-200/90 bg-white p-7 flex flex-col justify-between gap-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-lg font-semibold text-[#0b111b]">
                      {grp.title[lang]}
                    </h4>
                    <span className="font-mono text-[11px] text-slate-400">0{gIdx + 1}</span>
                  </div>
                  <div className="space-y-3.5">
                    {grp.items.map((item) => (
                      <div key={item.name} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-700 font-medium">{item.name}</span>
                          <span className="font-mono text-slate-400">{item.level}%</span>
                        </div>
                        <div className="h-[3px] w-full rounded-full bg-slate-100 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${item.level}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-gradient-to-r from-[#0e7aad] to-[#56b4e9]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* RigX Signature 4th Bento Card: High-Contrast Glowing Dark Obsidian Anchor */}
              <div className="relative overflow-hidden rounded-3xl border border-sky-400/20 bg-[#060910] p-7 text-white flex flex-col justify-between gap-6 shadow-xl">
                <div
                  className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full blur-3xl opacity-25"
                  style={{ backgroundColor: '#2596c6' }}
                />

                <div className="relative z-10 flex items-center justify-between">
                  <h4 className="font-display text-lg font-semibold text-white">
                    {lang === 'en' ? 'Design Philosophy & Craft' : '创作理念与长期方向'}
                  </h4>
                  <span className="font-mono text-[11px] text-sky-400">04</span>
                </div>

                {/* Minimal glowing cyan sine-wave visual inspired by RigX's 4th Bento card */}
                <svg
                  viewBox="0 0 360 72"
                  className="relative z-10 w-full h-16 opacity-90"
                  aria-hidden="true"
                >
                  <path
                    d="M 0 36 Q 30 8, 60 36 T 120 36 T 180 36 T 240 36 T 300 36 T 360 36"
                    fill="none"
                    stroke="url(#sineGrad)"
                    strokeWidth="2"
                  />
                  <path
                    d="M 0 36 Q 30 60, 60 36 T 120 36 T 180 36 T 240 36 T 300 36 T 360 36"
                    fill="none"
                    stroke="rgba(125,211,252,0.28)"
                    strokeWidth="1"
                  />
                  <defs>
                    <linearGradient id="sineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#0e7aad" stopOpacity="0.2" />
                      <stop offset="50%" stopColor="#7dd3fc" stopOpacity="1" />
                      <stop offset="100%" stopColor="#0e7aad" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="relative z-10 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {lang === 'en'
                      ? 'Technical correctness and player feel must be engineered together—aligning animation, physics, networking, and spatial clarity into cohesive interactive experiences.'
                      : '技术正确性与玩家手感必须协同设计——让动画、物理、联机同步与空间引导融为一体，打造经得起实机检验的互动体验。'}
                  </p>
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                    {lang === 'en'
                      ? 'OFF-SCREEN · BASKETBALL · SCUBA DIVING · HIKING · SKIING'
                      : '课余探索 · 篮球 · 水肺潜水 · 徒步 · 滑雪'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          05 / ATMOSPHERIC CLOSING CTA & ARCHITECTURAL FOOTER (RIGX FINAL SHIFT)
         ==================================================================== */}
      <footer
        id="contact"
        className="relative overflow-hidden bg-[#05070a] text-[#f3f6fa] pt-24 pb-12"
      >
        {/* Top-down radial ice-blue spotlight gradient */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[380px] w-[760px] rounded-full blur-[120px] opacity-20"
          style={{ backgroundColor: '#2596c6' }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-16 border-b border-white/[0.08]">
            <div className="space-y-4 max-w-xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#56b4e9]">
                {lang === 'en' ? '06 / CONTACT' : '06 / 联系与资料'}
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
                <span className="text-white">
                  {lang === 'en' ? 'Let’s build something' : '一起创造有趣的'}
                </span>{' '}
                <span className="bg-gradient-to-r from-[#2c93c9] via-[#5cb8ed] to-[#a2ddff] bg-clip-text text-transparent">
                  {lang === 'en' ? 'playable.' : '互动体验。'}
                </span>
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                {lang === 'en'
                  ? 'Open to gameplay engineering, technical design, XR prototyping, and interdisciplinary interactive media collaborations.'
                  : '欢迎交流游戏玩法系统开发、技术设计、XR 交互原型与跨学科数字媒体项目合作。'}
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

            <div className="flex flex-col gap-4 shrink-0">
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-3 rounded-full bg-white hover:bg-slate-200 pl-5 pr-2 py-2 text-xs sm:text-sm font-semibold text-[#05070a] transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>{PROFILE.email}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#05070a] text-white">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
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

              <div className="flex flex-wrap gap-5 font-mono text-[11px] uppercase tracking-[0.14em]">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#56b4e9] hover:text-[#96d8ff] transition-colors"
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

          {/* Massive Low-Contrast Architectural Background Wordmark (RigX closing motif) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none text-center font-display font-bold tracking-[-0.04em] text-[13vw] sm:text-[11vw] leading-none text-sky-500/[0.05] py-6"
          >
            JIAHAO QIAN
          </div>

          <div className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[11px] text-slate-600">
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
        onJumpToInspector={() => scrollToSection('inspector')}
      />

      {/* Global Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
        onSelectProject={setSelectedProject}
        onJumpToSection={scrollToSection}
      />
    </div>
  )
}
