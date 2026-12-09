import React from 'react'

interface MarqueeTickerProps {
  items: string[]
  className?: string
}

export const MarqueeTicker: React.FC<MarqueeTickerProps> = ({ items, className = '' }) => {
  const repeated = [...items, ...items, ...items]

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
      }}
    >
      <div className="flex w-max items-center gap-4 animate-marquee font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400/80">
        {repeated.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-4 whitespace-nowrap">
            <span>{item}</span>
            <span className="text-sky-400/50">·</span>
          </span>
        ))}
      </div>
    </div>
  )
}
