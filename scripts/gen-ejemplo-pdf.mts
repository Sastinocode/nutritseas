import { writeFileSync, mkdirSync } from "node:fs"
import { construirModeloPdf } from "../src/lib/pdf/modelo.js"
import { dibujarPdf } from "../src/lib/pdf/dibujar.js"
import type { MenuParaPdf, ItemMenuResuelto } from "../src/lib/pdf/modelo.js"
import type { NutriTotal } from "../src/lib/constructor.js"

function n(kcal: number, p: number, c: number, g: number, fib = 2): NutriTotal {
  return { kcal, p, c, g, fib, azuc: c * 0.1, sat: g * 0.3, fe: 0.5, ca: 20, mg: 12, k: 100, na: 50, vc: 1, vd: 0, b12: 0 }
}

function it(nombre: string, grupo: string, gramos: number, nutr: NutriTotal): ItemMenuResuelto {
  return { nombre, emoji: "", grupo, gramos, nutrPor100g: nutr }
}

const avena   = it("Avena en copos",          "Cereales y tubérculos", 60,  n(379, 13,   67,   7,   10))
const leche   = it("Leche semidesnatada",      "Huevos y lácteos",     200, n(46,   3.4,  4.8,  1.5, 0))
const platano = it("Plátano",                  "Frutas",               100, n(89,   1.1, 23,    0.3, 2.6))
const fresa   = it("Fresas",                   "Frutas",               150, n(32,   0.7,  7.7,  0.3, 2))
const yogur   = it("Yogur natural",            "Huevos y lácteos",     125, n(59,   3.5,  4.7,  3.3, 0))
const nueces  = it("Nueces",                   "Frutos secos",          30, n(654, 15.2, 13.7, 65,   6.7))
const pollo   = it("Pechuga de pollo",         "Carnes",               150, n(165, 31,    0,    3.6, 0))
const salmon  = it("Salmón a la plancha",      "Pescados y mariscos",  150, n(208, 20,    0,   13,   0))
const arroz   = it("Arroz blanco cocido",      "Cereales y tubérculos",180, n(130,  2.7, 28,    0.3, 0))
const patata  = it("Patata cocida",            "Cereales y tubérculos",200, n(77,   2,   17,    0.1, 1.5))
const brocoli = it("Brócoli al vapor",         "Verduras",             150, n(34,   2.8,  7,    0.4, 2.6))
const ensalada= it("Ensalada mixta",           "Verduras",             100, n(20,   1.5,  3,    0.2, 1.5))
const tortilla= it("Tortilla de patata",       "Huevos y lácteos",     150, n(145,  8.5, 10,    8,   0))
const lentejas= it("Lentejas guisadas",        "Legumbres",            200, n(116,  9,   14,    2.5, 7))
const pan     = it("Pan integral",             "Cereales y tubérculos", 50, n(243,  8.5, 48,    2,   6))
const hummus  = it("Hummus",                   "Legumbres",             80, n(166,  7.9, 14,    9.6, 3))
const pepino  = it("Pepino",                   "Verduras",              80, n(16,   0.7,  3.6,  0.1, 0.5))
const queso   = it("Queso fresco",             "Huevos y lácteos",      60, n(80,  11,    2.5,  3,   0))
const tomate  = it("Tomate natural",           "Verduras",             120, n(18,   0.9,  3.9,  0.2, 1.2))
const aceite  = it("Aceite de oliva virgen",   "Despensa",              15, n(884,  0,    0,  100,   0))

type Comida = [string, ItemMenuResuelto[]]

function dia(d: number, ...comidas: Comida[]) {
  return { dia: d, comidas: comidas.map(([nombre, items]) => ({ nombre, items })) }
}

const menu: MenuParaPdf = {
  id: "ejemplo-nutri-001",
  nombre: "Menú de ejemplo NutriTSEAS",
  alumnoNombre: "Alumno demo",
  dias: [
    dia(0, // Lunes
      ["Desayuno",     [avena, leche, platano]],
      ["Media mañana", [fresa]],
      ["Almuerzo",     [pollo, arroz, brocoli, pan, aceite]],
      ["Merienda",     [yogur, nueces]],
      ["Cena",         [salmon, patata, ensalada, aceite]],
    ),
    dia(1, // Martes
      ["Desayuno",     [avena, leche]],
      ["Media mañana", [platano]],
      ["Almuerzo",     [lentejas, pan, tomate, aceite]],
      ["Merienda",     [yogur, fresa]],
      ["Cena",         [tortilla, ensalada, pan]],
    ),
    dia(2, // Miércoles
      ["Desayuno",     [avena, leche, platano]],
      ["Media mañana", [hummus, pepino]],
      ["Almuerzo",     [pollo, arroz, brocoli, aceite]],
      ["Merienda",     [fresa, nueces]],
      ["Cena",         [salmon, patata, ensalada, aceite]],
    ),
    dia(3, // Jueves
      ["Desayuno",     [pan, queso, tomate]],
      ["Media mañana", [platano, yogur]],
      ["Almuerzo",     [lentejas, pan, brocoli, aceite]],
      ["Merienda",     [yogur]],
      ["Cena",         [pollo, brocoli, pan, aceite]],
    ),
    dia(4, // Viernes
      ["Desayuno",     [avena, leche]],
      ["Media mañana", [fresa]],
      ["Almuerzo",     [salmon, arroz, ensalada, aceite]],
      ["Merienda",     [hummus, pepino]],
      ["Cena",         [tortilla, pan, ensalada]],
    ),
  ],
}

const modelo = construirModeloPdf(menu, { paraCompartir: true, incluirObjetivoMacros: false })
const pdfBytes = await dibujarPdf(modelo)

mkdirSync("docs", { recursive: true })
writeFileSync("docs/ejemplo-menu.pdf", Buffer.from(pdfBytes))

console.log("PDF generado: docs/ejemplo-menu.pdf (" + pdfBytes.length + " bytes)")
