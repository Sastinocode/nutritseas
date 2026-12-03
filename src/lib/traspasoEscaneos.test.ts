import { describe, it, expect, vi } from "vitest"
import type { ProductoOFF, ResultadoOFF } from "./openfoodfacts"
import {
  traspasarHistorialLocal,
  LS_HISTORIAL_ANTIGUO,
  LS_CACHE_OFF,
  MAX_CONSULTAS_OFF,
  type FilaTraspaso,
} from "./traspasoEscaneos"

function almacen(inicial: Record<string, string> = {}) {
  const s: Record<string, string> = { ...inicial }
  return {
    datos: s,
    getItem: (k: string) => s[k] ?? null,
    setItem: (k: string, v: string) => { s[k] = v },
    removeItem: (k: string) => { delete s[k] },
  }
}

function producto(barcode: string): ProductoOFF {
  return {
    barcode, nombre: `P ${barcode}`, marca: "", imagen: null,
    kcal: 100, p: 1, c: 1, g: 1, fib: 0, azuc: 0, sat: 0, na: 0,
    porcion: null, nutriScore: "a", nova: 1, alergenos: [], aditivos: [],
  }
}

const codigo = (i: number) => String(8400000000000 + i)
const AHORA = Date.parse("2026-12-03T10:00:00Z")

