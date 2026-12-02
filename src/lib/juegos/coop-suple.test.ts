import { describe, it, expect } from "vitest"
import { validarAsignacion, puntuarPerfil, puntuarCoop, calcularXpCoop } from "./coop-suple"
import { SUPS } from "@/data/suplementos"
import { SITUACIONES_COOP } from "@/data/juegos/coop-suple"

const situacion = SITUACIONES_COOP[0] // padel-molino

describe("validarAsignacion", () => {
  it("sup de semaforo r devuelve false", () => {
    expect(validarAsignacion(["bca"], SUPS)).toBe(false)
  })

  it("sups de semaforo g y a devuelven true", () => {
    expect(validarAsignacion(["cre", "om3"], SUPS)).toBe(true)
  })

  it("lista vacia devuelve true", () => {
    expect(validarAsignacion([], SUPS)).toBe(true)
  })
})

const perfilAlex = situacion.perfiles[0] // ideales: cre, pro

describe("puntuarPerfil", () => {
  it("sup ideal asignado devuelve 100", () => {
    expect(puntuarPerfil(["cre"], perfilAlex)).toBe(100)
  })

  it("sup aceptable (sin ideal) devuelve 50", () => {
    expect(puntuarPerfil(["caf"], perfilAlex)).toBe(50)
  })
})

describe("puntuarCoop", () => {
  it("equipo perfecto devuelve 100", () => {
    // Alex: cre (ideal), Sam: cre (ideal), Jordan: nit (ideal)
    const asignaciones = {
      alex: ["cre"],
      sam: ["cre"],
      jordan: ["nit"],
    }
    expect(puntuarCoop(asignaciones, situacion)).toBe(100)
  })
})

describe("calcularXpCoop", () => {
  it("puntuacion 100 devuelve 35 XP", () => {
    expect(calcularXpCoop(100)).toBe(35)
  })
})
