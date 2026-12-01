"use client"
import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

const inputSt = {
  background: "var(--nt-bg)",
  border: "1px solid var(--nt-line)",
  color: "var(--nt-dark)",
  borderRadius: "0.75rem",
  padding: "0.5rem 0.75rem",
  fontSize: "0.875rem",
}

type PlatoAprobado = {
  id: string
  nombre: string
  descripcion: string | null
  kcal_total: number
  p_total: number
  h_total: number
  g_total: number
}

export function TabClase() {
  const [platos, setPlatos]   = useState<PlatoAprobado[]>([])
  const [loading, setLoading] = useState(true)
  const [buscar, setBuscar]   = useState("")

  useEffect(() => {
    createClient()
      .from("platos")
      .select("id, nombre, descripcion, kcal_total, p_total, h_total, g_total")
      .eq("estado_aprobacion", "aprobado")
      .order("updated_at", { ascending: false })
      .then(({ data }) => {
        setPlatos(data ?? [])
        setLoading(false)
      })
  }, [])

  if (loading) return (
    <p className="text-sm text-center py-6" style={{ color: "var(--nt-soft)" }}>Cargando…</p>
  )

  if (platos.length === 0) return (
    <div className="text-center py-10" style={{ color: "var(--nt-soft)" }}>
      <div className="text-4xl mb-3">🍽️</div>
      <p className="text-sm font-medium">Aún no hay platos aprobados</p>
      <p className="text-xs mt-1">El profe aprueba los platos enviados a reto</p>
    </div>
  )

  const filtrados = buscar.trim()
    ? platos.filter(p => p.nombre.toLowerCase().includes(buscar.toLowerCase()))
    : platos

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: "var(--nt-soft)" }}
        />
        <input
          placeholder="Buscar plato…"
          value={buscar}
          onChange={e => setBuscar(e.target.value)}
          style={{ ...inputSt, width: "100%", paddingLeft: "2rem" }}
        />
      </div>
      {filtrados.length === 0 && buscar.trim() && (
        <p className="text-sm text-center py-3" style={{ color: "var(--nt-soft)" }}>
          Sin resultados para «{buscar}»
        </p>
      )}
      {filtrados.map(p => (
        <div
          key={p.id}
          className="rounded-xl p-4 border"
          style={{ background: "var(--nt-card)", borderColor: "var(--nt-line)" }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm" style={{ color: "var(--nt-dark)" }}>{p.nombre}</span>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full"
              style={{ background: "var(--nt-gbg)", color: "var(--nt-g)" }}
            >
              Aprobado
            </span>
          </div>
          {p.descripcion && (
            <p className="text-xs mb-1" style={{ color: "var(--nt-soft)" }}>{p.descripcion}</p>
          )}
          <div className="text-xs" style={{ color: "var(--nt-soft)" }}>
            {p.kcal_total} kcal · P {p.p_total} g · H {p.h_total} g · G {p.g_total} g
          </div>
        </div>
      ))}
    </div>
  )
}
