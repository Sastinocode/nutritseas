"use client"

import type { CSSProperties, ReactNode } from "react"

interface AccordionProps {
  header: ReactNode
  children: ReactNode
  isOpen: boolean
  onToggle: () => void
  accentColor?: string
  className?: string
  style?: CSSProperties
}

/**
 * Acordeón reutilizable. Pasa isOpen/onToggle desde el padre.
 * accentColor: si se pasa, dibuja una barra border-l-4 de ese color.
 */
export function Accordion({
  header,
  children,
  isOpen,
  onToggle,
  accentColor,
  className = "",
  style,
}: AccordionProps) {
  return (
    <div
      className={`rounded-xl border overflow-hidden ${accentColor ? "border-l-4" : ""} ${className}`}
      style={{
        borderColor: "var(--nt-line)",
        ...(accentColor ? { borderLeftColor: accentColor } : {}),
        ...style,
      }}
    >
      <button
        className="w-full flex items-center justify-between p-4 text-left"
        style={{ background: "var(--nt-card)" }}
        onClick={onToggle}
      >
        {header}
        <span className="text-xs ml-2 flex-shrink-0" style={{ color: "var(--nt-soft)" }}>
          {isOpen ? "▲" : "▼"}
        </span>
      </button>

      {isOpen && (
        <div
          className="p-5 space-y-3 border-t text-xs"
          style={{ background: "var(--nt-bg)", borderColor: "var(--nt-line)" }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
