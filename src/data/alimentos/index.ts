import { CEREALES } from "./cereales"
import { LEGUMBRES } from "./legumbres"
import { CARNES } from "./carnes"
import { PESCADOS } from "./pescados"
import { LACTEOS } from "./lacteos"
import { VERDURAS } from "./verduras"
import { FRUTAS } from "./frutas"
import { FRUTOS_SECOS } from "./frutos-secos"
import { GRASAS } from "./grasas"
import { BEBIDAS } from "./bebidas"
import { OTROS } from "./otros"
import { SUPLEMENTOS } from "./suplementos"
import { DULCES } from "./dulces"
import { SALSAS } from "./salsas"
import { PRECOCINADOS } from "./precocinados"
import { PLATOS_CASEROS } from "./platos-caseros"

export interface Alimento {
  id: string
  nombre: string
  emoji: string
  grupo: string
  kcal: number
  p: number
  c: number
  g: number
  fib: number
  azuc: number
  sat: number
  fe: number
  ca: number
  mg: number
  k: number
  na: number
  vc: number
  vd: number
  b12: number
  porcion: number
  unidad: string
  solo_adultos?: boolean
  fuente?: string
  raciones?: { nombre: string; gramos: number }[]
}

export const GRUPOS = [
  "Cereales y tubérculos",
  "Legumbres",
  "Carnes",
  "Pescados y mariscos",
  "Huevos y lácteos",
  "Verduras",
  "Frutas",
  "Frutos secos y semillas",
  "Grasas y aceites",
  "Otros",
  "Bebidas",
  "Suplementos",
  "Dulces y snacks",
  "Salsas y condimentos",
  "Precocinados y comida rápida",
  "Platos caseros",
] as const

export const ALIMENTOS: Alimento[] = [
  ...CEREALES,
  ...LEGUMBRES,
  ...CARNES,
  ...PESCADOS,
  ...LACTEOS,
  ...VERDURAS,
  ...FRUTAS,
  ...FRUTOS_SECOS,
  ...GRASAS,
  ...BEBIDAS,
  ...OTROS,
  ...SUPLEMENTOS,
  ...DULCES,
  ...SALSAS,
  ...PRECOCINADOS,
  ...PLATOS_CASEROS,
]
