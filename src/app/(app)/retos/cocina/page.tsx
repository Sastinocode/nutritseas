"use client"
export const dynamic = "force-dynamic"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { ESCENARIOS_COCINA } from "@/data/juegos/cocina"
import { puntuarCocina, calcularXpCocina, obtenerFeedbackCocina } from "@/lib/juegos/cocina"
import type { EscenarioCocina, OpcionCocina } from "@/data/juegos/cocina"

type Estado = "idle" | "playing" | "result" | "finished"

const MOMENTO_LABEL: Record<string, string> = {
  pre: "Antes del entreno",
  intra: "Durante el entreno",
  post: "Después del entreno",
}

const TIPO_LABEL: Record<string, string> = {
  resistencia: "Resistencia",
  fuerza: "Fuerza",
  mixto: "Mixto",
}

function colorPuntos(puntos: 0 | 5 | 10) {
  if (puntos === 10) return { bg: "var(--nt-gbg)", border: "var(--nt-g)", text: "var(--nt-g)" }
  if (puntos === 5) return { bg: "var(--nt-abg)", border: "var(--nt-a)", text: "var(--nt-a-text)" }
  return { bg: "var(--nt-rbg)", border: "var(--nt-r)", text: "var(--nt-r)" }
}

// ─── Pantalla intro ───────────────────────────────────────────────────────────

function PantallaIntro({ onIniciar }: { onIniciar: () => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--nt-dark)" }}>
          🍳 Cocina en contexto
        </h1>
        <p className="text-sm mt-2" style={{ color: "var(--nt-soft)" }}>
          Monta la comida ideal para cada escenario deportivo de tu zona. Elige bien y gana hasta 30 XP.
        </p>
      </div>

      <div
        className="rounded-2xl p-5 space-y-3"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <div className="flex justify-between text-sm">
          <span style={{ color: "var(--nt-soft)" }}>Escenarios</span>
          <span className="font-bold" style={{ color: "var(--nt-mid)" }}>
            {ESCENARIOS_COCINA.length}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: "var(--nt-soft)" }}>XP por escenario</span>
          <span className="font-bold" style={{ color: "var(--nt-mid)" }}>+10 → +30</span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: "var(--nt-soft)" }}>Primer uso del día</span>
          <span className="font-bold" style={{ color: "var(--nt-mid)" }}>XP garantizado</span>
        </div>
      </div>

      <div
        className="rounded-xl p-4 text-xs"
        style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
      >
        Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
      </div>

      <button
        onClick={onIniciar}
        className="w-full py-4 rounded-2xl font-bold text-base"
        style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
      >
        Empezar 🍳
      </button>
    </div>
  )
}

// ─── Pantalla de selección ────────────────────────────────────────────────────

function PantallaJuego({
  escenario,
  idxEscenario,
  total,
  seleccion,
  onToggle,
  onConfirmar,
}: {
  escenario: EscenarioCocina
  idxEscenario: number
  total: number
  seleccion: string[]
  onToggle: (id: string) => void
  onConfirmar: () => void
}) {
  const listo = seleccion.length === escenario.numSelecciones

  return (
    <div className="space-y-5">
      {/* Cabecera de progreso */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1 flex-1">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className="flex-1 h-1.5 rounded-full"
              style={{ background: i < idxEscenario ? "var(--nt-mid)" : "var(--nt-line)" }}
            />
          ))}
        </div>
        <span className="text-xs shrink-0" style={{ color: "var(--nt-soft)" }}>
          {idxEscenario + 1}/{total}
        </span>
      </div>

      {/* Contexto del escenario */}
      <div
        className="rounded-2xl p-4 space-y-1"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <p className="text-xs font-semibold" style={{ color: "var(--nt-mid)" }}>
          📍 {escenario.lugar}
        </p>
        <p className="text-sm font-bold leading-snug" style={{ color: "var(--nt-dark)" }}>
          {escenario.actividad}
        </p>
        <div className="flex gap-2 mt-1 flex-wrap">
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
          >
            {TIPO_LABEL[escenario.tipoActividad]}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
          >
            {MOMENTO_LABEL[escenario.momentoComida]}
          </span>
        </div>
      </div>

      {/* Instrucción */}
      <div>
        <p className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>
          {escenario.descripcion}
        </p>
        <p className="text-xs mt-1" style={{ color: "var(--nt-soft)" }}>
          Elige {escenario.numSelecciones} opciones · {seleccion.length}/{escenario.numSelecciones} seleccionadas
        </p>
      </div>

      {/* Opciones */}
      <div className="space-y-2">
        {escenario.opciones.map((op) => {
          const seleccionado = seleccion.includes(op.id)
          return (
            <button
              key={op.id}
              onClick={() => onToggle(op.id)}
              disabled={!seleccionado && seleccion.length >= escenario.numSelecciones}
              className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={{
                background: seleccionado ? "var(--nt-abg)" : "var(--nt-card)",
                border: `1.5px solid ${seleccionado ? "var(--nt-mid)" : "var(--nt-line)"}`,
                color: seleccionado ? "var(--nt-mid)" : "var(--nt-dark)",
                opacity: !seleccionado && seleccion.length >= escenario.numSelecciones ? 0.4 : 1,
              }}
            >
              <span className="text-lg mr-2">{op.emoji}</span>
              {op.nombre}
              {seleccionado && (
                <span className="float-right text-base">✓</span>
              )}
            </button>
          )
        })}
      </div>

      <button
        onClick={onConfirmar}
        disabled={!listo}
        className="w-full py-3 rounded-xl font-semibold text-sm"
        style={{
          background: listo ? "var(--nt-mid)" : "var(--nt-line)",
          color: listo ? "var(--nt-on-mid)" : "var(--nt-soft)",
        }}
      >
        Confirmar selección
      </button>
    </div>
  )
}

