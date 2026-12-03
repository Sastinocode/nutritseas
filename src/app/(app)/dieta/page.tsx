"use client"
export const dynamic = "force-dynamic"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  Calendar,
  Utensils,
  Scan,
  BarChart2,
  Leaf,
  Plus,
  Trash2,
  X,
  ChevronRight,
  Send,
  FileDown,
  Share2,
  MoreVertical,
} from "lucide-react"
import { ALIMENTOS } from "@/data/alimentos"
import type { Alimento } from "@/data/alimentos"
import { calcNutri } from "@/lib/constructor"
import { SUPLEMENTOS_MENU, calcCafeinaTotal } from "@/data/suplementos-menu"
import type { SuplementoMenu } from "@/data/suplementos-menu"
import { SUPS } from "@/data/suplementos"
import { useNutriStore } from "@/lib/store"
import { calcularObjetivo, calcularMacros } from "@/lib/nutricion"
import type { Macros } from "@/lib/nutricion"
import { createClient } from "@/lib/supabase/client"
import type { MenuParaPdf, ItemMenuResuelto, OpcionesPdf } from "@/lib/pdf/modelo"
import TabEscanear, { type VistaEscanear } from "@/components/escaner/TabEscanear"
import type { ProductoOFF } from "@/lib/openfoodfacts"

const supabase = createClient()

// ─── Types ───────────────────────────────────────────────────────────────────

interface EntradaDieta {
  id: string
  alimentoId: string
  suplementoId?: string
  gramos: number
}
type DiarioDieta = Record<string, EntradaDieta[]>

// ─── localStorage helpers ─────────────────────────────────────────────────────

const LS_KEY = "nt_diario_v1"
const LS_ESCANEADOS = "nt_escaneados_productos_v1"

function leerDiario(): DiarioDieta {
  try {
    const r = localStorage.getItem(LS_KEY)
    return r ? (JSON.parse(r) as DiarioDieta) : {}
  } catch {
    return {}
  }
}

function guardarDiario(d: DiarioDieta) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(d))
  } catch {}
}

function resolverAlimento(id: string): Alimento | null {
  const base = ALIMENTOS.find(x => x.id === id)
  if (base) return base
  if (!id.startsWith("off_")) return null
  try {
    const store: Record<string, Alimento> = JSON.parse(
      localStorage.getItem(LS_ESCANEADOS) ?? "{}"
    )
    return store[id] ?? null
  } catch {
    return null
  }
}

function fechaISO(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

function formatDiaCorto(iso: string): string {
  const d = new Date(iso + "T12:00:00")
  return d.toLocaleDateString("es-ES", { weekday: "short" })
}

function ultimas7Fechas(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return fechaISO(d)
  })
}

// ─── Diario → PDF ────────────────────────────────────────────────────────────

function diarioAMenuPdf(diario: DiarioDieta): MenuParaPdf {
  const fechas = ultimas7Fechas().filter(f => (diario[f] ?? []).length > 0)
  const dias = fechas.map((f, idx) => {
    const entradas = diario[f] ?? []
    const items: ItemMenuResuelto[] = entradas
      .filter(e => !e.suplementoId && !!e.alimentoId)
      .flatMap(e => {
        const a = resolverAlimento(e.alimentoId)
        if (!a) return []
        return [{
          nombre: a.nombre,
          emoji: a.emoji,
          grupo: a.grupo,
          gramos: e.gramos,
          nutrPor100g: {
            kcal: a.kcal, p: a.p, c: a.c, g: a.g, fib: a.fib,
            azuc: a.azuc, sat: a.sat, fe: a.fe, ca: a.ca,
            mg: a.mg, k: a.k, na: a.na, vc: a.vc, vd: a.vd, b12: a.b12,
          },
        } as ItemMenuResuelto]
      })
    return {
      dia: idx % 7,
      comidas: [{ nombre: "Registro del día", items }],
    }
  })
  return {
    id: "diario-" + new Date().toISOString().slice(0, 10),
    nombre: "Diario nutricional",
    dias,
  }
}

// ─── Menú Supabase → PDF ──────────────────────────────────────────────────────

async function menuSupabaseAMenuPdf(menu: { id: string; nombre: string }): Promise<MenuParaPdf> {
  const { data: itemsDB } = await supabase
    .from("menu_items")
    .select("dia, comida, tipo, ref_id, gramos, orden")
    .eq("menu_id", menu.id)
    .order("dia")
    .order("orden")

  const COMIDA_LABEL: Record<string, string> = {
    desayuno: "Desayuno",
    media_manana: "Media mañana",
    comida: "Comida",
    merienda: "Merienda",
    cena: "Cena",
  }

  const porDia = new Map<number, Map<string, ItemMenuResuelto[]>>()
  for (const it of itemsDB ?? []) {
    if (it.tipo !== "base") continue
    const a = ALIMENTOS.find(x => x.id === it.ref_id)
    if (!a) continue
    if (!porDia.has(it.dia)) porDia.set(it.dia, new Map())
    const porComida = porDia.get(it.dia)!
    if (!porComida.has(it.comida)) porComida.set(it.comida, [])
    porComida.get(it.comida)!.push({
      nombre: a.nombre, emoji: a.emoji, grupo: a.grupo, gramos: Number(it.gramos),
      nutrPor100g: { kcal: a.kcal, p: a.p, c: a.c, g: a.g, fib: a.fib,
        azuc: a.azuc, sat: a.sat, fe: a.fe, ca: a.ca,
        mg: a.mg, k: a.k, na: a.na, vc: a.vc, vd: a.vd, b12: a.b12 },
    })
  }

  const dias = [...porDia.entries()]
    .sort(([x], [y]) => x - y)
    .map(([diaNum, comidasMap]) => ({
      dia: diaNum,
      comidas: [...comidasMap.entries()].map(([comida, items]) => ({
        nombre: COMIDA_LABEL[comida] ?? comida,
        items,
      })),
    }))

  return { id: menu.id, nombre: menu.nombre, dias }
}

// ─── Cálculos ────────────────────────────────────────────────────────────────

function calcTotales(entradas: EntradaDieta[]) {
  const items = entradas
    .filter((e) => !e.suplementoId && e.alimentoId)
    .flatMap((e) => {
      const a = resolverAlimento(e.alimentoId)
      return a ? [{ alimento: a, gramos: e.gramos }] : []
    })

  let supKcal = 0, supP = 0, supC = 0, supG = 0
  for (const e of entradas.filter((e) => e.suplementoId)) {
    const s = SUPLEMENTOS_MENU.find((x) => x.id === e.suplementoId)
    if (!s) continue
    const factor = e.gramos / 100
    supKcal += s.kcal * factor
    supP += s.p * factor
    supC += s.c * factor
    supG += s.g * factor
  }

  if (items.length === 0) return { kcal: supKcal, p: supP, c: supC, g: supG }
  const t = calcNutri(items)
  return { kcal: t.kcal + supKcal, p: t.p + supP, c: t.c + supC, g: t.g + supG }
}

// ─── Tabs config ─────────────────────────────────────────────────────────────

type Tab = "hoy" | "semana" | "alimentos" | "escanear" | "resumen" | "entregar"

