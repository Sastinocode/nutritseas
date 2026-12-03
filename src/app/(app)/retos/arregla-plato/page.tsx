"use client"
export const dynamic = "force-dynamic"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { ESCENARIOS_ARREGLA } from "@/data/juegos/arregla-plato"
import {
  detectarErrores,
  puntuarArregla,
  calcularXpArregla,
  obtenerFeedbackArregla,
} from "@/lib/juegos/arregla-plato"
import type { EscenarioArregla, OpcionMejora } from "@/data/juegos/arregla-plato"

type Estado = "idle" | "playing" | "result" | "finished"

function colorMejora(puntos: 0 | 10) {
  if (puntos === 10) return { bg: "var(--nt-gbg)", border: "var(--nt-g)", text: "var(--nt-g)" }
  return { bg: "var(--nt-rbg)", border: "var(--nt-r)", text: "var(--nt-r)" }
}

// ─── Pantalla intro ───────────────────────────────────────────────────────────

function PantallaIntro({ onIniciar }: { onIniciar: () => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--nt-dark)" }}>
          🍽️ Arregla el plato
        </h1>
        <p className="text-sm mt-2" style={{ color: "var(--nt-soft)" }}>
          Un plato ya preparado tiene errores nutricionales. Detecta cuál es cada fallo y elige la mejor alternativa.
        </p>
      </div>

      <div
        className="rounded-2xl p-5 space-y-3"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <div className="flex justify-between text-sm">
          <span style={{ color: "var(--nt-soft)" }}>Escenarios</span>
          <span className="font-bold" style={{ color: "var(--nt-mid)" }}>
            {ESCENARIOS_ARREGLA.length}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: "var(--nt-soft)" }}>XP por reto</span>
          <span className="font-bold" style={{ color: "var(--nt-mid)" }}>+10 → +20</span>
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
        Empezar 🍽️
      </button>
    </div>
  )
}

// ─── Pantalla de juego ────────────────────────────────────────────────────────

