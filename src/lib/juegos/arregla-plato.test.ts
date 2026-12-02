import { describe, it, expect } from "vitest"
import {
  detectarErrores,
  puntuarArregla,
  calcularXpArregla,
  obtenerFeedbackArregla,
} from "./arregla-plato"
import { ESCENARIOS_ARREGLA } from "@/data/juegos/arregla-plato"

const escenario = ESCENARIOS_ARREGLA[0] // total-cena-post: 1 error (refresco)
const escenario2 = ESCENARIOS_ARREGLA[1] // molino-almuerzo-pre: 2 errores

describe("detectarErrores", () => {
  it("devuelve exactamente los ids marcados como esError", () => {
    expect(detectarErrores(escenario)).toEqual(["refresco"])
    expect(detectarErrores(escenario2)).toEqual(["patatas-fritas", "mantecado"])
  })
})

describe("puntuarArregla", () => {
  it("todas las correcciones correctas devuelven 100", () => {
    const correcciones = { refresco: "agua" }
    expect(puntuarArregla(correcciones, escenario)).toBe(100)
  })

  it("correccion incorrecta devuelve 0", () => {
    const correcciones = { refresco: "cerveza" }
    expect(puntuarArregla(correcciones, escenario)).toBe(0)
  })

  it("mitad correctas en escenario 2 errores devuelve 50", () => {
    const correcciones = { "patatas-fritas": "arroz", mantecado: "gominolas" }
    expect(puntuarArregla(correcciones, escenario2)).toBe(50)
  })
})

describe("calcularXpArregla", () => {
  it("puntuacion 100 devuelve 20 XP", () => {
    expect(calcularXpArregla(100)).toBe(20)
  })

  it("puntuacion 0 devuelve 10 XP", () => {
    expect(calcularXpArregla(0)).toBe(10)
  })
})

describe("obtenerFeedbackArregla", () => {
  it("devuelve la opcion elegida para cada idOrigen", () => {
    const correcciones = { refresco: "leche" }
    const feedback = obtenerFeedbackArregla(correcciones, escenario)
    expect(feedback).toHaveLength(1)
    expect(feedback[0].idOrigen).toBe("refresco")
    expect(feedback[0].opcionElegida.id).toBe("leche")
  })
})
