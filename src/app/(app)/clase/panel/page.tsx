"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { EmptyState } from "@/components/ui"

const supabase = createClient()

type Alumno = {
  id: string
  nombre: string
  xp: number
  nivel: number
  racha: number
  estado: string
}

type EntregaPendiente = {
  id: string
  contenido: string | null
  estado: string
  created_at: string
  alumno_id: string
  alumno_nombre: string
  tarea_id: string
  tarea_titulo: string
  tarea_xp: number
}

type LogroDisponible = {
  id: string
  nombre: string
  icono: string
  manual: boolean
}

type MenuPendiente = {
  id: string
  nombre: string
  alumno_id: string
  alumno_nombre: string
  created_at: string
}

type Tarea = {
  id: string
  titulo: string
  descripcion: string | null
  tipo: string
  xp_recompensa: number
  fecha_limite: string | null
  activa: boolean
}

type FormTarea = {
  id?: string
  titulo: string
  descripcion: string
  tipo: string
  xp_recompensa: number
  fecha_limite: string
}

const TIPOS_TAREA = [
  { valor: "manual", label: "General" },
  { valor: "menu", label: "Menú (se entrega desde Mi dieta)" },
]

const FORM_VACIO: FormTarea = {
  titulo: "",
  descripcion: "",
  tipo: "manual",
  xp_recompensa: 10,
  fecha_limite: "",
}

function BarraXP({ xp, nivel }: { xp: number; nivel: number }) {
  const xpEnNivel = xp % 100
  return (
    <div>
      <div className="flex justify-between text-xs mb-1" style={{ color: "var(--nt-soft)" }}>
        <span>Nv. {nivel}</span>
        <span>{xp} XP</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--nt-line)" }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${xpEnNivel}%`, background: "var(--nt-mid)" }}
        />
      </div>
    </div>
  )
}

