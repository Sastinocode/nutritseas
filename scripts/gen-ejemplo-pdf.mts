import { writeFileSync, mkdirSync } from "node:fs"
import { construirModeloPdf } from "../src/lib/pdf/modelo.js"
import { dibujarPdf } from "../src/lib/pdf/dibujar.js"
import type { MenuParaPdf, ItemMenuResuelto } from "../src/lib/pdf/modelo.js"
import type { NutriTotal } from "../src/lib/constructor.js"

function n(kcal: number, p: number, c: number, g: number, fib = 2,
  extras: Partial<NutriTotal> = {}): NutriTotal {
  return {
    kcal, p, c, g, fib,
    azuc: c * 0.1, sat: g * 0.3,
    fe: 0.5, ca: 20, mg: 12, k: 100, na: 50, vc: 1, vd: 0, b12: 0,
    ...extras,
  }
}

function it(nombre: string, grupo: string, gramos: number, nutr: NutriTotal): ItemMenuResuelto {
  return { nombre, emoji: "", grupo, gramos, nutrPor100g: nutr }
}

// ─── Alimentos ───────────────────────────────────────────────────────────────

const avena    = it("Avena en copos",          "Cereales y tubérculos", 60,  n(379, 13,   67,  7, 10, { ca: 55, mg: 60, fe: 4, k: 400, vc: 0, vd: 0 }))
const leche    = it("Leche semidesnatada",     "Huevos y lácteos",     200, n(46,   3.4,  4.8, 1.5, 0, { ca: 120, mg: 10, fe: 0.1, k: 150, b12: 0.4 }))
const plátano  = it("Plátano",                 "Frutas",               100, n(89,   1.1, 23,   0.3, 2.6, { ca: 5, mg: 27, fe: 0.3, k: 358, vc: 8.7 }))
const naranja  = it("Zumo de naranja natural recién exprimido", "Frutas", 250, n(45, 0.7, 10, 0.2, 0.2, { ca: 11, vc: 50, fe: 0.2, k: 200, mg: 11 }))
const fresa    = it("Fresas",                  "Frutas",               150, n(32,   0.7,  7.7, 0.3, 2, { vc: 59, ca: 16, fe: 0.4, k: 153 }))
const yogur    = it("Yogur natural",           "Huevos y lácteos",     125, n(59,   3.5,  4.7, 3.3, 0, { ca: 148, b12: 0.4 }))
const nueces   = it("Nueces",                  "Frutos secos",          30, n(654, 15.2, 13.7, 65, 6.7, { mg: 42, fe: 0.9, k: 200 }))
const almendra = it("Almendras",               "Frutos secos",          25, n(579, 21.2,  4.4, 50, 12.5, { ca: 76, mg: 76, fe: 3.7, k: 733, vd: 0 }))
const pollo    = it("Pechuga de pollo a la plancha", "Carnes",         150, n(165, 31,    0,   3.6, 0, { fe: 0.9, b12: 0.3, k: 370, mg: 29 }))
const salmón   = it("Salmón a la plancha",     "Pescados y mariscos",  150, n(208, 20,    0,  13, 0, { vd: 11.0, b12: 3.2, fe: 0.8, k: 490 }))
const atún     = it("Atún al natural (lata)",  "Pescados y mariscos",  100, n(116, 26,    0,   1, 0, { vd: 1.7, b12: 2.5, fe: 1.4, k: 300 }))
const huevo    = it("Huevo entero",            "Huevos y lácteos",     120, n(155,  13,   1.1, 11, 0, { vd: 1.8, b12: 1.4, fe: 1.9, ca: 50 }))
const arroz    = it("Arroz blanco cocido",     "Cereales y tubérculos",180, n(130,  2.7, 28,   0.3, 0))
const pasta    = it("Pasta integral cocida",   "Cereales y tubérculos",200, n(124,  5,   22,   1, 3.5, { mg: 38, fe: 1.8 }))
const patata   = it("Patata cocida",           "Cereales y tubérculos",200, n(77,   2,   17,   0.1, 1.5, { k: 420, vc: 13 }))
const brocoli  = it("Brócoli al vapor",        "Verduras",             150, n(34,   2.8,  7,   0.4, 2.6, { vc: 90, ca: 42, fe: 0.7, vd: 0 }))
const ensalada = it("Ensalada mixta",          "Verduras",             100, n(20,   1.5,  3,   0.2, 1.5, { vc: 12, ca: 25, fe: 0.5 }))
const espinaca = it("Espinacas salteadas",     "Verduras",             120, n(23,   2.9,  3.6, 0.4, 2.2, { ca: 93, mg: 66, fe: 2.7, vc: 15, vd: 0 }))
const tomate   = it("Tomate natural",          "Verduras",             120, n(18,   0.9,  3.9, 0.2, 1.2, { vc: 14, fe: 0.3, k: 237 }))
const pimiento = it("Pimiento rojo",           "Verduras",             100, n(31,   1,    6,   0.3, 2.1, { vc: 128, fe: 0.4 }))
const lentejas = it("Lentejas guisadas",       "Legumbres",            200, n(116,  9,   14,   2.5, 7, { fe: 3.3, mg: 36, ca: 19 }))
const garbanzos= it("Garbanzos con espinacas", "Legumbres",            200, n(164, 10,   20,   5, 8, { fe: 3, mg: 48, ca: 45 }))
const pan      = it("Pan integral",            "Cereales y tubérculos", 50, n(243,  8.5, 48,   2, 6, { fe: 2, mg: 44 }))
const panBlanc = it("Pan blanco",              "Cereales y tubérculos", 40, n(265,  9,   55,   1.4, 2.7))
const queso    = it("Queso fresco",            "Huevos y lácteos",      60, n(80,  11,    2.5,  3, 0, { ca: 100, b12: 0.4 }))
const aceite   = it("Aceite de oliva virgen extra", "Despensa",         15, n(884,  0,    0, 100, 0))

