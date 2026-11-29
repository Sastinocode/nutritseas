import { describe, it, expect } from "vitest"
import { ALIMENTOS } from "./alimentos"
import { coherenciaEnergetica } from "@/lib/nutricion"

// vino-tinto falla Atwater porque el alcohol aporta 7 kcal/g, no contabilizados en la fórmula
const IDS_ALCOHOL = new Set(["vino-tinto"])

describe("ALIMENTOS – coherencia energética", () => {
  const candidatos = ALIMENTOS.filter(
    (a) => a.kcal > 50 && !IDS_ALCOHOL.has(a.id)
  )

  it("tiene más de 200 alimentos en total", () => {
    expect(ALIMENTOS.length).toBeGreaterThan(200)
  })

  it.each(candidatos.map((a) => [a.id, a] as [string, typeof a]))(
    "%s: 4P+4C+9G ≈ kcal (±15%%)",
    (_id, a) => {
      const r = coherenciaEnergetica(a.kcal, a.p, a.c, a.g)
      expect(
        r.ok,
        `${a.id}: kcal=${a.kcal} calc=${r.kcalCalculada.toFixed(1)} desv=${(r.desviacion * 100).toFixed(1)}%`
      ).toBe(true)
    }
  )
})
