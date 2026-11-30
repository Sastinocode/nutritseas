import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import ProductCard from "./ProductCard"
import type { ProductoOFF } from "@/lib/openfoodfacts"

const BASE: ProductoOFF = {
  barcode: "8410297000013",
  nombre: "Leche Entera",
  marca: "Pascual",
  imagen: null,
  kcal: 65, p: 3.2, c: 4.7, g: 3.5,
  fib: 0, azuc: 4.7, sat: 2.1, na: 0.05,
  porcion: 250,
  nutriScore: "b",
  nova: 1,
  alergenos: ["milk"],
  aditivos: [],
}

describe("ProductCard", () => {
  it("1. muestra nombre y marca", () => {
    render(<ProductCard producto={BASE} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    expect(screen.getByText("Leche Entera")).toBeTruthy()
    expect(screen.getByText("Pascual")).toBeTruthy()
  })

  it("2. muestra valores por 100g", () => {
    render(<ProductCard producto={BASE} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    // kcal redondeada
    expect(screen.getByText("65")).toBeTruthy()
  })

  it("3. badge Nutri-Score correcto", () => {
    render(<ProductCard producto={BASE} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    expect(screen.getByText("NS·B")).toBeTruthy()
  })

  it("4. badge NOVA correcto", () => {
    render(<ProductCard producto={BASE} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    expect(screen.getByText("NOVA 1")).toBeTruthy()
  })

  it("5. aditivo conocido aparece si está en aditivos.ts", () => {
    const conAditivo: ProductoOFF = { ...BASE, aditivos: ["E407"] }
    render(<ProductCard producto={conAditivo} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    // E407 está en aditivos.ts (Carragenanos)
    expect(screen.getByText("E407")).toBeTruthy()
  })

  it("6. aviso ODbL y disclaimer médico presentes", () => {
    render(<ProductCard producto={BASE} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    expect(screen.getByText(/ODbL/)).toBeTruthy()
    expect(screen.getByText(/médico o dietista/)).toBeTruthy()
  })

  it("7. sección semáforo FSA visible", () => {
    render(<ProductCard producto={BASE} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    expect(screen.getByText(/Semáforo FSA/i)).toBeTruthy()
  })

  it("8. aviso EFSA visible cuando hay aditivos", () => {
    const conAditivo: ProductoOFF = { ...BASE, aditivos: ["E407"] }
    render(<ProductCard producto={conAditivo} onAnadir={vi.fn()} onVolver={vi.fn()} />)
    expect(screen.getAllByText(/EFSA/).length).toBeGreaterThan(0)
  })
})
