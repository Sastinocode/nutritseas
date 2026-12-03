import type { CSSProperties, ReactNode } from "react"

interface HeroCardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function HeroCard({ children, className = "", style }: HeroCardProps) {
  return (
    <div
      className={`rounded-3xl px-6 py-10 text-center ${className}`}
      style={{
        background: "linear-gradient(135deg, var(--nt-dark), var(--nt-mid))",
        color: "var(--nt-on-mid)",
        ...style,
      }}
    >
      {children}
    </div>
  )
}