describe("traspasarHistorialLocal", () => {
  it("1. sin historial antiguo no hace nada y limpia la clave", async () => {
    const a = almacen({ [LS_HISTORIAL_ANTIGUO]: "[]" })
    const subir = vi.fn()
    const r = await traspasarHistorialLocal({ almacen: a, consultar: vi.fn(), subir })
    expect(r.estado).toBe("nada")
    expect(subir).not.toHaveBeenCalled()
    expect(a.datos[LS_HISTORIAL_ANTIGUO]).toBeUndefined()
  })

  it("2. usa la caché del móvil aunque esté caducada, sin consultar Open Food Facts", async () => {
    const ts = AHORA - 30 * 24 * 3600 * 1000
    const a = almacen({
      [LS_HISTORIAL_ANTIGUO]: JSON.stringify([codigo(1)]),
      [LS_CACHE_OFF]: JSON.stringify({ [codigo(1)]: { producto: producto(codigo(1)), ts } }),
    })
    const consultar = vi.fn()
    const subir = vi.fn(async (_f: FilaTraspaso[]) => true)
    const r = await traspasarHistorialLocal({ almacen: a, consultar, subir, ahora: () => AHORA })
    expect(r).toEqual({ estado: "completo", subidos: 1, descartados: 0 })
    expect(consultar).not.toHaveBeenCalled()
    expect(subir.mock.calls[0][0][0].ultimo_escaneo).toBe(new Date(ts).toISOString())
    expect(a.datos[LS_HISTORIAL_ANTIGUO]).toBeUndefined()
  })

  it("3. sin caché consulta Open Food Facts; los que ya no existen se descartan", async () => {
    const a = almacen({ [LS_HISTORIAL_ANTIGUO]: JSON.stringify([codigo(1), codigo(2)]) })
    const consultar = vi.fn(async (c: string): Promise<ResultadoOFF> =>
      c === codigo(1) ? { tipo: "ok", producto: producto(c) } : { tipo: "no_existe" })
    const subir = vi.fn(async (_f: FilaTraspaso[]) => true)
    const r = await traspasarHistorialLocal({ almacen: a, consultar, subir })
    expect(r).toEqual({ estado: "completo", subidos: 1, descartados: 1 })
    expect(subir.mock.calls[0][0].map(f => f.codigo_barras)).toEqual([codigo(1)])
  })

  it("4. como mucho 20 consultas, de una en una; el resto queda para la próxima vez", async () => {
    const codigos = Array.from({ length: 25 }, (_, i) => codigo(i))
    const a = almacen({ [LS_HISTORIAL_ANTIGUO]: JSON.stringify(codigos) })
    let enCurso = 0
    let maxEnCurso = 0
    const consultar = vi.fn(async (c: string): Promise<ResultadoOFF> => {
      enCurso++
      maxEnCurso = Math.max(maxEnCurso, enCurso)
      await new Promise(r => setTimeout(r, 1))
      enCurso--
      return { tipo: "ok", producto: producto(c) }
    })
    const r = await traspasarHistorialLocal({ almacen: a, consultar, subir: async () => true })
    expect(consultar).toHaveBeenCalledTimes(MAX_CONSULTAS_OFF)
    expect(maxEnCurso).toBe(1)
    expect(r).toEqual({ estado: "parcial", subidos: 20, descartados: 0, pendientes: 5 })
    expect(JSON.parse(a.datos[LS_HISTORIAL_ANTIGUO])).toEqual(codigos.slice(20))
  })

  it("5. si falla la red, para y lo reintenta la próxima vez sin repetir lo ya subido", async () => {
    const a = almacen({ [LS_HISTORIAL_ANTIGUO]: JSON.stringify([codigo(1), codigo(2), codigo(3)]) })
    const sinRed = vi.fn(async (c: string): Promise<ResultadoOFF> =>
      c === codigo(1) ? { tipo: "ok", producto: producto(c) } : { tipo: "error" })
    const subidos: string[] = []
    const subir = async (f: FilaTraspaso[]) => { subidos.push(...f.map(x => x.codigo_barras)); return true }

    const r1 = await traspasarHistorialLocal({ almacen: a, consultar: sinRed, subir })
    expect(r1).toEqual({ estado: "parcial", subidos: 1, descartados: 0, pendientes: 2 })
    expect(sinRed).toHaveBeenCalledTimes(2)

    const conRed = vi.fn(async (c: string): Promise<ResultadoOFF> => ({ tipo: "ok", producto: producto(c) }))
    const r2 = await traspasarHistorialLocal({ almacen: a, consultar: conRed, subir })
    expect(r2).toEqual({ estado: "completo", subidos: 2, descartados: 0 })
    expect(subidos).toEqual([codigo(1), codigo(2), codigo(3)])
    expect(a.datos[LS_HISTORIAL_ANTIGUO]).toBeUndefined()
  })

  it("6. si falla la subida a Supabase, no se borra nada del móvil", async () => {
    const lista = JSON.stringify([codigo(1)])
    const a = almacen({
      [LS_HISTORIAL_ANTIGUO]: lista,
      [LS_CACHE_OFF]: JSON.stringify({ [codigo(1)]: { producto: producto(codigo(1)), ts: AHORA } }),
    })
    const r = await traspasarHistorialLocal({ almacen: a, consultar: vi.fn(), subir: async () => false })
    expect(r.estado).toBe("error_subida")
    expect(a.datos[LS_HISTORIAL_ANTIGUO]).toBe(lista)
  })

  it("7. descarta códigos inválidos y no repite códigos duplicados", async () => {
    const a = almacen({ [LS_HISTORIAL_ANTIGUO]: JSON.stringify(["abc", codigo(1), codigo(1), 42]) })
    const subir = vi.fn(async (_f: FilaTraspaso[]) => true)
    const consultar = vi.fn(async (c: string): Promise<ResultadoOFF> => ({ tipo: "ok", producto: producto(c) }))
    const r = await traspasarHistorialLocal({ almacen: a, consultar, subir })
    expect(r).toEqual({ estado: "completo", subidos: 1, descartados: 1 })
    expect(consultar).toHaveBeenCalledTimes(1)
  })

  it("8. una lista corrupta en el móvil no rompe nada", async () => {
    const a = almacen({ [LS_HISTORIAL_ANTIGUO]: "{no es json" })
    const r = await traspasarHistorialLocal({ almacen: a, consultar: vi.fn(), subir: vi.fn() })
    expect(r.estado).toBe("nada")
    expect(a.datos[LS_HISTORIAL_ANTIGUO]).toBeUndefined()
  })
})
