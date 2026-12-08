import React from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Play, Users, Clock, Sparkles, Zap } from 'lucide-react'
import type { AdmissionsLens, Lang, ProjectItem } from '../data/portfolioData'

interface ProjectCardProps {
  project: ProjectItem
  lang: Lang
  lens: AdmissionsLens
  onHover: (p: ProjectItem) => void
  onSelect: (p: ProjectItem) => void
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  lang,
  lens,
  onHover,
  onSelect,
}) => {
  const videoLink = project.links.find((l) => l.kind === 'video' || l.kind === 'trailer')

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4 }}
      onMouseEnter={() => onHover(project)}
      onClick={() => onSelect(project)}
      className="group relative flex flex-col rounded-2xl border border-white/10 bg-[#0e121b] overflow-hidden transition-all duration-300 hover:border-white/25 hover:-translate-y-1 cursor-pointer shadow-xl"
    >
      {/* Dynamic top accent edge */}
      <div
        className="h-1 w-full opacity-75 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: project.accent }}
      />

      {/* 16:9 Media Cover */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090b10]">
        <img
          src={project.cover}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e121b] via-[#0e121b]/20 to-transparent opacity-85" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#090b10]/85 border border-white/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-md">
              {project.index}
            </span>
            <span className="rounded-md bg-[#090b10]/85 border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
              {project.genre[lang]}
            </span>
          </div>

          {project.labTab && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#090b10]/90 border border-amber-400/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300 backdrop-blur-md shadow-md">
              <Zap className="h-3 w-3" />
              {lang === 'en' ? 'Live Lab' : '含可玩沙盒'}
            </span>
          )}
        </div>

        {/* Bottom quick video pill */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight group-hover:text-white">
              {project.title}
            </h3>
          </div>
          {videoLink && (
            <a
              href={videoLink.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition-all shrink-0"
              title={videoLink.label[lang]}
            >
              <Play className="h-3 w-3 fill-current" />
              <span>{lang === 'en' ? 'Demo' : '实机'}</span>
            </a>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 gap-4">
        <p className="text-sm text-slate-300 leading-relaxed">{project.tagline[lang]}</p>

        {/* CMU / NTU Admissions Lens Callout */}
        {lens !== 'default' && (
          <div
            className="rounded-xl border p-3 text-xs leading-relaxed"
            style={{
              borderColor: `${project.accent}44`,
              backgroundColor: `${project.accent}12`,
            }}
          >
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider font-semibold mb-1" style={{ color: project.accent }}>
              <Sparkles className="h-3 w-3" />
              <span>
                {lens === 'cmu'
                  ? lang === 'en'
                    ? 'CMU ETC Fit'
                    : 'CMU ETC 亮点'
                  : lang === 'en'
                  ? 'NTU GDAT Fit'
                  : 'NTU GDAT 亮点'}
              </span>
            </div>
            <p className="text-slate-200">
              {lens === 'cmu' ? project.cmuHighlight[lang] : project.ntuHighlight[lang]}
            </p>
          </div>
        )}

        {/* Role & Metadata Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-500" />
            <span>{project.teamSize[lang]}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span>
              {project.duration[lang]} · {project.year}
            </span>
          </span>
        </div>

        {/* Tech Stack Tags */}
        <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-white/8">
          {project.techStack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-400 truncate max-w-[70%]">{project.role[lang]}</span>
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold transition-transform group-hover:translate-x-0.5"
            style={{ color: project.accent }}
          >
            <span>{lang === 'en' ? 'Case Study' : '深度案例'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </motion.article>
  )
}
