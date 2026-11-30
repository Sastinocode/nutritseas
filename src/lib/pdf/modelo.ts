import type { NutriTotal } from "@/lib/constructor"
import { grupoASeccion, SECCIONES_SUPER } from "@/data/secciones-super"

// ─── Tipos de entrada ─────────────────────────────────────────────────────────

export type ItemMenuResuelto = {
  nombre: string
  emoji: string
  grupo: string
  gramos: number
  nutrPor100g: NutriTotal
  noDisponible?: true
}

export type ComidaMenu = {
  nombre: string
  items: ItemMenuResuelto[]
}

export type DiaMenu = {
  dia: number  // 0 = lunes … 6 = domingo
  comidas: ComidaMenu[]
}

export type Suplemento = {
  nombre: string
  nota: string
}

export type MenuParaPdf = {
  id: string
  nombre: string
  alumnoNombre?: string
  dias: DiaMenu[]
  suplementos?: Suplemento[]
}

export type OpcionesPdf = {
  paraCompartir: boolean
  incluirObjetivoMacros: boolean
  objetivoKcal?: number
  objetivoProt?: number
  objetivoCarb?: number
  objetivoGrasa?: number
}

// ─── Tipos de salida ──────────────────────────────────────────────────────────

export type FilaCompra = {
  nombre: string
  emoji: string
  gramosTotal: number
  seccion: string
}

export type ComidaModelo = {
  nombre: string
  items: ItemMenuResuelto[]
  totales: NutriTotal
}

export type DiaModelo = {
  dia: number
  comidas: ComidaModelo[]
  totales: NutriTotal
}

export type ModeloPdf = {
  nombreMenu: string
  alumnoNombre: string
  opciones: OpcionesPdf
  dias: DiaModelo[]
  resumenSemanal: {
    porDia: Array<{ dia: number; totales: NutriTotal }>
    media: NutriTotal
  }
  listaCompra: Array<{ seccion: string; items: FilaCompra[] }>
  suplementos: Suplemento[]
}

// ─── Helpers internos ─────────────────────────────────────────────────────────

const CERO: NutriTotal = {
  kcal: 0, p: 0, c: 0, g: 0, fib: 0, azuc: 0, sat: 0,
  fe: 0, ca: 0, mg: 0, k: 0, na: 0, vc: 0, vd: 0, b12: 0,
}

function sumarNutri(a: NutriTotal, b: NutriTotal): NutriTotal {
  return {
    kcal: a.kcal + b.kcal, p: a.p + b.p,     c: a.c + b.c,   g: a.g + b.g,
    fib:  a.fib  + b.fib,  azuc: a.azuc + b.azuc, sat: a.sat + b.sat,
    fe:   a.fe   + b.fe,   ca:   a.ca   + b.ca,   mg:  a.mg  + b.mg,
    k:    a.k    + b.k,    na:   a.na   + b.na,   vc:  a.vc  + b.vc,
    vd:   a.vd   + b.vd,   b12:  a.b12  + b.b12,
  }
}

function dividirNutri(n: NutriTotal, d: number): NutriTotal {
  if (d === 0) return { ...CERO }
  return {
    kcal: n.kcal / d, p: n.p / d,     c: n.c / d,   g: n.g / d,
    fib:  n.fib  / d, azuc: n.azuc / d, sat: n.sat / d,
    fe:   n.fe   / d, ca:   n.ca   / d, mg:  n.mg  / d,
    k:    n.k    / d, na:   n.na   / d, vc:  n.vc  / d,
    vd:   n.vd   / d, b12:  n.b12  / d,
  }
}

function calcItemNutri(item: ItemMenuResuelto): NutriTotal {
  if (item.noDisponible) return { ...CERO }
  const f = item.gramos / 100
  const n = item.nutrPor100g
  return {
    kcal: n.kcal * f, p: n.p * f,     c: n.c * f,   g: n.g * f,
    fib:  n.fib  * f, azuc: n.azuc * f, sat: n.sat * f,
    fe:   n.fe   * f, ca:   n.ca   * f, mg:  n.mg  * f,
    k:    n.k    * f, na:   n.na   * f, vc:  n.vc  * f,
    vd:   n.vd   * f, b12:  n.b12  * f,
  }
}

// ─── Función principal (pura) ─────────────────────────────────────────────────

export function construirModeloPdf(menu: MenuParaPdf, opciones: OpcionesPdf): ModeloPdf {
  // 1. Modelos por día con totales calculados
  const dias: DiaModelo[] = menu.dias.map(diaMenu => {
    const comidas: ComidaModelo[] = diaMenu.comidas.map(comidaMenu => {
      const totales = comidaMenu.items.reduce(
        (acc, item) => sumarNutri(acc, calcItemNutri(item)),
        { ...CERO },
      )
      return { nombre: comidaMenu.nombre, items: comidaMenu.items, totales }
    })
    const totales = comidas.reduce((acc, c) => sumarNutri(acc, c.totales), { ...CERO })
    return { dia: diaMenu.dia, comidas, totales }
  })

  // 2. Resumen semanal
  const porDia = dias.map(d => ({ dia: d.dia, totales: d.totales }))
  const sumaSemanal = porDia.reduce((acc, d) => sumarNutri(acc, d.totales), { ...CERO })
  const media = dividirNutri(sumaSemanal, dias.length || 1)

  // 3. Lista de la compra: agrega cantidades del mismo alimento y agrupa por sección
  const agregado = new Map<string, FilaCompra>()
  for (const diaMenu of menu.dias) {
    for (const comidaMenu of diaMenu.comidas) {
      for (const item of comidaMenu.items) {
        const clave = item.nombre
        const existing = agregado.get(clave)
        if (existing) {
          existing.gramosTotal += item.gramos
        } else {
          agregado.set(clave, {
            nombre: item.nombre,
            emoji: item.emoji,
            gramosTotal: item.gramos,
            seccion: item.noDisponible ? "Otros" : grupoASeccion(item.grupo),
          })
        }
      }
    }
  }

  const porSeccion = new Map<string, FilaCompra[]>()
  for (const item of agregado.values()) {
    const grupo = porSeccion.get(item.seccion) ?? []
    grupo.push(item)
    porSeccion.set(item.seccion, grupo)
  }

  const listaCompra = [...SECCIONES_SUPER]
    .filter(s => porSeccion.has(s))
    .map(s => ({ seccion: s, items: porSeccion.get(s)! }))

  return {
    nombreMenu: menu.nombre,
    alumnoNombre: menu.alumnoNombre ?? "",
    opciones,
    dias,
    resumenSemanal: { porDia, media },
    listaCompra,
    suplementos: menu.suplementos ?? [],
  }
}
