import React from 'react'
import { motion } from 'framer-motion'
import { Play, Sparkles } from 'lucide-react'
import type { AdmissionsLens, Lang, ProjectItem } from '../data/portfolioData'
import { ScrambleText } from './ScrambleText'

interface ProjectCardProps {
  project: ProjectItem
  lang: Lang
  lens: AdmissionsLens
  onSelect: (p: ProjectItem) => void
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  lang,
  lens,
  onSelect,
}) => {
  const videoLink = project.links.find((l) => l.kind === 'video' || l.kind === 'trailer')

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelect(project)}
      className="group relative flex flex-col rounded-2xl border border-white/[0.08] bg-[#090c12]/90 overflow-hidden transition-all duration-500 hover:border-sky-400/35 hover:bg-[#0c1018] cursor-pointer"
    >
      {/* Clean 16:9 Media Cover */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#05070a]">
        <img
          src={project.cover}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/15 to-transparent opacity-90" />

        {/* Subtle minimalist top strip */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#05070a]/80 border border-white/12 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase text-slate-200 backdrop-blur-md">
            {project.index} · {project.genre[lang]}
          </span>

          {videoLink && (
            <a
              href={videoLink.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#05070a]/80 hover:bg-white hover:text-[#05070a] border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-100 backdrop-blur-md transition-colors shrink-0"
              title={videoLink.label[lang]}
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>{lang === 'en' ? 'Demo' : '演示'}</span>
            </a>
          )}
        </div>

        {/* Bottom title inside cover fade */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
            {project.title}
          </h3>
          {project.labTab && (
            <span className="rounded-full bg-[#05070a]/85 border border-sky-400/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-sky-300 backdrop-blur-md shrink-0">
              {lang === 'en' ? 'Interactive Lab' : '可玩沙盒'}
            </span>
          )}
        </div>
      </div>

      {/* Calm Minimal Body */}
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5 gap-4">
        <p className="text-[13px] sm:text-sm text-slate-400 leading-relaxed">
          {project.tagline[lang]}
        </p>

        {/* Discreet CMU / NTU Admissions Lens Highlight */}
        {lens !== 'default' && (
          <div className="rounded-xl border border-sky-400/20 bg-sky-400/[0.05] px-3.5 py-2.5 text-xs leading-relaxed">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-sky-300 mb-1">
              <Sparkles className="h-3 w-3" />
              <span>
                {lens === 'cmu'
                  ? lang === 'en'
                    ? 'CMU ETC Relevance'
                    : 'CMU ETC 亮点'
                  : lang === 'en'
                  ? 'NTU GDAT Relevance'
                  : 'NTU GDAT 亮点'}
              </span>
            </div>
            <p className="text-slate-300">
              {lens === 'cmu' ? project.cmuHighlight[lang] : project.ntuHighlight[lang]}
            </p>
          </div>
        )}

        {/* Quiet metadata + tech tags */}
        <div className="mt-auto space-y-3 pt-3 border-t border-white/[0.06]">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
            <span className="truncate">{project.teamSize[lang]}</span>
            <span className="shrink-0">{project.year}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/[0.07] bg-white/[0.02] px-2.5 py-0.5 font-mono text-[10px] text-slate-400"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-500 truncate max-w-[60%]">
              {project.role[lang]}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-sky-400 group-hover:text-sky-300 transition-colors">
              <ScrambleText
                text={lang === 'en' ? 'CASE STUDY ⟶' : '查看案例 ⟶'}
                durationMs={480}
              />
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
