import type { Semaforo } from "./suplementos"

export interface SuplementoMenu {
  id: string
  supId: string
  nombre: string
  emoji: string
  gramos: number
  unidad: string
  kcal: number
  p: number
  c: number
  g: number
  cafeina_mg?: number
  semaforo: Semaforo
}

export const SUPLEMENTOS_MENU: SuplementoMenu[] = [
  // ── VERDE ────────────────────────────────────────────────────────────────
  {
    id: "pro-30",
    supId: "pro",
    nombre: "Proteína de suero (1 cacito, 30 g)",
    emoji: "🥛",
    gramos: 30,
    unidad: "g",
    kcal: 380,
    p: 75,
    c: 8,
    g: 5,
    semaforo: "g",
  },
  {
    id: "cre-5",
    supId: "cre",
    nombre: "Creatina monohidrato (5 g)",
    emoji: "💪",
    gramos: 5,
    unidad: "g",
    kcal: 0,
    p: 0,
    c: 0,
    g: 0,
    semaforo: "g",
  },
  {
    id: "carb-iso",
    supId: "carb",
    nombre: "Bebida isotónica (500 ml)",
    emoji: "🏃",
    gramos: 500,
    unidad: "ml",
    kcal: 27,
    p: 0,
    c: 6,
    g: 0,
    semaforo: "g",
  },
  {
    id: "carb-gel",
    supId: "carb",
    nombre: "Gel energético (40 g)",
    emoji: "⚡",
    gramos: 40,
    unidad: "g",
    kcal: 270,
    p: 0,
    c: 68,
    g: 0,
    semaforo: "g",
  },
  {
    id: "carb-barrita",
    supId: "carb",
    nombre: "Barrita energética (60 g)",
    emoji: "🍫",
    gramos: 60,
    unidad: "g",
    kcal: 380,
    p: 8,
    c: 60,
    g: 9,
    semaforo: "g",
  },
  {
    id: "nit-250",
    supId: "nit",
    nombre: "Zumo de remolacha concentrado (250 ml)",
    emoji: "🫙",
    gramos: 250,
    unidad: "ml",
    kcal: 44,
    p: 1.7,
    c: 9,
    g: 0.2,
    semaforo: "g",
  },
  {
    id: "caf-200",
    supId: "caf",
    nombre: "Cafeína (1 comprimido 200 mg)",
    emoji: "☕",
    gramos: 1,
    unidad: "comprimido",
    kcal: 0,
    p: 0,
    c: 0,
    g: 0,
    cafeina_mg: 200,
    semaforo: "g",
  },
  // ── ÁMBAR ────────────────────────────────────────────────────────────────
  {
    id: "bet-3",
    supId: "bet",
    nombre: "Beta-alanina (3 g)",
    emoji: "🔶",
    gramos: 3,
    unidad: "g",
    kcal: 0,
    p: 0,
    c: 0,
    g: 0,
    semaforo: "a",
  },
  {
    id: "om3-1",
    supId: "om3",
    nombre: "Omega-3 (1 cápsula)",
    emoji: "🐟",
    gramos: 1,
    unidad: "cápsula",
    kcal: 9,
    p: 0,
    c: 0,
    g: 1,
    semaforo: "a",
  },
  // ── ROJO (solo informativo, no añadible) ─────────────────────────────────
  {
    id: "bca-10",
    supId: "bca",
    nombre: "BCAA / aminoácidos sueltos",
    emoji: "🔴",
    gramos: 10,
    unidad: "g",
    kcal: 40,
    p: 10,
    c: 0,
    g: 0,
    semaforo: "r",
  },
  {
    id: "glu-5",
    supId: "glu",
    nombre: "Glutamina / L-carnitina",
    emoji: "🔴",
    gramos: 5,
    unidad: "g",
    kcal: 0,
    p: 0,
    c: 0,
    g: 0,
    semaforo: "r",
  },
  {
    id: "mul-1",
    supId: "mul",
    nombre: "Multivitamínico «por si acaso»",
    emoji: "🔴",
    gramos: 1,
    unidad: "cápsula",
    kcal: 0,
    p: 0,
    c: 0,
    g: 0,
    semaforo: "r",
  },
  {
    id: "qua-1",
    supId: "qua",
    nombre: "Quemagrasas / pre-entreno desconocido",
    emoji: "☠️",
    gramos: 1,
    unidad: "dosis",
    kcal: 0,
    p: 0,
    c: 0,
    g: 0,
    semaforo: "r",
  },
]

/** Cafeína en mg por 100 g/ml de alimento del catálogo */
export const CAFEINA_MG_100G: Record<string, number> = {
  "cafe-negro": 126,
  "te-verde": 15,
}

export function calcCafeinaTotal(
  entradas: Array<{ alimentoId: string; suplementoId?: string; gramos: number }>
): number {
  let total = 0
  for (const e of entradas) {
    if (e.suplementoId) {
      const s = SUPLEMENTOS_MENU.find((x) => x.id === e.suplementoId)
      if (s?.cafeina_mg) total += s.cafeina_mg * (e.gramos / s.gramos)
    } else {
      const mg100 = CAFEINA_MG_100G[e.alimentoId] ?? 0
      if (mg100 > 0) total += (mg100 * e.gramos) / 100
    }
  }
  return total
}
