import type { CSSProperties, ReactNode } from "react"

interface CardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function Card({ children, className = "", style }: CardProps) {
  return (
    <div
      className={`rounded-xl border ${className}`}
      style={{ background: "var(--nt-card)", borderColor: "var(--nt-line)", ...style }}
    >
      {children}
    </div>
  )
}
