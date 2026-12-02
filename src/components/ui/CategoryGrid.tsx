import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"

interface CategoryItem {
  href: string
  icon: ReactNode
  label: string
  color?: string
}

interface CategoryGridProps {
  items: CategoryItem[]
  cols?: 2 | 3
  className?: string
  style?: CSSProperties
}

export function CategoryGrid({ items, cols = 2, className = "", style }: CategoryGridProps) {
  const colClass = cols === 3 ? "grid-cols-3" : "grid-cols-2"
  return (
    <div className={`grid ${colClass} gap-4 ${className}`} style={style}>
      {items.map(item => (
        <Link
          key={item.href}
          href={item.href}
          className="rounded-2xl border overflow-hidden flex flex-col items-center justify-center gap-2 py-5 px-3 text-center min-h-[80px] active:opacity-70 transition-opacity"
          style={{ background: "var(--nt-card)", borderColor: item.color ?? "var(--nt-line)" }}
        >
          <span className="text-2xl">{item.icon}</span>
          <span className="text-xs font-medium leading-tight" style={{ color: "var(--nt-dark)" }}>
            {item.label}
          </span>
        </Link>
      ))}
    </div>
  )
}
