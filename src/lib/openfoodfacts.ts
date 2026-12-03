"use client"

export interface ProductoOFF {
  barcode: string
  nombre: string
  marca: string
  imagen: string | null
  // Nutrientes por 100 g
  kcal: number
  p: number
  c: number
  g: number
  fib: number
  azuc: number
  sat: number
  na: number
  // Ración
  porcion: number | null
  // Etiquetas de calidad
  nutriScore: "a" | "b" | "c" | "d" | "e" | null
  nova: 1 | 2 | 3 | 4 | null
  alergenos: string[]
  aditivos: string[]
  ingredientes?: string | null
}

export type ResultadoOFF =
  | { tipo: "ok"; producto: ProductoOFF }
  | { tipo: "no_existe" }
  | { tipo: "error" }

type CacheEntry = { producto: ProductoOFF; ts: number }
const CACHE_KEY = "nt_off_cache_v1"
const TTL_MS = 7 * 24 * 60 * 60 * 1000

function leerCache(): Record<string, CacheEntry> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "{}")
  } catch {
    return {}
  }
}

function escribirCache(cache: Record<string, CacheEntry>): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // localStorage lleno → ignorar
  }
}

function mapearNutriScore(
  grade: unknown,
): "a" | "b" | "c" | "d" | "e" | null {
  if (grade === "a" || grade === "b" || grade === "c" || grade === "d" || grade === "e")
    return grade
  return null
}

function mapearNova(nova: unknown): 1 | 2 | 3 | 4 | null {
  if (nova === 1 || nova === 2 || nova === 3 || nova === 4) return nova
  const n = Number(nova)
  if (n === 1 || n === 2 || n === 3 || n === 4) return n as 1 | 2 | 3 | 4
  return null
}

function extraerAlergenos(tags: unknown): string[] {
  if (!Array.isArray(tags)) return []
  return tags
    .filter((t): t is string => typeof t === "string")
    .map((t) => t.replace(/^[a-z]{2}:/, "").replace(/-/g, " "))
}

function extraerAditivos(tags: unknown): string[] {
  if (!Array.isArray(tags)) return []
  return tags
    .filter((t): t is string => typeof t === "string")
    .map((t) => {
      const m = t.match(/e(\d+[a-z]?)/i)
      return m ? `E${m[1].toUpperCase()}` : ""
    })
    .filter(Boolean)
}

function n(val: unknown): number {
  const v = Number(val)
  return isFinite(v) ? v : 0
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapearProducto(barcode: string, raw: any): ProductoOFF {
  const p = raw?.product ?? {}
  const nut = p.nutriments ?? {}

  return {
    barcode,
    nombre: p.product_name_es || p.product_name || "Producto sin nombre",
    marca: p.brands || "",
    imagen: p.image_front_thumb_url || p.image_url || null,
    kcal: n(nut["energy-kcal_100g"] ?? nut["energy-kcal"]),
    p: n(nut.proteins_100g ?? nut.proteins),
    c: n(nut.carbohydrates_100g ?? nut.carbohydrates),
    g: n(nut.fat_100g ?? nut.fat),
    fib: n(nut.fiber_100g ?? nut.fiber),
    azuc: n(nut.sugars_100g ?? nut.sugars),
    sat: n(nut["saturated-fat_100g"] ?? nut["saturated-fat"]),
    na: n(nut.sodium_100g ?? nut.sodium),
    porcion: p.serving_quantity ? n(p.serving_quantity) : null,
    nutriScore: mapearNutriScore(p.nutriscore_grade),
    nova: mapearNova(p.nova_group),
    alergenos: extraerAlergenos(p.allergens_tags),
    aditivos: extraerAditivos(p.additives_tags),
    ingredientes: p.ingredients_text_es || p.ingredients_text || null,
  }
}

// Consulta Open Food Facts sin caché. Distingue "no existe" de "fallo de red/servidor".
export async function consultarOFF(barcode: string): Promise<ResultadoOFF> {
  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v3/product/${barcode}.json`,
      { headers: { "User-Agent": "NutriTSEAS/1.0" } },
    )
    if (res.status === 404) return { tipo: "no_existe" }
    if (!res.ok) return { tipo: "error" }
    const data = await res.json()
    if (data.status !== 1 && data.result?.id !== "product_found") return { tipo: "no_existe" }
    return { tipo: "ok", producto: mapearProducto(barcode, data) }
  } catch {
    return { tipo: "error" }
  }
}

// Usa la caché de 7 días; sin red, vale también una copia caducada.
export async function buscarConCache(barcode: string): Promise<ResultadoOFF> {
  const cache = leerCache()
  const entrada = cache[barcode]
  if (entrada && Date.now() - entrada.ts < TTL_MS) {
    return { tipo: "ok", producto: entrada.producto }
  }

  const r = await consultarOFF(barcode)
  if (r.tipo === "error" && entrada) return { tipo: "ok", producto: entrada.producto }
  if (r.tipo !== "ok") return r
  cache[barcode] = { producto: r.producto, ts: Date.now() }
  escribirCache(cache)
  return r
}

export async function buscarPorCodigoBarras(
  barcode: string,
): Promise<ProductoOFF | null> {
  const r = await buscarConCache(barcode)
  return r.tipo === "ok" ? r.producto : null
}