const TABS = [
  { id: "hoy" as Tab, label: "Hoy", Icon: Utensils },
  { id: "semana" as Tab, label: "Semana", Icon: Calendar },
  { id: "alimentos" as Tab, label: "Alimentos", Icon: Leaf },
  { id: "escanear" as Tab, label: "Escanear", Icon: Scan },
  { id: "resumen" as Tab, label: "Resumen", Icon: BarChart2 },
  { id: "entregar" as Tab, label: "Entregar", Icon: Send },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DietaPage() {
  const [tab, setTab] = useState<Tab>("hoy")
  const [vistaEscanear, setVistaEscanear] = useState<VistaEscanear>("escanear")
  const [diario, setDiario] = useState<DiarioDieta>({})
  const [bottomSheet, setBottomSheet] = useState(false)
  const [mostrarGuia, setMostrarGuia] = useState(false)
  const perfil = useNutriStore((s) => s.perfil)
  const esMenor = perfil.edad !== null && perfil.edad < 18

  useEffect(() => {
    setDiario(leerDiario())
    // Acceso directo desde Inicio: /dieta?tab=escanear&vista=historial
    const q = new URLSearchParams(window.location.search)
    if (q.get("tab") === "escanear") {
      if (q.get("vista") === "historial") setVistaEscanear("historial")
      setTab("escanear")
    }
    try {
      if (!localStorage.getItem("nt_onboarding_v1")) setMostrarGuia(true)
    } catch {}
  }, [])

  const hoy = fechaISO()
  const entradasHoy = diario[hoy] ?? []

  function addEntrada(alimentoId: string, gramos: number) {
    const nueva: EntradaDieta = {
      id: crypto.randomUUID(),
      alimentoId,
      gramos,
    }
    const updated = { ...diario, [hoy]: [...entradasHoy, nueva] }
    setDiario(updated)
    guardarDiario(updated)
  }

  function addSuplemento(suplementoId: string, gramos: number) {
    const nueva: EntradaDieta = {
      id: crypto.randomUUID(),
      alimentoId: "",
      suplementoId,
      gramos,
    }
    const updated = { ...diario, [hoy]: [...entradasHoy, nueva] }
    setDiario(updated)
    guardarDiario(updated)
  }

  function deleteEntrada(fecha: string, id: string) {
    const updated = {
      ...diario,
      [fecha]: (diario[fecha] ?? []).filter((e) => e.id !== id),
    }
    setDiario(updated)
    guardarDiario(updated)
  }

  function handleAnadirEscaneado(prod: ProductoOFF, gramos: number) {
    const id = `off_${prod.barcode}`
    const alimento: Alimento = {
      id,
      nombre: prod.nombre + (prod.marca ? ` · ${prod.marca}` : ""),
      emoji: "🏷️",
      grupo: "Otros",
      kcal: prod.kcal, p: prod.p, c: prod.c, g: prod.g,
      fib: prod.fib, azuc: prod.azuc, sat: prod.sat, na: prod.na,
      fe: 0, ca: 0, mg: 0, k: 0, vc: 0, vd: 0, b12: 0,
      porcion: prod.porcion ?? 100,
      unidad: "g",
    }
    try {
      const store: Record<string, Alimento> = JSON.parse(
        localStorage.getItem(LS_ESCANEADOS) ?? "{}"
      )
      store[id] = alimento
      localStorage.setItem(LS_ESCANEADOS, JSON.stringify(store))
    } catch {}
    addEntrada(id, gramos)
  }

  return (
    <div style={{ background: "var(--nt-bg)" }}>
      {/* Tabs bar */}
      <div
        className="sticky top-0 z-20 flex"
        style={{ background: "var(--nt-card)", borderBottom: "1px solid var(--nt-line)" }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold"
            style={{
              color: tab === t.id ? "var(--nt-mid)" : "var(--nt-soft)",
              borderBottom: tab === t.id
                ? "2px solid var(--nt-mid)"
                : "2px solid transparent",
            }}
          >
            <t.Icon size={18} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "hoy" && (
        <TabHoy
          entradas={entradasHoy}
          onDelete={(id) => deleteEntrada(hoy, id)}
        />
      )}
      {tab === "semana" && <TabSemana diario={diario} />}
      {tab === "alimentos" && <TabAlimentos />}
      {tab === "escanear" && (
        <TabEscanear onProductoAnadido={handleAnadirEscaneado} vistaInicial={vistaEscanear} />
      )}
      {tab === "resumen" && <TabResumen entradas={entradasHoy} diario={diario} />}
      {tab === "entregar" && <TabEntregar totalesHoy={calcTotales(entradasHoy)} />}

      {/* Floating pill button (solo en Hoy) */}
      {tab === "hoy" && (
        <button
          onClick={() => setBottomSheet(true)}
          className="fixed z-30 rounded-full shadow-lg flex items-center gap-2 px-5 py-3.5"
          style={{ background: "var(--nt-mid)", bottom: "80px", right: "16px" }}
          aria-label="Añadir alimento"
        >
          <Plus size={20} style={{ color: "var(--nt-on-mid)" }} />
          <span className="text-sm font-bold" style={{ color: "var(--nt-on-mid)" }}>Añadir</span>
        </button>
      )}

      {/* Bottom sheet */}
      {bottomSheet && (
        <BottomSheetAlimento
          onClose={() => setBottomSheet(false)}
          onAdd={(alimentoId, gramos) => {
            addEntrada(alimentoId, gramos)
            setBottomSheet(false)
          }}
          onAddSuplemento={(suplementoId, gramos) => {
            addSuplemento(suplementoId, gramos)
            setBottomSheet(false)
          }}
          esMenor={esMenor}
        />
      )}

      {mostrarGuia && (
        <GuiaOnboarding onClose={() => {
          try { localStorage.setItem("nt_onboarding_v1", "1") } catch {}
          setMostrarGuia(false)
        }} />
      )}
    </div>
  )
}

// ─── Tab Hoy ─────────────────────────────────────────────────────────────────

function TabHoy({
  entradas,
  onDelete,
}: {
  entradas: EntradaDieta[]
  onDelete: (id: string) => void
}) {
  const totales = calcTotales(entradas)
  const cafMg = Math.round(calcCafeinaTotal(entradas))
  const perfil = useNutriStore((s) => s.perfil)

  // Objetivo: solo si el perfil tiene datos suficientes
  const perfilCompleto =
    perfil.peso !== null && perfil.talla !== null && perfil.edad !== null
  let objetivo: { kcal: number; macros: Macros } | null = null
  if (perfilCompleto) {
    const p = {
      peso: perfil.peso!,
      talla: perfil.talla!,
      edad: perfil.edad!,
      sexo: perfil.sexo,
      actividad: perfil.actividad,
    }
    const obj = calcularObjetivo(p, "mantenimiento")
    objetivo = { kcal: obj.kcal, macros: calcularMacros(obj.kcal, p.peso, "mantenimiento") }
  }

  const pct = objetivo ? Math.round((totales.kcal / objetivo.kcal) * 100) : 0
  const barColor =
    pct >= 80 && pct <= 115
      ? "var(--nt-g)"
      : pct >= 60 && pct <= 130
        ? "var(--nt-a)"
        : "var(--nt-r)"

  return (
    <div className="pb-32">
      {/* Resumen del día */}
      <div
        className="mx-4 mt-5 rounded-xl p-5"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        {/* Fila kcal */}
        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-4xl font-bold" style={{ color: "var(--nt-dark)" }}>
            {Math.round(totales.kcal)}
          </span>
          <span className="text-sm" style={{ color: "var(--nt-soft)" }}>
            kcal hoy
          </span>
          {objetivo && (
            <span className="ml-auto text-xs" style={{ color: "var(--nt-soft)" }}>
              / {objetivo.kcal} objetivo
            </span>
          )}
        </div>

        {/* Barra de progreso kcal */}
        {objetivo ? (
          <div
            className="mb-3 h-1.5 rounded-full overflow-hidden"
            style={{ background: "var(--nt-line)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, pct)}%`, background: barColor }}
            />
          </div>
        ) : (
          <div className="mb-3" />
        )}

        {/* Macros */}
        <div className="flex gap-3">
          {[
            { label: "P", val: totales.p, obj: objetivo?.macros.p, c: "var(--nt-g)" },
            { label: "HC", val: totales.c, obj: objetivo?.macros.h, c: "var(--nt-a-text)" },
            { label: "G", val: totales.g, obj: objetivo?.macros.g, c: "var(--nt-r)" },
          ].map((m) => (
            <div
              key={m.label}
              className="flex-1 rounded-lg py-2 text-center text-xs font-semibold"
              style={{ background: `color-mix(in srgb, ${m.c} 15%, transparent)`, color: m.c }}
            >
              <span className="block text-base font-bold">{Math.round(m.val)}g</span>
              {m.label}
              {m.obj !== undefined && (
                <span className="block text-[10px] opacity-60">/{Math.round(m.obj)}g</span>
              )}
            </div>
          ))}
        </div>

        {/* Nudge si perfil incompleto */}
        {!objetivo && (
          <p className="text-xs mt-2 text-center" style={{ color: "var(--nt-soft)" }}>
            Completa tu perfil en <strong style={{ color: "var(--nt-mid)" }}>Calcular</strong> para ver tu objetivo
          </p>
        )}
      </div>

      {/* Aviso cafeína */}
      {cafMg >= 300 && (
        <div
          className="mx-4 mt-3 rounded-xl px-4 py-3"
          style={{
            background: cafMg >= 400 ? "var(--nt-rbg)" : "var(--nt-abg)",
            border: `1px solid ${cafMg >= 400 ? "var(--nt-r)" : "var(--nt-a)"}`,
          }}
        >
          <p className="text-sm font-semibold" style={{ color: cafMg >= 400 ? "var(--nt-r)" : "var(--nt-a-text)" }}>
            ☕ {cafMg} mg de cafeína hoy
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--nt-dark)" }}>
            {cafMg >= 400
              ? "Has alcanzado el límite de referencia para adultos (400 mg/día). Evita más cafeína."
              : "Estás cerca del límite de referencia para adultos (400 mg/día)."}
          </p>
        </div>
      )}

      {/* Lista o estado vacío */}
      {entradas.length === 0 ? (
        <div className="mt-14 flex flex-col items-center gap-5 px-6 text-center">
          <span className="text-5xl">🌅</span>
          <p className="font-semibold text-sm" style={{ color: "var(--nt-dark)" }}>
            Empieza por tu desayuno
          </p>
          <p className="text-sm" style={{ color: "var(--nt-soft)" }}>
            Pulsa el botón <strong style={{ color: "var(--nt-mid)" }}>Añadir</strong> y
            busca lo que has comido. Las calorías y macros se calculan solos.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          {entradas.map((e) => (
            <EntradaRow key={e.id} entrada={e} onDelete={() => onDelete(e.id)} />
          ))}
        </div>
      )}

      <Disclaimer />
    </div>
  )
}

// ─── Entrada Row (swipe-to-delete) ───────────────────────────────────────────

function EntradaRow({
  entrada,
  onDelete,
}: {
  entrada: EntradaDieta
  onDelete: () => void
}) {
  const suplemento = entrada.suplementoId
    ? SUPLEMENTOS_MENU.find((s) => s.id === entrada.suplementoId)
    : null
  const alimento = !suplemento ? ALIMENTOS.find((a) => a.id === entrada.alimentoId) : null
  if (!suplemento && !alimento) return null

  const kcal = suplemento
    ? Math.round((suplemento.kcal * entrada.gramos) / 100)
    : Math.round((alimento!.kcal * entrada.gramos) / 100)

  const emoji = suplemento ? suplemento.emoji : alimento!.emoji
  const nombre = suplemento ? suplemento.nombre : alimento!.nombre
  const cantidad = suplemento
    ? `${entrada.gramos} ${suplemento.unidad}`
    : `${entrada.gramos} g`

  const [offset, setOffset] = useState(0)
  const startX = useRef(0)
  const dragging = useRef(false)
  const THRESHOLD = 80

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX
    dragging.current = true
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!dragging.current) return
    const dx = e.touches[0].clientX - startX.current
    if (dx < 0) setOffset(Math.max(dx, -THRESHOLD - 24))
  }

  function onTouchEnd() {
    dragging.current = false
    if (offset <= -THRESHOLD) {
      onDelete()
    } else {
      setOffset(0)
    }
  }

  return (
    <div
      className="relative overflow-hidden border-b"
      style={{ borderColor: "var(--nt-line)" }}
    >
      {/* Fondo rojo */}
      <div
        className="absolute right-0 top-0 bottom-0 flex items-center justify-center"
        style={{ background: "var(--nt-r)", width: THRESHOLD }}
      >
        <Trash2 size={20} style={{ color: "var(--nt-bg)" }} />
      </div>

      {/* Fila deslizable */}
      <div
        className="relative flex items-center gap-3 px-4 py-4"
        style={{
          transform: `translateX(${offset}px)`,
          transition: dragging.current ? "none" : "transform 0.2s ease",
          background: "var(--nt-card)",
          touchAction: "pan-y",
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <span className="text-2xl">{emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: "var(--nt-dark)" }}>
            {nombre}
          </p>
          <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
            {cantidad}
          </p>
        </div>
        <span className="text-sm font-semibold" style={{ color: "var(--nt-mid)" }}>
          {kcal} kcal
        </span>
      </div>
    </div>
  )
}

// ─── Tab Semana ───────────────────────────────────────────────────────────────

function TabSemana({ diario }: { diario: DiarioDieta }) {
  const fechas = ultimas7Fechas()
  const hoy = fechaISO()
  const datos = fechas.map((f) => ({
    fecha: f,
    kcal: calcTotales(diario[f] ?? []).kcal,
  }))
  const maxKcal = Math.max(...datos.map((d) => d.kcal), 500)

  const W = 320
  const H = 160
  const PAD = { left: 30, right: 8, top: 10, bottom: 28 }
  const barW = (W - PAD.left - PAD.right) / 7
  const chartH = H - PAD.top - PAD.bottom

  return (
    <div className="pb-24 px-4 pt-4">
      <h2 className="text-base font-bold mb-4" style={{ color: "var(--nt-dark)" }}>
        Últimos 7 días
      </h2>
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} width="100%">
          {/* Líneas de referencia */}
          {[2000, 1500, 1000].map((v) => {
            const y = PAD.top + chartH - (v / maxKcal) * chartH
            if (y < PAD.top) return null
            return (
              <g key={v}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={W - PAD.right}
                  y2={y}
                  stroke="var(--nt-line)"
                  strokeWidth={0.5}
                  strokeDasharray="4 4"
                />
                <text
                  x={PAD.left - 4}
                  y={y + 3}
                  fontSize={8}
                  textAnchor="end"
                  fill="var(--nt-soft)"
                >
                  {v >= 1000 ? `${v / 1000}k` : v}
                </text>
              </g>
            )
          })}

          {/* Barras */}
          {datos.map((d, i) => {
            const barH = d.kcal > 0
              ? Math.max((d.kcal / maxKcal) * chartH, 2)
              : 0
            const x = PAD.left + i * barW + barW * 0.15
            const w = barW * 0.7
            const y = PAD.top + chartH - barH
            const isHoy = d.fecha === hoy
            return (
              <g key={d.fecha}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={barH}
                  rx={3}
                  fill={isHoy ? "var(--nt-mid)" : "var(--nt-line)"}
                />
                {d.kcal > 0 && (
                  <text
                    x={x + w / 2}
                    y={y - 3}
                    fontSize={7}
                    textAnchor="middle"
                    fill={isHoy ? "var(--nt-mid)" : "var(--nt-soft)"}
                  >
                    {Math.round(d.kcal)}
                  </text>
                )}
                <text
                  x={x + w / 2}
                  y={PAD.top + chartH + 12}
                  fontSize={8}
                  textAnchor="middle"
                  fill={isHoy ? "var(--nt-mid)" : "var(--nt-soft)"}
                >
                  {formatDiaCorto(d.fecha).slice(0, 3)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <Disclaimer />
    </div>
  )
}

// ─── Tab Alimentos ────────────────────────────────────────────────────────────

function TabAlimentos() {
  const grupos = Array.from(new Set(ALIMENTOS.map((a) => a.grupo))).sort()
  const [grupoSel, setGrupoSel] = useState(grupos[0] ?? "")
  const lista = ALIMENTOS.filter((a) => a.grupo === grupoSel)

  return (
    <div className="pb-24">
      {/* Selector de grupo */}
      <div
        className="flex gap-2 px-4 pt-4 pb-3 overflow-x-auto"
        style={{ scrollbarWidth: "none" }}
      >
        {grupos.map((g) => (
          <button
            key={g}
            onClick={() => setGrupoSel(g)}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold"
            style={{
              background: grupoSel === g ? "var(--nt-mid)" : "var(--nt-card)",
              color: grupoSel === g ? "var(--nt-on-mid)" : "var(--nt-soft)",
              border: "1px solid var(--nt-line)",
            }}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Lista */}
      {lista.map((a) => (
        <div
          key={a.id}
          className="flex items-center gap-3 px-4 py-2.5 border-b"
          style={{ borderColor: "var(--nt-line)" }}
        >
          <span className="text-xl">{a.emoji}</span>
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-medium truncate"
              style={{ color: "var(--nt-dark)" }}
            >
              {a.nombre}
            </p>
            <p className="text-[11px]" style={{ color: "var(--nt-soft)" }}>
              P: {a.p}g · HC: {a.c}g · G: {a.g}g
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-semibold" style={{ color: "var(--nt-mid)" }}>
              {a.kcal}
            </p>
            <p className="text-[10px]" style={{ color: "var(--nt-soft)" }}>
              kcal/100g
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Tab Resumen ──────────────────────────────────────────────────────────────

function TabResumen({ entradas, diario }: { entradas: EntradaDieta[]; diario: DiarioDieta }) {
  const [modalPdf, setModalPdf] = useState(false)
  const totales = calcTotales(entradas)
  const pKcal = totales.p * 4
  const cKcal = totales.c * 4
  const gKcal = totales.g * 9
  const totalMacroKcal = pKcal + cKcal + gKcal

  const macros = [
    { label: "Proteínas", grams: totales.p, kcal: pKcal, color: "var(--nt-g)" },
    { label: "Hidratos", grams: totales.c, kcal: cKcal, color: "var(--nt-a)" },
    { label: "Grasas", grams: totales.g, kcal: gKcal, color: "var(--nt-r)" },
  ]

  // SVG donut
  const R = 56
  const CX = 72
  const CY = 72
  const C = 2 * Math.PI * R
  let cumOffset = 0
  const segments = macros.map((m) => {
    const pct = totalMacroKcal > 0 ? m.kcal / totalMacroKcal : 0
    const dash = pct * C
    const seg = { ...m, pct, dash, offset: cumOffset }
    cumOffset += dash
    return seg
  })

  return (
    <div className="pb-24 px-4 pt-4">
      <h2 className="text-base font-bold mb-4" style={{ color: "var(--nt-dark)" }}>
        Resumen de hoy
      </h2>

      {totales.kcal === 0 ? (
        <div
          className="rounded-xl p-6 text-center"
          style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
        >
          <span className="text-4xl block mb-3">📊</span>
          <p className="text-sm" style={{ color: "var(--nt-soft)" }}>
            Registra alimentos en la pestaña{" "}
            <strong style={{ color: "var(--nt-dark)" }}>Hoy</strong> para ver el
            resumen.
          </p>
        </div>
      ) : (
        <div
          className="rounded-xl p-4 flex items-center gap-4"
          style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
        >
          {/* Donut */}
          <svg width={144} height={144} viewBox="0 0 144 144" className="shrink-0">
            <circle
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              stroke="var(--nt-line)"
              strokeWidth={16}
            />
            {segments.map((seg, i) => (
              <circle
                key={i}
                cx={CX}
                cy={CY}
                r={R}
                fill="none"
                stroke={seg.color}
                strokeWidth={16}
                strokeDasharray={`${seg.dash} ${C - seg.dash}`}
                strokeDashoffset={seg.offset}
                transform={`rotate(-90, ${CX}, ${CY})`}
              />
            ))}
            <text
              x={CX}
              y={CY - 5}
              textAnchor="middle"
              fontSize={15}
              fontWeight="bold"
              fill="var(--nt-dark)"
            >
              {Math.round(totales.kcal)}
            </text>
            <text
              x={CX}
              y={CY + 11}
              textAnchor="middle"
              fontSize={10}
              fill="var(--nt-soft)"
            >
              kcal
            </text>
          </svg>

          {/* Leyenda */}
          <div className="flex flex-col gap-3 flex-1 min-w-0">
            {segments.map((seg) => (
              <div key={seg.label} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ background: seg.color }}
                />
                <div className="min-w-0">
                  <p
                    className="text-xs font-medium"
                    style={{ color: "var(--nt-dark)" }}
                  >
                    {seg.label}
                  </p>
                  <p className="text-[11px]" style={{ color: "var(--nt-soft)" }}>
                    {Math.round(seg.grams)}g · {Math.round(seg.pct * 100)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Disclaimer />

      {Object.keys(diario).some(k => (diario[k] ?? []).length > 0) && (
        <button
          onClick={() => setModalPdf(true)}
          className="mt-2 mx-4 w-[calc(100%-2rem)] py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
          style={{ background: "var(--nt-card)", color: "var(--nt-mid)", border: "1px solid var(--nt-mid)" }}
        >
          <FileDown size={18} />
          Exportar PDF
        </button>
      )}

      {modalPdf && (
        <ModalExportarPdf diario={diario} onClose={() => setModalPdf(false)} />
      )}
    </div>
  )
}

// ─── Tab Entregar ─────────────────────────────────────────────────────────────

type MenuResumen = { id: string; nombre: string; compartido: string }
type TareaSimple = { id: string; titulo: string; xp_recompensa: number }

function TabEntregar({ totalesHoy }: { totalesHoy: { kcal: number; p: number; c: number; g: number } }) {
  const [cargando, setCargando] = useState(true)
  const [menuActivo, setMenuActivo] = useState<MenuResumen | null>(null)
  const [tareas, setTareas] = useState<TareaSimple[]>([])
  const [tareaSelId, setTareaSelId] = useState("")
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [menuContexto, setMenuContexto] = useState(false)
  const [modalPdfMenu, setModalPdfMenu] = useState(false)

  useEffect(() => {
    async function cargar() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setCargando(false); return }

      const [{ data: menuData }, { data: tareasData }] = await Promise.all([
        supabase.from("menus").select("id, nombre, compartido").eq("alumno_id", user.id).eq("activo", true).maybeSingle(),
        supabase.from("tareas").select("id, titulo, xp_recompensa").order("created_at", { ascending: false }),
      ])

      setMenuActivo(menuData ?? null)
      const lista = tareasData ?? []
      setTareas(lista)
      if (lista.length > 0) setTareaSelId(lista[0].id)
      setCargando(false)
    }
    cargar()
  }, [])

  async function entregar() {
    if (!menuActivo || !tareaSelId) return
    setEnviando(true)
    setErrorMsg(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setErrorMsg("No autenticado."); setEnviando(false); return }

    const { data: entregaExistente } = await supabase
      .from("entregas").select("id, estado")
      .eq("tarea_id", tareaSelId).eq("alumno_id", user.id).maybeSingle()

    if (entregaExistente && (entregaExistente.estado === "enviada" || entregaExistente.estado === "aprobada")) {
      setErrorMsg("Ya tienes una entrega enviada o aprobada para esta tarea.")
      setEnviando(false)
      return
    }

    const { error: menuErr } = await supabase
      .from("menus").update({ compartido: "pendiente" }).eq("id", menuActivo.id)
    if (menuErr) { setErrorMsg("Error: " + menuErr.message); setEnviando(false); return }

    const kcal = Math.round(totalesHoy.kcal)
    const p = Math.round(totalesHoy.p)
    const c = Math.round(totalesHoy.c)
    const g = Math.round(totalesHoy.g)
    const contenido = `📊 Menú: "${menuActivo.nombre}"\n🔢 Hoy: ${kcal} kcal | P: ${p}g | HC: ${c}g | G: ${g}g\nmenu_id:${menuActivo.id}`

    if (entregaExistente) {
      await supabase.from("entregas").update({ estado: "enviada", contenido }).eq("id", entregaExistente.id)
    } else {
      await supabase.from("entregas").insert({ tarea_id: tareaSelId, alumno_id: user.id, contenido, estado: "enviada" })
    }

    setMenuActivo((m) => m ? { ...m, compartido: "pendiente" } : m)
    setExito(true)
    setEnviando(false)
  }

  if (cargando) return <div className="p-6 text-sm text-center" style={{ color: "var(--nt-soft)" }}>Cargando…</div>

  const estadoColor = (c: string) =>
    c === "aprobado" ? "var(--nt-g)" : c === "pendiente" ? "var(--nt-a-text)" : c === "rechazado" ? "var(--nt-r)" : "var(--nt-soft)"
  const estadoBg = (c: string) =>
    c === "aprobado" ? "var(--nt-gbg)" : c === "pendiente" ? "var(--nt-abg)" : c === "rechazado" ? "var(--nt-rbg)" : "var(--nt-bg)"
  const estadoLabel = (c: string) =>
    c === "borrador" ? "📝 Borrador" : c === "pendiente" ? "🕐 Pendiente de revisión" : c === "aprobado" ? "✅ Aprobado" : "🔄 Devuelto para revisar"

  return (
    <div className="pb-24 px-4 pt-4 space-y-4">
      <h2 className="text-base font-bold" style={{ color: "var(--nt-dark)" }}>Entregar al profe</h2>

      <Link href="/menus" className="flex items-center justify-between p-3 rounded-xl"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}>
        <span className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>📋 Ir al constructor de menús</span>
        <ChevronRight size={16} style={{ color: "var(--nt-soft)" }} />
      </Link>

      {!menuActivo ? (
        <div className="rounded-xl p-5 text-center" style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}>
          <p className="text-sm" style={{ color: "var(--nt-soft)" }}>
            Primero crea y activa un menú en el constructor.
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-xl p-4 relative" style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold" style={{ color: "var(--nt-soft)" }}>Menú activo</p>
                <p className="text-sm font-bold mt-0.5 truncate" style={{ color: "var(--nt-dark)" }}>{menuActivo.nombre}</p>
                <div className="mt-1.5 inline-flex px-2 py-0.5 rounded-full text-xs font-semibold"
                  style={{ background: estadoBg(menuActivo.compartido), color: estadoColor(menuActivo.compartido) }}>
                  {estadoLabel(menuActivo.compartido)}
                </div>
              </div>
              <button
                onClick={() => setMenuContexto(c => !c)}
                className="p-1 rounded-lg flex-shrink-0"
                style={{ color: "var(--nt-soft)" }}
                aria-label="Opciones del menú"
              >
                <MoreVertical size={18} />
              </button>
            </div>
            {menuContexto && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuContexto(false)} />
                <div className="absolute right-4 top-10 z-20 rounded-xl shadow-lg overflow-hidden" style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}>
                  <button
                    onClick={() => { setMenuContexto(false); setModalPdfMenu(true) }}
                    className="flex items-center gap-2 w-full px-4 py-3 text-sm"
                    style={{ color: "var(--nt-dark)" }}
                  >
                    <FileDown size={15} style={{ color: "var(--nt-mid)" }} />
                    Exportar PDF
                  </button>
                </div>
              </>
            )}
          </div>
          {modalPdfMenu && (
            <ModalExportarPdfMenu menu={menuActivo} onClose={() => setModalPdfMenu(false)} />
          )}

          <div className="rounded-xl p-4" style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}>
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--nt-soft)" }}>Resumen del día</p>
            <div className="flex gap-2">
              {[
                { label: "Kcal", val: String(Math.round(totalesHoy.kcal)), c: "var(--nt-mid)" },
                { label: "P", val: `${Math.round(totalesHoy.p)}g`, c: "var(--nt-g)" },
                { label: "HC", val: `${Math.round(totalesHoy.c)}g`, c: "var(--nt-a-text)" },
                { label: "G", val: `${Math.round(totalesHoy.g)}g`, c: "var(--nt-r)" },
              ].map((m) => (
                <div key={m.label} className="flex-1 rounded-lg py-2 text-center text-xs"
                  style={{ background: `color-mix(in srgb, ${m.c} 15%, transparent)`, color: m.c }}>
                  <span className="block text-sm font-bold">{m.val}</span>
                  {m.label}
                </div>
              ))}
            </div>
          </div>

          {tareas.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: "var(--nt-soft)" }}>No hay tareas activas de momento.</p>
          ) : (
            <div className="rounded-xl p-4 space-y-3" style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}>
              <label className="block">
                <span className="text-xs font-semibold" style={{ color: "var(--nt-soft)" }}>Tarea asociada</span>
                <select value={tareaSelId} onChange={(e) => setTareaSelId(e.target.value)}
                  className="w-full mt-1 rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}>
                  {tareas.map((t) => (
                    <option key={t.id} value={t.id}>{t.titulo} (+{t.xp_recompensa} XP)</option>
                  ))}
                </select>
              </label>

              {exito ? (
                <div className="rounded-xl px-4 py-3 text-sm font-semibold text-center"
                  style={{ background: "var(--nt-gbg)", color: "var(--nt-g)" }}>
                  ✅ Menú enviado al profe para revisión
                </div>
              ) : (
                <button onClick={entregar}
                  disabled={enviando || menuActivo.compartido === "pendiente" || menuActivo.compartido === "aprobado"}
                  className="w-full py-3 rounded-xl text-sm font-bold disabled:opacity-50"
                  style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}>
                  {enviando ? "Enviando…"
                    : menuActivo.compartido === "pendiente" ? "Ya enviado (pendiente)"
                    : menuActivo.compartido === "aprobado" ? "Menú ya aprobado ✓"
                    : "🚀 Entregar al profe"}
                </button>
              )}
              {errorMsg && <p className="text-xs text-center" style={{ color: "var(--nt-r)" }}>{errorMsg}</p>}
            </div>
          )}
        </>
      )}

      <Disclaimer />
    </div>
  )
}

// ─── Bottom Sheet ─────────────────────────────────────────────────────────────

type SheetStep = "buscar" | "gramos"
type SheetTipo = "alimento" | "suplemento"

function BottomSheetAlimento({
  onClose,
  onAdd,
  onAddSuplemento,
  esMenor,
}: {
  onClose: () => void
  onAdd: (alimentoId: string, gramos: number) => void
  onAddSuplemento: (suplementoId: string, gramos: number) => void
  esMenor: boolean
}) {
  const [step, setStep] = useState<SheetStep>("buscar")
  const [tipo, setTipo] = useState<SheetTipo>("alimento")
  const [query, setQuery] = useState("")
  const [seleccionado, setSeleccionado] = useState<Alimento | null>(null)
  const [selSuplemento, setSelSuplemento] = useState<SuplementoMenu | null>(null)
  const [gramos, setGramos] = useState("")

  const resultados =
    query.length >= 2
      ? ALIMENTOS.filter((a) =>
          a.nombre.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 25)
      : ALIMENTOS.slice(0, 25)

  const supsDisponibles = SUPLEMENTOS_MENU

  function elegir(a: Alimento) {
    setSeleccionado(a)
    setGramos(String(a.porcion))
    setStep("gramos")
  }

  function elegirSup(s: SuplementoMenu) {
    if (s.semaforo === "r") return
    setSelSuplemento(s)
    setGramos(String(s.gramos))
    setStep("gramos")
  }

  function volver() {
    setStep("buscar")
    setSeleccionado(null)
    setSelSuplemento(null)
    setGramos("")
  }

  function confirmar() {
    const g = parseInt(gramos, 10)
    if (!g || g <= 0) return
    if (tipo === "alimento" && seleccionado) {
      onAdd(seleccionado.id, g)
    } else if (tipo === "suplemento" && selSuplemento) {
      onAddSuplemento(selSuplemento.id, g)
    }
  }

  const kcalPreview = (() => {
    const g = parseInt(gramos || "0", 10)
    if (!g) return 0
    if (tipo === "alimento" && seleccionado) return Math.round((seleccionado.kcal * g) / 100)
    if (tipo === "suplemento" && selSuplemento) return Math.round((selSuplemento.kcal * g) / 100)
    return 0
  })()

  const semColorMap: Record<string, string> = {
    g: "var(--nt-g)",
    a: "var(--nt-a-text)",
    r: "var(--nt-r)",
  }
  const semLabelMap: Record<string, string> = {
    g: "Verde",
    a: "Ámbar",
    r: "Rojo",
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: "rgba(0,0,0,0.45)" }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl flex flex-col"
        style={{ background: "var(--nt-card)", maxHeight: "82vh" }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div
            className="w-10 h-1 rounded-full"
            style={{ background: "var(--nt-line)" }}
          />
        </div>

        {step === "buscar" ? (
          <>
            {/* Header */}
            <div className="flex items-center px-4 py-2 shrink-0">
              <h3
                className="flex-1 font-bold text-base"
                style={{ color: "var(--nt-dark)" }}
              >
                Añadir al diario
              </h3>
              <button onClick={onClose} aria-label="Cerrar">
                <X size={22} style={{ color: "var(--nt-soft)" }} />
              </button>
            </div>

            {/* Tab switcher */}
            <div className="flex px-4 pb-3 gap-2 shrink-0">
              {(["alimento", "suplemento"] as SheetTipo[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTipo(t)}
                  className="flex-1 py-2 rounded-lg text-xs font-semibold"
                  style={{
                    background: tipo === t ? "var(--nt-mid)" : "var(--nt-bg)",
                    color: tipo === t ? "var(--nt-on-mid)" : "var(--nt-soft)",
                    border: "1px solid var(--nt-line)",
                  }}
                >
                  {t === "alimento" ? "🍎 Alimentos" : "💊 Suplementos"}
                </button>
              ))}
            </div>

            {tipo === "alimento" ? (
              <>
                {/* Buscador */}
                <div className="px-4 pb-3 shrink-0">
                  <input
                    type="text"
                    placeholder="Buscar alimento…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--nt-bg)",
                      border: "1px solid var(--nt-line)",
                      color: "var(--nt-dark)",
                    }}
                  />
                  {query.length > 0 && query.length < 2 && (
                    <p className="text-xs mt-1 px-1" style={{ color: "var(--nt-soft)" }}>
                      Escribe al menos 2 letras para buscar
                    </p>
                  )}
                </div>
                {/* Lista alimentos */}
                <div className="overflow-y-auto flex-1">
                  {resultados.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => elegir(a)}
                      className="w-full flex items-center gap-3 px-4 py-3 border-b text-left"
                      style={{ borderColor: "var(--nt-line)" }}
                    >
                      <span className="text-2xl">{a.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: "var(--nt-dark)" }}>
                          {a.nombre}
                        </p>
                        <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                          {a.kcal} kcal/100g
                        </p>
                      </div>
                      <ChevronRight size={16} style={{ color: "var(--nt-soft)" }} />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              /* Lista suplementos */
              <div className="overflow-y-auto flex-1">
                {esMenor ? (
                  <div className="mx-4 my-4 rounded-xl p-4" style={{ background: "var(--nt-rbg)", border: "1px solid var(--nt-r)" }}>
                    <p className="text-sm font-bold mb-2" style={{ color: "var(--nt-r)" }}>
                      🛑 Suplementos no disponibles para menores de 18 años
                    </p>
                    <p className="text-xs mb-3" style={{ color: "var(--nt-dark)" }}>
                      Los suplementos no están recomendados para menores de edad. Tu cuerpo aún está en desarrollo y puede obtener todos los nutrientes necesarios de la alimentación.
                    </p>
                    <div className="rounded-lg p-3" style={{ background: "var(--nt-gbg)", border: "1px solid var(--nt-g)" }}>
                      <p className="text-xs font-semibold" style={{ color: "var(--nt-g)" }}>
                        ✅ Alternativa con comida real
                      </p>
                      <p className="text-xs mt-1" style={{ color: "var(--nt-dark)" }}>
                        Proteínas → huevos, yogur griego, legumbres, pollo · Energía → arroz, plátano, pan integral
                      </p>
                    </div>
                  </div>
                ) : (
                  supsDisponibles.map((s) => {
                    const supInfo = SUPS.find((x) => x.id === s.supId)
                    const esRojo = s.semaforo === "r"
                    return (
                      <div
                        key={s.id}
                        onClick={() => !esRojo && elegirSup(s)}
                        className="flex items-start gap-3 px-4 py-3 border-b"
                        style={{
                          borderColor: "var(--nt-line)",
                          opacity: esRojo ? 0.6 : 1,
                          cursor: esRojo ? "default" : "pointer",
                        }}
                      >
                        <span className="text-2xl shrink-0">{s.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>
                              {s.nombre}
                            </p>
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                              style={{
                                background: `color-mix(in srgb, ${semColorMap[s.semaforo]} 15%, transparent)`,
                                color: semColorMap[s.semaforo],
                              }}
                            >
                              {semLabelMap[s.semaforo]}
                            </span>
                            {esRojo && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: "var(--nt-rbg)", color: "var(--nt-r)" }}>
                                No recomendado
                              </span>
                            )}
                          </div>
                          {esRojo && supInfo?.c && (
                            <p className="text-xs mt-1" style={{ color: "var(--nt-r)" }}>
                              {supInfo.c}
                            </p>
                          )}
                          {!esRojo && supInfo?.f && (
                            <p className="text-xs mt-1" style={{ color: "var(--nt-soft)" }}>
                              🥗 {supInfo.f}
                            </p>
                          )}
                        </div>
                        {!esRojo && <ChevronRight size={16} style={{ color: "var(--nt-soft)" }} className="shrink-0 mt-1" />}
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Header gramos */}
            <div className="flex items-center px-4 py-2 shrink-0">
              <button onClick={volver} className="mr-3" aria-label="Volver">
                <ChevronRight size={22} className="rotate-180" style={{ color: "var(--nt-soft)" }} />
              </button>
              <h3 className="flex-1 font-bold text-base truncate" style={{ color: "var(--nt-dark)" }}>
                {tipo === "alimento" ? seleccionado?.nombre : selSuplemento?.nombre}
              </h3>
              <button onClick={onClose} aria-label="Cerrar">
                <X size={22} style={{ color: "var(--nt-soft)" }} />
              </button>
            </div>

            {/* Selector cantidad */}
            <div className="px-4 py-6 flex flex-col gap-5 overflow-y-auto flex-1">
              <div className="text-center text-6xl">
                {tipo === "alimento" ? seleccionado?.emoji : selSuplemento?.emoji}
              </div>

              {/* Alternativa con comida (suplementos) */}
              {tipo === "suplemento" && selSuplemento && (() => {
                const supInfo = SUPS.find((x) => x.id === selSuplemento.supId)
                return supInfo?.f ? (
                  <div className="rounded-lg p-3" style={{ background: "var(--nt-gbg)", border: "1px solid var(--nt-g)" }}>
                    <p className="text-xs font-semibold" style={{ color: "var(--nt-g)" }}>
                      🥗 Antes que el suplemento
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--nt-dark)" }}>{supInfo.f}</p>
                  </div>
                ) : null
              })()}

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--nt-dark)" }}>
                  Cantidad ({tipo === "suplemento" && selSuplemento ? selSuplemento.unidad : "gramos"})
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="2000"
                  value={gramos}
                  onChange={(e) => setGramos(e.target.value)}
                  autoFocus
                  className="w-full px-3 py-3 rounded-lg text-center font-bold outline-none"
                  style={{
                    background: "var(--nt-bg)",
                    border: "2px solid var(--nt-mid)",
                    color: "var(--nt-dark)",
                    fontSize: "1.5rem",
                  }}
                />
                {tipo === "alimento" && seleccionado && (
                  <p className="text-xs mt-1 text-center" style={{ color: "var(--nt-soft)" }}>
                    Porción habitual: {seleccionado.porcion} g ({seleccionado.unidad})
                  </p>
                )}
                {tipo === "suplemento" && selSuplemento && (
                  <p className="text-xs mt-1 text-center" style={{ color: "var(--nt-soft)" }}>
                    Dosis habitual: {selSuplemento.gramos} {selSuplemento.unidad}
                  </p>
                )}
              </div>

              {/* Aviso cafeína si aplica */}
              {tipo === "suplemento" && selSuplemento?.cafeina_mg && (
                <div className="rounded-lg p-3" style={{ background: "var(--nt-abg)", border: "1px solid var(--nt-a)" }}>
                  <p className="text-xs font-semibold" style={{ color: "var(--nt-a-text)" }}>
                    ☕ Contiene cafeína
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--nt-dark)" }}>
                    {selSuplemento.cafeina_mg} mg por dosis. Límite adultos: 400 mg/día sumando café, té y suplementos.
                  </p>
                </div>
              )}

              {kcalPreview > 0 && (
                <div className="text-center">
                  <span className="text-2xl font-bold" style={{ color: "var(--nt-mid)" }}>
                    {kcalPreview} kcal
                  </span>
                </div>
              )}

              <button
                onClick={confirmar}
                className="w-full py-3 rounded-xl font-bold text-sm"
                style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
              >
                Añadir al registro
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}

// ─── Compartir / descargar PDF ───────────────────────────────────────────────

function soportaCompartirArchivos(): boolean {
  if (typeof navigator === "undefined") return false
  if (!navigator.canShare) return false
  try {
    const f = new File(["x"], "test.pdf", { type: "application/pdf" })
    return navigator.canShare({ files: [f] })
  } catch {
    return false
  }
}

async function compartirPdf(bytes: Uint8Array, filename: string): Promise<void> {
  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], { type: "application/pdf" })
  const file = new File([blob], filename, { type: "application/pdf" })
  if (soportaCompartirArchivos()) {
    try {
      await navigator.share({ files: [file] })
      return
    } catch (err) {
      if ((err as Error).name === "AbortError") return
      // fall through to download on other errors
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Modal Exportar PDF ───────────────────────────────────────────────────────

function ModalExportarPdf({
  diario,
  onClose,
}: {
  diario: DiarioDieta
  onClose: () => void
}) {
  const [paraCompartir, setParaCompartir] = useState(true)
  const [inclObjetivo, setInclObjetivo] = useState(false)
  const [generando, setGenerando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const puedeCompartir = soportaCompartirArchivos()

  async function exportar() {
    setGenerando(true)
    setError(null)
    try {
      const { construirModeloPdf } = await import("@/lib/pdf/modelo")
      const { dibujarPdf } = await import("@/lib/pdf/dibujar")
      const menu = diarioAMenuPdf(diario)
      if (menu.dias.length === 0) {
        setError("No hay días con alimentos registrados.")
        setGenerando(false)
        return
      }
      if (!paraCompartir) {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: p } = await supabase.from("perfiles").select("nombre").eq("id", user.id).maybeSingle()
          if (p?.nombre) menu.alumnoNombre = p.nombre
        }
      }
      const opciones: OpcionesPdf = { paraCompartir, incluirObjetivoMacros: inclObjetivo }
      const modelo = construirModeloPdf(menu, opciones)
      const bytes = await dibujarPdf(modelo)
      await compartirPdf(bytes as Uint8Array, "diario-nutricional.pdf")
      onClose()
    } catch {
      setError("Error al generar el PDF. Inténtalo de nuevo.")
    } finally {
      setGenerando(false)
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-40" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose} />
      <div
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl px-6 pt-3 pb-8 space-y-5"
        style={{ background: "var(--nt-card)" }}
      >
        <div className="flex justify-center mb-1">
          <div className="w-10 h-1 rounded-full" style={{ background: "var(--nt-line)" }} />
        </div>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base" style={{ color: "var(--nt-dark)" }}>Exportar PDF</h3>
          <button onClick={onClose} aria-label="Cerrar">
            <X size={22} style={{ color: "var(--nt-soft)" }} />
          </button>
        </div>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <p className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>Para compartir</p>
            <p className="text-xs" style={{ color: "var(--nt-soft)" }}>Oculta nombre y datos personales</p>
          </div>
          <button
            role="switch"
            aria-checked={paraCompartir}
            onClick={() => setParaCompartir(v => !v)}
            className="shrink-0 w-11 h-6 rounded-full relative transition-colors duration-200"
            style={{ background: paraCompartir ? "var(--nt-mid)" : "var(--nt-line)" }}
          >
            <span
              className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform duration-200"
              style={{ background: "white", transform: paraCompartir ? "translateX(20px)" : "translateX(0)" }}
            />
          </button>
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <p className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>Incluir objetivo kcal/macros</p>
            <p className="text-xs" style={{ color: "var(--nt-soft)" }}>Requiere perfil completo en Calcular</p>
          </div>
          <button
            role="switch"
            aria-checked={inclObjetivo}
            onClick={() => setInclObjetivo(v => !v)}
            className="shrink-0 w-11 h-6 rounded-full relative transition-colors duration-200"
            style={{ background: inclObjetivo ? "var(--nt-mid)" : "var(--nt-line)" }}
          >
            <span
              className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform duration-200"
              style={{ background: "white", transform: inclObjetivo ? "translateX(20px)" : "translateX(0)" }}
            />
          </button>
        </label>

        {error && (
          <p className="text-xs text-center" style={{ color: "var(--nt-r)" }}>{error}</p>
        )}

        <button
          onClick={exportar}
          disabled={generando}
          className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
          style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
        >
          {puedeCompartir ? <Share2 size={18} /> : <FileDown size={18} />}
          {generando ? "Generando PDF…" : puedeCompartir ? "Compartir PDF" : "Descargar PDF"}
        </button>
      </div>
    </>
  )
}

// ─── Modal Exportar PDF (menú guardado) ──────────────────────────────────────

function ModalExportarPdfMenu({
  menu,
  onClose,
}: {
  menu: { id: string; nombre: string }
  onClose: () => void
}) {
  const [paraCompartir, setParaCompartir] = useState(true)
  const [inclObjetivo, setInclObjetivo] = useState(false)
  const [generando, setGenerando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const puedeCompartir = soportaCompartirArchivos()

  async function exportar() {
    setGenerando(true); setError(null)
    try {
      const menuPdf = await menuSupabaseAMenuPdf(menu)
      if (menuPdf.dias.length === 0) {
        setError("Este menú no tiene alimentos base. Añade alimentos en el constructor.")
        setGenerando(false)
        return
      }
      if (!paraCompartir) {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: p } = await supabase.from("perfiles").select("nombre").eq("id", user.id).maybeSingle()
          if (p?.nombre) menuPdf.alumnoNombre = p.nombre
        }
      }
      const { construirModeloPdf } = await import("@/lib/pdf/modelo")
      const { dibujarPdf } = await import("@/lib/pdf/dibujar")
      const opciones: OpcionesPdf = { paraCompartir, incluirObjetivoMacros: inclObjetivo }
      const modelo = construirModeloPdf(menuPdf, opciones)
      const bytes = await dibujarPdf(modelo)
      const filename = `menu-${menu.nombre.replace(/\s+/g, "-").toLowerCase()}.pdf`
      await compartirPdf(bytes as Uint8Array, filename)
      onClose()
    } catch { setError("Error al generar el PDF. Inténtalo de nuevo.") }
    finally { setGenerando(false) }
  }

  return (
    <>
      <div className="fixed inset-0 z-[55]" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-[60] flex flex-col rounded-t-2xl" style={{ background: "var(--nt-bg)", maxHeight: "88vh" }}>
        <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-shrink-0" style={{ borderBottom: "1px solid var(--nt-line)" }}>
          <div className="flex items-center gap-2 min-w-0">
            <FileDown size={18} style={{ color: "var(--nt-mid)" }} />
            <div className="font-bold text-sm truncate" style={{ color: "var(--nt-dark)" }}>PDF · {menu.nombre}</div>
          </div>
          <button onClick={onClose} aria-label="Cerrar" style={{ color: "var(--nt-soft)" }}><X size={20} /></button>
        </div>
        <div className="overflow-y-auto px-4 py-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>Para compartir</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--nt-soft)" }}>Oculta datos personales</p>
            </div>
            <button role="switch" aria-checked={paraCompartir} onClick={() => setParaCompartir(v => !v)}
              className="relative flex-shrink-0 w-11 h-6 rounded-full transition-colors"
              style={{ background: paraCompartir ? "var(--nt-mid)" : "var(--nt-line)" }}>
              <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
                style={{ transform: paraCompartir ? "translateX(20px)" : "translateX(0)" }} />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>Incluir objetivo kcal/macros</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--nt-soft)" }}>Añade tu objetivo personal</p>
            </div>
            <button role="switch" aria-checked={inclObjetivo} onClick={() => setInclObjetivo(v => !v)}
              className="relative flex-shrink-0 w-11 h-6 rounded-full transition-colors"
              style={{ background: inclObjetivo ? "var(--nt-mid)" : "var(--nt-line)" }}>
              <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
                style={{ transform: inclObjetivo ? "translateX(20px)" : "translateX(0)" }} />
            </button>
          </div>
          {error && <p className="text-xs text-center" style={{ color: "var(--nt-r)" }}>{error}</p>}
          <button onClick={exportar} disabled={generando}
            className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}>
            {puedeCompartir ? <Share2 size={18} /> : <FileDown size={18} />}
            {generando ? "Generando PDF…" : puedeCompartir ? "Compartir PDF" : "Descargar PDF"}
          </button>
        </div>
      </div>
    </>
  )
}

