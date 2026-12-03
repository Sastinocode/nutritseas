// Claves de localStorage de la app (todas empiezan por "nt_" o "nutritseas"):
//   nutritseas-v1               perfil (peso, talla, edad) y progreso del quiz   → personal
//   nt_diario_v1                diario de comidas                                → personal
//   nt_escaneados_productos_v1  productos escaneados añadidos al diario          → personal
//   nt_historial_escaner_v1     historial antiguo de escaneos                    → personal
//   nt_escaneos_cache_v1        copia del historial para verlo sin conexión      → personal
//   nt_escaneos_pendientes_v1   escaneos hechos sin conexión, por subir          → personal
//   nt_off_cache_v1             productos consultados (revela qué has escaneado) → personal
//   nt_jardin                   progreso del jardín                              → personal
//   nt_menu_reto_<uid>          día en que enviaste el reto de menú              → personal
//   nt_plan_semana_<uid>        plan semanal de menús                            → personal
//   nt_onboarding_v1            ya se vio la guía de inicio                      → ajuste
// El modo oscuro no se guarda: sigue el ajuste del propio móvil.
//
// Se borra todo lo de la app salvo los ajustes de esta lista, para que una
// clave nueva quede cubierta aunque nadie se acuerde de añadirla aquí.
export const AJUSTES_NO_PERSONALES = ["nt_onboarding_v1"]

const PREFIJOS_APP = ["nt_", "nutritseas"]

interface AlmacenRecorrible {
  readonly length: number
  key(i: number): string | null
  removeItem(k: string): void
}

export function esClavePersonal(clave: string): boolean {
  return PREFIJOS_APP.some(p => clave.startsWith(p)) && !AJUSTES_NO_PERSONALES.includes(clave)
}

export function borrarDatosPersonales(almacen: AlmacenRecorrible): string[] {
  const claves: string[] = []
  for (let i = 0; i < almacen.length; i++) {
    const k = almacen.key(i)
    if (k && esClavePersonal(k)) claves.push(k)
  }
  claves.forEach(k => almacen.removeItem(k))
  return claves
}
