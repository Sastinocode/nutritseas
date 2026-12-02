"use client"

import { useEffect, type CSSProperties } from "react"

type ToastVariant = "success" | "error" | "info"

const VARIANT_STYLES: Record<ToastVariant, { bg: string; color: string }> = {
  success: { bg: "var(--nt-gbg)", color: "var(--nt-g)" },
  error:   { bg: "var(--nt-rbg)", color: "var(--nt-r)" },
  info:    { bg: "var(--nt-card)", color: "var(--nt-dark)" },
}

interface ToastProps {
  message: string
  variant?: ToastVariant
  duration?: number
  onClose: () => void
  className?: string
  style?: CSSProperties
}

export function Toast({ message, variant = "info", duration = 2500, onClose, className = "", style }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, duration)
    return () => clearTimeout(t)
  }, [duration, onClose])

  const v = VARIANT_STYLES[variant]

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg ${className}`}
      style={{ background: v.bg, color: v.color, border: "1px solid var(--nt-line)", ...style }}
    >
      {message}
    </div>
  )
}
