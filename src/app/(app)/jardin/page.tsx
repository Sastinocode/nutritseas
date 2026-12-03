"use client"
export const dynamic = "force-dynamic"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import GRUPOS_DATA from "@/data/jardin-alimentos.json"

interface GrupoAlimento {
  id: string
  nombre: string
  emoji: string
  subtitulo: string
  raciones_dia: string
  funcion: string
  ejemplos: string[]
  tip_deportista: string
}

interface JardinData {
  riegos: string[] // fechas "YYYY-MM-DD"
}

function getFechaHoy(): string {
  return new Date().toISOString().split("T")[0]
}

function getNivel(totalRiegos: number): 0 | 1 | 2 | 3 {
  if (totalRiegos === 0) return 0
  if (totalRiegos <= 2) return 1
  if (totalRiegos <= 6) return 2
  return 3
}

function getRacha(riegos: string[]): number {
  if (riegos.length === 0) return 0
  const fechasOrdenadas = [...riegos].sort().reverse()
  const hoy = getFechaHoy()
  const ayer = new Date(Date.now() - 86400000).toISOString().split("T")[0]
  if (fechasOrdenadas[0] !== hoy && fechasOrdenadas[0] !== ayer) return 0
  let racha = 0
  let ref = new Date(fechasOrdenadas[0])
  for (const f of fechasOrdenadas) {
    const d = new Date(f)
    const diff = Math.round((ref.getTime() - d.getTime()) / 86400000)
    if (diff <= 1) {
      racha++
      ref = d
    } else break
  }
  return racha
}

function cargarJardin(): JardinData {
  try {
    const raw = localStorage.getItem("nt_jardin")
    if (raw) return JSON.parse(raw) as JardinData
  } catch {}
  return { riegos: [] }
}

function guardarJardin(data: JardinData) {
  try {
    localStorage.setItem("nt_jardin", JSON.stringify(data))
  } catch {}
}

const NIVEL_INFO = [
  { label: "Semillas en espera", icon: "🫘", desc: "Riega hoy para empezar a crecer" },
  { label: "Brotes tiernos",     icon: "🌱", desc: "El jardín despierta" },
  { label: "Plantas en crecimiento", icon: "🌿", desc: "El jardín prospera con constancia" },
  { label: "Jardín en flor",    icon: "🌸", desc: "¡Jardín en plena floración!" },
]

const UMBRAL_SIGUIENTE = [1, 3, 7] // riegos para pasar de nivel 0→1, 1→2, 2→3

function PlantaVisual({ nivel, emoji }: { nivel: 0 | 1 | 2 | 3; emoji: string }) {
  const scale = ["text-3xl", "text-4xl", "text-5xl", "text-6xl"][nivel]
  const opacity = nivel === 0 ? "opacity-30" : "opacity-100"
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className={`${scale} ${opacity} transition-all`}>{nivel === 0 ? "🫘" : emoji}</span>
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ background: i <= nivel ? "var(--nt-g)" : "var(--nt-line)" }}
          />
        ))}
      </div>
    </div>
  )
}