// ─── Pantalla de resultado por escenario ─────────────────────────────────────

function PantallaResultadoEscenario({
  escenario,
  feedback,
  puntuacion,
  esUltimo,
  onSiguiente,
}: {
  escenario: EscenarioCocina
  feedback: OpcionCocina[]
  puntuacion: number
  esUltimo: boolean
  onSiguiente: () => void
}) {
  const emoji =
    puntuacion === 100 ? "🏆" : puntuacion >= 60 ? "🎯" : "📚"

  return (
    <div className="space-y-5">
      {/* Puntuación del escenario */}
      <div
        className="rounded-2xl p-5 text-center space-y-2"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <div className="text-4xl">{emoji}</div>
        <p className="font-bold" style={{ color: "var(--nt-dark)" }}>
          📍 {escenario.lugar}
        </p>
        <p className="text-3xl font-black" style={{ color: "var(--nt-mid)" }}>
          {puntuacion}%
        </p>
        <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
          {puntuacion === 100
            ? "¡Elección perfecta!"
            : puntuacion >= 60
            ? "Buena elección, siempre se puede mejorar."
            : "Hay margen de mejora. ¡Aprende del resultado!"}
        </p>
      </div>

      {/* Feedback de cada opción elegida */}
      <div className="space-y-3">
        <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
          Qué elegiste:
        </p>
        {feedback.map((op) => {
          const c = colorPuntos(op.puntos)
          return (
            <div
              key={op.id}
              className="rounded-xl p-4 space-y-1"
              style={{ background: c.bg, border: `1px solid ${c.border}` }}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{op.emoji}</span>
                <span className="font-semibold text-sm" style={{ color: c.text }}>
                  {op.nombre}
                </span>
                <span className="ml-auto text-xs font-bold" style={{ color: c.text }}>
                  {op.puntos === 10 ? "✓ Ideal" : op.puntos === 5 ? "~ Aceptable" : "✗ Evitar"}
                </span>
              </div>
              <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                {op.razon}
              </p>
            </div>
          )
        })}
      </div>

      <button
        onClick={onSiguiente}
        className="w-full py-3 rounded-xl font-semibold text-sm"
        style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
      >
        {esUltimo ? "Ver resultado final →" : "Siguiente escenario →"}
      </button>
    </div>
  )
}

// ─── Pantalla final ───────────────────────────────────────────────────────────

