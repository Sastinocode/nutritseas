import type { CSSProperties, ReactNode } from "react"

interface FabButtonProps {
  children: ReactNode
  onClick: () => void
  label?: string
  className?: string
  style?: CSSProperties
}

export function FabButton({ children, onClick, label, className = "", style }: FabButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm shadow-md active:opacity-80 transition-opacity ${className}`}
      style={{ background: "var(--nt-dark)", color: "var(--nt-on-mid)", minHeight: "44px", ...style }}
    >
      {children}
    </button>
  )
}
