"use client"
export const dynamic = "force-dynamic"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { SITUACIONES_COOP } from "@/data/juegos/coop-suple"
import type { SituacionCoop } from "@/data/juegos/coop-suple"
import { SUPS } from "@/data/suplementos"
import type { Suplemento } from "@/data/suplementos"
import {
  validarAsignacion,
  puntuarCoop,
  calcularXpCoop,
  puntuarPerfil,
} from "@/lib/juegos/coop-suple"

type Estado = "idle" | "playing" | "result" | "finished"

const NOMBRE_CORTO: Record<string, string> = {
  carb: "Bebidas dep.",
  caf: "Cafeína",
  cre: "Creatina",
  bic: "Bicarbonato",
  nit: "Nitrato",
  pro: "Proteína",
  bet: "Beta-alanina",
  om3: "Omega-3",
  med: "Vitaminas",
}

function nombreCorto(sup: Suplemento): string {
  return NOMBRE_CORTO[sup.id] ?? sup.n.split("(")[0].trim().split(" ").slice(0, 2).join(" ")
}

function colorPerfil(pts: number): { bg: string; border: string; text: string } {
  if (pts === 100)
    return { bg: "var(--nt-gbg)", border: "var(--nt-g)", text: "var(--nt-g)" }
  if (pts === 50)
    return { bg: "var(--nt-abg)", border: "var(--nt-a)", text: "var(--nt-a)" }
  return { bg: "var(--nt-rbg)", border: "var(--nt-r)", text: "var(--nt-r)" }
}

function emojiPuntos(pts: number): string {
  if (pts === 100) return "✅"
  if (pts === 50) return "⚠️"
  return "❌"
}

function PantallaIntro({ onIniciar }: { onIniciar: () => void }) {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div
        className="rounded-2xl p-5"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <h1 className="text-xl font-bold mb-2" style={{ color: "var(--nt-dark)" }}>
          Coop Suple 🤝
        </h1>
        <p className="text-sm mb-4" style={{ color: "var(--nt-soft)" }}>
          Tres deportistas, una misión. Asigna los suplementos correctos a cada miembro del equipo
          en 3 situaciones reales de la zona.
        </p>
        <ul className="text-sm flex flex-col gap-2 mb-4" style={{ color: "var(--nt-soft)" }}>
          <li>· 3 situaciones deportivas de Archena y alrededores</li>
          <li>· Hasta 2 suplementos por deportista</li>
          <li>· La puntuación es del equipo completo</li>
          <li>
            · Ganas entre{" "}
            <strong style={{ color: "var(--nt-dark)" }}>10 y 35 XP</strong>
          </li>
        </ul>
        <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
          ⚠️ Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
        </p>
      </div>
      <button
        onClick={onIniciar}
        className="w-full py-3 rounded-2xl font-bold text-white"
        style={{ background: "var(--nt-mid)" }}
      >
        Empezar
      </button>
    </div>
  )
}

