import { describe, it, expect } from "vitest"
import { ADITIVOS, buscarAditivo } from "./aditivos"

// Lista explícita de aditivos NO autorizados en la UE como aditivo alimentario.
// Solo estos pueden ir en semáforo ROJO.
const NO_AUTORIZADOS_UE: string[] = ["E171"]

describe("aditivos — semáforo y fuente", () => {
  it("1. ningún aditivo autorizado va en rojo (solo los de la lista explícita)", () => {
    const rojosNoPermitidos = ADITIVOS.filter(
      (a) => a.semaforo === "rojo" && !NO_AUTORIZADOS_UE.includes(a.codigo)
    )
    expect(rojosNoPermitidos).toHaveLength(0)
  })

  it("2. todos los aditivos tienen campo fuente no vacío", () => {
    const sinFuente = ADITIVOS.filter((a) => !a.fuente || a.fuente.trim() === "")
    expect(sinFuente).toHaveLength(0)
  })

  it("3. E171 (dióxido de titanio) está en rojo", () => {
    const a = buscarAditivo("E171")
    expect(a).toBeTruthy()
    expect(a!.semaforo).toBe("rojo")
  })

  it("4. E102 (tartrazina) es ámbar, no rojo", () => {
    const a = buscarAditivo("E102")
    expect(a).toBeTruthy()
    expect(a!.semaforo).toBe("ambar")
  })

  it("5. E250 (nitrito sódico) es ámbar, no rojo", () => {
    const a = buscarAditivo("E250")
    expect(a).toBeTruthy()
    expect(a!.semaforo).toBe("ambar")
  })

  it("6. E320 (BHA) es ámbar, no rojo", () => {
    const a = buscarAditivo("E320")
    expect(a).toBeTruthy()
    expect(a!.semaforo).toBe("ambar")
  })

  it("7. E300 (vitamina C) es verde", () => {
    const a = buscarAditivo("E300")
    expect(a).toBeTruthy()
    expect(a!.semaforo).toBe("verde")
  })

  it("8. E621 (glutamato) no menciona el síndrome del restaurante chino", () => {
    const a = buscarAditivo("E621")
    expect(a).toBeTruthy()
    expect(a!.descripcion.toLowerCase()).not.toContain("restaurante chino")
  })

  it("9. ningún aditivo tiene texto alarmista sin respaldo ('cancerígeno potencial')", () => {
    const alarmistas = ADITIVOS.filter((a) =>
      a.descripcion.toLowerCase().includes("cancerígeno potencial")
    )
    expect(alarmistas).toHaveLength(0)
  })
})
