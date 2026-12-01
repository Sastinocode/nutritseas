"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { ALIMENTOS } from "@/data/alimentos"
import type { Alimento } from "@/data/alimentos"
import {
  calcularSectores,
  calcularMacros,
  generarFeedback,
  TIPO_DIA_LABELS,
  type TipoDia,
  type ItemPlato,
  type SectorKey,
  type Sector,
  SECTOR_LABELS,
} from "@/lib/plato"

// ─── PDF export ──────────────────────────────────────────────────────────────

async function exportarPDF(
  items: ItemPlato[],
  tipoDia: TipoDia,
  sectores: Sector[],
  macros: ReturnType<typeof calcularMacros>,
  feedback: string[],
) {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })

  const W = 210
  const margin = 16
  const col = margin
  let y = 20

  const fecha = new Date().toLocaleDateString("es-ES", {
    day: "2-digit", month: "long", year: "numeric",
  })

  // Header
  doc.setFont("helvetica", "bold")
  doc.setFontSize(20)
  doc.setTextColor(30, 30, 30)
  doc.text("Mi plato", col, y)
  y += 8

  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`${fecha}  ·  Dia de ${TIPO_DIA_LABELS[tipoDia].toLowerCase()}`, col, y)
  y += 10

  // Divider
  doc.setDrawColor(220, 220, 220)
  doc.line(col, y, W - margin, y)
  y += 7

  // Sector comparison
  doc.setFont("helvetica", "bold")
  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  doc.text("Distribucion del plato", col, y)
  y += 6

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(60, 60, 60)

  const totalGramos = items.reduce((s, i) => s + i.gramos, 0)
  for (const s of sectores) {
    const rec = Math.round(s.recomendado * 100)
    const act = totalGramos > 0 ? Math.round(s.actual * 100) : null
    const label = SECTOR_LABELS[s.key]
    const actText = act !== null ? `  Real: ${act}%` : "  (sin datos)"
    doc.text(`${label}  -  Recomendado: ${rec}%${actText}`, col + 2, y)
    y += 5
  }
  y += 4

  // Food list
  if (items.length > 0) {
    doc.line(col, y, W - margin, y)
    y += 6
    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(30, 30, 30)
    doc.text("Alimentos", col, y)
    y += 6

    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(60, 60, 60)

    for (const item of items) {
      const kcalItem = (item.kcal * item.gramos / 100).toFixed(0)
      doc.text(`${item.nombre}`, col + 2, y)
      doc.text(`${item.gramos} g   ${kcalItem} kcal`, W - margin - 28, y)
      y += 5
      if (y > 260) { doc.addPage(); y = 20 }
    }
    y += 4
  }

  // Macros
  if (macros.kcal > 0) {
    doc.line(col, y, W - margin, y)
    y += 6
    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(30, 30, 30)
    doc.text("Macronutrientes", col, y)
    y += 6

    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(60, 60, 60)

    const rows = [
      ["Energia", `${Math.round(macros.kcal)} kcal`],
      ["Proteinas", `${macros.p.toFixed(1)} g`],
      ["Hidratos de carbono", `${macros.c.toFixed(1)} g`],
      ["Grasas", `${macros.g.toFixed(1)} g`],
      ["Fibra", `${macros.fib.toFixed(1)} g`],
      ...(macros.na > 0 ? [["Sodio", `${Math.round(macros.na)} mg`]] : []),
    ]
    for (const [k, v] of rows) {
      doc.text(`${k}`, col + 2, y)
      doc.text(v, W - margin - 20, y)
      y += 5
    }
    y += 4
  }

  // Feedback
  if (feedback.length > 0) {
    doc.line(col, y, W - margin, y)
    y += 6
    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(30, 30, 30)
    doc.text("Sugerencias", col, y)
    y += 6

    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(60, 60, 60)
    for (const msg of feedback) {
      const lines = doc.splitTextToSize(`- ${msg}`, W - margin * 2 - 4)
      doc.text(lines, col + 2, y)
      y += lines.length * 5
      if (y > 260) { doc.addPage(); y = 20 }
    }
    y += 4
  }

  // Disclaimer
  doc.line(col, y, W - margin, y)
  y += 6
  doc.setFont("helvetica", "italic")
  doc.setFontSize(8)
  doc.setTextColor(130, 130, 130)
  const disclaimer = doc.splitTextToSize(
    "Orientativo, para adultos sanos. No sustituye a un medico o dietista-nutricionista.",
    W - margin * 2,
  )
  doc.text(disclaimer, col, y)

  doc.save(`mi-plato-${tipoDia}-${fecha.replace(/ /g, "-")}.pdf`)
}

