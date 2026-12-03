import type { ProductoOFF, ResultadoOFF } from "./openfoodfacts"
import { codigoValido } from "./escaneos"
import { MAX_CONSULTAS_OFF } from "./traspasoEscaneos"

// Escaneos hechos sin conexión, a la espera de subir a Supabase.
export const LS_COLA_ESCANEOS = "nt_escaneos_pendientes_v1"
export const MAX_PENDIENTES = 100
const MAX_VECES = 50 // igual que el tope de fn_registrar_escaneo

export interface Pendiente {
  codigo: string
  producto: ProductoOFF | null // null: sin red y sin copia del producto; se consulta al subir
  veces: number
  cuando: string
}

interface AlmacenLocal {
  getItem(k: string): string | null
  setItem(k: string, v: string): void
  removeItem(k: string): void
}

// La cola va ligada al usuario: en un móvil compartido no se sube nada a la cuenta de otro.
export function leerCola(almacen: AlmacenLocal, uid: string): Pendiente[] {
  try {
    const raw = almacen.getItem(LS_COLA_ESCANEOS)
    if (!raw) return []
    const c = JSON.parse(raw) as { uid?: string; items?: Pendiente[] }
    return c.uid === uid && Array.isArray(c.items) ? c.items : []
  } catch {
    return []
  }
}

function guardarCola(almacen: AlmacenLocal, uid: string, items: Pendiente[]): void {
  try {
    if (items.length === 0) almacen.removeItem(LS_COLA_ESCANEOS)
    else almacen.setItem(LS_COLA_ESCANEOS, JSON.stringify({ uid, items }))
  } catch {}
}

export function encolarEscaneo(
  almacen: AlmacenLocal,
  uid: string,
  codigo: string,
  producto: ProductoOFF | null,
  cuando: Date = new Date(),
): void {
  if (!codigoValido(codigo)) return
  const items = leerCola(almacen, uid)
  const iso = cuando.toISOString()
  const previo = items.find(i => i.codigo === codigo)
  if (previo) {
    previo.veces = Math.min(previo.veces + 1, MAX_VECES)
    if (iso > previo.cuando) previo.cuando = iso
    if (producto) previo.producto = producto
  } else {
    items.push({ codigo, producto, veces: 1, cuando: iso })
  }
  items.sort((a, b) => b.cuando.localeCompare(a.cuando))
  guardarCola(almacen, uid, items.slice(0, MAX_PENDIENTES))
}

export interface DependenciasCola {
  almacen: AlmacenLocal
  uid: string
  consultar: (codigo: string) => Promise<ResultadoOFF>
  registrar: (p: ProductoOFF, veces: number, cuando: Date) => Promise<boolean>
}

// Sube los pendientes de uno en uno. Cada subido sale de la cola al momento, así que
// si se corta a medias no se repite nada. Al primer fallo para y espera a la próxima vez.
export async function vaciarCola({ almacen, uid, consultar, registrar }: DependenciasCola) {
  let items = leerCola(almacen, uid)
  let subidos = 0
  let descartados = 0
  let consultas = 0

  for (const item of [...items]) {
    let p = item.producto
    if (!p) {
      if (consultas >= MAX_CONSULTAS_OFF) break
      consultas++
      const r = await consultar(item.codigo)
      if (r.tipo === "error") break
      if (r.tipo === "no_existe") {
        items = items.filter(i => i.codigo !== item.codigo)
        guardarCola(almacen, uid, items)
        descartados++
        continue
      }
      p = r.producto
    }
    if (!(await registrar(p, item.veces, new Date(item.cuando)))) break
    items = items.filter(i => i.codigo !== item.codigo)
    guardarCola(almacen, uid, items)
    subidos++
  }

  return { subidos, descartados, pendientes: items.length }
}