function PantallaJuego({
  escenario,
  idxEscenario,
  total,
  correcciones,
  onCorreccion,
  onConfirmar,
}: {
  escenario: EscenarioArregla
  idxEscenario: number
  total: number
  correcciones: Record<string, string>
  onCorreccion: (idOrigen: string, idOpcion: string) => void
  onConfirmar: () => void
}) {
  const errores = detectarErrores(escenario)
  const listo = errores.every((id) => correcciones[id])

  return (
    <div className="space-y-5">
      {/* Barra de progreso */}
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

      {/* Contexto */}
      <div
        className="rounded-2xl p-4 space-y-1"
        style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
      >
        <p className="text-xs font-semibold" style={{ color: "var(--nt-mid)" }}>
          📍 {escenario.lugar}
        </p>
        <p className="text-sm leading-snug" style={{ color: "var(--nt-dark)" }}>
          {escenario.contexto}
        </p>
      </div>

      {/* Plato + selectores de corrección */}
      <div className="space-y-3">
        <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
          El plato que tienes:
        </p>
        {escenario.platoCon.map((item) => {
          if (!item.esError) {
            return (
              <div
                key={item.id}
                className="rounded-xl px-4 py-3 flex items-center gap-3"
                style={{ background: "var(--nt-gbg)", border: "1px solid var(--nt-g)" }}
              >
                <span className="text-xl">{item.emoji}</span>
                <span className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>
                  {item.nombre}
                </span>
                <span className="ml-auto text-xs font-bold" style={{ color: "var(--nt-g)" }}>
                  ✓ OK
                </span>
              </div>
            )
          }

          const mejora = escenario.mejoras.find((m) => m.idOrigen === item.id)
          const seleccionado = correcciones[item.id]
          return (
            <div key={item.id} className="space-y-2">
              {/* Item erróneo */}
              <div
                className="rounded-xl px-4 py-3"
                style={{ background: "var(--nt-rbg)", border: "1px solid var(--nt-r)" }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{item.emoji}</span>
                  <span className="text-sm font-medium" style={{ color: "var(--nt-r)" }}>
                    {item.nombre}
                  </span>
                  <span className="ml-auto text-xs font-bold" style={{ color: "var(--nt-r)" }}>
                    ✗ Error
                  </span>
                </div>
                <p className="text-xs mt-2" style={{ color: "var(--nt-soft)" }}>
                  {item.motivoError}
                </p>
              </div>

              {/* Selector de mejora */}
              {mejora && (
                <div className="pl-3 space-y-1.5">
                  <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    ¿Con qué lo sustituirías?
                  </p>
                  {mejora.opciones.map((op) => (
                    <button
                      key={op.id}
                      onClick={() => onCorreccion(item.id, op.id)}
                      className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
                      style={{
                        background: seleccionado === op.id ? "var(--nt-abg)" : "var(--nt-card)",
                        border: `1.5px solid ${seleccionado === op.id ? "var(--nt-mid)" : "var(--nt-line)"}`,
                        color: seleccionado === op.id ? "var(--nt-mid)" : "var(--nt-dark)",
                      }}
                    >
                      <span className="text-base mr-2">{op.emoji}</span>
                      {op.nombre}
                      {seleccionado === op.id && <span className="float-right">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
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
        Ver resultado
      </button>
    </div>
  )
}

// ─── Pantalla de resultado por escenario ─────────────────────────────────────

function PantallaResultado({
  escenario,
  feedback,
  puntuacion,
  esUltimo,
  onSiguiente,
}: {
  escenario: EscenarioArregla
  feedback: Array<{ idOrigen: string; opcionElegida: OpcionMejora }>
  puntuacion: number
  esUltimo: boolean
  onSiguiente: () => void
}) {
  const emoji = puntuacion === 100 ? "🏆" : puntuacion >= 50 ? "🎯" : "📚"

  return (
    <div className="space-y-5">
      {/* Puntuación */}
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
            ? "¡Plato arreglado a la perfección!"
            : puntuacion >= 50
            ? "Bien, aunque algún cambio era mejor."
            : "Hay errores que mejorar. ¡Aprende del resultado!"}
        </p>
      </div>

      {/* Feedback de cada corrección */}
      <div className="space-y-3">
        <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
          Tus sustituciones:
        </p>
        {feedback.map(({ idOrigen, opcionElegida }) => {
          const itemOriginal = escenario.platoCon.find((i) => i.id === idOrigen)
          const c = colorMejora(opcionElegida.puntos)
          return (
            <div
              key={idOrigen}
              className="rounded-xl p-4 space-y-2"
              style={{ background: c.bg, border: `1px solid ${c.border}` }}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm line-through" style={{ color: "var(--nt-soft)" }}>
                  {itemOriginal?.emoji} {itemOriginal?.nombre}
                </span>
                <span style={{ color: "var(--nt-soft)" }}>→</span>
                <span className="text-sm font-semibold" style={{ color: c.text }}>
                  {opcionElegida.emoji} {opcionElegida.nombre}
                </span>
                <span className="text-xs font-bold" style={{ color: c.text }}>
                  {opcionElegida.puntos === 10 ? "✓ Excelente cambio" : "✗ No era la mejor opción"}
                </span>
              </div>
              <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                {opcionElegida.razon}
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
          {puntuacionMedia >= 80
            ? "¡Gran nutricionista!"
            : puntuacionMedia >= 50
            ? "Buen trabajo"
            : "Sigue aprendiendo"}
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--nt-soft)" }}>
          Media de acierto: {Math.round(puntuacionMedia)}%
        </p>
      </div>

      <div
        className="rounded-2xl p-6 space-y-2"
        style={{ background: "var(--nt-abg)", border: "1px solid var(--nt-a)" }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: "var(--nt-soft)" }}
        >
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

export default function ArreglaPage() {
  const [estado, setEstado] = useState<Estado>("idle")
  const [idxEscenario, setIdxEscenario] = useState(0)
  const [correcciones, setCorrecciones] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<
    Array<{ idOrigen: string; opcionElegida: OpcionMejora }>
  >([])
  const [puntuacionActual, setPuntuacionActual] = useState(0)
  const [puntuaciones, setPuntuaciones] = useState<number[]>([])
  const [xpGanado, setXpGanado] = useState(0)
  const [avisoXP, setAvisoXP] = useState<string | undefined>()

  const supabase = createClient()
  const escenario = ESCENARIOS_ARREGLA[idxEscenario]
  const esUltimo = idxEscenario === ESCENARIOS_ARREGLA.length - 1

  const iniciar = () => {
    setIdxEscenario(0)
    setCorrecciones({})
    setFeedback([])
    setPuntuacionActual(0)
    setPuntuaciones([])
    setXpGanado(0)
    setAvisoXP(undefined)
    setEstado("playing")
  }

  const registrarCorreccion = (idOrigen: string, idOpcion: string) => {
    setCorrecciones((prev) => ({ ...prev, [idOrigen]: idOpcion }))
  }

  const confirmar = () => {
    const pct = puntuarArregla(correcciones, escenario)
    const fb = obtenerFeedbackArregla(correcciones, escenario)
    setPuntuacionActual(pct)
    setFeedback(fb)
    setPuntuaciones((prev) => [...prev, pct])
    setEstado("result")
  }

  const siguiente = async () => {
    if (esUltimo) {
      const todasPuntuaciones = [...puntuaciones]
      const media =
        todasPuntuaciones.reduce((a, b) => a + b, 0) / todasPuntuaciones.length
      const xp = calcularXpArregla(media)
      setXpGanado(xp)
      setEstado("finished")

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data: result } = await supabase.rpc("fn_sumar_xp", {
        p_xp: xp,
        p_fuente: "arregla_plato",
      })
      if (result?.ok === false) setAvisoXP(result.msg as string)
    } else {
      setIdxEscenario((i) => i + 1)
      setCorrecciones({})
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
          total={ESCENARIOS_ARREGLA.length}
          correcciones={correcciones}
          onCorreccion={registrarCorreccion}
          onConfirmar={confirmar}
        />
      )}

      {estado === "result" && (
        <PantallaResultado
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
