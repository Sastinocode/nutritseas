import { beforeEach, describe, expect, it } from "vitest"
import { entrarComoUsuario, useNutriStore } from "./store"
import {
  CLAVES_CON_COPIA,
  LS_PROPIETARIO,
  cerrarSesionLocal,
  esClavePersonal,
  guardadoDe,
  prepararDatosDeUsuario,
} from "./datosLocales"
import { LS_COLA_ESCANEOS, encolarEscaneo, leerCola } from "./colaEscaneos"

const ANA = "uid-ana"
const LUIS = "uid-luis"

// Lo que solo existe en el móvil (se guarda a nombre del usuario en el cierre normal).
const SOLO_MOVIL = ["nt_diario_v1", "nt_escaneados_productos_v1", "nt_jardin"]

function claves(): string[] {
  return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).sort()
}

function rellenarComo(uid: string) {
  localStorage.setItem(LS_PROPIETARIO, uid)
  useNutriStore.getState().setPerfil({ nombre: uid, peso: 60, talla: 165, edad: 20 })
  SOLO_MOVIL.forEach(k => localStorage.setItem(k, `"${k} de ${uid}"`))
  CLAVES_CON_COPIA.forEach(k => localStorage.setItem(k, "{}"))
  localStorage.setItem(`nt_plan_semana_${uid}`, "{}")
  localStorage.setItem(`nt_menu_reto_${uid}`, "{}")
  encolarEscaneo(localStorage, uid, "8410000000000", null)
  localStorage.setItem("nt_onboarding_v1", "1")
}

describe("cerrar sesión normal", () => {
  beforeEach(() => localStorage.clear())

  it("1. no deja nada personal a la vista y guarda lo del móvil a nombre del usuario", () => {
    rellenarComo(ANA)
    useNutriStore.getState().resetAll(ANA, "normal")

    expect(claves()).toEqual(
      [guardadoDe(ANA), "nt_menu_reto_uid-ana", "nt_onboarding_v1", "nt_plan_semana_uid-ana"].sort(),
    )
    const guardado = JSON.parse(localStorage.getItem(guardadoDe(ANA))!)
    expect(Object.keys(guardado).sort()).toEqual(["nutritseas-v1", ...SOLO_MOVIL].sort())
    expect(JSON.parse(guardado["nutritseas-v1"]).state.perfil.peso).toBe(60)
    expect(useNutriStore.getState().perfil.peso).toBeNull()
  })

  it("2. borra lo que tiene copia en Supabase y los escaneos sin subir", () => {
    rellenarComo(ANA)
    useNutriStore.getState().resetAll(ANA, "normal")
    for (const k of [...CLAVES_CON_COPIA, LS_COLA_ESCANEOS, LS_PROPIETARIO]) {
      expect(localStorage.getItem(k)).toBeNull()
    }
  })

  it("3. al volver a entrar recupera su diario, su jardín y su perfil", () => {
    rellenarComo(ANA)
    useNutriStore.getState().resetAll(ANA, "normal")
    entrarComoUsuario(ANA)

    SOLO_MOVIL.forEach(k => expect(localStorage.getItem(k)).toBe(`"${k} de ${ANA}"`))
    expect(useNutriStore.getState().perfil.peso).toBe(60)
    expect(localStorage.getItem(guardadoDe(ANA))).toBeNull()
    expect(localStorage.getItem(LS_PROPIETARIO)).toBe(ANA)
  })

  it("4. otro alumno que entra no ve ni mezcla los datos guardados", () => {
    rellenarComo(ANA)
    useNutriStore.getState().resetAll(ANA, "normal")
    entrarComoUsuario(LUIS)

    SOLO_MOVIL.forEach(k => expect(localStorage.getItem(k)).toBeNull())
    expect(useNutriStore.getState().perfil.peso).toBeNull()
    expect(localStorage.getItem(guardadoDe(ANA))).not.toBeNull()

    // Luis usa la app, cierra sesión y Ana vuelve: cada uno tiene lo suyo.
    localStorage.setItem("nt_diario_v1", '"diario de Luis"')
    useNutriStore.getState().resetAll(LUIS, "normal")
    entrarComoUsuario(ANA)
    expect(localStorage.getItem("nt_diario_v1")).toBe(`"nt_diario_v1 de ${ANA}"`)
    expect(JSON.parse(localStorage.getItem(guardadoDe(LUIS))!)["nt_diario_v1"]).toBe('"diario de Luis"')
  })
})

describe("cerrar sesión y borrar mis datos de este móvil", () => {
  beforeEach(() => localStorage.clear())

  it("5. no queda nada personal del usuario, solo los ajustes", () => {
    rellenarComo(ANA)
    useNutriStore.getState().resetAll(ANA, "borrar")

    expect(claves()).toEqual(["nt_onboarding_v1"])
    expect(useNutriStore.getState().perfil.peso).toBeNull()
  })

  it("6. también borra lo que tenía guardado de antes, pero respeta lo de otros alumnos", () => {
    localStorage.setItem(guardadoDe(ANA), "{}")
    localStorage.setItem(guardadoDe(LUIS), "{}")
    localStorage.setItem("nt_plan_semana_uid-luis", "{}")
    rellenarComo(ANA)
    useNutriStore.getState().resetAll(ANA, "borrar")

    expect(claves()).toEqual([guardadoDe(LUIS), "nt_onboarding_v1", "nt_plan_semana_uid-luis"].sort())
  })
})

describe("reglas generales", () => {
  beforeEach(() => localStorage.clear())

  it("7. no toca claves que no son de la app (como la sesión de Supabase)", () => {
    localStorage.setItem("sb-proyecto-auth-token", "x")
    localStorage.setItem("nt_diario_v1", "{}")
    cerrarSesionLocal(localStorage, ANA, "borrar")
    expect(claves()).toEqual(["sb-proyecto-auth-token"])
  })

  it("8. una clave nueva de la app se trata como personal por defecto", () => {
    expect(esClavePersonal("nt_algo_nuevo_v2")).toBe(true)
    expect(esClavePersonal("nt_onboarding_v1")).toBe(false)
    localStorage.setItem("nt_algo_nuevo_v2", "x")
    cerrarSesionLocal(localStorage, ANA, "normal")
    expect(localStorage.getItem("nt_algo_nuevo_v2")).toBeNull()
    expect(JSON.parse(localStorage.getItem(guardadoDe(ANA))!)["nt_algo_nuevo_v2"]).toBe("x")
  })
})

describe("escaneos sin subir", () => {
  beforeEach(() => localStorage.clear())

  it("9. el mismo usuario que vuelve a entrar conserva sus escaneos pendientes", () => {
    localStorage.setItem(LS_PROPIETARIO, ANA)
    encolarEscaneo(localStorage, ANA, "8410000000000", null)
    prepararDatosDeUsuario(localStorage, ANA)
    expect(leerCola(localStorage, ANA)).toHaveLength(1)
  })

  it("10. si entra otro usuario distinto, los pendientes del anterior se descartan", () => {
    localStorage.setItem(LS_PROPIETARIO, ANA)
    encolarEscaneo(localStorage, ANA, "8410000000000", null)
    prepararDatosDeUsuario(localStorage, LUIS)
    expect(localStorage.getItem(LS_COLA_ESCANEOS)).toBeNull()
    expect(localStorage.getItem(LS_PROPIETARIO)).toBe(LUIS)
  })
})
