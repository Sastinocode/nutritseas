import type { SituacionCoop, PerfilCoop } from "@/data/juegos/coop-suple"
import type { Suplemento } from "@/data/suplementos"

export function validarAsignacion(supIds: string[], sups: Suplemento[]): boolean {
  return supIds.every(id => {
    if (id === "ninguno") return true
    const sup = sups.find(s => s.id === id)
    return sup !== undefined && sup.l !== "r"
  })
}

export function puntuarPerfil(supIds: string[], perfil: PerfilCoop): number {
  const esNinguno =
    supIds.length === 0 || (supIds.length === 1 && supIds[0] === "ninguno")

  if (perfil.ningunoCorrecto) {
    return esNinguno ? 100 : 0
  }

  if (esNinguno) return 0

  const ids = supIds.filter(id => id !== "ninguno")
  const tieneIdeal = ids.some(id => perfil.supIdeales.includes(id))
  const tieneAceptable = ids.some(id => perfil.supAceptables.includes(id))
  if (tieneIdeal) return 100
  if (tieneAceptable) return 50
  return 0
}

export function puntuarCoop(
  asignaciones: Record<string, string[]>,
  situacion: SituacionCoop
): number {
  if (situacion.perfiles.length === 0) return 0
  const total = situacion.perfiles.reduce((acc, perfil) => {
    const supIds = asignaciones[perfil.id] ?? []
    return acc + puntuarPerfil(supIds, perfil)
  }, 0)
  return Math.round(total / situacion.perfiles.length)
}

export function calcularXpCoop(puntuacion: number): number {
  const clamped = Math.max(0, Math.min(100, puntuacion))
  return Math.round(10 + (clamped / 100) * 25)
}