// Alimento con nombre largo para probar el layout
const zumoLargo = naranja

// Alimento propio (tipo inventado por alumno)
const batidoProt: ItemMenuResuelto = {
  nombre: "Batido proteico casero (plátano+yogur)",
  emoji: "🥤",
  grupo: "Alimento propio",
  gramos: 300,
  nutrPor100g: n(68, 6.5, 8, 0.8, 0.5, { ca: 90, b12: 0.4, k: 280 }),
}

type Comida = [string, ItemMenuResuelto[]]

function dia(d: number, ...comidas: Comida[]) {
  return { dia: d, comidas: comidas.map(([nombre, items]) => ({ nombre, items })) }
}

const menu: MenuParaPdf = {
  id: "pretemporada-padel-001",
  nombre: "Semana de pretemporada · pádel en Molino de Simón",
  alumnoNombre: "Alejandro García Martínez",
  dias: [
    dia(0, // Lunes
      ["Desayuno",     [avena, leche, zumoLargo]],
      ["Media mañana", [plátano, almendra]],
      ["Almuerzo",     [pollo, arroz, brocoli, pan, aceite]],
      ["Merienda",     [yogur, nueces]],
      ["Cena",         [salmón, patata, ensalada, aceite]],
    ),
    dia(1, // Martes
      ["Desayuno",     [avena, leche, fresa]],
      ["Media mañana", [batidoProt]],
      ["Almuerzo",     [lentejas, panBlanc, tomate, aceite]],
      ["Merienda",     [yogur, plátano]],
      ["Cena",         [huevo, espinaca, pan, aceite]],
    ),
    dia(2, // Miércoles (entrenamiento intenso)
      ["Desayuno",     [avena, leche, naranja]],
      ["Media mañana", [plátano, almendra]],
      ["Almuerzo",     [pollo, pasta, pimiento, pan, aceite]],
      ["Merienda",     [batidoProt]],
      ["Cena",         [salmón, arroz, brocoli, aceite]],
    ),
    dia(3, // Jueves
      ["Desayuno",     [panBlanc, queso, tomate, leche]],
      ["Media mañana", [plátano, yogur]],
      ["Almuerzo",     [garbanzos, pan, pimiento, aceite]],
      ["Merienda",     [fresa, nueces]],
      ["Cena",         [atún, patata, ensalada, aceite]],
    ),
    dia(4, // Viernes
      ["Desayuno",     [avena, leche, naranja]],
      ["Media mañana", [fresa, almendra]],
      ["Almuerzo",     [pollo, arroz, espinaca, pan, aceite]],
      ["Merienda",     [yogur, plátano]],
      ["Cena",         [huevo, brocoli, panBlanc, aceite]],
    ),
    dia(5, // Sábado (pádel en Molino de Simón)
      ["Desayuno",     [avena, leche, plátano]],
      ["Media mañana", [batidoProt]],
      ["Almuerzo",     [salmón, pasta, pimiento, pan, aceite]],
      ["Merienda",     [naranja, almendra]],
      ["Cena",         [pollo, arroz, ensalada, aceite]],
    ),
    dia(6, // Domingo (descanso)
      ["Desayuno",     [panBlanc, queso, tomate, naranja]],
      ["Media mañana", [yogur, fresa]],
      ["Almuerzo",     [lentejas, arroz, brocoli, pan, aceite]],
      ["Merienda",     [plátano, nueces]],
      ["Cena",         [atún, patata, tomate, aceite]],
    ),
  ],
  suplementos: [
    {
      nombre: "Creatina monohidrato",
      nota: "Solo bajo supervisión especializada. No recomendado en menores de 18 años.",
    },
  ],
}

const modelo = construirModeloPdf(menu, {
  paraCompartir: false,
  incluirObjetivoMacros: true,
  objetivoKcal: 2800,
  objetivoProt: 160,
  objetivoCarb: 320,
  objetivoGrasa: 85,
})

const pdfBytes = await dibujarPdf(modelo)

mkdirSync("docs", { recursive: true })
writeFileSync("docs/ejemplo-menu.pdf", Buffer.from(pdfBytes))

console.log("PDF generado: docs/ejemplo-menu.pdf (" + pdfBytes.length + " bytes)")
