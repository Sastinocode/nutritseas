import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import ModalComparar from "./ModalComparar"
import type { ProductoOFF } from "@/lib/openfoodfacts"

const P1: ProductoOFF = {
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

const P2: ProductoOFF = {
  barcode: "8410169001038",
  nombre: "Pan Integral",
  marca: "Bimbo",
  imagen: null,
  kcal: 240, p: 8.5, c: 44, g: 3.0,
  fib: 5, azuc: 5, sat: 0.5, na: 0.4,
  porcion: 40,
  nutriScore: "b",
  nova: 3,
  alergenos: ["gluten"],
  aditivos: [],
}

describe("ModalComparar", () => {
  it("1. muestra nombres de los dos productos", () => {
    render(<ModalComparar a={P1} b={P2} onCerrar={vi.fn()} />)
    expect(screen.getByText("Leche Entera")).toBeTruthy()
    expect(screen.getByText("Pan Integral")).toBeTruthy()
  })

  it("2. muestra kcal de ambos productos", () => {
    render(<ModalComparar a={P1} b={P2} onCerrar={vi.fn()} />)
    expect(screen.getByText("65")).toBeTruthy()
    expect(screen.getByText("240")).toBeTruthy()
  })

  it("3. muestra badges NS de ambos", () => {
    render(<ModalComparar a={P1} b={P2} onCerrar={vi.fn()} />)
    expect(screen.getAllByText("NS·B").length).toBe(2)
  })

  it("4. muestra badges NOVA distintos", () => {
    render(<ModalComparar a={P1} b={P2} onCerrar={vi.fn()} />)
    expect(screen.getByText("NOVA 1")).toBeTruthy()
    expect(screen.getByText("NOVA 3")).toBeTruthy()
  })
})
