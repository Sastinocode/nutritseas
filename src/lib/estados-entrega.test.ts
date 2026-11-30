import { describe, it, expect } from "vitest"
import { ESTADOS_ENTREGA } from "./estados-entrega"

describe("ESTADOS_ENTREGA", () => {
  it("contiene exactamente los 5 estados de la migración 0009", () => {
    expect([...ESTADOS_ENTREGA]).toEqual([
      "pendiente",
      "enviada",
      "revisada",
      "aprobada",
      "rechazada",
    ])
  })

  it("no incluye valores no permitidos por la BD", () => {
    const noValidos = ["borrador", "cancelada", "completa", "archivada", "enviado"]
    for (const e of noValidos) {
      expect(ESTADOS_ENTREGA as readonly string[]).not.toContain(e)
    }
  })

  it("tiene exactamente 5 estados (ni más ni menos)", () => {
    expect(ESTADOS_ENTREGA).toHaveLength(5)
  })
})
