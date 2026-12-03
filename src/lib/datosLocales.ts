import { LS_COLA_ESCANEOS } from "./colaEscaneos"

// Claves de localStorage de la app (todas empiezan por "nt_" o "nutritseas"):
//
// Solo existen en el móvil (al cerrar sesión normal se guardan aparte, a nombre del usuario):
//   nutritseas-v1               perfil (peso, talla, edad) y progreso del quiz
//   nt_diario_v1                diario de comidas
//   nt_escaneados_productos_v1  productos escaneados añadidos al diario
//   nt_jardin                   progreso del jardín
// Ya llevan el usuario en el nombre (no hace falta guardarlas aparte):
//   nt_plan_semana_<uid>        plan semanal de menús
//   nt_menu_reto_<uid>          día en que enviaste el reto de menú
// Tienen copia en Supabase o se pueden volver a pedir (se borran siempre al cerrar sesión):
//   nt_escaneos_cache_v1        copia del historial para verlo sin conexión
//   nt_off_cache_v1             productos consultados en Open Food Facts
//   nt_historial_escaner_v1     historial antiguo de escaneos
// Escaneos sin subir (se pierden al cerrar sesión; la confirmación lo avisa):
//   nt_escaneos_pendientes_v1
// Control:
//   nt_propietario              usuario dueño de los datos que hay ahora en el móvil
//   nt_guardado_<uid>           datos de un usuario que cerró sesión, a la espera de que vuelva
// Ajustes, no personales (no se tocan nunca):
//   nt_onboarding_v1            ya se vio la guía de inicio
// El modo oscuro no se guarda: sigue el ajuste del propio móvil.
//
// Cualquier clave nueva de la app que no esté en estas listas se trata como dato
// personal "solo en el móvil", para que nunca pase de un usuario a otro.

export const AJUSTES_NO_PERSONALES = ["nt_onboarding_v1"]
export const CLAVES_CON_COPIA = ["nt_escaneos_cache_v1", "nt_off_cache_v1", "nt_historial_escaner_v1"]
export const LS_PROPIETARIO = "nt_propietario"
export const CLAVE_STORE = "nutritseas-v1"
const PREFIJO_GUARDADO = "nt_guardado_"
const PREFIJOS_POR_USUARIO = ["nt_plan_semana_", "nt_menu_reto_"]
const PREFIJOS_APP = ["nt_", "nutritseas"]

export type ModoCierre = "normal" | "borrar"

interface Almacen {
  readonly length: number
  key(i: number): string | null
  getItem(k: string): string | null
  setItem(k: string, v: string): void
  removeItem(k: string): void
}

function clavesDeLaApp(almacen: Almacen): string[] {
  const claves: string[] = []
  for (let i = 0; i < almacen.length; i++) {
    const k = almacen.key(i)
    if (k && PREFIJOS_APP.some(p => k.startsWith(p))) claves.push(k)
  }
  return claves
}

export function esClavePersonal(clave: string): boolean {
  return PREFIJOS_APP.some(p => clave.startsWith(p)) && !AJUSTES_NO_PERSONALES.includes(clave)
}

export function guardadoDe(uid: string): string {
  return PREFIJO_GUARDADO + uid
}

// uid = null solo si no se sabe quién es: entonces no se puede guardar nada a su nombre.
export function cerrarSesionLocal(almacen: Almacen, uid: string | null, modo: ModoCierre): void {
  const aparte: Record<string, string> = {}

  for (const k of clavesDeLaApp(almacen)) {
    if (AJUSTES_NO_PERSONALES.includes(k)) continue

    const esGuardado = k.startsWith(PREFIJO_GUARDADO)
    const esPorUsuario = PREFIJOS_POR_USUARIO.some(p => k.startsWith(p))
    const esMio = uid !== null && (k === guardadoDe(uid) || PREFIJOS_POR_USUARIO.some(p => k === p + uid))

    if (esGuardado || esPorUsuario) {
      // Lo de otros alumnos se respeta; lo mío solo se borra si lo pido.
      if (esMio && modo === "borrar") almacen.removeItem(k)
      continue
    }
    if (CLAVES_CON_COPIA.includes(k) || k === LS_COLA_ESCANEOS || k === LS_PROPIETARIO) {
      almacen.removeItem(k)
      continue
    }
    // Resto: datos que solo existen en el móvil.
    const valor = almacen.getItem(k)
    if (modo === "normal" && uid !== null && valor !== null) aparte[k] = valor
    if (modo === "borrar" || uid !== null) almacen.removeItem(k)
  }

  if (Object.keys(aparte).length > 0) {
    almacen.setItem(guardadoDe(uid!), JSON.stringify(aparte))
  }
}

// Al entrar: deja en el móvil los datos de este usuario y aparta los de quien hubiera antes.
export function prepararDatosDeUsuario(almacen: Almacen, uid: string): void {
  const propietario = almacen.getItem(LS_PROPIETARIO)
  if (propietario && propietario !== uid) cerrarSesionLocal(almacen, propietario, "normal")

  const raw = almacen.getItem(guardadoDe(uid))
  if (raw) {
    try {
      const datos = JSON.parse(raw) as Record<string, string>
      for (const [k, v] of Object.entries(datos)) almacen.setItem(k, v)
    } catch {}
    almacen.removeItem(guardadoDe(uid))
  }
  almacen.setItem(LS_PROPIETARIO, uid)
}

// Sesiones abiertas antes de existir nt_propietario: los datos del móvil son de quien está dentro.
export function anotarPropietarioSiFalta(almacen: Almacen, uid: string): void {
  try {
    if (!almacen.getItem(LS_PROPIETARIO)) almacen.setItem(LS_PROPIETARIO, uid)
  } catch {}
}

export function propietarioActual(almacen: Pick<Almacen, "getItem">): string | null {
  try {
    return almacen.getItem(LS_PROPIETARIO)
  } catch {
    return null
  }
}
