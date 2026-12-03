import { Search } from "lucide-react"
import type { CSSProperties } from "react"

interface SearchBarProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
  style?: CSSProperties
}

const inputSt: CSSProperties = {
  background: "var(--nt-card)",
  border: "1px solid var(--nt-line)",
  color: "var(--nt-dark)",
  borderRadius: "0.75rem",
  fontSize: "0.875rem",
  padding: "0.5rem 0.75rem 0.5rem 2rem",
  width: "100%",
  outline: "none",
}

export function SearchBar({ value, onChange, placeholder = "Buscar…", className = "", style }: SearchBarProps) {
  return (
    <div className={`relative ${className}`} style={style}>
      <Search
        size={15}
        className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: "var(--nt-soft)" }}
      />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        style={inputSt}
      />
    </div>
  )
}
