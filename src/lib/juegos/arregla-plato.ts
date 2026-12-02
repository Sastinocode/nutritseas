import type { EscenarioArregla, OpcionMejora } from "@/data/juegos/arregla-plato"

export function detectarErrores(escenario: EscenarioArregla): string[] {
  return escenario.platoCon.filter(item => item.esError).map(item => item.id)
}

export function puntuarArregla(
  correcciones: Record<string, string>,
  escenario: EscenarioArregla
): number {
  const errores = detectarErrores(escenario)
  if (errores.length === 0) return 100
  let correctas = 0
  for (const idOrigen of errores) {
    const idElegida = correcciones[idOrigen]
    if (!idElegida) continue
    const mejora = escenario.mejoras.find(m => m.idOrigen === idOrigen)
    if (!mejora) continue
    const opcion = mejora.opciones.find(o => o.id === idElegida)
    if (opcion?.puntos === 10) correctas++
  }
  return Math.round((correctas / errores.length) * 100)
}

export function calcularXpArregla(puntuacion: number): number {
  const clamped = Math.max(0, Math.min(100, puntuacion))
  return Math.round(10 + (clamped / 100) * 10)
}

export function obtenerFeedbackArregla(
  correcciones: Record<string, string>,
  escenario: EscenarioArregla
): Array<{ idOrigen: string; opcionElegida: OpcionMejora }> {
  return escenario.mejoras
    .map(mejora => {
      const idElegida = correcciones[mejora.idOrigen]
      if (!idElegida) return null
      const opcionElegida = mejora.opciones.find(o => o.id === idElegida)
      if (!opcionElegida) return null
      return { idOrigen: mejora.idOrigen, opcionElegida }
    })
    .filter((x): x is { idOrigen: string; opcionElegida: OpcionMejora } => x !== null)
}
