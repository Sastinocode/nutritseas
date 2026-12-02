import type { EscenarioCocina, OpcionCocina } from "@/data/juegos/cocina"

export function puntuarCocina(seleccion: string[], escenario: EscenarioCocina): number {
  if (seleccion.length === 0) return 0
  const puntosMax = escenario.numSelecciones * 10
  const puntosObtenidos = seleccion.reduce((acc, id) => {
    const opcion = escenario.opciones.find(o => o.id === id)
    return acc + (opcion?.puntos ?? 0)
  }, 0)
  return Math.round((puntosObtenidos / puntosMax) * 100)
}

export function calcularXpCocina(puntuacion: number): number {
  const clamped = Math.max(0, Math.min(100, puntuacion))
  return Math.round(10 + (clamped / 100) * 20)
}

export function obtenerFeedbackCocina(seleccion: string[], escenario: EscenarioCocina): OpcionCocina[] {
  return seleccion
    .map(id => escenario.opciones.find(o => o.id === id))
    .filter((o): o is OpcionCocina => o !== undefined)
}
