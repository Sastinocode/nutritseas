"use client"
export const dynamic = "force-dynamic"

import { useEffect, useState, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { Plus, ChevronRight, Check, Pencil, Copy, Trash2, X } from "lucide-react"

type Dieta = {
  id: string
  nombre: string
  activo: boolean
  created_at: string
  updated_at: string
}

type Modal =
  | { tipo: "crear" }
  | { tipo: "renombrar"; dieta: Dieta }
  | { tipo: "borrar"; dieta: Dieta }
  | null

export default function DietaPage() {
  const [dietas, setDietas]     = useState<Dieta[]>([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState<Modal>(null)
  const [nombre, setNombre]     = useState("")
  const [guardando, setGuardando] = useState(false)
  const inputRef                = useRef<HTMLInputElement>(null)

  const sb = createClient()

  async function cargar() {
    const { data } = await sb
      .from("dietas")
      .select("id, nombre, activo, created_at, updated_at")
      .order("created_at", { ascending: false })
    setDietas(data ?? [])
    setLoading(false)
  }

  useEffect(() => { cargar() }, [])

  useEffect(() => {
    if (modal && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [modal])

  function abrirCrear() {
    setNombre("")
    setModal({ tipo: "crear" })
  }

  function abrirRenombrar(d: Dieta) {
    setNombre(d.nombre)
    setModal({ tipo: "renombrar", dieta: d })
  }

  function abrirBorrar(d: Dieta) {
    setModal({ tipo: "borrar", dieta: d })
  }

  async function crear() {
    const n = nombre.trim()
    if (!n || guardando) return
    setGuardando(true)
    await sb.from("dietas").insert({ nombre: n, activo: dietas.length === 0 })
    await cargar()
    setModal(null)
    setGuardando(false)
  }

  async function renombrar() {
    if (modal?.tipo !== "renombrar") return
    const n = nombre.trim()
    if (!n || guardando) return
    setGuardando(true)
    await sb.from("dietas").update({ nombre: n, updated_at: new Date().toISOString() }).eq("id", modal.dieta.id)
    await cargar()
    setModal(null)
    setGuardando(false)
  }

  async function duplicar(d: Dieta) {
    setGuardando(true)
    await sb.from("dietas").insert({ nombre: `${d.nombre} (copia)`, activo: false })
    await cargar()
    setGuardando(false)
  }

  async function marcarActivo(d: Dieta) {
    if (d.activo) return
    setGuardando(true)
    // desactivar todos, luego activar este
    await sb.from("dietas").update({ activo: false }).neq("id", "00000000-0000-0000-0000-000000000000")
    await sb.from("dietas").update({ activo: true, updated_at: new Date().toISOString() }).eq("id", d.id)
    await cargar()
    setGuardando(false)
  }

  async function borrar() {
    if (modal?.tipo !== "borrar" || guardando) return
    setGuardando(true)
    await sb.from("dietas").delete().eq("id", modal.dieta.id)
    await cargar()
    setModal(null)
    setGuardando(false)
  }

  function formatFecha(iso: string) {
    return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })
  }

  if (loading) return (
    <p className="text-sm text-center py-10" style={{ color: "var(--nt-soft)" }}>Cargando…</p>
  )

  return (
    <div className="p-4 max-w-xl mx-auto pb-safe space-y-5">
      {/* Cabecera */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--nt-dark)" }}>Mis dietas</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--nt-soft)" }}>
            Gestiona tus menús semanales
          </p>
        </div>
        <button
          onClick={abrirCrear}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-sm text-white"
          style={{ background: "var(--nt-mid)", minHeight: 40 }}
        >
          <Plus size={16} />
          Nuevo
        </button>
      </div>

      {/* Estado vacío */}
      {dietas.length === 0 && (
        <div
          className="rounded-2xl p-8 text-center space-y-3"
          style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
        >
          <div className="text-5xl">🥗</div>
          <p className="font-semibold text-base" style={{ color: "var(--nt-dark)" }}>
            Aún no tienes ningún menú
          </p>
          <p className="text-sm" style={{ color: "var(--nt-soft)" }}>
            Crea tu primer menú semanal pulsando el botón "Nuevo"
          </p>
          <button
            onClick={abrirCrear}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-white mt-2"
            style={{ background: "var(--nt-mid)" }}
          >
            <Plus size={16} />
            Crear primer menú
          </button>
        </div>
      )}

      {/* Lista de dietas */}
      {dietas.length > 0 && (
        <div className="space-y-2">
          {dietas.map(d => (
            <DietaCard
              key={d.id}
              dieta={d}
              guardando={guardando}
              onRenombrar={() => abrirRenombrar(d)}
              onDuplicar={() => duplicar(d)}
              onMarcarActivo={() => marcarActivo(d)}
              onBorrar={() => abrirBorrar(d)}
              formatFecha={formatFecha}
            />
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <div
        className="rounded-xl p-3 text-xs"
        style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
      >
        Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista.
      </div>

      {/* Modal crear / renombrar */}
      {(modal?.tipo === "crear" || modal?.tipo === "renombrar") && (
        <ModalTexto
          titulo={modal.tipo === "crear" ? "Nuevo menú" : "Renombrar menú"}
          valor={nombre}
          onChange={setNombre}
          onConfirmar={modal.tipo === "crear" ? crear : renombrar}
          onCancelar={() => setModal(null)}
          guardando={guardando}
          inputRef={inputRef}
          placeholder="Nombre del menú"
          botonLabel={modal.tipo === "crear" ? "Crear" : "Guardar"}
        />
      )}

      {/* Modal confirmar borrar */}
      {modal?.tipo === "borrar" && (
        <ModalConfirmar
          titulo="Borrar menú"
          texto={`¿Seguro que quieres borrar "${modal.dieta.nombre}"? Esta acción no se puede deshacer.`}
          onConfirmar={borrar}
          onCancelar={() => setModal(null)}
          guardando={guardando}
        />
      )}
    </div>
  )
}

function DietaCard({
  dieta, guardando,
  onRenombrar, onDuplicar, onMarcarActivo, onBorrar, formatFecha,
}: {
  dieta: Dieta
  guardando: boolean
  onRenombrar: () => void
  onDuplicar: () => void
  onMarcarActivo: () => void
  onBorrar: () => void
  formatFecha: (s: string) => string
}) {
  const [abierto, setAbierto] = useState(false)

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: "var(--nt-card)",
        borderColor: dieta.activo ? "var(--nt-mid)" : "var(--nt-line)",
      }}
    >
      {/* Fila principal */}
      <button
        onClick={() => setAbierto(a => !a)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm truncate" style={{ color: "var(--nt-dark)" }}>
              {dieta.nombre}
            </span>
            {dieta.activo && (
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                style={{ background: "var(--nt-mid)", color: "#fff" }}
              >
                ACTIVO
              </span>
            )}
          </div>
          <p className="text-xs mt-0.5" style={{ color: "var(--nt-soft)" }}>
            Creado el {formatFecha(dieta.created_at)}
          </p>
        </div>
        <ChevronRight
          size={18}
          style={{
            color: "var(--nt-soft)",
            transform: abierto ? "rotate(90deg)" : "none",
            transition: "transform 0.15s",
          }}
        />
      </button>

      {/* Acciones expandidas */}
      {abierto && (
        <div
          className="border-t grid grid-cols-2 gap-px"
          style={{ borderColor: "var(--nt-line)", background: "var(--nt-line)" }}
        >
          {[
            { label: "Renombrar",     Icon: Pencil,  fn: onRenombrar,    disabled: false },
            { label: "Duplicar",      Icon: Copy,    fn: onDuplicar,     disabled: guardando },
            { label: "Marcar activo", Icon: Check,   fn: onMarcarActivo, disabled: dieta.activo || guardando },
            { label: "Borrar",        Icon: Trash2,  fn: onBorrar,       disabled: guardando, danger: true },
          ].map(({ label, Icon, fn, disabled, danger }) => (
            <button
              key={label}
              onClick={fn}
              disabled={disabled}
              className="flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors"
              style={{
                background: "var(--nt-card)",
                color: disabled
                  ? "var(--nt-soft)"
                  : danger
                  ? "var(--nt-r)"
                  : "var(--nt-dark)",
                opacity: disabled ? 0.5 : 1,
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ModalTexto({
  titulo, valor, onChange, onConfirmar, onCancelar,
  guardando, inputRef, placeholder, botonLabel,
}: {
  titulo: string
  valor: string
  onChange: (v: string) => void
  onConfirmar: () => void
  onCancelar: () => void
  guardando: boolean
  inputRef: React.RefObject<HTMLInputElement | null>
  placeholder: string
  botonLabel: string
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.5)" }}>
      <div
        className="w-full max-w-sm rounded-2xl p-5 space-y-4"
        style={{ background: "var(--nt-card)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base" style={{ color: "var(--nt-dark)" }}>{titulo}</h2>
          <button onClick={onCancelar} style={{ color: "var(--nt-soft)" }}>
            <X size={20} />
          </button>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={valor}
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") onConfirmar() }}
          placeholder={placeholder}
          maxLength={80}
          className="w-full rounded-xl px-4 py-3 text-sm border outline-none"
          style={{
            background: "var(--nt-bg)",
            borderColor: "var(--nt-line)",
            color: "var(--nt-dark)",
          }}
        />
        <div className="flex gap-2">
          <button
            onClick={onCancelar}
            className="flex-1 py-3 rounded-xl font-semibold text-sm"
            style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            disabled={!valor.trim() || guardando}
            className="flex-1 py-3 rounded-xl font-semibold text-sm text-white"
            style={{
              background: "var(--nt-mid)",
              opacity: !valor.trim() || guardando ? 0.5 : 1,
            }}
          >
            {guardando ? "Guardando…" : botonLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

function ModalConfirmar({
  titulo, texto, onConfirmar, onCancelar, guardando,
}: {
  titulo: string
  texto: string
  onConfirmar: () => void
  onCancelar: () => void
  guardando: boolean
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.5)" }}>
      <div
        className="w-full max-w-sm rounded-2xl p-5 space-y-4"
        style={{ background: "var(--nt-card)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base" style={{ color: "var(--nt-dark)" }}>{titulo}</h2>
          <button onClick={onCancelar} style={{ color: "var(--nt-soft)" }}>
            <X size={20} />
          </button>
        </div>
        <p className="text-sm" style={{ color: "var(--nt-soft)" }}>{texto}</p>
        <div className="flex gap-2">
          <button
            onClick={onCancelar}
            className="flex-1 py-3 rounded-xl font-semibold text-sm"
            style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            disabled={guardando}
            className="flex-1 py-3 rounded-xl font-semibold text-sm text-white"
            style={{ background: "var(--nt-r)", opacity: guardando ? 0.5 : 1 }}
          >
            {guardando ? "Borrando…" : "Borrar"}
          </button>
        </div>
      </div>
    </div>
  )
}