function PantallaFinal({
  xpGanado,
  avisoXP,
  puntuacionMedia,
  onReiniciar,
}: {
  xpGanado: number
  avisoXP?: string
  puntuacionMedia: number
  onReiniciar: () => void
}) {
  const emoji = puntuacionMedia === 100 ? "🏆" : puntuacionMedia >= 70 ? "🎯" : "📚"
  return (
    <div className="text-center space-y-6">
      <div className="text-6xl">{emoji}</div>
      <div>
        <h2 className="text-2xl font-bold" style={{ color: "var(--nt-dark)" }}>
          {puntuacionMedia >= 80 ? "¡Gran chef deportivo!" : puntuacionMedia >= 50 ? "Buen trabajo" : "Sigue aprendiendo"}
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--nt-soft)" }}>
          Media de acierto: {Math.round(puntuacionMedia)}%
        </p>
      </div>

      <div
        className="rounded-2xl p-6 space-y-2"
        style={{ background: "var(--nt-abg)", border: "1px solid var(--nt-a)" }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--nt-soft)" }}>
          XP ganado hoy
        </p>
        <p className="text-4xl font-black" style={{ color: "var(--nt-mid)" }}>
          +{xpGanado}
        </p>
        {avisoXP && (
          <p className="text-xs mt-1" style={{ color: "var(--nt-soft)" }}>
            ℹ️ {avisoXP}
          </p>
        )}
      </div>

      <div
        className="rounded-xl p-4 text-xs text-left"
        style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
      >
        Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
      </div>

      <button
        onClick={onReiniciar}
        className="w-full py-3 rounded-xl font-semibold text-sm"
        style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
      >
        Volver a jugar
      </button>
    </div>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function CocinaPage() {
  const [estado, setEstado] = useState<Estado>("idle")
  const [idxEscenario, setIdxEscenario] = useState(0)
  const [seleccion, setSeleccion] = useState<string[]>([])
  const [feedback, setFeedback] = useState<OpcionCocina[]>([])
  const [puntuacionActual, setPuntuacionActual] = useState(0)
  const [puntuaciones, setPuntuaciones] = useState<number[]>([])
  const [xpGanado, setXpGanado] = useState(0)
  const [avisoXP, setAvisoXP] = useState<string | undefined>()

  const supabase = createClient()
  const escenario = ESCENARIOS_COCINA[idxEscenario]
  const esUltimo = idxEscenario === ESCENARIOS_COCINA.length - 1

  const iniciar = () => {
    setIdxEscenario(0)
    setSeleccion([])
    setFeedback([])
    setPuntuacionActual(0)
    setPuntuaciones([])
    setXpGanado(0)
    setAvisoXP(undefined)
    setEstado("playing")
  }

  const toggleOpcion = (id: string) => {
    setSeleccion((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < escenario.numSelecciones
        ? [...prev, id]
        : prev
    )
  }

  const confirmar = () => {
    const pct = puntuarCocina(seleccion, escenario)
    const fb = obtenerFeedbackCocina(seleccion, escenario)
    setPuntuacionActual(pct)
    setFeedback(fb)
    setPuntuaciones((prev) => [...prev, pct])
    setEstado("result")
  }

  const siguiente = async () => {
    if (esUltimo) {
      // Calcular XP total y guardar
      const todasPuntuaciones = [...puntuaciones]
      const media = todasPuntuaciones.reduce((a, b) => a + b, 0) / todasPuntuaciones.length
      const xp = calcularXpCocina(media)
      setXpGanado(xp)
      setEstado("finished")

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: result } = await supabase.rpc("fn_sumar_xp", {
        p_xp: xp,
        p_fuente: "cocina",
      })
      if (result?.ok === false) setAvisoXP(result.msg as string)
    } else {
      setIdxEscenario((i) => i + 1)
      setSeleccion([])
      setFeedback([])
      setPuntuacionActual(0)
      setEstado("playing")
    }
  }

  const mediaPuntuaciones =
    puntuaciones.length > 0
      ? puntuaciones.reduce((a, b) => a + b, 0) / puntuaciones.length
      : 0

  return (
    <div className="px-4 py-6 max-w-xl mx-auto pb-safe">
      {estado === "idle" && <PantallaIntro onIniciar={iniciar} />}

      {estado === "playing" && (
        <PantallaJuego
          escenario={escenario}
          idxEscenario={idxEscenario}
          total={ESCENARIOS_COCINA.length}
          seleccion={seleccion}
          onToggle={toggleOpcion}
          onConfirmar={confirmar}
        />
      )}

      {estado === "result" && (
        <PantallaResultadoEscenario
          escenario={escenario}
          feedback={feedback}
          puntuacion={puntuacionActual}
          esUltimo={esUltimo}
          onSiguiente={siguiente}
        />
      )}

      {estado === "finished" && (
        <PantallaFinal
          xpGanado={xpGanado}
          avisoXP={avisoXP}
          puntuacionMedia={mediaPuntuaciones}
          onReiniciar={iniciar}
        />
      )}
    </div>
  )
}
