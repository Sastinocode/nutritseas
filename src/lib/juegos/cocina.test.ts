import { describe, it, expect } from "vitest"
import { puntuarCocina, calcularXpCocina, obtenerFeedbackCocina } from "./cocina"
import { ESCENARIOS_COCINA } from "@/data/juegos/cocina"

// pabellon-pre: 3 picks, solo 2 opciones de 10 → puntua mixto
const escenario = ESCENARIOS_COCINA[0]
// total-training-post: 2 picks, 2 opciones de 10 → seleccion perfecta = 100
const escenarioPerfecto = ESCENARIOS_COCINA[1]

describe("puntuarCocina", () => {
  it("seleccion perfecta devuelve 100", () => {
    // batido-platano (10) + pollo-arroz (10) = 20/20 = 100
    expect(puntuarCocina(["batido-platano", "pollo-arroz"], escenarioPerfecto)).toBe(100)
  })

  it("seleccion mixta devuelve valor intermedio correcto", () => {
    // 1 de 10 + 1 de 5 + 1 de 0 = 15/30 = 50
    const seleccion = ["platano-yogur", "bocadillo-embutido", "patatas-fritas"]
    expect(puntuarCocina(seleccion, escenario)).toBe(50)
  })

  it("seleccion vacia devuelve 0", () => {
    expect(puntuarCocina([], escenario)).toBe(0)
  })
})

describe("calcularXpCocina", () => {
  it("puntuacion 100 devuelve 30 XP", () => {
    expect(calcularXpCocina(100)).toBe(30)
  })

  it("puntuacion 0 devuelve 10 XP", () => {
    expect(calcularXpCocina(0)).toBe(10)
  })
})

describe("obtenerFeedbackCocina", () => {
  it("devuelve solo las opciones seleccionadas", () => {
    const seleccion = ["platano-yogur", "pasta-atun"]
    const feedback = obtenerFeedbackCocina(seleccion, escenario)
    expect(feedback).toHaveLength(2)
    expect(feedback.map(f => f.id)).toEqual(["platano-yogur", "pasta-atun"])
  })

  it("ignora ids inexistentes sin devolver undefined", () => {
    const seleccion = ["platano-yogur", "id-que-no-existe"]
    const feedback = obtenerFeedbackCocina(seleccion, escenario)
    expect(feedback).toHaveLength(1)
    expect(feedback[0].id).toBe("platano-yogur")
  })
})
