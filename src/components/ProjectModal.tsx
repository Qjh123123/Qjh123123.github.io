import React, { useEffect, useState } from 'react'
import {
  X,
  Play,
  Download,
  ExternalLink,
  Users,
  Clock,
  Cpu,
  Monitor,
  CheckCircle2,
  Wrench,
  Images,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Zap,
  Maximize2,
} from 'lucide-react'
import type { Lang, ProjectItem } from '../data/portfolioData'
import type { LabTabId } from './InteractiveMechanicsLab'

interface ProjectModalProps {
  project: ProjectItem | null
  lang: Lang
  onClose: () => void
  onJumpToLab: (tab: LabTabId) => void
}

type ModalTab = 'overview' | 'engineering' | 'gallery' | 'credits'

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  lang,
  onClose,
  onJumpToLab,
}) => {
  const [tab, setTab] = useState<ModalTab>('overview')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    setTab('overview')
    setLightboxIndex(null)
  }, [project?.id])

  useEffect(() => {
    if (!project) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIndex !== null) setLightboxIndex(null)
        else onClose()
      }
      if (lightboxIndex !== null) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((i) => (i === null ? 0 : (i + 1) % project.gallery.length))
        }
        if (e.key === 'ArrowLeft') {
          setLightboxIndex((i) =>
            i === null ? 0 : (i - 1 + project.gallery.length) % project.gallery.length
          )
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [project, lightboxIndex, onClose])

  if (!project) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-5xl max-h-[92vh] rounded-2xl border border-white/15 bg-[#0c1018] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1 w-full shrink-0" style={{ backgroundColor: project.accent }} />

        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#0c1018]/95 px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="rounded-md px-2 py-0.5 font-mono text-xs font-bold text-[#090b10]"
              style={{ backgroundColor: project.accent }}
            >
              {project.index}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                {project.title}
              </h2>
              <p className="text-xs text-slate-400 truncate">{project.genre[lang]}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Hero Banner */}
          <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-[#090b10]">
            <img
              src={project.cover}
              alt={project.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c1018] via-[#0c1018]/45 to-transparent" />

            {/* Action Links Overlay */}
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {project.links.map((lk) => {
                  const isVideo = lk.kind === 'video' || lk.kind === 'trailer' || lk.kind === 'talk'
                  return (
                    <a
                      key={lk.url}
                      href={lk.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all shadow-lg ${
                        lk.kind === 'video'
                          ? 'text-[#090b10]'
                          : 'border border-white/20 bg-[#090b10]/80 text-white hover:bg-white/15 backdrop-blur-md'
                      }`}
                      style={
                        lk.kind === 'video' ? { backgroundColor: project.accent } : undefined
                      }
                    >
                      {isVideo ? (
                        <Play className="h-3.5 w-3.5 fill-current" />
                      ) : lk.kind === 'build' ? (
                        <Download className="h-3.5 w-3.5" />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5" />
                      )}
                      <span>{lk.label[lang]}</span>
                    </a>
                  )
                })}
                {project.labTab && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onJumpToLab(project.labTab!)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/15 hover:bg-amber-400/25 px-3.5 py-2 text-xs font-semibold text-amber-200 backdrop-blur-md transition-all cursor-pointer"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>{lang === 'en' ? 'Try Live Mechanics Sandbox' : '在交互沙盒中试玩机制'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CMU-Style Credit & Scope Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-5 py-4 border-y border-white/10 bg-[#090c12]">
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-500">
                <Users className="h-3 w-3" />
                <span>{lang === 'en' ? 'My Role' : '个人角色'}</span>
              </div>
              <div className="mt-1 text-xs font-medium text-white leading-snug">
                {project.role[lang]}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-500">
                <Clock className="h-3 w-3" />
                <span>{lang === 'en' ? 'Scope & Time' : '团队与周期'}</span>
              </div>
              <div className="mt-1 text-xs font-medium text-white">
                {project.teamSize[lang]}
                <span className="block text-slate-400">{project.duration[lang]} · {project.year}</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-500">
                <Monitor className="h-3 w-3" />
                <span>{lang === 'en' ? 'Platform' : '目标平台'}</span>
              </div>
              <div className="mt-1 text-xs font-medium text-white">{project.platform[lang]}</div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-500">
                <Cpu className="h-3 w-3" />
                <span>{lang === 'en' ? 'Tech Stack' : '技术栈'}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {project.techStack.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] text-slate-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Case Study Tabs */}
          <div className="flex flex-wrap gap-1 border-b border-white/10 px-5 pt-3 bg-[#0c1018]">
            {[
              {
                id: 'overview' as ModalTab,
                icon: CheckCircle2,
                label: lang === 'en' ? 'Overview & Ownership' : '项目概述与个人职责',
              },
              {
                id: 'engineering' as ModalTab,
                icon: Wrench,
                label:
                  lang === 'en'
                    ? `Engineering Deep Dive (${project.engineeringCases.length})`
                    : `核心排错与迭代 (${project.engineeringCases.length})`,
              },
              {
                id: 'gallery' as ModalTab,
                icon: Images,
                label:
                  lang === 'en'
                    ? `Process & Gallery (${project.gallery.length})`
                    : `实机与过程图库 (${project.gallery.length})`,
              },
              {
                id: 'credits' as ModalTab,
                icon: ShieldAlert,
                label: lang === 'en' ? 'Credits & AI Disclosure' : '团队署名与透明声明',
              },
            ].map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                  style={{ borderBottomColor: active ? project.accent : 'transparent' }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: active ? project.accent : undefined }} />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>

          {/* Tab Body */}
          <div className="p-5 sm:p-6 space-y-6">
            {tab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
                    {lang === 'en' ? 'Experience Overview' : '玩家体验与项目背景'}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                    {project.overview[lang]}
                  </p>
                </div>

                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-3">
                    {lang === 'en'
                      ? 'What I Specifically Built, Configured & Led'
                      : '我具体负责的设计、配置、开发与整合工作'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {project.myContribution.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#121723] p-4"
                      >
                        <span
                          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-[#090b10]"
                          style={{ backgroundColor: project.accent }}
                        >
                          {idx + 1}
                        </span>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {item[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick preview thumbnails */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                      {lang === 'en' ? 'Key Visual Evidence (Click to Zoom)' : '核心实机与过程截图（点击放大）'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTab('gallery')}
                      className="text-xs font-semibold hover:underline cursor-pointer"
                      style={{ color: project.accent }}
                    >
                      {lang === 'en' ? 'View All Images →' : '查看全部图库 →'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {project.gallery.slice(1, 4).map((img, i) => (
                      <button
                        key={img.src}
                        type="button"
                        onClick={() => setLightboxIndex(i + 1)}
                        className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#090b10] text-left cursor-pointer"
                      >
                        <img
                          src={img.src}
                          alt={img.title[lang]}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-white truncate">
                            {img.title[lang]}
                          </span>
                          <Maximize2 className="h-3 w-3 text-slate-300 shrink-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'engineering' && (
              <div className="space-y-5">
                {project.engineeringCases.map((ec, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-[#121723] p-5 space-y-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold text-[#090b10]"
                        style={{ backgroundColor: project.accent }}
                      >
                        CASE 0{idx + 1}
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-bold text-white">
                        {ec.title[lang]}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] p-3.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-rose-300 mb-1.5">
                          {lang === 'en' ? '01 · Problem Observed' : '01 · 遇到的问题'}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {ec.problem[lang]}
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300 mb-1.5">
                          {lang === 'en' ? '02 · Engineering Action' : '02 · 解决与验证方案'}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {ec.solution[lang]}
                        </p>
                      </div>

                      <div className="rounded-xl border border-sky-500/20 bg-sky-500/[0.06] p-3.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-sky-300 mb-1.5">
                          {lang === 'en' ? '03 · Reflection & Next Step' : '03 · 反思与下一步'}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {ec.reflection[lang]}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'gallery' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.gallery.map((img, idx) => (
                  <figure
                    key={img.src}
                    onClick={() => setLightboxIndex(idx)}
                    className="group rounded-xl border border-white/10 bg-[#121723] overflow-hidden cursor-pointer hover:border-white/25 transition-all"
                  >
                    <div className="relative aspect-[16/10] bg-[#090b10] overflow-hidden">
                      <img
                        src={img.src}
                        alt={img.title[lang]}
                        className="h-full w-full object-contain bg-[#090b10] transition-transform duration-500 group-hover:scale-103"
                      />
                      {img.tag && (
                        <span className="absolute top-2.5 left-2.5 rounded-md bg-black/75 border border-white/15 px-2 py-0.5 font-mono text-[10px] text-slate-200 backdrop-blur-sm">
                          {img.tag[lang]}
                        </span>
                      )}
                      <span className="absolute top-2.5 right-2.5 rounded-md bg-black/75 p-1.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <figcaption className="p-3.5">
                      <div className="text-xs font-semibold text-white">{img.title[lang]}</div>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                        {img.caption[lang]}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {tab === 'credits' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-white/10 bg-[#121723] p-4">
                  <div className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
                    {lang === 'en' ? 'Team Attribution & Scope Boundary' : '团队分工与明确归属边界'}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {project.teamCredits[lang]}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#121723] p-4">
                  <div className="font-mono text-xs uppercase tracking-wider text-slate-400 mb-2">
                    {lang === 'en' ? 'Frameworks, Third-Party Assets & Tools' : '使用框架、外部素材与开发工具'}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {project.assetsAndTools[lang]}
                  </p>
                </div>

                {project.aiDisclosure && (
                  <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 p-4">
                    <div className="font-mono text-xs uppercase tracking-wider text-amber-300 mb-2">
                      {lang === 'en'
                        ? 'AI-Assisted Development Loop Disclosure (NTU / CMU Transparency)'
                        : 'AI 辅助开发工作流透明声明（符合 NTU / CMU 评审规范）'}
                    </div>
                    <p className="text-sm text-amber-100/90 leading-relaxed">
                      {project.aiDisclosure[lang]}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 p-4"
          onClick={(e) => {
            e.stopPropagation()
            setLightboxIndex(null)
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 rounded-xl border border-white/15 bg-white/10 p-2.5 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex(
                (lightboxIndex - 1 + project.gallery.length) % project.gallery.length
              )
            }}
            className="absolute left-3 sm:left-6 rounded-full border border-white/15 bg-white/10 p-3 text-white hover:bg-white/20 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            className="max-w-5xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={project.gallery[lightboxIndex].src}
              alt={project.gallery[lightboxIndex].title[lang]}
              className="max-h-[76vh] max-w-full rounded-xl object-contain border border-white/10 shadow-2xl"
            />
            <div className="text-center max-w-2xl">
              <div className="font-mono text-xs text-slate-400">
                {lightboxIndex + 1} / {project.gallery.length}
              </div>
              <div className="text-sm sm:text-base font-semibold text-white mt-0.5">
                {project.gallery[lightboxIndex].title[lang]}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {project.gallery[lightboxIndex].caption[lang]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex((lightboxIndex + 1) % project.gallery.length)
            }}
            className="absolute right-3 sm:right-6 rounded-full border border-white/15 bg-white/10 p-3 text-white hover:bg-white/20 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  )
}
