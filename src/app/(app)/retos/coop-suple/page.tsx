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
type EntradaHistorial = { asignaciones: Record<string, string[]>; puntuacion: number }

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
  bca: "BCAA",
  qua: "Quemagrasas",
  mul: "Multivitamínico",
}

function nombreCorto(sup: Suplemento): string {
  return NOMBRE_CORTO[sup.id] ?? sup.n.split("(")[0].trim().split(" ").slice(0, 2).join(" ")
}

function nombreSupONinguno(id: string): string {
  if (id === "ninguno") return "Ninguno"
  const sup = SUPS.find(s => s.id === id)
  return sup ? nombreCorto(sup) : id
}

function colorPerfil(pts: number): { bg: string; border: string; text: string } {
  if (pts === 100)
    return { bg: "var(--nt-gbg)", border: "var(--nt-g)", text: "var(--nt-g)" }
  if (pts === 50)
    return { bg: "var(--nt-abg)", border: "var(--nt-a)", text: "var(--nt-a-text)" }
  return { bg: "var(--nt-rbg)", border: "var(--nt-r)", text: "var(--nt-r)" }
}

function emojiPuntos(pts: number): string {
  if (pts === 100) return "✅"
  if (pts === 50) return "⚠️"
  return "❌"
}

function PantallaIntro({ onIniciar }: { onIniciar: () => void }) {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 max-w-xl mx-auto pb-safe">
      <div
        className="rounded-2xl p-5"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <h1 className="text-xl font-bold mb-2" style={{ color: "var(--nt-dark)" }}>
          Coop Suple 🤝
        </h1>
        <p className="text-sm mb-4" style={{ color: "var(--nt-soft)" }}>
          Una semana deportiva, 7 días, un equipo diferente cada jornada. Asigna los
          suplementos correctos a cada deportista.
        </p>
        <ul className="text-sm flex flex-col gap-2 mb-4" style={{ color: "var(--nt-soft)" }}>
          <li>· 7 situaciones reales de Archena y alrededores</li>
          <li>· Hasta 2 suplementos por deportista</li>
          <li>
            · Si alguien no necesita nada, elige{" "}
            <strong style={{ color: "var(--nt-dark)" }}>Ninguno</strong>
          </li>
          <li>· La puntuación es del equipo completo</li>
          <li>
            · Ganas entre{" "}
            <strong style={{ color: "var(--nt-dark)" }}>10 y 35 XP</strong>
          </li>
        </ul>
        <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
          ⚠️ Orientativo, para adultos sanos. No sustituye a un médico o
          dietista-nutricionista.
        </p>
      </div>
      <button
        onClick={onIniciar}
        className="w-full py-3 rounded-2xl font-bold text-nt-on-mid"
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
  onNinguno,
  onConfirmar,
}: {
  situacion: SituacionCoop
  idxSituacion: number
  total: number
  asignaciones: Record<string, string[]>
  onAsignar: (perfilId: string, supId: string) => void
  onNinguno: (perfilId: string) => void
  onConfirmar: () => void
}) {
  const supsDisponibles = situacion.suplementosAsignables
    .map(id => SUPS.find(s => s.id === id))
    .filter((s): s is Suplemento => s !== undefined && s.l !== "r")

  const tentacionDisponibles = (situacion.suplementosTentacion ?? [])
    .map(id => SUPS.find(s => s.id === id))
    .filter((s): s is Suplemento => s !== undefined)

  const todoConfirmado = situacion.perfiles.every(
    p => (asignaciones[p.id] ?? []).length > 0,
  )

  return (
    <div className="flex flex-col gap-4 px-4 py-6 max-w-xl mx-auto pb-safe">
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
          Día {idxSituacion + 1}/{total}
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
        const ningunoActivo = seleccionados[0] === "ninguno"
        const selReal = seleccionados.filter(id => id !== "ninguno")
        const lleno = selReal.length >= situacion.maxPorPerfil

        return (
          <div
            key={perfil.id}
            className="rounded-2xl p-4 flex flex-col gap-3"
            style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
          >
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <p className="font-bold text-sm" style={{ color: "var(--nt-dark)" }}>
                  🧑 {perfil.nombre}
                </p>
                <span
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{ background: "var(--nt-abg)", color: "var(--nt-a-text)" }}
                >
                  {perfil.rol}
                </span>
              </div>
              <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                {perfil.contexto}
              </p>
            </div>

            <p className="text-xs font-medium" style={{ color: "var(--nt-soft)" }}>
              {ningunoActivo
                ? "Sin suplementos seleccionado"
                : `Elige hasta ${situacion.maxPorPerfil} suplementos${
                    selReal.length > 0 ? ` (${selReal.length}/${situacion.maxPorPerfil})` : ""
                  }:`}
            </p>

            <div className="flex flex-wrap gap-2">
              {/* Chips de suplementos */}
              {supsDisponibles.map(sup => {
                const yaSeleccionado = selReal.includes(sup.id)
                const desactivado = (lleno && !yaSeleccionado) || ningunoActivo
                return (
                  <button
                    key={sup.id}
                    onClick={() => onAsignar(perfil.id, sup.id)}
                    disabled={desactivado}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium transition-all"
                    style={{
                      background: yaSeleccionado ? "var(--nt-mid)" : "var(--nt-bg)",
                      color: yaSeleccionado ? "var(--nt-on-mid)" : "var(--nt-soft)",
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
                          ? "var(--nt-on-mid)"
                          : sup.l === "g"
                            ? "var(--nt-g)"
                            : "var(--nt-a)",
                      }}
                    />
                    {nombreCorto(sup)}
                  </button>
                )
              })}

              {/* Chips tentación */}
              {tentacionDisponibles.map(sup => {
                const yaSeleccionado = selReal.includes(sup.id)
                const desactivado = (lleno && !yaSeleccionado) || ningunoActivo
                return (
                  <button
                    key={sup.id}
                    onClick={() => onAsignar(perfil.id, sup.id)}
                    disabled={desactivado}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium transition-all"
                    style={{
                      background: yaSeleccionado ? "var(--nt-rbg)" : "var(--nt-bg)",
                      color: yaSeleccionado ? "var(--nt-r)" : "var(--nt-soft)",
                      border: yaSeleccionado
                        ? "1px dashed var(--nt-r)"
                        : "1px dashed var(--nt-line)",
                      opacity: desactivado ? 0.35 : 1,
                    }}
                  >
                    ⚠️ {nombreCorto(sup)}
                  </button>
                )
              })}

              {/* Botón Ninguno */}
              <button
                onClick={() => onNinguno(perfil.id)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium transition-all"
                style={{
                  background: ningunoActivo ? "var(--nt-soft)" : "var(--nt-bg)",
                  color: ningunoActivo ? "var(--nt-on-mid)" : "var(--nt-soft)",
                  border: ningunoActivo
                    ? "1px solid var(--nt-soft)"
                    : "1px solid var(--nt-line)",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: ningunoActivo ? "var(--nt-on-mid)" : "var(--nt-soft)" }}
                />
                Ninguno
              </button>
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
          color: todoConfirmado ? "var(--nt-on-mid)" : "var(--nt-soft)",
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
    <div className="flex flex-col gap-4 px-4 py-6 max-w-xl mx-auto pb-safe">
      {/* Resultado global de la situación */}
      <div
        className="rounded-2xl p-4 text-center"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <p className="text-xs font-medium mb-2" style={{ color: "var(--nt-soft)" }}>
          📍 Día {situacion.dia}
        </p>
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
        const supNombres = seleccionados.map(id => nombreSupONinguno(id))
        const idealesNombres = perfil.supIdeales.map(
          id => SUPS.find(s => s.id === id)?.n?.split("(")[0].trim() ?? id,
        )
        const rojosSeleccionados = seleccionados.filter(id => {
          if (id === "ninguno") return false
          const sup = SUPS.find(s => s.id === id)
          return sup?.l === "r"
        })
        const primerIdeal =
          perfil.supIdeales.length > 0 ? SUPS.find(s => s.id === perfil.supIdeales[0]) : undefined

        return (
          <div
            key={perfil.id}
            className="rounded-2xl p-4 flex flex-col gap-1"
            style={{ background: c.bg, border: `1px solid ${c.border}` }}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span>{emojiPuntos(pts)}</span>
              <p className="font-bold text-sm" style={{ color: c.text }}>
                {perfil.nombre}
              </p>
              <span
                className="text-xs px-2 py-0.5 rounded-full ml-auto"
                style={{ background: "var(--nt-abg)", color: "var(--nt-a-text)" }}
              >
                {perfil.rol}
              </span>
            </div>

            <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
              Asignaste: {supNombres.length > 0 ? supNombres.join(", ") : "—"}
            </p>

            {perfil.ningunoCorrecto ? (
              pts === 100 ? (
                <p className="text-xs" style={{ color: c.text }}>
                  ✓{" "}
                  {perfil.explicacionNinguno ??
                    "Correcto: esta persona no necesitaba suplementos."}
                </p>
              ) : (
                <p className="text-xs" style={{ color: c.text }}>
                  ✗{" "}
                  {perfil.explicacionNinguno ??
                    "Esta persona no necesitaba ningún suplemento."}
                </p>
              )
            ) : (
              <>
                {rojosSeleccionados.map(id => {
                  const sup = SUPS.find(s => s.id === id)
                  if (!sup) return null
                  return (
                    <p key={id} className="text-xs" style={{ color: "var(--nt-r)" }}>
                      ⚠️ {nombreCorto(sup)}: {sup.nm ?? "No recomendado."}
                      {sup.f ? ` Alternativa: ${sup.f}.` : ""}
                    </p>
                  )
                })}
                {pts < 100 && primerIdeal ? (
                  <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    Lo ideal: {primerIdeal.n.split("(")[0].trim()}
                    {primerIdeal.nm ? ` — ${primerIdeal.nm}` : ""}
                    {primerIdeal.f ? ` Alternativa: ${primerIdeal.f}` : ""}
                  </p>
                ) : (
                  pts < 100 &&
                  idealesNombres.length > 0 && (
                    <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                      Ideales: {idealesNombres.join(", ")}
                    </p>
                  )
                )}
              </>
            )}
          </div>
        )
      })}

      <button
        onClick={onSiguiente}
        className="w-full py-3 rounded-2xl font-bold text-nt-on-mid"
        style={{ background: "var(--nt-mid)" }}
      >
        {esUltimo ? "Ver resultado final" : "Siguiente día →"}
      </button>
    </div>
  )
}

