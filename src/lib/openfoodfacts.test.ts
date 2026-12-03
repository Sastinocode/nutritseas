import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

// Mock localStorage
const store: Record<string, string> = {}
const localStorageMock = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v },
  removeItem: (k: string) => { delete store[k] },
  clear: () => { for (const k in store) delete store[k] },
}
vi.stubGlobal("localStorage", localStorageMock)

// Importar después del stub
const { buscarPorCodigoBarras, buscarConCache } = await import("./openfoodfacts")

const BARCODE = "8410297000013"
const CACHE_KEY = "nt_off_cache_v1"

function respuestaOFF(overrides: Record<string, unknown> = {}) {
  return {
    status: 1,
    result: { id: "product_found" },
    product: {
      product_name_es: "Leche Entera",
      product_name: "Whole Milk",
      brands: "Pascual",
      image_front_thumb_url: "https://example.com/thumb.jpg",
      nutriscore_grade: "b",
      nova_group: 1,
      allergens_tags: ["en:milk", "en:gluten"],
      additives_tags: ["en:e407", "en:e322"],
      serving_quantity: "250",
      nutriments: {
        "energy-kcal_100g": 65,
        proteins_100g: 3.2,
        carbohydrates_100g: 4.7,
        fat_100g: 3.5,
        fiber_100g: 0,
        sugars_100g: 4.7,
        "saturated-fat_100g": 2.1,
        sodium_100g: 0.05,
      },
      ...overrides,
    },
  }
}

beforeEach(() => {
  localStorageMock.clear()
  vi.restoreAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("buscarPorCodigoBarras", () => {
  it("1. fetch exitoso devuelve ProductoOFF con campos completos", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF(),
    }))

    const p = await buscarPorCodigoBarras(BARCODE)

    expect(p).not.toBeNull()
    expect(p!.barcode).toBe(BARCODE)
    expect(p!.nombre).toBe("Leche Entera")
    expect(p!.marca).toBe("Pascual")
    expect(p!.kcal).toBe(65)
    expect(p!.p).toBe(3.2)
    expect(p!.imagen).toBe("https://example.com/thumb.jpg")
    expect(p!.porcion).toBe(250)
    expect(p!.nutriScore).toBe("b")
    expect(p!.nova).toBe(1)
  })

  it("2. producto no encontrado devuelve null", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 0, result: { id: "product_not_found" } }),
    }))

    const p = await buscarPorCodigoBarras("0000000000000")
    expect(p).toBeNull()
  })

  it("3. cache hit no llama a fetch", async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)

    const cached = { producto: { barcode: BARCODE, nombre: "Cached" }, ts: Date.now() }
    store[CACHE_KEY] = JSON.stringify({ [BARCODE]: cached })

    const p = await buscarPorCodigoBarras(BARCODE)
    expect(p!.nombre).toBe("Cached")
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("4. cache expirado (> 7 días) vuelve a llamar a fetch", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF(),
    }))

    const oldTs = Date.now() - 8 * 24 * 60 * 60 * 1000
    const cached = { producto: { barcode: BARCODE, nombre: "Old" }, ts: oldTs }
    store[CACHE_KEY] = JSON.stringify({ [BARCODE]: cached })

    const p = await buscarPorCodigoBarras(BARCODE)
    expect(p!.nombre).toBe("Leche Entera")
    expect(vi.mocked(fetch)).toHaveBeenCalledOnce()
  })

  it("4b. sin red, usa la copia caducada; sin copia, avisa de error (no de 'no existe')", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")))
    const oldTs = Date.now() - 30 * 24 * 60 * 60 * 1000
    store[CACHE_KEY] = JSON.stringify({ [BARCODE]: { producto: { barcode: BARCODE, nombre: "Old" }, ts: oldTs } })

    const r = await buscarConCache(BARCODE)
    expect(r.tipo === "ok" && r.producto.nombre).toBe("Old")
    expect((await buscarConCache("0000000000000")).tipo).toBe("error")
  })

  it("5. campos nutrientes ausentes → mapeados a 0", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF({ nutriments: {} }),
    }))

    const p = await buscarPorCodigoBarras(BARCODE)
    expect(p!.kcal).toBe(0)
    expect(p!.p).toBe(0)
    expect(p!.fib).toBe(0)
  })

  it("6. NutriScore mapeado correctamente", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF({ nutriscore_grade: "d" }),
    }))
    const p1 = await buscarPorCodigoBarras(BARCODE)
    expect(p1!.nutriScore).toBe("d")

    localStorageMock.clear()

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF({ nutriscore_grade: undefined }),
    }))
    const p2 = await buscarPorCodigoBarras(BARCODE)
    expect(p2!.nutriScore).toBeNull()
  })

  it("7. NOVA mapeado correctamente", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF({ nova_group: 4 }),
    }))
    const p = await buscarPorCodigoBarras(BARCODE)
    expect(p!.nova).toBe(4)

    localStorageMock.clear()

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF({ nova_group: null }),
    }))
    const p2 = await buscarPorCodigoBarras(BARCODE)
    expect(p2!.nova).toBeNull()
  })

  it("8. alérgenos extraídos de allergens_tags", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => respuestaOFF({
        allergens_tags: ["en:milk", "en:gluten", "es:soja"],
      }),
    }))

    const p = await buscarPorCodigoBarras(BARCODE)
    expect(p!.alergenos).toHaveLength(3)
    expect(p!.alergenos).toContain("milk")
    expect(p!.alergenos).toContain("gluten")
  })
})
