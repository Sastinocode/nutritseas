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

  it("valor ninguno devuelve true (siempre valido)", () => {
    expect(validarAsignacion(["ninguno"], SUPS)).toBe(true)
  })
})

const perfilAlex = situacion.perfiles[0] // ideales: cre, pro; ningunoCorrecto: false

describe("puntuarPerfil - perfil con suplementos", () => {
  it("sup ideal asignado devuelve 100", () => {
    expect(puntuarPerfil(["cre"], perfilAlex)).toBe(100)
  })

  it("sup aceptable (sin ideal) devuelve 50", () => {
    expect(puntuarPerfil(["caf"], perfilAlex)).toBe(50)
  })

  it("ninguno devuelve 0 cuando ningunoCorrecto es false", () => {
    expect(puntuarPerfil(["ninguno"], perfilAlex)).toBe(0)
  })

  it("asignacion vacia devuelve 0 cuando ningunoCorrecto es false", () => {
    expect(puntuarPerfil([], perfilAlex)).toBe(0)
  })
})

// Perfil vera: ningunoCorrecto: true (balneario-acuatico, dia 3)
const vera = SITUACIONES_COOP.find(s => s.id === "balneario-acuatico")!.perfiles.find(
  p => p.id === "vera"
)!

describe("puntuarPerfil - perfil ningunoCorrecto", () => {
  it("ninguno devuelve 100 cuando ningunoCorrecto es true", () => {
    expect(puntuarPerfil(["ninguno"], vera)).toBe(100)
  })

  it("asignacion vacia devuelve 100 cuando ningunoCorrecto es true", () => {
    expect(puntuarPerfil([], vera)).toBe(100)
  })

  it("asignar sups devuelve 0 cuando ningunoCorrecto es true", () => {
    expect(puntuarPerfil(["cre"], vera)).toBe(0)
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

  it("puntuacion 0 devuelve 10 XP", () => {
    expect(calcularXpCoop(0)).toBe(10)
  })
})
