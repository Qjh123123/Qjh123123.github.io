import React, { useCallback, useEffect, useRef, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789]@#*&/=+{}%|$'

interface ScrambleTextProps {
  text: string
  className?: string
  durationMs?: number
  triggerOnMount?: boolean
}

export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  className = '',
  durationMs = 560,
  triggerOnMount = false,
}) => {
  const [display, setDisplay] = useState(text)
  const rafRef = useRef<number | null>(null)

  const runScramble = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
    }
    const chars = Array.from(text)
    const len = chars.length
    if (len === 0) return

    const start = performance.now()
    const step = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(1, elapsed / durationMs)
      // Left-to-right sweep: characters resolve progressively from index 0 -> len
      const resolvedCount = Math.floor(progress * len)

      let out = ''
      for (let i = 0; i < len; i++) {
        const ch = chars[i]
        if (ch === ' ' || ch === '·' || ch === '→' || ch === '⟶' || ch === '↓') {
          out += ch
        } else if (i < resolvedCount) {
          out += ch
        } else {
          // Characters further right stay scrambled until the sweep reaches them
          const glyphIdx = Math.floor(Math.random() * GLYPHS.length)
          out += GLYPHS[glyphIdx]
        }
      }

      setDisplay(out)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        setDisplay(text)
        rafRef.current = null
      }
    }

    rafRef.current = requestAnimationFrame(step)
  }, [text, durationMs])

  useEffect(() => {
    setDisplay(text)
    if (triggerOnMount) {
      runScramble()
    }
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [text, triggerOnMount, runScramble])

  return (
    <span
      onMouseEnter={runScramble}
      className={`inline-block ${className}`}
    >
      {display}
    </span>
  )
}
