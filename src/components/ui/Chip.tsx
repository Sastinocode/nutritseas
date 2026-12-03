import type { CSSProperties, ReactNode } from "react"

type ChipColor = "g" | "a" | "r" | "dark" | "soft"

const COLOR_MAP: Record<ChipColor, { color: string; bg: string }> = {
  g:    { color: "var(--nt-g)",    bg: "var(--nt-gbg)" },
  a:    { color: "var(--nt-a-text)",    bg: "var(--nt-abg)" },
  r:    { color: "var(--nt-r)",    bg: "var(--nt-rbg)" },
  dark: { color: "var(--nt-dark)", bg: "var(--nt-light)" },
  soft: { color: "var(--nt-soft)", bg: "var(--nt-bg)" },
}

interface ChipProps {
  color: ChipColor
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function Chip({ color, children, className = "", style }: ChipProps) {
  const c = COLOR_MAP[color]
  return (
    <span
      className={`text-xs font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${className}`}
      style={{ color: c.color, background: c.bg, ...style }}
    >
      {children}
    </span>
  )
}
