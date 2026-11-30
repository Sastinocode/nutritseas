"use client"

import { useState } from "react"
import { ArrowLeft, Plus, X } from "lucide-react"
import type { ProductoOFF } from "@/lib/openfoodfacts"
import { buscarAditivo } from "@/data/aditivos"

interface Props {
  producto: ProductoOFF
  onAnadir: (gramos: number) => void
  onVolver: () => void
}

type Sem = { color: string; bg: string }

function semKcal(v: number): Sem {
  if (v < 150) return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (v < 350) return { color: "var(--nt-a)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}
function semProt(v: number): Sem {
  if (v >= 15) return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (v >= 7)  return { color: "var(--nt-a)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}
function semHC(v: number): Sem {
  if (v < 15) return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (v < 40) return { color: "var(--nt-a)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}
function semGrasa(v: number): Sem {
  if (v < 5)  return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (v < 20) return { color: "var(--nt-a)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}

function nsColor(g: "a" | "b" | "c" | "d" | "e" | null) {
  if (!g) return { color: "var(--nt-soft)", bg: "var(--nt-line)" }
  if (g === "a" || g === "b") return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (g === "c") return { color: "var(--nt-a)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}
function novaColor(n: 1 | 2 | 3 | 4 | null) {
  if (!n) return { color: "var(--nt-soft)", bg: "var(--nt-line)" }
  if (n === 1) return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (n === 2) return { color: "var(--nt-a)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}
function aditivoColor(s: "verde" | "ambar" | "rojo") {
  if (s === "verde") return { color: "var(--nt-g)", bg: "var(--nt-gbg)" }
  if (s === "ambar") return { color: "var(--nt-a)", bg: "var(--nt-abg)" }
  return { color: "var(--nt-r)", bg: "var(--nt-rbg)" }
}

export default function ProductCard({ producto, onAnadir, onVolver }: Props) {
  const [gramos, setGramos] = useState(producto.porcion ?? 100)
  const [modalAnadir, setModalAnadir] = useState(false)

  const prc = producto.porcion
  const cols = [
    { label: "kcal", val: producto.kcal, unit: "", ...semKcal(producto.kcal) },
    { label: "Prot", val: producto.p,    unit: "g", ...semProt(producto.p) },
    { label: "HC",   val: producto.c,    unit: "g", ...semHC(producto.c) },
    { label: "Grasa",val: producto.g,    unit: "g", ...semGrasa(producto.g) },
  ]
  const detalles = [
    { label: "Fibra",       val: producto.fib  },
    { label: "Azúcares",    val: producto.azuc },
    { label: "Grasas sat.", val: producto.sat  },
    { label: "Sodio",       val: producto.na   },
  ]
  const aditivosConocidos = producto.aditivos.flatMap(c => {
    const a = buscarAditivo(c)
    return a ? [a] : []
  })
  const nsC  = nsColor(producto.nutriScore)
  const novC = novaColor(producto.nova)

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={onVolver}
        className="flex items-center gap-1 text-sm"
        style={{ color: "var(--nt-soft)" }}
      >
        <ArrowLeft size={16} /> Escanear otro
      </button>

      {/* Header */}
      <div
        className="rounded-2xl p-4 flex gap-3"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        {producto.imagen && (
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="w-16 h-16 rounded-xl object-contain flex-shrink-0"
            style={{ background: "var(--nt-bg)" }}
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="font-bold text-base leading-tight" style={{ color: "var(--nt-dark)" }}>
            {producto.nombre}
          </p>
          {producto.marca && (
            <p className="text-xs mt-0.5" style={{ color: "var(--nt-soft)" }}>{producto.marca}</p>
          )}
          <p className="text-xs mt-1 font-mono" style={{ color: "var(--nt-soft)" }}>
            {producto.barcode}
          </p>
          <div className="flex gap-2 mt-2 flex-wrap">
            {producto.nutriScore && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full uppercase"
                style={{ background: nsC.bg, color: nsC.color }}
              >
                NS·{producto.nutriScore.toUpperCase()}
              </span>
            )}
            {producto.nova && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: novC.bg, color: novC.color }}
              >
                NOVA {producto.nova}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Nutrients */}
      <div
        className="rounded-2xl p-4"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <p className="text-xs font-semibold mb-3" style={{ color: "var(--nt-soft)" }}>
          Por 100 g{prc ? ` · ración ${prc} g` : ""}
        </p>
        <div className="grid grid-cols-4 gap-2 mb-4">
          {cols.map(({ label, val, unit, color, bg }) => (
            <div
              key={label}
              className="flex flex-col items-center rounded-xl py-2 px-1"
              style={{ background: bg, border: `1px solid ${color}` }}
            >
              <p className="text-[9px]" style={{ color: "var(--nt-soft)" }}>{label}</p>
              <p className="text-sm font-bold leading-none mt-0.5" style={{ color }}>
                {Math.round(val)}
                {unit && <span className="text-[9px] font-normal">{unit}</span>}
              </p>
              {prc && (
                <p className="text-[9px] mt-0.5" style={{ color: "var(--nt-soft)" }}>
                  {unit ? (val * prc / 100).toFixed(1) : Math.round(val * prc / 100)}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          {detalles.map(({ label, val }) => (
            <div key={label} className="flex justify-between text-xs">
              <span style={{ color: "var(--nt-soft)" }}>{label}</span>
              <span style={{ color: "var(--nt-dark)" }}>
                {val.toFixed(1)} g
                {prc && (
                  <span style={{ color: "var(--nt-soft)" }}>
                    {" · "}{(val * prc / 100).toFixed(1)} g
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Allergens */}
      {producto.alergenos.length > 0 && (
        <div
          className="rounded-2xl p-4"
          style={{ background: "var(--nt-abg)", border: "1px solid var(--nt-a)" }}
        >
          <p className="text-xs font-semibold mb-1" style={{ color: "var(--nt-a)" }}>
            Alérgenos
          </p>
          <p className="text-xs capitalize" style={{ color: "var(--nt-dark)" }}>
            {producto.alergenos.join(" · ")}
          </p>
        </div>
      )}

      {/* Additives */}
      {aditivosConocidos.length > 0 && (
        <div
          className="rounded-2xl p-4"
          style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--nt-soft)" }}>
            Aditivos ({aditivosConocidos.length})
          </p>
          <div className="flex flex-col gap-2">
            {aditivosConocidos.map(a => {
              const { color, bg } = aditivoColor(a.semaforo)
              return (
                <div key={a.codigo} className="flex gap-2 items-start">
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0"
                    style={{ background: bg, color }}
                  >
                    {a.codigo}
                  </span>
                  <div>
                    <p className="text-xs font-medium" style={{ color: "var(--nt-dark)" }}>
                      {a.nombre}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--nt-soft)" }}>
                      {a.categoria}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <button
        onClick={() => setModalAnadir(true)}
        className="w-full py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2"
        style={{ background: "var(--nt-mid)", color: "var(--nt-bg)" }}
      >
        <Plus size={18} /> Añadir a mi dieta
      </button>

      <p className="text-[10px] text-center leading-relaxed pb-4" style={{ color: "var(--nt-soft)" }}>
        Datos: Open Food Facts (ODbL). Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
      </p>

      {/* Add bottom sheet */}
      {modalAnadir && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end"
          style={{ background: "rgba(0,0,0,0.45)" }}
          onClick={() => setModalAnadir(false)}
        >
          <div
            className="rounded-t-3xl p-6 flex flex-col gap-4"
            style={{ background: "var(--nt-card)" }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <p className="font-bold" style={{ color: "var(--nt-dark)" }}>Añadir a mi dieta</p>
              <button onClick={() => setModalAnadir(false)}>
                <X size={20} style={{ color: "var(--nt-soft)" }} />
              </button>
            </div>
            <p className="text-sm truncate" style={{ color: "var(--nt-soft)" }}>{producto.nombre}</p>
            <div className="flex items-center gap-3">
              <label className="text-sm" style={{ color: "var(--nt-dark)" }}>Gramos:</label>
              <input
                type="number"
                inputMode="decimal"
                value={gramos}
                onChange={e => setGramos(Math.max(1, Number(e.target.value) || 1))}
                className="flex-1 rounded-xl px-3 py-2 text-base border text-right"
                style={{
                  background: "var(--nt-bg)",
                  borderColor: "var(--nt-line)",
                  color: "var(--nt-dark)",
                }}
              />
            </div>
            <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
              {Math.round(producto.kcal * gramos / 100)} kcal ·{" "}
              {(producto.p * gramos / 100).toFixed(1)} g prot ·{" "}
              {(producto.c * gramos / 100).toFixed(1)} g HC ·{" "}
              {(producto.g * gramos / 100).toFixed(1)} g grasa
            </p>
            <button
              onClick={() => { setModalAnadir(false); onAnadir(gramos) }}
              className="w-full py-3.5 rounded-2xl font-semibold"
              style={{ background: "var(--nt-mid)", color: "var(--nt-bg)" }}
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
