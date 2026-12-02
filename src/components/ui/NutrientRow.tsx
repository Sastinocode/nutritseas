import type { CSSProperties } from "react"

interface NutrientRowProps {
  label: string
  value: string | number
  unit?: string
  color?: string
  pct?: number
  className?: string
  style?: CSSProperties
}

export function NutrientRow({ label, value, unit = "g", color, pct, className = "", style }: NutrientRowProps) {
  return (
    <div className={`space-y-1 ${className}`} style={style}>
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5">
          {color && (
            <span
              className="inline-block w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: color }}
            />
          )}
          <span style={{ color: "var(--nt-soft)" }}>{label}</span>
        </span>
        <span className="font-bold" style={{ color: "var(--nt-dark)" }}>
          {value}<span className="font-normal text-xs ml-0.5" style={{ color: "var(--nt-soft)" }}>{unit}</span>
        </span>
      </div>
      {pct !== undefined && (
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--nt-line)" }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.min(pct, 100)}%`, background: color ?? "var(--nt-mid)" }}
          />
        </div>
      )}
    </div>
  )
}
