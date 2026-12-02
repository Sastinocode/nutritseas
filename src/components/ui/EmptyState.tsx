import type { CSSProperties, ReactNode } from "react"

interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  action?: ReactNode
  className?: string
  style?: CSSProperties
}

export function EmptyState({ icon, title, description, action, className = "", style }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center gap-4 py-14 px-6 text-center ${className}`}
      style={style}
    >
      {icon && <span className="text-5xl">{icon}</span>}
      <p className="font-semibold text-sm" style={{ color: "var(--nt-dark)" }}>{title}</p>
      {description && (
        <p className="text-sm max-w-xs" style={{ color: "var(--nt-soft)" }}>{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