function PantallaFinal({
  xpGanado,
  avisoXP,
  puntuacionMedia,
  historial,
  onReiniciar,
}: {
  xpGanado: number
  avisoXP: string | null
  puntuacionMedia: number
  historial: EntradaHistorial[]
  onReiniciar: () => void
}) {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 max-w-xl mx-auto pb-safe">
      {/* XP y media */}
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
          Media semanal del equipo:{" "}
          <strong style={{ color: "var(--nt-dark)" }}>{puntuacionMedia}%</strong>
        </p>
      </div>

      {/* Marcador de los 7 días */}
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold" style={{ color: "var(--nt-dark)" }}>
          Resumen de la semana
        </p>
        {SITUACIONES_COOP.map((situacion, idx) => {
          const entrada = historial[idx]
          if (!entrada) return null
          const pts = entrada.puntuacion
          const c = colorPerfil(pts)

          return (
            <div
              key={situacion.id}
              className="rounded-2xl p-3 flex flex-col gap-2"
              style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
            >
              {/* Cabecera del día */}
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold" style={{ color: "var(--nt-mid)" }}>
                  Día {situacion.dia}
                </p>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: c.bg,
                    color: c.text,
                    border: `1px solid ${c.border}`,
                  }}
                >
                  {pts}%
                </span>
              </div>

              {/* Filas por deportista */}
              {situacion.perfiles.map(perfil => {
                const seleccionados = entrada.asignaciones[perfil.id] ?? []
                const perfilPts = puntuarPerfil(seleccionados, perfil)
                const supNombres = seleccionados.map(id => nombreSupONinguno(id))

                return (
                  <div
                    key={perfil.id}
                    className="flex items-center gap-1.5 text-xs flex-wrap"
                    style={{ color: "var(--nt-soft)" }}
                  >
                    <span className="flex-shrink-0">{emojiPuntos(perfilPts)}</span>
                    <span
                      className="font-medium flex-shrink-0"
                      style={{ color: "var(--nt-dark)" }}
                    >
                      {perfil.nombre.split("·")[0].trim()}
                    </span>
                    <span
                      className="px-1.5 py-0.5 rounded-full text-xs flex-shrink-0"
                      style={{ background: "var(--nt-abg)", color: "var(--nt-a-text)" }}
                    >
                      {perfil.rol}
                    </span>
                    <span className="ml-auto text-right">
                      {supNombres.length > 0 ? supNombres.join(", ") : "—"}
                    </span>
                  </div>
                )
              })}
            </div>
          )
        })}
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
  const [historial, setHistorial] = useState<EntradaHistorial[]>([])
  const [xpGanado, setXpGanado] = useState(0)
  const [avisoXP, setAvisoXP] = useState<string | null>(null)

  const total = SITUACIONES_COOP.length
  const situacionActual = SITUACIONES_COOP[idxSituacion]

  function asignar(perfilId: string, supId: string) {
    setAsignaciones(prev => {
      const actual = prev[perfilId] ?? []
      const selReal = actual.filter(id => id !== "ninguno")

      if (selReal.includes(supId)) {
        return { ...prev, [perfilId]: selReal.filter(id => id !== supId) }
      }
      if (selReal.length >= situacionActual.maxPorPerfil) return prev
      const esTentacion = (situacionActual.suplementosTentacion ?? []).includes(supId)
      if (!esTentacion && !validarAsignacion([supId], SUPS)) return prev
      return { ...prev, [perfilId]: [...selReal, supId] }
    })
  }

  function asignarNinguno(perfilId: string) {
    setAsignaciones(prev => {
      const actual = prev[perfilId] ?? []
      const yaEsNinguno = actual[0] === "ninguno"
      return { ...prev, [perfilId]: yaEsNinguno ? [] : ["ninguno"] }
    })
  }

  async function confirmar() {
    const puntuacion = puntuarCoop(asignaciones, situacionActual)
    const nuevoHistorial = [...historial, { asignaciones, puntuacion }]
    setHistorial(nuevoHistorial)

    if (idxSituacion === total - 1) {
      const media = Math.round(
        nuevoHistorial.reduce((a, e) => a + e.puntuacion, 0) / nuevoHistorial.length,
      )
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
    setHistorial([])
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
        onNinguno={asignarNinguno}
        onConfirmar={confirmar}
      />
    )
  }

  if (estado === "result") {
    const puntuacion = historial[historial.length - 1]?.puntuacion ?? 0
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
    historial.length > 0
      ? Math.round(historial.reduce((a, e) => a + e.puntuacion, 0) / historial.length)
      : 0

  return (
    <PantallaFinal
      xpGanado={xpGanado}
      avisoXP={avisoXP}
      puntuacionMedia={media}
      historial={historial}
      onReiniciar={reiniciar}
    />
  )
}
