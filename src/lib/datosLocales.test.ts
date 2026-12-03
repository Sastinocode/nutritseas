import { beforeEach, describe, expect, it } from "vitest"
import { useNutriStore } from "./store"
import { borrarDatosPersonales, esClavePersonal } from "./datosLocales"

const PERSONALES = [
  "nutritseas-v1",
  "nt_diario_v1",
  "nt_escaneados_productos_v1",
  "nt_historial_escaner_v1",
  "nt_escaneos_cache_v1",
  "nt_escaneos_pendientes_v1",
  "nt_off_cache_v1",
  "nt_jardin",
  "nt_menu_reto_1234",
  "nt_plan_semana_1234",
]

function clavesGuardadas(): string[] {
  return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!)
}

describe("datos personales en el móvil", () => {
  beforeEach(() => localStorage.clear())

  it("1. tras resetAll no queda ninguna clave personal de la app", () => {
    useNutriStore.getState().setPerfil({ nombre: "Ana", peso: 60, talla: 165, edad: 20 })
    PERSONALES.forEach(k => localStorage.setItem(k, "{}"))
    localStorage.setItem("nt_onboarding_v1", "1")

    useNutriStore.getState().resetAll()

    const quedan = clavesGuardadas()
    expect(quedan.filter(esClavePersonal)).toEqual([])
    expect(quedan).toContain("nt_onboarding_v1")
    expect(useNutriStore.getState().perfil.peso).toBeNull()
  })

  it("2. no toca claves que no son de la app", () => {
    localStorage.setItem("sb-proyecto-auth-token", "x")
    localStorage.setItem("nt_diario_v1", "{}")
    expect(borrarDatosPersonales(localStorage)).toEqual(["nt_diario_v1"])
    expect(clavesGuardadas()).toEqual(["sb-proyecto-auth-token"])
  })

  it("3. una clave nueva de la app se trata como personal por defecto", () => {
    expect(esClavePersonal("nt_algo_nuevo_v2")).toBe(true)
    expect(esClavePersonal("nt_onboarding_v1")).toBe(false)
  })
})
