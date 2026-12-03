import { describe, it, expect, vi } from "vitest"
import type { ProductoOFF, ResultadoOFF } from "./openfoodfacts"
import { encolarEscaneo, leerCola, vaciarCola, LS_COLA_ESCANEOS, MAX_PENDIENTES } from "./colaEscaneos"

function almacen() {
  const s: Record<string, string> = {}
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

const COD = "8410000000001"
const T1 = new Date("2026-12-03T10:00:00Z")
const T2 = new Date("2026-12-03T11:00:00Z")

describe("cola de escaneos sin conexión", () => {
  it("1. el mismo producto escaneado dos veces queda una vez con veces=2 y la fecha más reciente", () => {
    const a = almacen()
    encolarEscaneo(a, "u1", COD, producto(COD), T1)
    encolarEscaneo(a, "u1", COD, producto(COD), T2)
    const cola = leerCola(a, "u1")
    expect(cola).toHaveLength(1)
    expect(cola[0].veces).toBe(2)
    expect(cola[0].cuando).toBe(T2.toISOString())
  })

  it("2. la cola de otro usuario no se ve ni se sube, y se descarta al encolar", () => {
    const a = almacen()
    encolarEscaneo(a, "u1", COD, producto(COD), T1)
    expect(leerCola(a, "u2")).toEqual([])
    encolarEscaneo(a, "u2", "8410000000002", null, T1)
    expect(leerCola(a, "u1")).toEqual([])
    expect(leerCola(a, "u2")).toHaveLength(1)
  })

  it("3. sube con veces y fecha del escaneo, y vacía la cola", async () => {
    const a = almacen()
    encolarEscaneo(a, "u1", COD, producto(COD), T1)
    encolarEscaneo(a, "u1", COD, producto(COD), T2)
    const registrar = vi.fn(async () => true)
    const r = await vaciarCola({ almacen: a, uid: "u1", consultar: vi.fn(), registrar })
    expect(r).toEqual({ subidos: 1, descartados: 0, pendientes: 0 })
    expect(registrar).toHaveBeenCalledWith(producto(COD), 2, T2)
    expect(a.datos[LS_COLA_ESCANEOS]).toBeUndefined()
  })

  it("4. si falla la red a medias, lo subido sale de la cola y lo demás espera (sin duplicar)", async () => {
    const a = almacen()
    encolarEscaneo(a, "u1", "8410000000001", producto("8410000000001"), T2)
    encolarEscaneo(a, "u1", "8410000000002", producto("8410000000002"), T1)
    const registrar = vi.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false)
    const r = await vaciarCola({ almacen: a, uid: "u1", consultar: vi.fn(), registrar })
    expect(r).toEqual({ subidos: 1, descartados: 0, pendientes: 1 })
    expect(leerCola(a, "u1").map(i => i.codigo)).toEqual(["8410000000002"])

    const registrar2 = vi.fn(async () => true)
    await vaciarCola({ almacen: a, uid: "u1", consultar: vi.fn(), registrar: registrar2 })
    expect(registrar2).toHaveBeenCalledTimes(1)
    expect(leerCola(a, "u1")).toEqual([])
  })

  it("5. un código guardado sin datos se consulta al subir; si no existe se descarta", async () => {
    const a = almacen()
    encolarEscaneo(a, "u1", "8410000000001", null, T2)
    encolarEscaneo(a, "u1", "8410000000002", null, T1)
    const consultar = vi.fn(async (c: string): Promise<ResultadoOFF> =>
      c.endsWith("1") ? { tipo: "ok", producto: producto(c) } : { tipo: "no_existe" },
    )
    const registrar = vi.fn(async () => true)
    const r = await vaciarCola({ almacen: a, uid: "u1", consultar, registrar })
    expect(r).toEqual({ subidos: 1, descartados: 1, pendientes: 0 })
    expect(registrar).toHaveBeenCalledWith(producto("8410000000001"), 1, T2)
  })

  it("6. si Open Food Facts falla, no sube nada y conserva la cola", async () => {
    const a = almacen()
    encolarEscaneo(a, "u1", COD, null, T1)
    const registrar = vi.fn()
    const r = await vaciarCola({
      almacen: a, uid: "u1", registrar,
      consultar: async () => ({ tipo: "error" }),
    })
    expect(r.pendientes).toBe(1)
    expect(registrar).not.toHaveBeenCalled()
  })

  it("7. ignora códigos no válidos y no pasa del máximo de pendientes", () => {
    const a = almacen()
    encolarEscaneo(a, "u1", "abc", null, T1)
    expect(leerCola(a, "u1")).toEqual([])
    for (let i = 0; i < MAX_PENDIENTES + 5; i++) {
      encolarEscaneo(a, "u1", String(8410000000000 + i), null, new Date(T1.getTime() + i * 1000))
    }
    const cola = leerCola(a, "u1")
    expect(cola).toHaveLength(MAX_PENDIENTES)
    expect(cola.some(i => i.codigo === "8410000000000")).toBe(false)
  })
})
