import type { ProductoOFF, ResultadoOFF } from "./openfoodfacts"
import { codigoValido, filaDesdeProducto, type FilaEscaneoNueva } from "./escaneos"

export const LS_HISTORIAL_ANTIGUO = "nt_historial_escaner_v1"
export const LS_CACHE_OFF = "nt_off_cache_v1"
export const MAX_CONSULTAS_OFF = 20

export type FilaTraspaso = FilaEscaneoNueva & { primer_escaneo: string; ultimo_escaneo: string }

interface AlmacenLocal {
  getItem(k: string): string | null
  setItem(k: string, v: string): void
  removeItem(k: string): void
}

export interface DependenciasTraspaso {
  almacen: AlmacenLocal
  consultar: (codigo: string) => Promise<ResultadoOFF>
  // Debe insertar sin sobrescribir lo que ya exista (on conflict do nothing).
  subir: (filas: FilaTraspaso[]) => Promise<boolean>
  ahora?: () => number
}

export type ResultadoTraspaso =
  | { estado: "nada" }
  | { estado: "completo"; subidos: number; descartados: number }
  | { estado: "parcial"; subidos: number; descartados: number; pendientes: number }
  | { estado: "error_subida" }

function leerJSON<T>(almacen: AlmacenLocal, clave: string, vacio: T): T {
  try {
    const raw = almacen.getItem(clave)
    return raw ? (JSON.parse(raw) as T) : vacio
  } catch {
    return vacio
  }
}

// Pasa a Supabase el historial antiguo de localStorage.
// Idempotente: si se corta a medias, la próxima vez solo procesa lo pendiente,
// y la subida no sobrescribe filas existentes, así que nunca duplica ni suma "veces".
export async function traspasarHistorialLocal(dep: DependenciasTraspaso): Promise<ResultadoTraspaso> {
  const { almacen, consultar, subir } = dep
  const ahora = dep.ahora ?? Date.now

  const lista = leerJSON<unknown>(almacen, LS_HISTORIAL_ANTIGUO, [])
  const codigos = Array.isArray(lista)
    ? [...new Set(lista.filter((c): c is string => typeof c === "string"))]
    : []
  if (codigos.length === 0) {
    almacen.removeItem(LS_HISTORIAL_ANTIGUO)
    return { estado: "nada" }
  }

  const cache = leerJSON<Record<string, { producto?: ProductoOFF; ts?: number }>>(almacen, LS_CACHE_OFF, {})

  const filas: FilaTraspaso[] = []
  const descartados = new Set<string>()
  const pendientes = new Set<string>()
  let consultas = 0
  let sinRed = false

  for (const codigo of codigos) {
    if (!codigoValido(codigo)) {
      descartados.add(codigo)
      continue
    }

    let producto = cache[codigo]?.producto ?? null
    let ts = cache[codigo]?.ts ?? ahora()

    if (!producto) {
      if (sinRed || consultas >= MAX_CONSULTAS_OFF) {
        pendientes.add(codigo)
        continue
      }
      consultas++
      const r = await consultar(codigo)
      if (r.tipo === "no_existe") {
        descartados.add(codigo)
        continue
      }
      if (r.tipo === "error") {
        sinRed = true
        pendientes.add(codigo)
        continue
      }
      producto = r.producto
      ts = ahora()
    }

    const cuando = new Date(Math.min(ts, ahora())).toISOString()
    filas.push({ ...filaDesdeProducto({ ...producto, barcode: codigo }), primer_escaneo: cuando, ultimo_escaneo: cuando })
  }

  if (filas.length > 0) {
    const ok = await subir(filas)
    if (!ok) return { estado: "error_subida" }
  }

  const restantes = codigos.filter(c => pendientes.has(c))
  if (restantes.length === 0) {
    almacen.removeItem(LS_HISTORIAL_ANTIGUO)
    return { estado: "completo", subidos: filas.length, descartados: descartados.size }
  }
  almacen.setItem(LS_HISTORIAL_ANTIGUO, JSON.stringify(restantes))
  return { estado: "parcial", subidos: filas.length, descartados: descartados.size, pendientes: restantes.length }
}