// ─── helpers ────────────────────────────────────────────────────────────────

function arcPath(
  cx: number, cy: number, r: number,
  startDeg: number, endDeg: number,
): string {
  const toRad = (d: number) => ((d - 90) * Math.PI) / 180
  if (endDeg - startDeg >= 359.9) {
    const top = cy - r
    return `M${cx},${top} A${r},${r} 0 1 1 ${(cx - 0.01).toFixed(2)},${top} Z`
  }
  const x1 = cx + r * Math.cos(toRad(startDeg))
  const y1 = cy + r * Math.sin(toRad(startDeg))
  const x2 = cx + r * Math.cos(toRad(endDeg))
  const y2 = cy + r * Math.sin(toRad(endDeg))
  const large = endDeg - startDeg > 180 ? 1 : 0
  return `M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`
}

const SECTOR_FILL: Record<SectorKey, string> = {
  verduras_fruta:      "var(--nt-g)",
  proteina:            "var(--nt-a)",
  cereales_tuberculos: "var(--nt-mid)",
  grasa_saludable:     "var(--nt-r)",
}

const GRUPOS_CLASIFICADOS = [
  "Verduras", "Frutas",
  "Carnes", "Pescados y mariscos", "Huevos y lácteos", "Legumbres",
  "Cereales y tubérculos",
  "Frutos secos y semillas", "Grasas y aceites",
]

const TIPOS_DIA: TipoDia[] = ["descanso", "entreno", "entreno_exigente", "competicion"]

let _uid = 0
const uid = () => String(++_uid)

// ─── SVG plate ──────────────────────────────────────────────────────────────

function PlatoSVG({
  sectores,
  totalGramos,
}: {
  sectores: Sector[]
  totalGramos: number
}) {
  const cx = 100, cy = 100, r = 82, rHole = 26

  // Build recommended sectors (always shown as guide)
  const recArcs: { key: SectorKey; start: number; end: number }[] = []
  let angle = 0
  for (const s of sectores) {
    const sweep = s.recomendado * 360
    recArcs.push({ key: s.key, start: angle, end: angle + sweep })
    angle += sweep
  }

  // Build actual sectors (shown when food is added)
  const actArcs: { key: SectorKey; start: number; end: number }[] = []
  if (totalGramos > 0) {
    angle = 0
    for (const s of sectores) {
      if (s.actual > 0) {
        const sweep = s.actual * 360
        actArcs.push({ key: s.key, start: angle, end: angle + sweep })
        angle += sweep
      }
    }
  }

  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-sm mx-auto" aria-label="Plato visual">
      {/* Plate shadow */}
      <circle cx={cx} cy={cy} r={r + 7} fill="var(--nt-line)" opacity="0.4" />
      {/* Plate base */}
      <circle cx={cx} cy={cy} r={r + 5} fill="var(--nt-card)" />

      {/* Recommended sectors (guide, low opacity) */}
      {recArcs.map(s => (
        <path
          key={`rec-${s.key}`}
          d={arcPath(cx, cy, r, s.start, s.end)}
          fill={SECTOR_FILL[s.key]}
          opacity={totalGramos > 0 ? 0.1 : 0.3}
        />
      ))}

      {/* Actual sectors */}
      {actArcs.map(s => (
        <path
          key={`act-${s.key}`}
          d={arcPath(cx, cy, r, s.start, s.end)}
          fill={SECTOR_FILL[s.key]}
          opacity={0.85}
        />
      ))}

      {/* Dividers along recommended boundaries */}
      {recArcs.map(s => {
        const toRad = (d: number) => ((d - 90) * Math.PI) / 180
        const x = cx + r * Math.cos(toRad(s.start))
        const y = cy + r * Math.sin(toRad(s.start))
        return (
          <line
            key={`div-${s.key}`}
            x1={cx} y1={cy} x2={x.toFixed(2)} y2={y.toFixed(2)}
            stroke="var(--nt-card)" strokeWidth="1.5"
          />
        )
      })}

      {/* Inner hole */}
      <circle cx={cx} cy={cy} r={rHole} fill="var(--nt-card)" />

      {/* Center label */}
      {totalGramos === 0 ? (
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize="9" fill="var(--nt-soft)">
          añade alimentos
        </text>
      ) : (
        <>
          <text x={cx} y={cy - 2} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--nt-dark)">
            {Math.round(totalGramos)}g
          </text>
          <text x={cx} y={cy + 10} textAnchor="middle" fontSize="8" fill="var(--nt-soft)">
            total
          </text>
        </>
      )}
    </svg>
  )
}

