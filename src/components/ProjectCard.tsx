import React from 'react'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import type { Lang, ProjectItem } from '../data/portfolioData'
import { ScrambleText } from './ScrambleText'

interface ProjectCardProps {
  project: ProjectItem
  lang: Lang
  onSelect: (p: ProjectItem) => void
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  lang,
  onSelect,
}) => {
  const videoLink = project.links.find((l) => l.kind === 'video' || l.kind === 'trailer')

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelect(project)}
      className="group relative flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden transition-all duration-500 hover:border-sky-500/50 hover:shadow-[0_20px_50px_-15px_rgba(15,23,42,0.14)] hover:-translate-y-1 cursor-pointer"
    >
      {/* Crisp 16:10 Media Cover */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0a0e16]">
        <img
          src={project.cover}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        {/* Minimalist Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#05070a]/75 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase text-white backdrop-blur-md">
            {project.index} · {project.genre[lang]}
          </span>

          {videoLink && (
            <a
              href={videoLink.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-sky-500 hover:text-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#05070a] transition-colors shrink-0 shadow-sm"
              title={videoLink.label[lang]}
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>{lang === 'en' ? 'Demo' : '演示'}</span>
            </a>
          )}
        </div>

        {/* Bottom Title on Cover */}
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
            {project.title}
          </h3>
        </div>
      </div>

      {/* Crisp Editorial White Body */}
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5 gap-4">
        <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed">
          {project.tagline[lang]}
        </p>

        <div className="mt-auto space-y-3 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
            <span className="truncate">{project.teamSize[lang]}</span>
            <span className="shrink-0">{project.year}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[10px] text-slate-600"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-500 truncate max-w-[58%]">
              {project.role[lang]}
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0e7aad] group-hover:text-[#085c85] transition-colors">
              <ScrambleText
                text={lang === 'en' ? 'CASE STUDY ⟶' : '查看案例 ⟶'}
                durationMs={460}
              />
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
