"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, Keyboard, RotateCcw, Scale, X } from "lucide-react"
import { buscarPorCodigoBarras } from "@/lib/openfoodfacts"
import type { ProductoOFF } from "@/lib/openfoodfacts"
import ProductCard from "./ProductCard"
import ModalComparar from "./ModalComparar"

// BarcodeDetector API (Chrome 83+, Safari iOS 17+)
declare class BarcodeDetector {
  constructor(options?: { formats: string[] })
  detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>
  static getSupportedFormats(): Promise<string[]>
}

type Estado = "idle" | "scanning" | "loading" | "result" | "error" | "manual"

const LS_HISTORIAL = "nt_historial_escaner_v1"
const LS_CACHE     = "nt_off_cache_v1"

function nsBadge(g: string | null) {
  if (!g) return null
  const color = (g === "a" || g === "b") ? "var(--nt-g)" : g === "c" ? "var(--nt-a)" : "var(--nt-r)"
  const bg    = (g === "a" || g === "b") ? "var(--nt-gbg)" : g === "c" ? "var(--nt-abg)" : "var(--nt-rbg)"
  return { color, bg, label: `NS·${g.toUpperCase()}` }
}

interface Props {
  onProductoAnadido: (producto: ProductoOFF, gramos: number) => void
}

export default function BarcodeScanner({ onProductoAnadido }: Props) {
  const [estado, setEstado] = useState<Estado>("idle")
  const [producto, setProducto] = useState<ProductoOFF | null>(null)
  const [codigoManual, setCodigoManual] = useState("")

  const [historial, setHistorial] = useState<ProductoOFF[]>([])
  const [productoHistorial, setProductoHistorial] = useState<ProductoOFF | null>(null)
  const [modoComparar, setModoComparar] = useState(false)
  const [seleccionados, setSeleccionados] = useState<string[]>([])
  const [parComparar, setParComparar] = useState<[ProductoOFF, ProductoOFF] | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectorRef = useRef<InstanceType<typeof BarcodeDetector> | null>(null)
  const escaneandoRef = useRef(false)

  function cargarHistorial() {
    try {
      const hist: string[] = JSON.parse(localStorage.getItem(LS_HISTORIAL) ?? "[]")
      const cache: Record<string, { producto: ProductoOFF; ts: number }> = JSON.parse(
        localStorage.getItem(LS_CACHE) ?? "{}"
      )
      const productos = hist
        .map(b => cache[b]?.producto)
        .filter((p): p is ProductoOFF => !!p)
      setHistorial(productos)
    } catch {
      setHistorial([])
    }
  }

  function soportaBarcodeDetector() {
    return typeof window !== "undefined" && "BarcodeDetector" in window
  }

  function pararCamara() {
    escaneandoRef.current = false
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }

  useEffect(() => {
    cargarHistorial()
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
    const p = await buscarPorCodigoBarras(barcode)
    if (p) {
      setProducto(p)
      setEstado("result")
    } else {
      setEstado("error")
    }
  }

  function reintentar() {
    setProducto(null)
    setCodigoManual("")
    setEstado("idle")
  }

  function toggleSeleccion(p: ProductoOFF) {
    setSeleccionados(prev => {
      if (prev.includes(p.barcode)) {
        return prev.filter(b => b !== p.barcode)
      }
      if (prev.length >= 2) return prev
      const next = [...prev, p.barcode]
      if (next.length === 2) {
        const [a, b] = next.map(bc => historial.find(x => x.barcode === bc)!)
        setParComparar([a, b])
      }
      return next
    })
  }

  return (
    <div className="pb-28 px-4 pt-4">
      {estado === "idle" && !productoHistorial && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col items-center gap-3 pt-4">
            <button
              onClick={empezarEscaneo}
              className="w-full max-w-xs flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-semibold"
              style={{ background: "var(--nt-mid)", color: "var(--nt-bg)" }}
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

          {historial.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
                  Mis escaneados
                </p>
                <button
                  onClick={() => { setModoComparar(m => !m); setSeleccionados([]) }}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                  style={{
                    background: modoComparar ? "var(--nt-mid)" : "var(--nt-card)",
                    color: modoComparar ? "var(--nt-bg)" : "var(--nt-soft)",
                    border: "1px solid var(--nt-line)",
                  }}
                >
                  <Scale size={13} />
                  Comparar
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {historial.map(p => {
                  const badge = nsBadge(p.nutriScore)
                  const sel = seleccionados.includes(p.barcode)
                  return (
                    <button
                      key={p.barcode}
                      onClick={() => modoComparar ? toggleSeleccion(p) : setProductoHistorial(p)}
                      className="flex items-center gap-3 p-3 rounded-xl text-left w-full"
                      style={{
                        background: sel ? "var(--nt-abg)" : "var(--nt-card)",
                        border: `1px solid ${sel ? "var(--nt-a)" : "var(--nt-line)"}`,
                      }}
                    >
                      {p.imagen ? (
                        <img
                          src={p.imagen}
                          alt=""
                          className="w-10 h-10 rounded-lg object-contain flex-shrink-0"
                          style={{ background: "var(--nt-bg)" }}
                        />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center text-xl"
                          style={{ background: "var(--nt-bg)" }}
                        >
                          🏷️
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-sm font-semibold truncate"
                          style={{ color: "var(--nt-dark)" }}
                        >
                          {p.nombre}
                        </p>
                        {p.marca && (
                          <p className="text-xs truncate" style={{ color: "var(--nt-soft)" }}>
                            {p.marca}
                          </p>
                        )}
                      </div>
                      {badge && (
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ background: badge.bg, color: badge.color }}
                        >
                          {badge.label}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {modoComparar && seleccionados.length === 1 && (
                <p className="text-xs text-center mt-2" style={{ color: "var(--nt-soft)" }}>
                  Selecciona otro producto para comparar
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {estado === "idle" && productoHistorial && (
        <ProductCard
          producto={productoHistorial}
          onAnadir={gramos => {
            onProductoAnadido(productoHistorial, gramos)
            cargarHistorial()
            setProductoHistorial(null)
          }}
          onVolver={() => setProductoHistorial(null)}
        />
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
            cargarHistorial()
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
              style={{ background: "var(--nt-mid)", color: "var(--nt-bg)" }}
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

      {estado === "manual" && (
        <div className="flex flex-col gap-4 pt-4">
          <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
            Introduce el código de barras
          </p>
          <input
            type="number"
            inputMode="numeric"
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
              onClick={() => codigoManual.trim() && buscar(codigoManual.trim())}
              className="flex-1 py-3 rounded-xl text-sm font-semibold"
              style={{
                background: codigoManual.trim() ? "var(--nt-mid)" : "var(--nt-line)",
                color: codigoManual.trim() ? "var(--nt-bg)" : "var(--nt-soft)",
              }}
            >
              Buscar
            </button>
            <button
              onClick={() => setEstado("idle")}
              className="px-4 py-3 rounded-xl"
              style={{ background: "var(--nt-card)", color: "var(--nt-soft)" }}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {parComparar && (
        <ModalComparar
          a={parComparar[0]}
          b={parComparar[1]}
          onCerrar={() => { setParComparar(null); setSeleccionados([]) }}
        />
      )}
    </div>
  )
}
