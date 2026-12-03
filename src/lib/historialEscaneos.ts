import type { Escaneo } from "./escaneos"

export type GrupoFecha = "hoy" | "semana" | "antes"
export type OrdenHistorial = "reciente" | "nombre" | "nutriscore"
export type LetraNS = "a" | "b" | "c" | "d" | "e"

export interface FiltrosHistorial {
  texto: string
  soloFavoritos: boolean
  nutriScores: LetraNS[]
  ultimos7: boolean
}

export const FILTROS_VACIOS: FiltrosHistorial = {
  texto: "",
  soloFavoritos: false,
  nutriScores: [],
  ultimos7: false,
}

export const TITULO_GRUPO: Record<GrupoFecha, string> = {
  hoy: "Hoy",
  semana: "Esta semana",
  antes: "Antes",
}

const DIA_MS = 24 * 60 * 60 * 1000

function inicioDia(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

// "Esta semana" = los 6 días anteriores a hoy (mismo criterio que el filtro "últimos 7 días").
export function grupoFecha(iso: string, ahora: Date): GrupoFecha {
  const t = Date.parse(iso)
  const hoy = inicioDia(ahora)
  if (t >= hoy) return "hoy"
  if (t >= hoy - 6 * DIA_MS) return "semana"
  return "antes"
}

export function hayFiltros(f: FiltrosHistorial): boolean {
  return f.texto.trim() !== "" || f.soloFavoritos || f.nutriScores.length > 0 || f.ultimos7
}

export function normalizar(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim()
}

export function filtrarEscaneos(lista: Escaneo[], f: FiltrosHistorial, ahora: Date): Escaneo[] {
  const q = normalizar(f.texto)
  const limite7 = inicioDia(ahora) - 6 * DIA_MS
  return lista.filter(e => {
    if (q && !normalizar(`${e.nombre} ${e.marca}`).includes(q)) return false
    if (f.soloFavoritos && !e.favorito) return false
    if (f.nutriScores.length > 0) {
      const ns = e.datos?.nutriScore
      if (!ns || !f.nutriScores.includes(ns)) return false
    }
    if (f.ultimos7 && Date.parse(e.ultimo_escaneo) < limite7) return false
    return true
  })
}

const recienteDesc = (a: Escaneo, b: Escaneo) => Date.parse(b.ultimo_escaneo) - Date.parse(a.ultimo_escaneo)

export function ordenarEscaneos(lista: Escaneo[], orden: OrdenHistorial): Escaneo[] {
  const copia = [...lista]
  if (orden === "nombre") {
    return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }) || recienteDesc(a, b))
  }
  if (orden === "nutriscore") {
    // A primero; los productos sin Nutri-Score, al final.
    const rango = (e: Escaneo) => (e.datos?.nutriScore ? "abcde".indexOf(e.datos.nutriScore) : 99)
    return copia.sort((a, b) => rango(a) - rango(b) || recienteDesc(a, b))
  }
  return copia.sort(recienteDesc)
}

export function agruparPorFecha(
  lista: Escaneo[],
  ahora: Date,
): { grupo: GrupoFecha; titulo: string; items: Escaneo[] }[] {
  const grupos: GrupoFecha[] = ["hoy", "semana", "antes"]
  return grupos
    .map(g => ({ grupo: g, titulo: TITULO_GRUPO[g], items: lista.filter(e => grupoFecha(e.ultimo_escaneo, ahora) === g) }))
    .filter(g => g.items.length > 0)
}

export function textoNutriScore(ns: LetraNS | null | undefined): string {
  return ns ? `Nutri-Score ${ns.toUpperCase()}` : "Sin Nutri-Score"
}

export function colorNutriScore(ns: LetraNS | null | undefined): "g" | "a" | "r" | "soft" {
  if (ns === "a" || ns === "b") return "g"
  if (ns === "c") return "a"
  if (ns === "d" || ns === "e") return "r"
  return "soft"
}

export function fechaCorta(iso: string, ahora: Date): string {
  const d = new Date(iso)
  const hora = d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })
  const hoy = inicioDia(ahora)
  const t = d.getTime()
  if (t >= hoy) return `Hoy, ${hora}`
  if (t >= hoy - DIA_MS) return `Ayer, ${hora}`
  if (t >= hoy - 6 * DIA_MS) return d.toLocaleDateString("es-ES", { weekday: "long" })
  return d.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    ...(d.getFullYear() !== ahora.getFullYear() ? { year: "numeric" } : {}),
  })
}
