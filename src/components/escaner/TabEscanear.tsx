"use client"

import { useState } from "react"
import { Tabs } from "@/components/ui"
import type { ProductoOFF } from "@/lib/openfoodfacts"
import BarcodeScanner from "./BarcodeScanner"
import HistorialEscaneos from "./HistorialEscaneos"

export type VistaEscanear = "escanear" | "historial"

const VISTAS = [
  { id: "escanear", label: "Escanear" },
  { id: "historial", label: "Historial" },
]

interface Props {
  onProductoAnadido: (producto: ProductoOFF, gramos: number) => void
  vistaInicial?: VistaEscanear
}

export default function TabEscanear({ onProductoAnadido, vistaInicial = "escanear" }: Props) {
  const [vista, setVista] = useState<VistaEscanear>(vistaInicial)

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <Tabs tabs={VISTAS} current={vista} onChange={id => setVista(id as VistaEscanear)} />
      {vista === "escanear" ? (
        <BarcodeScanner onProductoAnadido={onProductoAnadido} />
      ) : (
        <HistorialEscaneos onProductoAnadido={onProductoAnadido} onIrAEscanear={() => setVista("escanear")} />
      )}
    </div>
  )
}