function PantallaJuego({
  situacion,
  idxSituacion,
  total,
  asignaciones,
  onAsignar,
  onConfirmar,
}: {
  situacion: SituacionCoop
  idxSituacion: number
  total: number
  asignaciones: Record<string, string[]>
  onAsignar: (perfilId: string, supId: string) => void
  onConfirmar: () => void
}) {
  const supsDisponibles = situacion.suplementosAsignables
    .map(id => SUPS.find(s => s.id === id))
    .filter((s): s is Suplemento => s !== undefined && s.l !== "r")

  const todoConfirmado = situacion.perfiles.every(
    p => (asignaciones[p.id] ?? []).length > 0,
  )

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Barra de progreso */}
      <div className="flex items-center gap-2">
        <div
          className="flex-1 h-2 rounded-full"
          style={{ background: "var(--nt-line)" }}
        >
          <div
            className="h-2 rounded-full transition-all"
            style={{
              background: "var(--nt-mid)",
              width: `${(idxSituacion / total) * 100}%`,
            }}
          />
        </div>
        <span className="text-xs" style={{ color: "var(--nt-soft)" }}>
          {idxSituacion + 1}/{total}
        </span>
      </div>

      {/* Contexto de la situación */}
      <div
        className="rounded-2xl p-4"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <p className="font-bold text-sm mb-1" style={{ color: "var(--nt-mid)" }}>
          📍 {situacion.semana}
        </p>
        <p className="text-sm" style={{ color: "var(--nt-soft)" }}>
          {situacion.objetivo}
        </p>
      </div>

      {/* Perfiles */}
      {situacion.perfiles.map(perfil => {
        const seleccionados = asignaciones[perfil.id] ?? []
        const lleno = seleccionados.length >= situacion.maxPorPerfil

        return (
          <div
            key={perfil.id}
            className="rounded-2xl p-4 flex flex-col gap-3"
            style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
          >
            <div>
              <p className="font-bold text-sm" style={{ color: "var(--nt-dark)" }}>
                🧑 {perfil.nombre}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--nt-soft)" }}>
                {perfil.contexto}
              </p>
            </div>

            <p className="text-xs font-medium" style={{ color: "var(--nt-soft)" }}>
              Elige hasta {situacion.maxPorPerfil} suplementos
              {seleccionados.length > 0 && (
                <span style={{ color: "var(--nt-mid)" }}>
                  {" "}
                  ({seleccionados.length}/{situacion.maxPorPerfil})
                </span>
              )}
              :
            </p>

            <div className="flex flex-wrap gap-2">
              {supsDisponibles.map(sup => {
                const yaSeleccionado = seleccionados.includes(sup.id)
                const desactivado = lleno && !yaSeleccionado
                return (
                  <button
                    key={sup.id}
                    onClick={() => onAsignar(perfil.id, sup.id)}
                    disabled={desactivado}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium transition-all"
                    style={{
                      background: yaSeleccionado ? "var(--nt-mid)" : "var(--nt-bg)",
                      color: yaSeleccionado ? "white" : "var(--nt-soft)",
                      border: yaSeleccionado
                        ? "1px solid var(--nt-mid)"
                        : "1px solid var(--nt-line)",
                      opacity: desactivado ? 0.35 : 1,
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{
                        background: yaSeleccionado
                          ? "white"
                          : sup.l === "g"
                            ? "var(--nt-g)"
                            : "var(--nt-a)",
                      }}
                    />
                    {nombreCorto(sup)}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      <button
        onClick={onConfirmar}
        disabled={!todoConfirmado}
        className="w-full py-3 rounded-2xl font-bold"
        style={{
          background: todoConfirmado ? "var(--nt-mid)" : "var(--nt-line)",
          color: todoConfirmado ? "white" : "var(--nt-soft)",
        }}
      >
        Confirmar equipo
      </button>
    </div>
  )
}

function PantallaResultado({
  situacion,
  asignaciones,
  puntuacion,
  esUltimo,
  onSiguiente,
}: {
  situacion: SituacionCoop
  asignaciones: Record<string, string[]>
  puntuacion: number
  esUltimo: boolean
  onSiguiente: () => void
}) {
  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Resultado global de la situación */}
      <div
        className="rounded-2xl p-4 text-center"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <p className="text-4xl font-bold mb-1" style={{ color: "var(--nt-mid)" }}>
          {puntuacion}%
        </p>
        <p className="text-sm" style={{ color: "var(--nt-soft)" }}>
          {puntuacion >= 80
            ? "¡Equipo perfecto! 🏆"
            : puntuacion >= 50
              ? "Buen trabajo 👍"
              : "Hay margen de mejora 📚"}
        </p>
      </div>

      {/* Resultado por perfil */}
      {situacion.perfiles.map(perfil => {
        const seleccionados = asignaciones[perfil.id] ?? []
        const pts = puntuarPerfil(seleccionados, perfil)
        const c = colorPerfil(pts)
        const supNombres = seleccionados.map(
          id => SUPS.find(s => s.id === id)?.n?.split("(")[0].trim() ?? id,
        )
        const idealesNombres = perfil.supIdeales.map(
          id => SUPS.find(s => s.id === id)?.n?.split("(")[0].trim() ?? id,
        )

        return (
          <div
            key={perfil.id}
            className="rounded-2xl p-4 flex flex-col gap-1"
            style={{ background: c.bg, border: `1px solid ${c.border}` }}
          >
            <div className="flex items-center gap-2">
              <span>{emojiPuntos(pts)}</span>
              <p className="font-bold text-sm" style={{ color: c.text }}>
                {perfil.nombre}
              </p>
            </div>
            <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
              Asignaste: {supNombres.length > 0 ? supNombres.join(", ") : "—"}
            </p>
            {pts < 100 && (
              <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                Ideales: {idealesNombres.join(", ")}
              </p>
            )}
          </div>
        )
      })}

      <button
        onClick={onSiguiente}
        className="w-full py-3 rounded-2xl font-bold text-white"
        style={{ background: "var(--nt-mid)" }}
      >
        {esUltimo ? "Ver resultado final" : "Siguiente situación →"}
      </button>
    </div>
  )
}

function PantallaFinal({
  xpGanado,
  avisoXP,
  puntuacionMedia,
  onReiniciar,
}: {
  xpGanado: number
  avisoXP: string | null
  puntuacionMedia: number
  onReiniciar: () => void
}) {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div
        className="rounded-2xl p-5 text-center"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <p className="text-5xl font-bold mb-1" style={{ color: "var(--nt-mid)" }}>
          +{xpGanado} XP
        </p>
        {avisoXP && (
          <p className="text-xs mt-1" style={{ color: "var(--nt-soft)" }}>
            {avisoXP}
          </p>
        )}
        <p className="text-sm mt-3" style={{ color: "var(--nt-soft)" }}>
          Media del equipo:{" "}
          <strong style={{ color: "var(--nt-dark)" }}>{puntuacionMedia}%</strong>
        </p>
      </div>

      <p className="text-xs text-center" style={{ color: "var(--nt-soft)" }}>
        ⚠️ Orientativo, para adultos sanos. No sustituye a un médico o
        dietista-nutricionista.
      </p>

      <button
        onClick={onReiniciar}
        className="w-full py-3 rounded-2xl font-bold"
        style={{
          background: "var(--nt-card)",
          border: "1px solid var(--nt-line)",
          color: "var(--nt-dark)",
        }}
      >
        Jugar de nuevo
      </button>
    </div>
  )
}

export default function CoopSuplePage() {
  const [estado, setEstado] = useState<Estado>("idle")
  const [idxSituacion, setIdxSituacion] = useState(0)
  const [asignaciones, setAsignaciones] = useState<Record<string, string[]>>({})
  const [puntuaciones, setPuntuaciones] = useState<number[]>([])
  const [xpGanado, setXpGanado] = useState(0)
  const [avisoXP, setAvisoXP] = useState<string | null>(null)

  const total = SITUACIONES_COOP.length
  const situacionActual = SITUACIONES_COOP[idxSituacion]

  function asignar(perfilId: string, supId: string) {
    setAsignaciones(prev => {
      const actual = prev[perfilId] ?? []
      if (actual.includes(supId)) {
        return { ...prev, [perfilId]: actual.filter(id => id !== supId) }
      }
      if (actual.length >= situacionActual.maxPorPerfil) return prev
      // Validar que no es semáforo rojo
      if (!validarAsignacion([supId], SUPS)) return prev
      return { ...prev, [perfilId]: [...actual, supId] }
    })
  }

  async function confirmar() {
    const puntuacion = puntuarCoop(asignaciones, situacionActual)
    const nuevas = [...puntuaciones, puntuacion]
    setPuntuaciones(nuevas)

    if (idxSituacion === total - 1) {
      const media = Math.round(nuevas.reduce((a, b) => a + b, 0) / nuevas.length)
      const xp = calcularXpCoop(media)
      setXpGanado(xp)
      const supabase = createClient()
      const { data } = await supabase.rpc("fn_sumar_xp", {
        p_xp: xp,
        p_fuente: "coop_suple",
      })
      if (data?.ok) {
        setXpGanado(data.xp as number)
      } else {
        if (data?.msg) setAvisoXP(data.msg as string)
        setXpGanado(0)
      }
    }

    setEstado("result")
  }

  function siguiente() {
    if (idxSituacion < total - 1) {
      setIdxSituacion(i => i + 1)
      setAsignaciones({})
      setEstado("playing")
    } else {
      setEstado("finished")
    }
  }

  function reiniciar() {
    setEstado("idle")
    setIdxSituacion(0)
    setAsignaciones({})
    setPuntuaciones([])
    setXpGanado(0)
    setAvisoXP(null)
  }

  if (estado === "idle") {
    return <PantallaIntro onIniciar={() => setEstado("playing")} />
  }

  if (estado === "playing") {
    return (
      <PantallaJuego
        situacion={situacionActual}
        idxSituacion={idxSituacion}
        total={total}
        asignaciones={asignaciones}
        onAsignar={asignar}
        onConfirmar={confirmar}
      />
    )
  }

  if (estado === "result") {
    const puntuacion = puntuaciones[idxSituacion] ?? 0
    return (
      <PantallaResultado
        situacion={situacionActual}
        asignaciones={asignaciones}
        puntuacion={puntuacion}
        esUltimo={idxSituacion === total - 1}
        onSiguiente={siguiente}
      />
    )
  }

  const media =
    puntuaciones.length > 0
      ? Math.round(puntuaciones.reduce((a, b) => a + b, 0) / puntuaciones.length)
      : 0

  return (
    <PantallaFinal
      xpGanado={xpGanado}
      avisoXP={avisoXP}
      puntuacionMedia={media}
      onReiniciar={reiniciar}
    />
  )
}