// ─── Disclaimer ───────────────────────────────────────────────────────────────

function Disclaimer() {
  return (
    <p className="mt-6 mx-4 text-center text-[11px]" style={{ color: "var(--nt-soft)" }}>
      Orientativo, para adultos sanos. No sustituye a un médico o
      dietista-nutricionista.
    </p>
  )
}

// ─── Guía de primer uso ───────────────────────────────────────────────────────

const GUIA_SLIDES = [
  {
    emoji: "📋",
    titulo: "Tu diario de comidas",
    texto: "Registra todo lo que comes cada día. Mi dieta calcula calorías y macros al instante.",
  },
  {
    emoji: "➕",
    titulo: "Añade lo que comes",
    texto: "Pulsa el botón + para buscar alimentos o suplementos. También puedes escanear el código de barras de cualquier producto.",
  },
  {
    emoji: "📤",
    titulo: "Exporta y entrega",
    texto: "En Resumen exporta tu diario en PDF. En Entregar envíaselo al profe como tarea cuando te lo pida.",
  },
]

function GuiaOnboarding({ onClose }: { onClose: () => void }) {
  const [slide, setSlide] = useState(0)
  const ultimo = slide === GUIA_SLIDES.length - 1
  const s = GUIA_SLIDES[slide]

  return (
    <>
      <div className="fixed inset-0 z-50" style={{ background: "rgba(0,0,0,0.6)" }} />
      <div
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl px-6 pt-6 pb-10 flex flex-col items-center gap-5"
        style={{ background: "var(--nt-card)" }}
        role="dialog"
        aria-label="Guia de primer uso"
      >
        {/* Indicadores de paso */}
        <div className="flex gap-2">
          {GUIA_SLIDES.map((_, i) => (
            <div
              key={i}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === slide ? "24px" : "8px",
                background: i === slide ? "var(--nt-mid)" : "var(--nt-line)",
              }}
            />
          ))}
        </div>

        <div className="text-6xl">{s.emoji}</div>
        <h2 className="font-bold text-lg text-center" style={{ color: "var(--nt-dark)" }}>
          {s.titulo}
        </h2>
        <p className="text-sm text-center leading-relaxed" style={{ color: "var(--nt-soft)" }}>
          {s.texto}
        </p>

        <div className="w-full flex flex-col gap-3 mt-2">
          <button
            onClick={() => { if (ultimo) onClose(); else setSlide(i => i + 1) }}
            className="w-full py-3 rounded-xl font-bold text-sm"
            style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
          >
            {ultimo ? "¡Empezar!" : "Siguiente →"}
          </button>
          {!ultimo && (
            <button
              onClick={onClose}
              className="text-xs"
              style={{ color: "var(--nt-soft)" }}
            >
              Saltar introduccion
            </button>
          )}
        </div>
      </div>
    </>
  )
}
