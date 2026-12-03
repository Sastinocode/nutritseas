"use client"

import { X } from "lucide-react"
import type { ProductoOFF } from "@/lib/openfoodfacts"

interface Props {
  a: ProductoOFF
  b: ProductoOFF
  onCerrar: () => void
}

function nsColor(g: string | null) {
  if (!g) return { color: "var(--nt-soft)", bg: "var(--nt-line)" }
  if (g === "a" || g === "b") return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (g === "c") return { color: "var(--nt-a-text)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}

function novaColor(n: number | null) {
  if (!n) return { color: "var(--nt-soft)", bg: "var(--nt-line)" }
  if (n === 1) return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (n === 2) return { color: "var(--nt-a-text)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}

const FILAS: { label: string; get: (p: ProductoOFF) => string }[] = [
  { label: "kcal/100g", get: p => Math.round(p.kcal).toString() },
  { label: "Proteínas", get: p => p.p.toFixed(1) + " g" },
  { label: "Hidratos",  get: p => p.c.toFixed(1) + " g" },
  { label: "Grasas",    get: p => p.g.toFixed(1) + " g" },
  { label: "Fibra",     get: p => p.fib.toFixed(1) + " g" },
]

export default function ModalComparar({ a, b, onCerrar }: Props) {
  const nsA = nsColor(a.nutriScore)
  const nsB = nsColor(b.nutriScore)
  const novaA = novaColor(a.nova)
  const novaB = novaColor(b.nova)

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={onCerrar}
    >
      <div
        className="rounded-t-3xl p-5 overflow-y-auto max-h-[85vh]"
        style={{ background: "var(--nt-card)" }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <p className="font-bold text-base" style={{ color: "var(--nt-dark)" }}>
            Comparar productos
          </p>
          <button onClick={onCerrar} aria-label="Cerrar">
            <X size={20} style={{ color: "var(--nt-soft)" }} />
          </button>
        </div>

        {/* Cabeceras */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {[a, b].map(p => (
            <div
              key={p.barcode}
              className="rounded-xl p-3"
              style={{ background: "var(--nt-bg)", border: "1px solid var(--nt-line)" }}
            >
              {p.imagen && (
                <img
                  src={p.imagen}
                  alt=""
                  className="w-10 h-10 object-contain mx-auto mb-1 rounded"
                  style={{ background: "var(--nt-bg)" }}
                />
              )}
              <p
                className="text-xs font-semibold text-center leading-tight"
                style={{ color: "var(--nt-dark)" }}
              >
                {p.nombre}
              </p>
              {p.marca && (
                <p className="text-[10px] text-center" style={{ color: "var(--nt-soft)" }}>
                  {p.marca}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Tabla de nutrientes */}
        <div className="flex flex-col gap-2 mb-4">
          {FILAS.map(({ label, get }) => (
            <div
              key={label}
              className="grid items-center gap-2"
              style={{ gridTemplateColumns: "1fr auto 1fr" }}
            >
              <span
                className="text-right text-xs font-semibold"
                style={{ color: "var(--nt-dark)" }}
              >
                {get(a)}
              </span>
              <span
                className="text-center text-[10px] px-1"
                style={{ color: "var(--nt-soft)" }}
              >
                {label}
              </span>
              <span
                className="text-left text-xs font-semibold"
                style={{ color: "var(--nt-dark)" }}
              >
                {get(b)}
              </span>
            </div>
          ))}
        </div>

        {/* Badges NS + NOVA */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex gap-2 justify-center flex-wrap">
            {a.nutriScore && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: nsA.bg, color: nsA.color }}
              >
                NS·{a.nutriScore.toUpperCase()}
              </span>
            )}
            {a.nova && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: novaA.bg, color: novaA.color }}
              >
                NOVA {a.nova}
              </span>
            )}
          </div>
          <div className="flex gap-2 justify-center flex-wrap">
            {b.nutriScore && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: nsB.bg, color: nsB.color }}
              >
                NS·{b.nutriScore.toUpperCase()}
              </span>
            )}
            {b.nova && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: novaB.bg, color: novaB.color }}
              >
                NOVA {b.nova}
              </span>
            )}
          </div>
        </div>

        <p className="text-[10px] text-center mt-4" style={{ color: "var(--nt-soft)" }}>
          Datos: Open Food Facts (ODbL). Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
        </p>
      </div>
    </div>
  )
}
