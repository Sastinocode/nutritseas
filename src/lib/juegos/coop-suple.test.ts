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

// Perfiles esMenor: vera (dia 3), dani (dia 4), sofia (dia 5)
describe("perfiles esMenor", () => {
  it("vera tiene esMenor true", () => {
    expect(vera.esMenor).toBe(true)
  })

  it("vera tiene explicacionNinguno definido", () => {
    expect(vera.explicacionNinguno).toBeTruthy()
  })

  const dani = SITUACIONES_COOP.find(s => s.id === "pabellon-basket")!.perfiles.find(
    p => p.id === "dani"
  )!
  it("dani tiene esMenor true", () => {
    expect(dani.esMenor).toBe(true)
  })

  it("dani tiene explicacionNinguno definido", () => {
    expect(dani.explicacionNinguno).toBeTruthy()
  })

  const sofia = SITUACIONES_COOP.find(s => s.id === "total-crossfit")!.perfiles.find(
    p => p.id === "sofia"
  )!
  it("sofia tiene esMenor true", () => {
    expect(sofia.esMenor).toBe(true)
  })
})

// Clara (dia 2): deficit hierro confirmado → med es ideal
const clara = SITUACIONES_COOP.find(s => s.id === "rio-remo")!.perfiles.find(
  p => p.id === "clara"
)!

describe("puntuarPerfil - clara (analitica confirmada)", () => {
  it("clara tiene ningunoCorrecto false", () => {
    expect(clara.ningunoCorrecto).toBe(false)
  })

  it("med (hierro) es ideal para clara", () => {
    expect(clara.supIdeales).toContain("med")
  })

  it("med asignado a clara devuelve 100", () => {
    expect(puntuarPerfil(["med"], clara)).toBe(100)
  })

  it("pro (aceptable) para clara devuelve 50", () => {
    expect(puntuarPerfil(["pro"], clara)).toBe(50)
  })

  it("ninguno para clara devuelve 0 (ningunoCorrecto false)", () => {
    expect(puntuarPerfil(["ninguno"], clara)).toBe(0)
  })
})

// Pablo (dia 6): sospecha hierro SIN analitica → ningunoCorrecto true
const pablo = SITUACIONES_COOP.find(s => s.id === "ope-multideporte")!.perfiles.find(
  p => p.id === "pablo"
)!

describe("puntuarPerfil - pablo (sin analitica)", () => {
  it("pablo tiene ningunoCorrecto true", () => {
    expect(pablo.ningunoCorrecto).toBe(true)
  })

  it("pablo no tiene esMenor (es adulto)", () => {
    expect(pablo.esMenor).toBeUndefined()
  })

  it("pablo tiene explicacionNinguno definido", () => {
    expect(pablo.explicacionNinguno).toBeTruthy()
  })

  it("ninguno para pablo devuelve 100", () => {
    expect(puntuarPerfil(["ninguno"], pablo)).toBe(100)
  })

  it("med asignado a pablo devuelve 0 (sin analitica)", () => {
    expect(puntuarPerfil(["med"], pablo)).toBe(0)
  })
})

// Suplementos tentacion (l:"r") puntuan 0
describe("tentacion - suplementos rojos puntuan 0", () => {
  it("bca (rojo) puntua 0 en dani", () => {
    const dani = SITUACIONES_COOP.find(s => s.id === "pabellon-basket")!.perfiles.find(
      p => p.id === "dani"
    )!
    expect(puntuarPerfil(["bca"], dani)).toBe(0)
  })

  it("qua (rojo) puntua 0 en sofia", () => {
    const sofia = SITUACIONES_COOP.find(s => s.id === "total-crossfit")!.perfiles.find(
      p => p.id === "sofia"
    )!
    expect(puntuarPerfil(["qua"], sofia)).toBe(0)
  })

  it("mul (rojo) puntua 0 en alex (no esta en sus ideales)", () => {
    const alex = situacion.perfiles.find(p => p.id === "alex")!
    expect(puntuarPerfil(["mul"], alex)).toBe(0)
  })
})

// suplementosTentacion presente en dias 1, 4, 5
describe("suplementosTentacion en situaciones", () => {
  it("padel-molino tiene suplementosTentacion con mul", () => {
    const sit = SITUACIONES_COOP.find(s => s.id === "padel-molino")!
    expect(sit.suplementosTentacion).toContain("mul")
  })

  it("pabellon-basket tiene suplementosTentacion con bca", () => {
    const sit = SITUACIONES_COOP.find(s => s.id === "pabellon-basket")!
    expect(sit.suplementosTentacion).toContain("bca")
  })

  it("total-crossfit tiene suplementosTentacion con qua", () => {
    const sit = SITUACIONES_COOP.find(s => s.id === "total-crossfit")!
    expect(sit.suplementosTentacion).toContain("qua")
  })
})
