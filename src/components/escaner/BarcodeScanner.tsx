"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, Keyboard, RotateCcw, X } from "lucide-react"
import { buscarConCache } from "@/lib/openfoodfacts"
import type { ProductoOFF } from "@/lib/openfoodfacts"
import { createClient } from "@/lib/supabase/client"
import { registrarEscaneo } from "@/lib/escaneos"
import { encolarEscaneo } from "@/lib/colaEscaneos"
import { propietarioActual } from "@/lib/datosLocales"
import ProductCard from "./ProductCard"

// BarcodeDetector API (Chrome 83+, Safari iOS 17+)
declare class BarcodeDetector {
  constructor(options?: { formats: string[] })
  detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>
  static getSupportedFormats(): Promise<string[]>
}

type Estado = "idle" | "scanning" | "loading" | "result" | "error" | "sin_red" | "manual"

// Sube el escaneo al historial; si no se puede (sin red), lo deja en el móvil
// para subirlo cuando vuelva la conexión. Devuelve si quedó guardado de alguna forma.
async function guardarEscaneo(codigo: string, p: ProductoOFF | null): Promise<boolean> {
  try {
    const supabase = createClient()
    // Sin red más de una hora la sesión caduca y getSession no da usuario: el escaneo
    // se guarda igualmente a nombre de quien es el dueño de los datos de este móvil.
    const sesion = await supabase.auth.getSession().catch(() => null)
    const uid = sesion?.data.session?.user.id ?? propietarioActual(localStorage)
    if (!uid) return false
    if (p && navigator.onLine !== false && (await registrarEscaneo(supabase, p))) return true
    encolarEscaneo(localStorage, uid, codigo, p)
    return true
  } catch {
    return false
  }
}

interface Props {
  onProductoAnadido: (producto: ProductoOFF, gramos: number) => void
}