export default function JardinPage() {
  const [jardinData, setJardinData] = useState<JardinData>({ riegos: [] })
  const [grupoAbierto, setGrupoAbierto] = useState<string | null>(null)
  const [regando, setRegando] = useState(false)
  const [regadoHoy, setRegadoHoy] = useState(false)
  const [montado, setMontado] = useState(false)
  const [avisoXP, setAvisoXP] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    const data = cargarJardin()
    setJardinData(data)
    setMontado(true)
    async function checkRiegoServidor() {
      const hoy = getFechaHoy()
      const { data: logs } = await supabase
        .from("xp_log")
        .select("id")
        .eq("fuente", "jardin")
        .gte("created_at", hoy + "T00:00:00.000Z")
        .limit(1)
      if (logs && logs.length > 0) {
        setRegadoHoy(true)
        if (!data.riegos.includes(hoy)) {
          const nueva: JardinData = { riegos: [...data.riegos, hoy] }
          guardarJardin(nueva)
          setJardinData(nueva)
        }
      } else {
        setRegadoHoy(data.riegos.includes(hoy))
      }
    }
    checkRiegoServidor()
  }, [])

  const nivel = getNivel(jardinData.riegos.length)
  const racha = getRacha(jardinData.riegos)
  const grupos = GRUPOS_DATA.grupos as GrupoAlimento[]
  const info = NIVEL_INFO[nivel]

  const regar = useCallback(async () => {
    if (regadoHoy || regando) return
    setRegando(true)
    try {
      const { data: result } = await supabase.rpc("fn_sumar_xp", { p_xp: 10, p_fuente: "jardin" })
      if (result?.ok) {
        const hoy = getFechaHoy()
        const nuevaData: JardinData = { riegos: [...jardinData.riegos, hoy] }
        guardarJardin(nuevaData)
        setJardinData(nuevaData)
        setRegadoHoy(true)
      } else if (result) {
        setAvisoXP(result.msg as string)
        if (result.msg === "Ya has regado hoy") setRegadoHoy(true)
      }
    } catch {}
    setRegando(false)
  }, [jardinData.riegos, regadoHoy, regando, supabase])

  if (!montado) return null

  const totalRiegos = jardinData.riegos.length

  return (
    <div className="px-4 py-6 max-w-xl mx-auto pb-safe space-y-6">
      {/* Cabecera */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--nt-dark)" }}>
          Mi jardín {info.icon}
        </h1>
        <p className="text-sm mt-0.5" style={{ color: "var(--nt-soft)" }}>
          Un grupo de alimentos por parcela · Riega cada día para crecer
        </p>
      </div>

      {/* Estado del jardín */}
      <div
        className="rounded-2xl p-4 space-y-3"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-lg" style={{ color: "var(--nt-dark)" }}>{info.label}</p>
            <p className="text-sm" style={{ color: "var(--nt-soft)" }}>{info.desc}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black" style={{ color: "var(--nt-mid)" }}>{racha}</p>
            <p className="text-xs" style={{ color: "var(--nt-soft)" }}>días de racha</p>
          </div>
        </div>

        {nivel < 3 && (
          <div>
            <div className="flex justify-between text-xs mb-1" style={{ color: "var(--nt-soft)" }}>
              <span>Siguiente nivel: {UMBRAL_SIGUIENTE[nivel]} riegos</span>
              <span>{totalRiegos} / {UMBRAL_SIGUIENTE[nivel]}</span>
            </div>
            <div className="h-1.5 rounded-full" style={{ background: "var(--nt-line)" }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  background: "var(--nt-g)",
                  width: `${Math.min(100, (totalRiegos / UMBRAL_SIGUIENTE[nivel]) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Botón regar */}
      <div>
        <button
          onClick={regar}
          disabled={regadoHoy || regando}
          className="w-full py-4 rounded-2xl font-bold text-base transition-all"
          style={{
            background: regadoHoy ? "var(--nt-line)" : "var(--nt-g)",
            color: regadoHoy ? "var(--nt-soft)" : "var(--nt-bg)",
            cursor: regadoHoy ? "not-allowed" : "pointer",
          }}
        >
          {regando
            ? "Regando…"
            : regadoHoy
            ? "✅ Regado hoy · Vuelve mañana"
            : "🌧️ Regar jardín hoy · +10 XP"}
        </button>
        {avisoXP && (
          <p className="text-xs mt-2 text-center" style={{ color: "var(--nt-soft)" }}>ℹ️ {avisoXP}</p>
        )}
      </div>

      {/* Grid de parcelas */}
      <div className="grid grid-cols-2 gap-3">
        {grupos.map((grupo) => {
          const abierto = grupoAbierto === grupo.id
          return (
            <button
              key={grupo.id}
              onClick={() => setGrupoAbierto(abierto ? null : grupo.id)}
              className="text-left rounded-2xl p-3 transition-all"
              style={{
                background: abierto ? "var(--nt-abg)" : "var(--nt-card)",
                border: `1.5px solid ${abierto ? "var(--nt-a)" : "var(--nt-line)"}`,
              }}
            >
              <div className="flex flex-col items-center gap-1">
                <PlantaVisual nivel={nivel} emoji={grupo.emoji} />
                <p className="font-semibold text-sm text-center leading-tight" style={{ color: "var(--nt-dark)" }}>
                  {grupo.nombre}
                </p>
                <p className="text-xs text-center" style={{ color: "var(--nt-soft)" }}>
                  {grupo.subtitulo}
                </p>
              </div>

              {abierto && (
                <div
                  className="mt-3 pt-3 space-y-2 border-t text-left"
                  style={{ borderColor: "var(--nt-line)" }}
                >
                  <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    {grupo.funcion}
                  </p>
                  <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    <span className="font-semibold" style={{ color: "var(--nt-dark)" }}>Ejemplos: </span>
                    {grupo.ejemplos.slice(0, 3).join(", ")}
                  </p>
                  <div
                    className="rounded-lg p-2 text-xs"
                    style={{ background: "var(--nt-gbg)", color: "var(--nt-g)" }}
                  >
                    💡 {grupo.tip_deportista}
                  </div>
                  <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    <span className="font-semibold" style={{ color: "var(--nt-dark)" }}>Raciones: </span>
                    {grupo.raciones_dia}
                  </p>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Disclaimer */}
      <div
        className="rounded-xl p-4 text-xs"
        style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
      >
        Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
      </div>
    </div>
  )
}