// ─── Pyramid view ───────────────────────────────────────────────────────────

function PiramiSVG({ sectores }: { sectores: Sector[] }) {
  // Fixed order: biggest recommended at bottom
  const order: SectorKey[] = [
    "verduras_fruta", "cereales_tuberculos", "proteina", "grasa_saludable",
  ]

  return (
    <div className="space-y-2 py-2 max-w-xs mx-auto w-full">
      {order.map((key, idx) => {
        const s = sectores.find(x => x.key === key)!
        const recPct = Math.round(s.recomendado * 100)
        const actPct = Math.round(s.actual * 100)
        // Pyramid: wider at bottom → scale bar width by position
        const maxWidth = 100 - idx * 12 // 100%, 88%, 76%, 64%
        const barWidth = `${maxWidth}%`

        return (
          <div key={key} style={{ width: barWidth, margin: "0 auto" }}>
            <div className="flex justify-between text-xs mb-0.5" style={{ color: "var(--nt-soft)" }}>
              <span>{s.label}</span>
              <span>
                {actPct > 0 ? `${actPct}% · ` : ""}{recPct}% rec.
              </span>
            </div>
            <div className="relative h-7 rounded overflow-hidden" style={{ background: "var(--nt-line)" }}>
              {/* Recommended fill (muted) */}
              <div
                className="absolute inset-y-0 left-0 rounded"
                style={{
                  width: "100%",
                  background: SECTOR_FILL[key],
                  opacity: 0.2,
                }}
              />
              {/* Actual fill */}
              {actPct > 0 && (
                <div
                  className="absolute inset-y-0 left-0 rounded transition-all duration-300"
                  style={{
                    width: `${Math.min((actPct / recPct) * 100, 100)}%`,
                    background: SECTOR_FILL[key],
                    opacity: 0.85,
                  }}
                />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Macro filas (Patron 4: filas con punto de color) ───────────────────────

function MacroFilas({ macros }: { macros: ReturnType<typeof calcularMacros> }) {
  const { kcal, p, c, g, fib, na } = macros
  if (kcal === 0) return null

  const filas = [
    { label: "Proteínas", val: `${p.toFixed(1)} g`,   color: "var(--nt-a)"   },
    { label: "Hidratos",  val: `${c.toFixed(1)} g`,   color: "var(--nt-mid)" },
    { label: "Grasas",    val: `${g.toFixed(1)} g`,   color: "var(--nt-r)"   },
    { label: "Fibra",     val: `${fib.toFixed(1)} g`, color: "var(--nt-g)"   },
  ]

  return (
    <div className="pt-4 mt-4" style={{ borderTop: "1px solid var(--nt-line)" }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--nt-soft)" }}>
          Macros
        </span>
        <span className="text-base font-bold" style={{ color: "var(--nt-dark)" }}>
          {Math.round(kcal)} kcal
        </span>
      </div>
      <div className="space-y-2.5">
        {filas.map(f => (
          <div key={f.label} className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: f.color }} />
            <span className="text-sm flex-1" style={{ color: "var(--nt-dark)" }}>{f.label}</span>
            <span className="text-sm font-semibold" style={{ color: f.color }}>{f.val}</span>
          </div>
        ))}
        {na > 0 && (
          <div className="flex items-center gap-3 pt-1" style={{ borderTop: "1px solid var(--nt-line)" }}>
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: "var(--nt-line)" }} />
            <span className="text-sm flex-1" style={{ color: "var(--nt-soft)" }}>Sodio</span>
            <span className="text-xs font-medium" style={{ color: "var(--nt-soft)" }}>{Math.round(na)} mg</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function PlatoPage() {
  const [tipoDia, setTipoDia] = useState<TipoDia>("entreno")
  const [vista, setVista] = useState<"plato" | "piramide">("plato")
  const [items, setItems] = useState<ItemPlato[]>([])
  const [busqueda, setBusqueda] = useState("")
  const [grupoFiltro, setGrupoFiltro] = useState<string | null>(null)
  const [exportando, setExportando] = useState(false)

  const sectores = calcularSectores(items, tipoDia)
  const macros = calcularMacros(items)
  const feedback = generarFeedback(sectores)
  const totalGramos = items.reduce((s, i) => s + i.gramos, 0)

  async function handleExportPDF() {
    setExportando(true)
    try {
      await exportarPDF(items, tipoDia, sectores, macros, feedback)
    } finally {
      setExportando(false)
    }
  }

  function addAlimento(a: Alimento) {
    setItems(prev => [
      ...prev,
      {
        id: `${a.id}-${uid()}`,
        nombre: a.nombre,
        emoji: a.emoji,
        grupo: a.grupo,
        gramos: a.porcion,
        kcal: a.kcal,
        p: a.p,
        c: a.c,
        g: a.g,
        fib: a.fib,
        na: a.na,
      },
    ])
  }

  function updateGramos(id: string, gramos: number) {
    setItems(prev => prev.map(i => (i.id === id ? { ...i, gramos } : i)))
  }

  const alimentosFiltrados = ALIMENTOS.filter(a => {
    const inGroup = grupoFiltro
      ? a.grupo === grupoFiltro
      : GRUPOS_CLASIFICADOS.includes(a.grupo)
    const matches =
      busqueda === "" ||
      a.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      a.emoji.includes(busqueda)
    return inGroup && matches
  })

  return (
    <main className="max-w-2xl mx-auto px-4 pt-4 pb-24 space-y-4">
      {/* Title + PDF button */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold" style={{ color: "var(--nt-dark)" }}>
          🍽 Mi plato
        </h1>
        <button
          onClick={handleExportPDF}
          disabled={exportando || items.length === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-opacity disabled:opacity-40"
          style={{
            background: "var(--nt-card)",
            border: "1px solid var(--nt-line)",
            color: "var(--nt-dark)",
          }}
          title={items.length === 0 ? "Añade alimentos para exportar" : "Descargar PDF"}
        >
          {exportando ? "⏳" : "⬇"} PDF
        </button>
      </div>

      {/* Day type pills */}
      <div className="flex flex-wrap gap-2">
        {TIPOS_DIA.map(t => (
          <button
            key={t}
            onClick={() => setTipoDia(t)}
            className="px-3 py-1.5 rounded-full text-sm font-medium transition-colors"
            style={{
              background: tipoDia === t ? "var(--nt-mid)" : "var(--nt-card)",
              color: tipoDia === t ? "#fff" : "var(--nt-soft)",
              border: `1px solid ${tipoDia === t ? "var(--nt-mid)" : "var(--nt-line)"}`,
            }}
          >
            {TIPO_DIA_LABELS[t]}
          </button>
        ))}
      </div>

      {/* View toggle */}
      <div
        className="flex gap-1 p-1 rounded-lg w-fit"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        {(["plato", "piramide"] as const).map(v => (
          <button
            key={v}
            onClick={() => setVista(v)}
            className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
            style={{
              background: vista === v ? "var(--nt-mid)" : "transparent",
              color: vista === v ? "#fff" : "var(--nt-soft)",
            }}
          >
            {v === "plato" ? "🍽 Plato" : "📊 Pirámide"}
          </button>
        ))}
      </div>

      {/* Visualization card — plato protagonista (Patron 3) + macros (Patron 4) */}
      <div
        className="p-5 rounded-xl"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        {vista === "plato" ? (
          <PlatoSVG sectores={sectores} totalGramos={totalGramos} />
        ) : (
          <PiramiSVG sectores={sectores} />
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 justify-center">
          {sectores.map(s => (
            <div
              key={s.key}
              className="flex items-center gap-1 text-xs"
              style={{ color: "var(--nt-soft)" }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ background: SECTOR_FILL[s.key] }}
              />
              {s.label}
              <span className="ml-0.5">
                ({Math.round(s.recomendado * 100)}% rec.
                {totalGramos > 0 ? ` · ${Math.round(s.actual * 100)}% real` : ""})
              </span>
            </div>
          ))}
        </div>

        <MacroFilas macros={macros} />
      </div>

      {/* Feedback messages */}
      {feedback.length > 0 && (
        <div className="space-y-2">
          {feedback.map((msg, i) => (
            <div
              key={i}
              className="flex gap-2 p-3 rounded-lg text-sm"
              style={{ background: "var(--nt-abg)", color: "var(--nt-dark)" }}
            >
              <span>💬</span>
              <span>{msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Items list */}
      {items.length > 0 && (
        <div
          className="rounded-xl overflow-hidden"
          style={{ border: "1px solid var(--nt-line)" }}
        >
          <div
            className="px-3 py-2.5 text-sm font-semibold"
            style={{
              background: "var(--nt-card)",
              color: "var(--nt-dark)",
              borderBottom: "1px solid var(--nt-line)",
            }}
          >
            Alimentos en el plato
          </div>

          {items.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-center gap-2 px-3 py-2.5"
              style={{
                background: "var(--nt-card)",
                borderTop: idx > 0 ? "1px solid var(--nt-line)" : "none",
              }}
            >
              <span className="text-lg">{item.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "var(--nt-dark)" }}>
                  {item.nombre}
                </p>
                <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                  {item.grupo}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  min="1"
                  max="2000"
                  value={item.gramos}
                  onChange={e => {
                    const v = parseInt(e.target.value)
                    if (!isNaN(v) && v > 0) updateGramos(item.id, v)
                  }}
                  className="w-16 px-1.5 py-1 rounded text-sm text-right"
                  style={{
                    background: "var(--nt-bg)",
                    border: "1px solid var(--nt-line)",
                    color: "var(--nt-dark)",
                  }}
                />
                <span className="text-xs" style={{ color: "var(--nt-soft)" }}>g</span>
              </div>
              <button
                onClick={() => setItems(prev => prev.filter(i => i.id !== item.id))}
                className="p-1 rounded"
                style={{ color: "var(--nt-soft)" }}
                aria-label={`Eliminar ${item.nombre}`}
              >
                ✕
              </button>
            </div>
          ))}

          <button
            onClick={() => setItems([])}
            className="w-full py-2 text-xs"
            style={{
              color: "var(--nt-soft)",
              background: "var(--nt-card)",
              borderTop: "1px solid var(--nt-line)",
            }}
          >
            Vaciar plato
          </button>
        </div>
      )}

      {/* Food picker */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ border: "1px solid var(--nt-line)" }}
      >
        <div
          className="p-4"
          style={{
            background: "var(--nt-card)",
            borderBottom: "1px solid var(--nt-line)",
          }}
        >
          <p className="text-sm font-semibold mb-3" style={{ color: "var(--nt-dark)" }}>
            Añadir alimento
          </p>
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--nt-soft)" }}
            />
            <input
              type="text"
              placeholder="Buscar alimento…"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              className="w-full rounded-xl text-sm"
              style={{
                background: "var(--nt-bg)",
                border: "1px solid var(--nt-line)",
                color: "var(--nt-dark)",
                padding: "0.5rem 0.75rem 0.5rem 2rem",
              }}
            />
          </div>
        </div>

        {/* Group filter chips */}
        <div
          className="flex gap-1.5 flex-wrap p-3"
          style={{
            background: "var(--nt-card)",
            borderBottom: "1px solid var(--nt-line)",
          }}
        >
          <button
            onClick={() => setGrupoFiltro(null)}
            className="px-2.5 py-1 rounded-full text-xs font-medium"
            style={{
              background: grupoFiltro === null ? "var(--nt-mid)" : "var(--nt-bg)",
              color: grupoFiltro === null ? "#fff" : "var(--nt-soft)",
              border: "1px solid var(--nt-line)",
            }}
          >
            Todos
          </button>
          {GRUPOS_CLASIFICADOS.map(g => (
            <button
              key={g}
              onClick={() => setGrupoFiltro(prev => (prev === g ? null : g))}
              className="px-2.5 py-1 rounded-full text-xs font-medium"
              style={{
                background: grupoFiltro === g ? "var(--nt-mid)" : "var(--nt-bg)",
                color: grupoFiltro === g ? "#fff" : "var(--nt-soft)",
                border: "1px solid var(--nt-line)",
              }}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Food list */}
        <div className="max-h-52 overflow-y-auto" style={{ background: "var(--nt-bg)" }}>
          {alimentosFiltrados.length === 0 ? (
            <p
              className="p-4 text-sm text-center"
              style={{ color: "var(--nt-soft)" }}
            >
              Sin resultados
            </p>
          ) : (
            alimentosFiltrados.map((a, idx) => (
              <button
                key={a.id}
                onClick={() => addAlimento(a)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-left transition-opacity hover:opacity-70"
                style={{
                  background: "var(--nt-bg)",
                  borderTop: idx > 0 ? "1px solid var(--nt-line)" : "none",
                }}
              >
                <span className="text-lg">{a.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate" style={{ color: "var(--nt-dark)" }}>
                    {a.nombre}
                  </p>
                  <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    {a.kcal} kcal/100 g · {a.porcion} g por defecto
                  </p>
                </div>
                <span
                  className="text-xs font-medium shrink-0"
                  style={{ color: "var(--nt-mid)" }}
                >
                  + añadir
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-center px-2" style={{ color: "var(--nt-soft)" }}>
        Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
      </p>
    </main>
  )
}
