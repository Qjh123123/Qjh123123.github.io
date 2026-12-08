import React, { useEffect, useState } from 'react'
import { Search, ArrowRight, Globe, Copy, Check, Zap, FileText, X, Github } from 'lucide-react'
import { PROJECTS, PROFILE } from '../data/portfolioData'
import type { AdmissionsLens, Lang, ProjectItem } from '../data/portfolioData'
import type { LabTabId } from './InteractiveMechanicsLab'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  lang: Lang
  onToggleLang: () => void
  onSelectProject: (p: ProjectItem) => void
  onJumpToLab: (tab: LabTabId) => void
  onSetLens: (lens: AdmissionsLens) => void
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  lang,
  onToggleLang,
  onSelectProject,
  onJumpToLab,
  onSetLens,
}) => {
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const q = query.trim().toLowerCase()
  const filteredProjects = PROJECTS.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.genre.en.toLowerCase().includes(q) ||
      p.genre.zh.toLowerCase().includes(q) ||
      p.techStack.some((t) => t.toLowerCase().includes(q))
  )

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0e121b] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'en'
                ? 'Jump to project, engine tech, lab, or action…'
                : '搜索作品、技术栈、交互沙盒或快捷操作…'
            }
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2 space-y-3">
          {/* Quick Actions */}
          <div>
            <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {lang === 'en' ? 'Quick Actions' : '快捷操作'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  onSetLens('cmu')
                  onClose()
                }}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/8 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5 text-amber-400" />
                <span>{lang === 'en' ? 'Switch to CMU ETC Lens' : '切换 CMU ETC 评审视角'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetLens('ntu')
                  onClose()
                }}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/8 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5 text-sky-400" />
                <span>{lang === 'en' ? 'Switch to NTU GDAT Lens' : '切换 NTU GDAT 评审视角'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleLang()
                  onClose()
                }}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/8 cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-violet-400" />
                <span>{lang === 'en' ? 'Switch Language → 中文' : '切换语言 → English'}</span>
              </button>
              <button
                type="button"
                onClick={copyEmail}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/8 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-400" />
                )}
                <span>{copied ? 'Copied!' : PROFILE.email}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onJumpToLab('vr')
                  onClose()
                }}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/8 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5 text-emerald-400" />
                <span>{lang === 'en' ? 'Open Mechanics Sandbox' : '前往可交互机制沙盒'}</span>
              </button>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={onClose}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/8"
              >
                <Github className="h-3.5 w-3.5 text-slate-300" />
                <span>GitHub ({PROFILE.githubHandle})</span>
              </a>
              <a
                href={PROFILE.cvEnUrl}
                target="_blank"
                rel="noreferrer"
                onClick={onClose}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/8"
              >
                <FileText className="h-3.5 w-3.5 text-rose-400" />
                <span>{lang === 'en' ? 'Download English CV (PDF)' : '打开英文 CV (PDF)'}</span>
              </a>
            </div>
          </div>

          {/* Projects */}
          <div>
            <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {lang === 'en' ? 'Selected Projects' : '精选作品'}
            </div>
            <div className="space-y-1">
              {filteredProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProject(p)
                    onClose()
                  }}
                  className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/8 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.accent }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {p.index} · {p.title}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {p.genre[lang]} · {p.techStack.slice(0, 3).join(', ')}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
