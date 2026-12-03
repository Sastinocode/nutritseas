import { describe, it, expect } from "vitest"
import type { Escaneo } from "./escaneos"
import {
  agruparPorFecha,
  fechaCorta,
  filtrarEscaneos,
  grupoFecha,
  hayFiltros,
  ordenarEscaneos,
  textoNutriScore,
  FILTROS_VACIOS,
  type LetraNS,
} from "./historialEscaneos"

// Fechas en hora local para que los tests no dependan de la zona horaria.
const AHORA = new Date(2026, 11, 3, 18, 0) // jueves 3 dic 2026, 18:00
const hace = (dias: number, hora = 10) => new Date(2026, 11, 3 - dias, hora, 0).toISOString()

function esc(over: Partial<Escaneo> & { ns?: LetraNS | null } = {}): Escaneo {
  const { ns = "b", ...resto } = over
  return {
    id: Math.random().toString(36),
    codigo_barras: "8410297000013",
    nombre: "Leche",
    marca: "Pascual",
    imagen_url: null,
    datos: {
      v: 1, por100: { kcal: 0, p: 0, c: 0, g: 0, fib: 0, azuc: 0, sat: 0, na: 0 },
      porcion: null, racion: null, ingredientes: null, alergenos: [], aditivos: [],
      nutriScore: ns, nova: null,
    },
    favorito: false,
    veces: 1,
    primer_escaneo: hace(0),
    ultimo_escaneo: hace(0),
    ...resto,
  }
}

describe("agrupar por fecha", () => {
  it("1. hoy, esta semana (6 días anteriores) y antes", () => {
    expect(grupoFecha(hace(0, 0), AHORA)).toBe("hoy")
    expect(grupoFecha(hace(1), AHORA)).toBe("semana")
    expect(grupoFecha(hace(6, 0), AHORA)).toBe("semana")
    expect(grupoFecha(hace(7, 23), AHORA)).toBe("antes")
  })

  it("2. una fecha futura (reloj desajustado) cuenta como hoy", () => {
    expect(grupoFecha(new Date(2026, 11, 4).toISOString(), AHORA)).toBe("hoy")
  })

  it("3. agrupa en orden Hoy → Esta semana → Antes y omite grupos vacíos", () => {
    const lista = [esc({ ultimo_escaneo: hace(20) }), esc({ ultimo_escaneo: hace(0) })]
    const grupos = agruparPorFecha(lista, AHORA)
    expect(grupos.map(g => g.titulo)).toEqual(["Hoy", "Antes"])
    expect(grupos[1].items).toHaveLength(1)
  })
})

describe("filtros", () => {
  const lista = [
    esc({ nombre: "Yogur natural", marca: "Danone", ns: "a", favorito: true, ultimo_escaneo: hace(0) }),
    esc({ nombre: "Galletas", marca: "Cuétara", ns: "e", ultimo_escaneo: hace(3) }),
    esc({ nombre: "Agua", marca: "Font Vella", ns: null, ultimo_escaneo: hace(30) }),
  ]

  it("4. busca por nombre o marca sin importar mayúsculas ni tildes", () => {
    expect(filtrarEscaneos(lista, { ...FILTROS_VACIOS, texto: "YOGUR" }, AHORA)).toHaveLength(1)
    expect(filtrarEscaneos(lista, { ...FILTROS_VACIOS, texto: "cuetara" }, AHORA)[0].nombre).toBe("Galletas")
  })

  it("5. solo favoritos", () => {
    expect(filtrarEscaneos(lista, { ...FILTROS_VACIOS, soloFavoritos: true }, AHORA).map(e => e.nombre))
      .toEqual(["Yogur natural"])
  })

  it("6. por letras de Nutri-Score; los que no tienen quedan fuera", () => {
    const r = filtrarEscaneos(lista, { ...FILTROS_VACIOS, nutriScores: ["a", "e"] }, AHORA)
    expect(r.map(e => e.nombre)).toEqual(["Yogur natural", "Galletas"])
  })

  it("7. últimos 7 días", () => {
    expect(filtrarEscaneos(lista, { ...FILTROS_VACIOS, ultimos7: true }, AHORA)).toHaveLength(2)
  })

  it("8. los filtros se combinan y hayFiltros los detecta", () => {
    const f = { ...FILTROS_VACIOS, ultimos7: true, nutriScores: ["e" as const] }
    expect(filtrarEscaneos(lista, f, AHORA).map(e => e.nombre)).toEqual(["Galletas"])
    expect(hayFiltros(FILTROS_VACIOS)).toBe(false)
    expect(hayFiltros({ ...FILTROS_VACIOS, texto: "  " })).toBe(false)
    expect(hayFiltros(f)).toBe(true)
  })
})

describe("orden", () => {
  const a = esc({ nombre: "Zumo", ns: "c", ultimo_escaneo: hace(0) })
  const b = esc({ nombre: "atún", ns: "a", ultimo_escaneo: hace(2) })
  const c = esc({ nombre: "Bollo", ns: null, ultimo_escaneo: hace(1) })

  it("9. más reciente primero", () => {
    expect(ordenarEscaneos([b, c, a], "reciente")).toEqual([a, c, b])
  })

  it("10. por nombre (sin distinguir mayúsculas)", () => {
    expect(ordenarEscaneos([a, c, b], "nombre").map(e => e.nombre)).toEqual(["atún", "Bollo", "Zumo"])
  })

  it("11. por Nutri-Score: A primero y sin Nutri-Score al final", () => {
    expect(ordenarEscaneos([c, a, b], "nutriscore").map(e => e.nombre)).toEqual(["atún", "Zumo", "Bollo"])
  })

  it("12. ordenar no modifica la lista original", () => {
    const original = [b, a]
    ordenarEscaneos(original, "reciente")
    expect(original).toEqual([b, a])
  })
})

describe("textos", () => {
  it("13. Nutri-Score con texto, no solo color", () => {
    expect(textoNutriScore("a")).toBe("Nutri-Score A")
    expect(textoNutriScore(null)).toBe("Sin Nutri-Score")
  })

  it("14. fecha corta: hoy y ayer", () => {
    expect(fechaCorta(hace(0, 9), AHORA)).toMatch(/^Hoy, /)
    expect(fechaCorta(hace(1, 9), AHORA)).toMatch(/^Ayer, /)
  })
})
