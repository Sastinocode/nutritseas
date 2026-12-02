"use client"

import type { CSSProperties, ReactNode } from "react"

interface BottomSheetProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function BottomSheet({ isOpen, onClose, title, children, className = "", style }: BottomSheetProps) {
  if (!isOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl px-5 pt-4 pb-8 max-h-[80vh] overflow-y-auto ${className}`}
        style={{ background: "var(--nt-card)", ...style }}
        role="dialog"
        aria-modal="true"
      >
        <div
          className="w-10 h-1 rounded-full mx-auto mb-4"
          style={{ background: "var(--nt-line)" }}
        />
        {title && (
          <p className="font-semibold text-sm mb-4" style={{ color: "var(--nt-dark)" }}>{title}</p>
        )}
        {children}
      </div>
    </>
  )
}
