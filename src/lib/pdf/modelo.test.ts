import { describe, it, expect } from "vitest"
import { construirModeloPdf } from "./modelo"
import type { MenuParaPdf, OpcionesPdf, ItemMenuResuelto } from "./modelo"

const opciones: OpcionesPdf = {
  paraCompartir: true,
  incluirObjetivoMacros: false,
}

const itemPan: ItemMenuResuelto = {
  nombre: "Pan blanco",
  emoji: "🍞",
  grupo: "Cereales y tubérculos",
  gramos: 100,
  nutrPor100g: {
    kcal: 265, p: 9, c: 55, g: 1.4, fib: 2.7,
    azuc: 3, sat: 0.3, fe: 1.5, ca: 20, mg: 20,
    k: 100, na: 450, vc: 0, vd: 0, b12: 0,
  },
}

const menuSimple: MenuParaPdf = {
  id: "test-id",
  nombre: "Menú test",
  alumnoNombre: "Ana",
  dias: [
    {
      dia: 0,
      comidas: [
        { nombre: "Desayuno", items: [itemPan] },
      ],
    },
  ],
}

describe("construirModeloPdf", () => {
  it("calcula kcal de un item correctamente", () => {
    const modelo = construirModeloPdf(menuSimple, opciones)
    expect(modelo.dias[0].comidas[0].totales.kcal).toBeCloseTo(265)
    expect(modelo.dias[0].totales.kcal).toBeCloseTo(265)
  })

  it("calcula kcal con gramos distintos de 100", () => {
    const menu: MenuParaPdf = {
      id: "t2",
      nombre: "Test",
      dias: [{
        dia: 0,
        comidas: [{ nombre: "Almuerzo", items: [{ ...itemPan, gramos: 50 }] }],
      }],
    }
    const modelo = construirModeloPdf(menu, opciones)
    expect(modelo.dias[0].totales.kcal).toBeCloseTo(132.5)
  })

  it("asigna la sección correcta en la lista de la compra", () => {
    const modelo = construirModeloPdf(menuSimple, opciones)
    const panRow = modelo.listaCompra
      .flatMap(s => s.items)
      .find(i => i.nombre === "Pan blanco")
    expect(panRow?.seccion).toBe("Pan, cereales y legumbres")
  })

  it("calcula la media semanal", () => {
    const modelo = construirModeloPdf(menuSimple, opciones)
    expect(modelo.resumenSemanal.media.kcal).toBeCloseTo(265)
  })

  it("agrupa alimentos iguales sumando gramos en la lista de la compra", () => {
    const menu: MenuParaPdf = {
      id: "t3",
      nombre: "Dos días",
      dias: [
        { dia: 0, comidas: [{ nombre: "Desayuno", items: [itemPan] }] },
        { dia: 1, comidas: [{ nombre: "Desayuno", items: [{ ...itemPan, gramos: 60 }] }] },
      ],
    }
    const modelo = construirModeloPdf(menu, opciones)
    const panRow = modelo.listaCompra.flatMap(s => s.items).find(i => i.nombre === "Pan blanco")
    expect(panRow?.gramosTotal).toBe(160)
  })

  it("trata alimento no disponible sin romper y aporta 0 kcal", () => {
    const itemNoDisp: ItemMenuResuelto = {
      nombre: "Alimento no disponible",
      emoji: "❓",
      grupo: "",
      gramos: 100,
      nutrPor100g: {
        kcal: 0, p: 0, c: 0, g: 0, fib: 0,
        azuc: 0, sat: 0, fe: 0, ca: 0, mg: 0,
        k: 0, na: 0, vc: 0, vd: 0, b12: 0,
      },
      noDisponible: true,
    }
    const menu: MenuParaPdf = {
      id: "t4",
      nombre: "Con falta",
      dias: [{
        dia: 0,
        comidas: [{ nombre: "Desayuno", items: [itemPan, itemNoDisp] }],
      }],
    }
    const modelo = construirModeloPdf(menu, opciones)
    expect(modelo.dias[0].totales.kcal).toBeCloseTo(265)
    const otrosSeccion = modelo.listaCompra.find(s => s.seccion === "Otros")
    expect(otrosSeccion?.items.some(i => i.nombre === "Alimento no disponible")).toBe(true)
  })

  it("conserva tildes y ñ en nombres del modelo", () => {
    const menu: MenuParaPdf = {
      id: "tilde",
      nombre: "Menú con tilde",
      alumnoNombre: "Álvaro Peñón",
      dias: [{
        dia: 2,
        comidas: [{ nombre: "Desayuno", items: [{
          nombre: "Plátano",
          emoji: "🍌",
          grupo: "Frutas",
          gramos: 100,
          nutrPor100g: { kcal: 89, p: 1.1, c: 23, g: 0.3, fib: 2.6, azuc: 2.3, sat: 0.1, fe: 0.3, ca: 5, mg: 27, k: 358, na: 1, vc: 8.7, vd: 0, b12: 0 },
        }] }],
      }],
    }
    const modelo = construirModeloPdf(menu, { paraCompartir: false, incluirObjetivoMacros: false })
    expect(modelo.nombreMenu).toBe("Menú con tilde")
    expect(modelo.alumnoNombre).toBe("Álvaro Peñón")
    expect(modelo.dias[0].comidas[0].items[0].nombre).toBe("Plátano")
  })

  it("respeta el orden fijo de secciones en la lista de la compra", () => {
    const itemVerdura: ItemMenuResuelto = {
      nombre: "Lechuga",
      emoji: "🥬",
      grupo: "Verduras",
      gramos: 80,
      nutrPor100g: { kcal: 15, p: 1.4, c: 2.9, g: 0.2, fib: 2, azuc: 1.6, sat: 0, fe: 0.9, ca: 36, mg: 13, k: 194, na: 7, vc: 9, vd: 0, b12: 0 },
    }
    const menu: MenuParaPdf = {
      id: "t5",
      nombre: "Multi",
      dias: [{
        dia: 0,
        comidas: [{ nombre: "Almuerzo", items: [itemPan, itemVerdura] }],
      }],
    }
    const modelo = construirModeloPdf(menu, opciones)
    const secciones = modelo.listaCompra.map(s => s.seccion)
    const idxVerduras = secciones.indexOf("Frutas y verduras")
    const idxCereales = secciones.indexOf("Pan, cereales y legumbres")
    expect(idxVerduras).toBeLessThan(idxCereales)
  })
})
