import type { CSSProperties, ReactNode } from "react"

interface ProgressRingProps {
  size?: number
  strokeWidth?: number
  pct: number
  color?: string
  trackColor?: string
  children?: ReactNode
  className?: string
  style?: CSSProperties
}

export function ProgressRing({
  size = 120,
  strokeWidth = 10,
  pct,
  color,
  trackColor,
  children,
  className = "",
  style,
}: ProgressRingProps) {
  const r = (size - strokeWidth) / 2
  const C = 2 * Math.PI * r
  const dash = Math.min(Math.max(pct, 0), 100) / 100 * C

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size, ...style }}
    >
      <svg width={size} height={size} className="-rotate-90" style={{ position: "absolute" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor ?? "var(--nt-line)"}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color ?? "var(--nt-mid)"}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${C}`}
          style={{ transition: "stroke-dasharray 0.4s ease" }}
        />
      </svg>
      {children && (
        <div className="relative z-10 flex flex-col items-center justify-center">
          {children}
        </div>
      )}
    </div>
  )
}
