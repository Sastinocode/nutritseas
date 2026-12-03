import { describe, it, expect } from "vitest"
import type { ProductoOFF } from "./openfoodfacts"
import {
  codigoValido,
  datosDesdeProducto,
  filaDesdeProducto,
  productoDesdeEscaneo,
  type Escaneo,
} from "./escaneos"

function producto(over: Partial<ProductoOFF> = {}): ProductoOFF {
  return {
    barcode: "8410297000013",
    nombre: "Leche Entera",
    marca: "Pascual",
    imagen: "https://example.com/thumb.jpg",
    kcal: 65, p: 3.2, c: 4.7, g: 3.5, fib: 0, azuc: 4.7, sat: 2.1, na: 0.05,
    porcion: 250,
    nutriScore: "b",
    nova: 1,
    alergenos: ["milk"],
    aditivos: ["E407"],
    ingredientes: "Leche entera de vaca",
    ...over,
  }
}

function escaneoDesde(p: ProductoOFF): Escaneo {
  const f = filaDesdeProducto(p)
  return {
    id: "x",
    ...f,
    favorito: false,
    veces: 1,
    primer_escaneo: "2026-12-01T10:00:00Z",
    ultimo_escaneo: "2026-12-01T10:00:00Z",
  }
}

describe("escaneos", () => {
  it("1. calcula los nutrientes por ración a partir de la porción", () => {
    const d = datosDesdeProducto(producto())
    expect(d.por100.kcal).toBe(65)
    expect(d.racion).not.toBeNull()
    expect(d.racion!.kcal).toBe(162.5)
    expect(d.racion!.p).toBe(8)
  })

  it("2. sin porción no hay datos por ración", () => {
    expect(datosDesdeProducto(producto({ porcion: null })).racion).toBeNull()
  })

  it("3. ida y vuelta: la ficha guardada reproduce el producto", () => {
    const p = producto()
    expect(productoDesdeEscaneo(escaneoDesde(p))).toEqual(p)
  })

  it("4. descarta imágenes que no son https y recorta nombres largos", () => {
    const f = filaDesdeProducto(producto({ imagen: "http://x.com/a.jpg", nombre: "a".repeat(300) }))
    expect(f.imagen_url).toBeNull()
    expect(f.nombre).toHaveLength(200)
  })

  it("5. una fila con datos vacíos no rompe la ficha", () => {
    const e = { ...escaneoDesde(producto()), datos: {} as Escaneo["datos"] }
    const p = productoDesdeEscaneo(e)
    expect(p.kcal).toBe(0)
    expect(p.alergenos).toEqual([])
    expect(p.nutriScore).toBeNull()
  })

  it("6. valida códigos de barras", () => {
    expect(codigoValido("8410297000013")).toBe(true)
    expect(codigoValido("12345")).toBe(false)
    expect(codigoValido("84102970000a3")).toBe(false)
  })
})