export default function BarcodeScanner({ onProductoAnadido }: Props) {
  const [estado, setEstado] = useState<Estado>("idle")
  const [producto, setProducto] = useState<ProductoOFF | null>(null)
  const [codigoManual, setCodigoManual] = useState("")
  const [codigoPendiente, setCodigoPendiente] = useState<string | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<InstanceType<typeof BarcodeDetector> | null>(null)
  const escaneandoRef = useRef(false)

  function soportaBarcodeDetector() {
    return typeof window !== "undefined" && "BarcodeDetector" in window
  }

  function pararCamara() {
    escaneandoRef.current = false
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }

  useEffect(() => {
    return () => { pararCamara() }
  }, [])

  async function empezarEscaneo() {
    if (!soportaBarcodeDetector()) {
      setEstado("manual")
      return
    }
    setEstado("scanning")
    try {
      detectorRef.current = new BarcodeDetector({
        formats: ["ean_13", "ean_8", "upc_a", "upc_e"],
      })
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        escaneandoRef.current = true
        bucleDeteccion()
      }
    } catch {
      pararCamara()
      setEstado("manual")
    }
  }

  async function bucleDeteccion() {
    if (!escaneandoRef.current || !videoRef.current || !detectorRef.current) return
    try {
      const codes = await detectorRef.current.detect(videoRef.current)
      if (codes.length > 0) {
        const barcode = codes[0].rawValue
        pararCamara()
        await buscar(barcode)
        return
      }
    } catch {}
    if (escaneandoRef.current) requestAnimationFrame(bucleDeteccion)
  }

  async function buscar(barcode: string) {
    setEstado("loading")
    const r = await buscarConCache(barcode)
    if (r.tipo === "ok") {
      setProducto(r.producto)
      setEstado("result")
      guardarEscaneo(barcode, r.producto)
    } else if (r.tipo === "error") {
      const guardado = await guardarEscaneo(barcode, null)
      setCodigoPendiente(guardado ? barcode : null)
      setEstado("sin_red")
    } else {
      setEstado("error")
    }
  }

  function reintentar() {
    setProducto(null)
    setCodigoManual("")
    setEstado("idle")
  }

  return (
    <div className="pb-28">
      {estado === "idle" && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col items-center gap-3 pt-4">
            <button
              onClick={empezarEscaneo}
              className="w-full max-w-xs flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-semibold"
              style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
            >
              <Camera size={22} />
              Escanear código de barras
            </button>
            <button
              onClick={() => setEstado("manual")}
              className="text-sm"
              style={{ color: "var(--nt-soft)" }}
            >
              Introducir código a mano
            </button>
          </div>

        </div>
      )}

      {estado === "scanning" && (
        <div className="flex flex-col items-center gap-4">
          <div
            className="relative w-full max-w-xs overflow-hidden rounded-2xl"
            style={{ background: "#000", aspectRatio: "1 / 1" }}
          >
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div
                className="w-52 h-24 border-2 rounded-lg"
                style={{ borderColor: "var(--nt-mid)" }}
              />
            </div>
          </div>
          <p className="text-sm text-center" style={{ color: "var(--nt-soft)" }}>
            Apunta la cámara al código de barras
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => { pararCamara(); setEstado("idle") }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
              style={{ background: "var(--nt-card)", color: "var(--nt-dark)" }}
            >
              <X size={16} /> Cancelar
            </button>
            <button
              onClick={() => { pararCamara(); setEstado("manual") }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
              style={{ background: "var(--nt-card)", color: "var(--nt-soft)" }}
            >
              <Keyboard size={16} /> Manual
            </button>
          </div>
        </div>
      )}

      {estado === "loading" && (
        <div className="flex flex-col items-center justify-center gap-4 pt-16">
          <div
            className="w-10 h-10 rounded-full animate-spin"
            style={{
              border: "4px solid var(--nt-line)",
              borderTopColor: "var(--nt-mid)",
            }}
          />
          <p className="text-sm" style={{ color: "var(--nt-soft)" }}>
            Buscando producto…
          </p>
        </div>
      )}

      {estado === "result" && producto && (
        <ProductCard
          producto={producto}
          onAnadir={gramos => {
            onProductoAnadido(producto, gramos)
            setProducto(null)
            setEstado("idle")
          }}
          onVolver={reintentar}
        />
      )}

      {estado === "error" && (
        <div className="flex flex-col items-center gap-5 pt-10 px-4">
          <p className="text-base font-semibold" style={{ color: "var(--nt-dark)" }}>
            Producto no encontrado
          </p>
          <p className="text-sm text-center" style={{ color: "var(--nt-soft)" }}>
            No está en la base de datos de Open Food Facts.
          </p>
          <div className="flex gap-3">
            <button
              onClick={reintentar}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
              style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
            >
              <RotateCcw size={16} /> Reintentar
            </button>
            <button
              onClick={() => setEstado("manual")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
              style={{ background: "var(--nt-card)", color: "var(--nt-dark)" }}
            >
              <Keyboard size={16} /> Manual
            </button>
          </div>
        </div>
      )}

      {estado === "sin_red" && (
        <div className="flex flex-col items-center gap-5 pt-10 px-4">
          <p className="text-base font-semibold" style={{ color: "var(--nt-dark)" }}>
            Sin conexión
          </p>
          <p className="text-sm text-center" style={{ color: "var(--nt-soft)" }}>
            {codigoPendiente
              ? `Hemos guardado el código ${codigoPendiente} en tu móvil. Lo verás en tu historial cuando vuelva la red.`
              : "No se ha podido buscar el producto. Inténtalo cuando tengas conexión."}
          </p>
          <button
            onClick={reintentar}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
            style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
          >
            <RotateCcw size={16} /> Escanear otro
          </button>
        </div>
      )}

      {estado === "manual" && (
        <form
          className="flex flex-col gap-4 pt-4"
          onSubmit={e => {
            e.preventDefault()
            if (codigoManual.trim()) buscar(codigoManual.trim())
          }}
        >
          <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
            Introduce el código de barras
          </p>
          <input
            type="number"
            inputMode="numeric"
            enterKeyHint="search"
            aria-label="Código de barras"
            placeholder="Ej: 8410297000013"
            value={codigoManual}
            onChange={e => setCodigoManual(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-base border"
            style={{
              background: "var(--nt-card)",
              borderColor: "var(--nt-line)",
              color: "var(--nt-dark)",
            }}
          />
          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl text-sm font-semibold"
              style={{
                background: codigoManual.trim() ? "var(--nt-mid)" : "var(--nt-line)",
                color: codigoManual.trim() ? "var(--nt-on-mid)" : "var(--nt-soft)",
              }}
            >
              Buscar
            </button>
            <button
              type="button"
              onClick={() => setEstado("idle")}
              className="px-4 py-3 rounded-xl"
              style={{ background: "var(--nt-card)", color: "var(--nt-soft)" }}
            >
              <X size={16} />
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
