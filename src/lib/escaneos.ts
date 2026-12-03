import type { SupabaseClient } from "@supabase/supabase-js"
import type { ProductoOFF } from "./openfoodfacts"

export interface Nutrientes {
  kcal: number
  p: number
  c: number
  g: number
  fib: number
  azuc: number
  sat: number
  na: number
}

// Lo necesario para pintar la ficha sin conexión.
export interface DatosEscaneo {
  v: 1
  por100: Nutrientes
  porcion: number | null
  racion: Nutrientes | null
  ingredientes: string | null
  alergenos: string[]
  aditivos: string[]
  nutriScore: ProductoOFF["nutriScore"]
  nova: ProductoOFF["nova"]
}

export interface Escaneo {
  id: string
  codigo_barras: string
  nombre: string
  marca: string
  imagen_url: string | null
  datos: DatosEscaneo
  favorito: boolean
  veces: number
  primer_escaneo: string
  ultimo_escaneo: string
}

export interface FilaEscaneoNueva {
  codigo_barras: string
  nombre: string
  marca: string
  imagen_url: string | null
  datos: DatosEscaneo
}

const NUTRIENTES: (keyof Nutrientes)[] = ["kcal", "p", "c", "g", "fib", "azuc", "sat", "na"]

const redondear = (x: number) => Math.round(x * 100) / 100

export function codigoValido(codigo: string): boolean {
  return /^[0-9]{6,14}$/.test(codigo)
}

export function datosDesdeProducto(p: ProductoOFF): DatosEscaneo {
  const por100 = Object.fromEntries(NUTRIENTES.map(k => [k, p[k]])) as unknown as Nutrientes
  const racion = p.porcion
    ? (Object.fromEntries(
        NUTRIENTES.map(k => [k, redondear((p[k] * p.porcion!) / 100)]),
      ) as unknown as Nutrientes)
    : null
  return {
    v: 1,
    por100,
    porcion: p.porcion,
    racion,
    ingredientes: p.ingredientes ?? null,
    alergenos: p.alergenos,
    aditivos: p.aditivos,
    nutriScore: p.nutriScore,
    nova: p.nova,
  }
}

export function filaDesdeProducto(p: ProductoOFF): FilaEscaneoNueva {
  return {
    codigo_barras: p.barcode,
    nombre: (p.nombre || "Producto sin nombre").slice(0, 200),
    marca: (p.marca || "").slice(0, 200),
    imagen_url: p.imagen && p.imagen.startsWith("https://") && p.imagen.length <= 500 ? p.imagen : null,
    datos: datosDesdeProducto(p),
  }
}

export function productoDesdeEscaneo(e: Escaneo): ProductoOFF {
  const d = e.datos
  const n = d?.por100 ?? ({} as Partial<Nutrientes>)
  return {
    barcode: e.codigo_barras,
    nombre: e.nombre,
    marca: e.marca,
    imagen: e.imagen_url,
    kcal: n.kcal ?? 0,
    p: n.p ?? 0,
    c: n.c ?? 0,
    g: n.g ?? 0,
    fib: n.fib ?? 0,
    azuc: n.azuc ?? 0,
    sat: n.sat ?? 0,
    na: n.na ?? 0,
    porcion: d?.porcion ?? null,
    nutriScore: d?.nutriScore ?? null,
    nova: d?.nova ?? null,
    alergenos: d?.alergenos ?? [],
    aditivos: d?.aditivos ?? [],
    ingredientes: d?.ingredientes ?? null,
  }
}

export async function registrarEscaneo(
  supabase: SupabaseClient,
  p: ProductoOFF,
  opciones: { veces?: number; cuando?: Date } = {},
): Promise<boolean> {
  if (!codigoValido(p.barcode)) return false
  const f = filaDesdeProducto(p)
  const { error } = await supabase.rpc("fn_registrar_escaneo", {
    p_codigo: f.codigo_barras,
    p_nombre: f.nombre,
    p_marca: f.marca,
    p_imagen: f.imagen_url,
    p_datos: f.datos,
    p_veces: opciones.veces ?? 1,
    p_cuando: (opciones.cuando ?? new Date()).toISOString(),
  })
  return !error
}

export async function listarEscaneos(supabase: SupabaseClient): Promise<Escaneo[] | null> {
  const { data, error } = await supabase
    .from("escaneos")
    .select("*")
    .order("ultimo_escaneo", { ascending: false })
    .limit(300)
  if (error) return null
  return data as Escaneo[]
}
