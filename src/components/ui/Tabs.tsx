"use client"

import type { CSSProperties } from "react"

interface TabItem {
  id: string
  label: string
}

interface TabsProps {
  tabs: TabItem[]
  current: string
  onChange: (id: string) => void
  variant?: "segmented" | "pill"
  className?: string
  style?: CSSProperties
}

/**
 * variant="segmented" – selector dentro de una caja redondeada (como en Suplementos)
 * variant="pill" – fila de píldoras con scroll horizontal (como en Aprende)
 */
export function Tabs({
  tabs,
  current,
  onChange,
  variant = "segmented",
  className = "",
  style,
}: TabsProps) {
  if (variant === "pill") {
    return (
      <div
        className={`flex gap-2 overflow-x-auto pb-1 mb-6 [&::-webkit-scrollbar]:hidden ${className}`}
        style={{ scrollbarWidth: "none", ...style }}
      >
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
            style={
              current === t.id
                ? { background: "var(--nt-dark)", color: "var(--nt-on-mid)" }
                : { background: "var(--nt-card)", color: "var(--nt-soft)", border: "1px solid var(--nt-line)" }
            }
          >
            {t.label}
          </button>
        ))}
      </div>
    )
  }

  // segmented
  return (
    <div
      className={`flex rounded-xl mb-6 p-1 ${className}`}
      style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)", ...style }}
    >
      {tabs.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className="flex-1 py-2 rounded-lg text-xs font-medium transition-colors"
          style={
            current === t.id
              ? { background: "var(--nt-dark)", color: "var(--nt-on-mid)" }
              : { color: "var(--nt-soft)" }
          }
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