export default function PanelPage() {
  const router = useRouter()

  const [verificando, setVerificando] = useState(true)
  const [alumnos, setAlumnos] = useState<Alumno[]>([])
  const [entregas, setEntregas] = useState<EntregaPendiente[]>([])
  const [menus, setMenus] = useState<MenuPendiente[]>([])
  const [logros, setLogros] = useState<LogroDisponible[]>([])
  const [procesando, setProcesando] = useState<string | null>(null)
  const [logrosAlumnos, setLogrosAlumnos] = useState<Map<string, string[]>>(new Map())
  const [devolverState, setDevolverState] = useState<{ menuId: string; comentario: string } | null>(null)
  const [tareas, setTareas] = useState<Tarea[]>([])
  const [modalTarea, setModalTarea] = useState<FormTarea | null>(null)
  const [confirmBorrar, setConfirmBorrar] = useState<string | null>(null)
  const [guardandoTarea, setGuardandoTarea] = useState(false)

  const cargar = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.replace("/auth"); return }

    const { data: perfil } = await supabase
      .from("perfiles")
      .select("rol")
      .eq("id", user.id)
      .single()

    if (!perfil || perfil.rol !== "profe") {
      router.replace("/")
      return
    }

    setVerificando(false)

    // Cargar alumnos ordenados por XP
    const { data: alumnosData } = await supabase
      .from("perfiles")
      .select("id, nombre, xp, nivel, racha, estado")
      .neq("rol", "profe")
      .order("xp", { ascending: false })

    setAlumnos(alumnosData ?? [])

    // Cargar logros de cada alumno
    if (alumnosData && alumnosData.length > 0) {
      const alumnoIds = alumnosData.map((a) => a.id)
      const { data: logrosAlumnosData } = await supabase
        .from("logros_alumno")
        .select("alumno_id, logros(nombre)")
        .in("alumno_id", alumnoIds)

      const mapa = new Map<string, string[]>()
      for (const la of logrosAlumnosData ?? []) {
        const nombres = mapa.get(la.alumno_id) ?? []
        if (la.logros && typeof la.logros === "object" && "nombre" in la.logros) {
          nombres.push((la.logros as { nombre: string }).nombre)
        }
        mapa.set(la.alumno_id, nombres)
      }
      setLogrosAlumnos(mapa)
    }

    // Cargar entregas pendientes con info de alumno y tarea
    const { data: entregasData } = await supabase
      .from("entregas")
      .select("id, contenido, estado, created_at, alumno_id, tarea_id, perfiles(nombre), tareas(titulo, xp_recompensa)")
      .eq("estado", "enviada")
      .order("created_at", { ascending: true })

    setEntregas(
      (entregasData ?? []).map((e) => ({
        id: e.id,
        contenido: e.contenido,
        estado: e.estado,
        created_at: e.created_at,
        alumno_id: e.alumno_id,
        alumno_nombre: (e.perfiles as unknown as { nombre: string } | null)?.nombre ?? "Desconocido",
        tarea_id: e.tarea_id,
        tarea_titulo: (e.tareas as unknown as { titulo: string } | null)?.titulo ?? "Sin título",
        tarea_xp: (e.tareas as unknown as { xp_recompensa: number } | null)?.xp_recompensa ?? 0,
      }))
    )

    // Cargar menús pendientes de revisión
    const { data: menusData } = await supabase
      .from("menus")
      .select("id, nombre, alumno_id, created_at, perfiles(nombre)")
      .eq("compartido", "pendiente")
      .order("created_at")

    setMenus(
      (menusData ?? []).map((m) => ({
        id: m.id,
        nombre: m.nombre,
        alumno_id: m.alumno_id,
        created_at: m.created_at,
        alumno_nombre: (m.perfiles as unknown as { nombre: string } | null)?.nombre ?? "Desconocido",
      }))
    )

    // Cargar logros manuales disponibles
    const { data: logrosData } = await supabase
      .from("logros")
      .select("id, nombre, icono, manual")
      .eq("manual", true)

    setLogros(logrosData ?? [])

    // Cargar todas las tareas (activas e inactivas)
    const { data: tareasData } = await supabase
      .from("tareas")
      .select("id, titulo, descripcion, tipo, xp_recompensa, fecha_limite, activa")
      .order("created_at", { ascending: false })

    setTareas(tareasData ?? [])
  }, [router])

  useEffect(() => { cargar() }, [cargar])

  async function aprobarMenu(menuId: string) {
    setProcesando(menuId)
    await supabase.from("menus").update({ compartido: "aprobado" }).eq("id", menuId)
    const { data: entrega } = await supabase
      .from("entregas")
      .select("id, tareas(xp_recompensa)")
      .like("contenido", `%menu_id:${menuId}%`)
      .eq("estado", "enviada")
      .maybeSingle()
    if (entrega) {
      const xp = (entrega.tareas as unknown as { xp_recompensa: number } | null)?.xp_recompensa ?? 0
      await supabase.rpc("fn_aprobar_entrega", { p_entrega_id: entrega.id, p_xp: xp })
    }
    await cargar()
    setProcesando(null)
  }

  async function devolverMenu(menuId: string, comentario: string) {
    setProcesando(menuId)
    await supabase.from("menus").update({ compartido: "rechazado" }).eq("id", menuId)
    const { data: entrega } = await supabase
      .from("entregas")
      .select("id, contenido")
      .like("contenido", `%menu_id:${menuId}%`)
      .eq("estado", "enviada")
      .maybeSingle()
    if (entrega) {
      const nuevoContenido = entrega.contenido
        ? `${entrega.contenido}\n\n💬 Comentario del profe: ${comentario}`
        : `💬 Comentario del profe: ${comentario}`
      await supabase.from("entregas").update({ estado: "rechazada", contenido: nuevoContenido }).eq("id", entrega.id)
    }
    setDevolverState(null)
    await cargar()
    setProcesando(null)
  }

  async function cambiarBloqueo(alumnoId: string, bloquear: boolean) {
    setProcesando(alumnoId)
    await supabase
      .from("perfiles")
      .update({ estado: bloquear ? "bloqueado" : "activo" })
      .eq("id", alumnoId)
    await cargar()
    setProcesando(null)
  }

  async function aprobarEntrega(entregaId: string, xp: number) {
    setProcesando(entregaId)
    await supabase.rpc("fn_aprobar_entrega", { p_entrega_id: entregaId, p_xp: xp })
    await cargar()
    setProcesando(null)
  }

  async function rechazarEntrega(entregaId: string) {
    setProcesando(entregaId)
    await supabase.from("entregas").update({ estado: "rechazada" }).eq("id", entregaId)
    await cargar()
    setProcesando(null)
  }

  async function asignarLogro(alumnoId: string, logroId: string) {
    await supabase.rpc("fn_asignar_logro", { p_alumno_id: alumnoId, p_logro_id: logroId })
    await cargar()
  }

  async function guardarTarea(form: FormTarea) {
    setGuardandoTarea(true)
    const payload = {
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim() || null,
      tipo: form.tipo,
      xp_recompensa: form.xp_recompensa,
      fecha_limite: form.fecha_limite || null,
    }
    if (form.id) {
      await supabase.from("tareas").update(payload).eq("id", form.id)
    } else {
      await supabase.from("tareas").insert({ ...payload, activa: true })
    }
    setModalTarea(null)
    setGuardandoTarea(false)
    await cargar()
  }

  async function toggleActivaTarea(id: string, activa: boolean) {
    await supabase.from("tareas").update({ activa: !activa }).eq("id", id)
    await cargar()
  }

  async function borrarTarea(id: string) {
    await supabase.from("tareas").delete().eq("id", id)
    setConfirmBorrar(null)
    await cargar()
  }

  if (verificando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-sm" style={{ color: "var(--nt-soft)" }}>Verificando acceso…</p>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 max-w-3xl mx-auto pb-safe space-y-8">
      {/* Cabecera */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--nt-dark)" }}>
          Panel del profesor
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--nt-soft)" }}>
          {alumnos.length} alumno{alumnos.length !== 1 ? "s" : ""} · {entregas.length} entrega{entregas.length !== 1 ? "s" : ""} pendiente{entregas.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Menús para revisar */}
      {menus.length > 0 && (
        <section>
          <h2 className="text-sm font-bold mb-4" style={{ color: "var(--nt-dark)" }}>
            🍽️ Menús para revisar
          </h2>
          <div className="space-y-4">
            {menus.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl p-4 space-y-3"
                style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold" style={{ color: "var(--nt-dark)" }}>{m.alumno_nombre}</p>
                    <p className="text-xs" style={{ color: "var(--nt-soft)" }}>📋 {m.nombre}</p>
                  </div>
                  <span className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    {new Date(m.created_at).toLocaleDateString("es-ES")}
                  </span>
                </div>

                {devolverState?.menuId === m.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={devolverState.comentario}
                      onChange={(e) => setDevolverState({ menuId: m.id, comentario: e.target.value })}
                      placeholder="Escribe un comentario para el alumno…"
                      rows={3}
                      className="w-full rounded-xl px-3 py-2 text-sm outline-none resize-none"
                      style={{ background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => devolverMenu(m.id, devolverState.comentario)}
                        disabled={procesando === m.id || !devolverState.comentario.trim()}
                        className="flex-1 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
                        style={{ background: "var(--nt-abg)", color: "var(--nt-a-text)" }}
                      >
                        {procesando === m.id ? "Enviando…" : "🔄 Confirmar devolución"}
                      </button>
                      <button
                        onClick={() => setDevolverState(null)}
                        className="px-4 py-2 rounded-xl text-sm"
                        style={{ background: "var(--nt-bg)", color: "var(--nt-soft)", border: "1px solid var(--nt-line)" }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => aprobarMenu(m.id)}
                      disabled={procesando === m.id}
                      className="flex-1 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
                      style={{ background: "var(--nt-gbg)", color: "var(--nt-g)" }}
                    >
                      ✅ Aprobar
                    </button>
                    <button
                      onClick={() => setDevolverState({ menuId: m.id, comentario: "" })}
                      disabled={procesando === m.id}
                      className="flex-1 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
                      style={{ background: "var(--nt-rbg)", color: "var(--nt-r)" }}
                    >
                      🔄 Devolver
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Entregas pendientes */}
      {entregas.length > 0 && (
        <section>
          <h2 className="text-sm font-bold mb-4" style={{ color: "var(--nt-dark)" }}>
            📋 Entregas por revisar
          </h2>
          <div className="space-y-4">
            {entregas.map((e) => (
              <div
                key={e.id}
                className="rounded-2xl p-4 space-y-3"
                style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold" style={{ color: "var(--nt-dark)" }}>
                      {e.alumno_nombre}
                    </p>
                    <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                      {e.tarea_titulo} · +{e.tarea_xp} XP
                    </p>
                  </div>
                  <span className="text-xs" style={{ color: "var(--nt-soft)" }}>
                    {new Date(e.created_at).toLocaleDateString("es-ES")}
                  </span>
                </div>

                {e.contenido && (
                  <div
                    className="rounded-xl p-3 text-sm"
                    style={{ background: "var(--nt-bg)", color: "var(--nt-dark)" }}
                  >
                    {e.contenido}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => aprobarEntrega(e.id, e.tarea_xp)}
                    disabled={procesando === e.id}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
                    style={{ background: "var(--nt-gbg)", color: "var(--nt-g)" }}
                  >
                    ✅ Aprobar
                  </button>
                  <button
                    onClick={() => rechazarEntrega(e.id)}
                    disabled={procesando === e.id}
                    className="flex-1 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
                    style={{ background: "var(--nt-rbg)", color: "var(--nt-r)" }}
                  >
                    ❌ Rechazar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gestión de tareas */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold" style={{ color: "var(--nt-dark)" }}>
            📋 Gestión de tareas
          </h2>
          <button
            onClick={() => setModalTarea({ ...FORM_VACIO })}
            className="text-xs px-3 py-1.5 rounded-full font-semibold"
            style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
          >
            + Nueva tarea
          </button>
        </div>

        {tareas.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No hay tareas creadas."
            description="Crea la primera con el botón de arriba."
          />
        ) : (
          <div className="space-y-3">
            {tareas.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl p-4"
                style={{
                  background: "var(--nt-card)",
                  border: "1px solid var(--nt-line)",
                  opacity: t.activa ? 1 : 0.6,
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold truncate" style={{ color: "var(--nt-dark)" }}>
                        {t.titulo}
                      </p>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full shrink-0"
                        style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
                      >
                        +{t.xp_recompensa} XP
                      </span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full shrink-0"
                        style={{
                          background: t.activa ? "var(--nt-gbg)" : "var(--nt-bg)",
                          color: t.activa ? "var(--nt-g)" : "var(--nt-soft)",
                        }}
                      >
                        {t.activa ? "Activa" : "Inactiva"}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: "var(--nt-soft)" }}>
                      {TIPOS_TAREA.find((tp) => tp.valor === t.tipo)?.label ?? t.tipo}
                      {t.fecha_limite && ` · hasta ${new Date(t.fecha_limite).toLocaleDateString("es-ES")}`}
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() =>
                        setModalTarea({
                          id: t.id,
                          titulo: t.titulo,
                          descripcion: t.descripcion ?? "",
                          tipo: t.tipo,
                          xp_recompensa: t.xp_recompensa,
                          fecha_limite: t.fecha_limite ?? "",
                        })
                      }
                      className="text-xs px-2 py-1 rounded-lg"
                      style={{ background: "var(--nt-bg)", color: "var(--nt-soft)", border: "1px solid var(--nt-line)" }}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => toggleActivaTarea(t.id, t.activa)}
                      className="text-xs px-2 py-1 rounded-lg"
                      style={{ background: "var(--nt-bg)", color: "var(--nt-soft)", border: "1px solid var(--nt-line)" }}
                      title={t.activa ? "Desactivar" : "Activar"}
                    >
                      {t.activa ? "⏸️" : "▶️"}
                    </button>
                    <button
                      onClick={() => setConfirmBorrar(t.id)}
                      className="text-xs px-2 py-1 rounded-lg"
                      style={{ background: "var(--nt-rbg)", color: "var(--nt-r)", border: "1px solid var(--nt-line)" }}
                      title="Borrar"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {confirmBorrar === t.id && (
                  <div className="mt-3 flex gap-2 items-center">
                    <p className="text-xs flex-1" style={{ color: "var(--nt-r)" }}>
                      ¿Borrar «{t.titulo}»? No se puede deshacer.
                    </p>
                    <button
                      onClick={() => borrarTarea(t.id)}
                      className="text-xs px-3 py-1.5 rounded-lg font-semibold"
                      style={{ background: "var(--nt-r)", color: "var(--nt-bg)" }}
                    >
                      Borrar
                    </button>
                    <button
                      onClick={() => setConfirmBorrar(null)}
                      className="text-xs px-3 py-1.5 rounded-lg"
                      style={{ background: "var(--nt-bg)", color: "var(--nt-soft)", border: "1px solid var(--nt-line)" }}
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Ranking de alumnos */}
      <section>
        <h2 className="text-sm font-bold mb-4" style={{ color: "var(--nt-dark)" }}>
          🏅 Progreso de alumnos
        </h2>
        <div className="space-y-4">
          {alumnos.map((a, idx) => (
            <div
              key={a.id}
              className="rounded-2xl p-4"
              style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="text-xs font-bold w-7 h-7 flex items-center justify-center rounded-full shrink-0"
                  style={{ background: "var(--nt-bg)", color: "var(--nt-soft)" }}
                >
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: "var(--nt-dark)" }}>
                    {a.nombre}
                  </p>
                  {logrosAlumnos.get(a.id)?.slice(0, 3).map((n, i) => (
                    <span key={i} className="text-xs mr-1" style={{ color: "var(--nt-soft)" }}>
                      {n}
                    </span>
                  ))}
                </div>
                {a.racha > 0 && (
                  <span className="text-xs" style={{ color: "var(--nt-a-text)" }}>🔥{a.racha}</span>
                )}
                <button
                  onClick={() => cambiarBloqueo(a.id, a.estado !== "bloqueado")}
                  disabled={procesando === a.id}
                  className="text-xs px-2 py-1 rounded-full disabled:opacity-50"
                  style={
                    a.estado === "bloqueado"
                      ? { background: "var(--nt-rbg)", color: "var(--nt-r)", border: "1px solid var(--nt-line)" }
                      : { background: "var(--nt-bg)", color: "var(--nt-soft)", border: "1px solid var(--nt-line)" }
                  }
                  title={a.estado === "bloqueado" ? "Devolverle el acceso" : "Quitarle el acceso a la app"}
                >
                  {a.estado === "bloqueado" ? "🔓 Desbloquear" : "🚫 Bloquear"}
                </button>
              </div>
              <BarraXP xp={a.xp} nivel={a.nivel} />

              {/* Logros manuales */}
              {logros.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {logros.map((l) => {
                    const yaLoTiene = logrosAlumnos.get(a.id)?.includes(l.nombre)
                    return (
                      <button
                        key={l.id}
                        onClick={() => !yaLoTiene && asignarLogro(a.id, l.id)}
                        disabled={yaLoTiene}
                        className="text-xs px-2 py-1 rounded-full disabled:opacity-40"
                        style={{
                          background: yaLoTiene ? "var(--nt-gbg)" : "var(--nt-bg)",
                          color: yaLoTiene ? "var(--nt-g)" : "var(--nt-soft)",
                          border: "1px solid var(--nt-line)",
                        }}
                        title={yaLoTiene ? "Ya tiene este logro" : `Dar logro: ${l.nombre}`}
                      >
                        {l.icono} {l.nombre}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ))}

          {alumnos.length === 0 && (
            <EmptyState icon="🎓" title="No hay alumnos registrados aún." />
          )}
        </div>
      </section>

      {/* Modal crear/editar tarea */}
      {modalTarea && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)" }}
          onClick={() => setModalTarea(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl p-6 space-y-4"
            style={{ background: "var(--nt-card)", border: "1px solid var(--nt-line)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold" style={{ color: "var(--nt-dark)" }}>
              {modalTarea.id ? "Editar tarea" : "Nueva tarea"}
            </h3>

            {/* Título */}
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: "var(--nt-soft)" }}>
                Título *
              </label>
              <input
                type="text"
                value={modalTarea.titulo}
                onChange={(e) => setModalTarea({ ...modalTarea, titulo: e.target.value })}
                className="w-full text-sm px-3 py-2 rounded-xl"
                style={{ background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}
                placeholder="p. ej. Menú equilibrado de 7 días"
                autoFocus
              />
            </div>

            {/* Descripción */}
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: "var(--nt-soft)" }}>
                Descripción (opcional)
              </label>
              <textarea
                value={modalTarea.descripcion}
                onChange={(e) => setModalTarea({ ...modalTarea, descripcion: e.target.value })}
                className="w-full text-sm px-3 py-2 rounded-xl resize-none"
                style={{ background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}
                rows={3}
                placeholder="Instrucciones o criterios de evaluación..."
              />
            </div>

            {/* Tipo */}
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: "var(--nt-soft)" }}>
                Tipo
              </label>
              <select
                value={modalTarea.tipo}
                onChange={(e) => setModalTarea({ ...modalTarea, tipo: e.target.value })}
                className="w-full text-sm px-3 py-2 rounded-xl"
                style={{ background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}
              >
                {TIPOS_TAREA.map((tp) => (
                  <option key={tp.valor} value={tp.valor}>
                    {tp.label}
                  </option>
                ))}
              </select>
            </div>

            {/* XP */}
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: "var(--nt-soft)" }}>
                XP de recompensa
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={modalTarea.xp_recompensa}
                onChange={(e) => setModalTarea({ ...modalTarea, xp_recompensa: Number(e.target.value) })}
                className="w-full text-sm px-3 py-2 rounded-xl"
                style={{ background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}
              />
            </div>

            {/* Fecha límite */}
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: "var(--nt-soft)" }}>
                Fecha límite (opcional)
              </label>
              <input
                type="date"
                value={modalTarea.fecha_limite}
                onChange={(e) => setModalTarea({ ...modalTarea, fecha_limite: e.target.value })}
                className="w-full text-sm px-3 py-2 rounded-xl"
                style={{ background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}
              />
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => guardarTarea(modalTarea)}
                disabled={guardandoTarea || !modalTarea.titulo.trim()}
                className="flex-1 text-sm py-2.5 rounded-xl font-semibold disabled:opacity-50"
                style={{ background: "var(--nt-mid)", color: "var(--nt-on-mid)" }}
              >
                {guardandoTarea ? "Guardando…" : modalTarea.id ? "Guardar cambios" : "Crear tarea"}
              </button>
              <button
                onClick={() => setModalTarea(null)}
                className="text-sm px-5 py-2.5 rounded-xl"
                style={{ background: "var(--nt-bg)", color: "var(--nt-soft)", border: "1px solid var(--nt-line)" }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
