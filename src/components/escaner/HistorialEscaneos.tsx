"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react"
import { RefreshCw, Scale, Star, Trash2, WifiOff } from "lucide-react"
import { Card, Chip, EmptyState, FabButton, SearchBar, SkeletonCard, Tabs, Toast } from "@/components/ui"
import { createClient } from "@/lib/supabase/client"
import { consultarOFF, type ProductoOFF } from "@/lib/openfoodfacts"
import {
  actualizarDatosEscaneo,
  borrarEscaneos,
  borrarTodoHistorial,
  guardarCacheHistorial,
  leerCacheHistorial,
  listarEscaneos,
  marcarFavorito,
  productoDesdeEscaneo,
  type Escaneo,
} from "@/lib/escaneos"
import {
  agruparPorFecha,
  colorNutriScore,
  fechaCorta,
  filtrarEscaneos,
  hayFiltros,
  ordenarEscaneos,
  textoNutriScore,
  FILTROS_VACIOS,
  type FiltrosHistorial,
  type LetraNS,
  type OrdenHistorial,
} from "@/lib/historialEscaneos"
import ProductCard from "./ProductCard"
import ModalComparar from "./ModalComparar"

interface Props {
  onProductoAnadido: (producto: ProductoOFF, gramos: number) => void
  onIrAEscanear: () => void
}

type Aviso = {
  id: number
  mensaje: string
  variante: "success" | "error" | "info"
  deshacer?: () => void
}

const LETRAS: LetraNS[] = ["a", "b", "c", "d", "e"]
const ORDENES = [
  { id: "reciente", label: "Recientes" },
  { id: "nombre", label: "Nombre" },
  { id: "nutriscore", label: "Nutri-Score" },
]
const SEGUNDOS_DESHACER = 5
const UMBRAL_DESLIZAR = -90

const vecesTexto = (n: number) => `${n} ${n === 1 ? "vez" : "veces"}`

export default function HistorialEscaneos({ onProductoAnadido, onIrAEscanear }: Props) {
  const supabase = useMemo(() => createClient(), [])
  const uidRef = useRef<string | null>(null)
  const pendientes = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  const [lista, setLista] = useState<Escaneo[] | null>(null)
  const [fallo, setFallo] = useState<null | "red" | "otro">(null)
  const [reintentando, setReintentando] = useState(false)
  const [filtros, setFiltros] = useState<FiltrosHistorial>(FILTROS_VACIOS)
  const [orden, setOrden] = useState<OrdenHistorial>("reciente")
  const [ocultos, setOcultos] = useState<Set<string>>(new Set())
  const [abiertoId, setAbiertoId] = useState<string | null>(null)
  const [modoComparar, setModoComparar] = useState(false)
  const [seleccionados, setSeleccionados] = useState<string[]>([])
  const [confirmarTodo, setConfirmarTodo] = useState(false)
  const [actualizando, setActualizando] = useState(false)
  const [aviso, setAviso] = useState<Aviso | null>(null)

  const avisar = useCallback(
    (mensaje: string, variante: Aviso["variante"] = "info", deshacer?: () => void) =>
      setAviso({ id: Date.now(), mensaje, variante, deshacer }),
    [],
  )
  const cerrarAviso = useCallback(() => setAviso(null), [])

  const cargar = useCallback(
    async (sigueVivo: () => boolean = () => true) => {
      const sesion = await supabase.auth.getSession().catch(() => null)
      const uid = sesion?.data.session?.user.id ?? null
      uidRef.current = uid
      const copia = uid ? leerCacheHistorial(uid) : null
      if (copia && sigueVivo()) setLista(copia)
      const filas = await listarEscaneos(supabase)
      if (!sigueVivo()) return
      if (filas) {
        setLista(filas)
        setFallo(null)
      } else {
        // "Sin conexión" solo si el móvil dice que no hay red; cualquier otro fallo se puede reintentar.
        setFallo(navigator.onLine === false ? "red" : "otro")
        setLista(copia ?? [])
      }
    },
    [supabase],
  )

  useEffect(() => {
    let vivo = true
    cargar(() => vivo)
    return () => {
      vivo = false
    }
  }, [cargar])

  async function reintentar() {
    setReintentando(true)
    await cargar()
    setReintentando(false)
  }

  useEffect(() => {
    if (lista && uidRef.current && !fallo) guardarCacheHistorial(uidRef.current, lista)
  }, [lista, fallo])

  // Si se sale de la pantalla con borrados pendientes de "Deshacer", se ejecutan igualmente.
  useEffect(() => {
    const mapa = pendientes.current
    return () => {
      const ids = [...mapa.keys()]
      mapa.forEach(t => clearTimeout(t))
      mapa.clear()
      if (ids.length === 0) return
      borrarEscaneos(supabase, ids)
      const uid = uidRef.current
      const copia = uid ? leerCacheHistorial(uid) : null
      if (uid && copia) guardarCacheHistorial(uid, copia.filter(e => !ids.includes(e.id)))
    }
  }, [supabase])

  function mostrar(id: string) {
    setOcultos(s => {
      const n = new Set(s)
      n.delete(id)
      return n
    })
  }

  async function ejecutarBorrado(id: string) {
    pendientes.current.delete(id)
    const ok = await borrarEscaneos(supabase, [id])
    if (ok) setLista(l => l?.filter(x => x.id !== id) ?? l)
    else avisar("No se pudo borrar. Revisa tu conexión.", "error")
    mostrar(id)
  }

  function deshacer(id: string) {
    const t = pendientes.current.get(id)
    if (t) clearTimeout(t)
    pendientes.current.delete(id)
    mostrar(id)
    setAviso(null)
  }

  function borrarUno(e: Escaneo) {
    setOcultos(s => new Set(s).add(e.id))
    setAbiertoId(null)
    pendientes.current.set(e.id, setTimeout(() => ejecutarBorrado(e.id), SEGUNDOS_DESHACER * 1000))
    avisar(`Borrado: ${e.nombre}`, "info", () => deshacer(e.id))
  }

  async function alternarFavorito(e: Escaneo) {
    const nuevo = !e.favorito
    const poner = (v: boolean) => setLista(l => l?.map(x => (x.id === e.id ? { ...x, favorito: v } : x)) ?? l)
    poner(nuevo)
    if (!(await marcarFavorito(supabase, e.id, nuevo))) {
      poner(!nuevo)
      avisar("No se pudo guardar el favorito. Revisa tu conexión.", "error")
    }
  }

  async function borrarTodo() {
    pendientes.current.forEach(t => clearTimeout(t))
    pendientes.current.clear()
    const ok = await borrarTodoHistorial(supabase)
    setConfirmarTodo(false)
    if (ok) {
      setLista([])
      setOcultos(new Set())
      avisar("Historial borrado", "success")
    } else {
      avisar("No se pudo borrar. Revisa tu conexión.", "error")
    }
  }

  async function actualizarDatos(e: Escaneo) {
    setActualizando(true)
    const r = await consultarOFF(e.codigo_barras)
    if (r.tipo === "ok") {
      const act = await actualizarDatosEscaneo(supabase, e.id, r.producto)
      if (act) {
        setLista(l => l?.map(x => (x.id === e.id ? act : x)) ?? l)
        avisar("Datos actualizados", "success")
      } else {
        avisar("No se pudieron guardar los datos nuevos.", "error")
      }
    } else if (r.tipo === "no_existe") {
      avisar("Ya no está en Open Food Facts. Se mantienen los datos guardados.")
    } else if (navigator.onLine === false) {
      avisar("Sin conexión. Se muestran los datos guardados.", "error")
    } else {
      avisar("No se ha podido actualizar. Inténtalo de nuevo.", "error")
    }
    setActualizando(false)
  }

  function tocar(e: Escaneo) {
    if (!modoComparar) {
      setAbiertoId(e.id)
      return
    }
    setSeleccionados(prev =>
      prev.includes(e.id) ? prev.filter(x => x !== e.id) : prev.length >= 2 ? prev : [...prev, e.id],
    )
  }

  const ahora = new Date()
  const visibles = (lista ?? []).filter(e => !ocultos.has(e.id))
  const filtrados = ordenarEscaneos(filtrarEscaneos(visibles, filtros, ahora), orden)
  // Los grupos por fecha solo tienen sentido con orden por fecha; si no, partirían el orden elegido.
  const grupos =
    orden === "reciente"
      ? agruparPorFecha(filtrados, ahora)
      : filtrados.length > 0
        ? [{ grupo: orden, titulo: "", items: filtrados }]
        : []
  const abierto = abiertoId ? (lista ?? []).find(e => e.id === abiertoId) ?? null : null
  const par =
    seleccionados.length === 2
      ? seleccionados.map(id => visibles.find(e => e.id === id)).filter((e): e is Escaneo => !!e)
      : []

  const toast = aviso && (
    <Toast
      key={aviso.id}
      message={aviso.mensaje}
      variant={aviso.variante}
      duration={aviso.deshacer ? SEGUNDOS_DESHACER * 1000 : 2500}
      onClose={cerrarAviso}
      action={aviso.deshacer ? { label: "Deshacer", onClick: aviso.deshacer } : undefined}
    />
  )

  if (abierto) {
    const producto = productoDesdeEscaneo(abierto)
    return (
      <div className="pb-28">
        <ProductCard
          key={abierto.id + abierto.datos?.v}
          producto={producto}
          textoVolver="Volver al historial"
          onVolver={() => setAbiertoId(null)}
          onAnadir={g => {
            onProductoAnadido(producto, g)
            avisar("Añadido a tu dieta de hoy", "success")
          }}
          extra={
            <Card className="p-4 space-y-4">
              <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                Escaneado {vecesTexto(abierto.veces)} · último: {fechaCorta(abierto.ultimo_escaneo, ahora)}
              </p>
              <div className="grid grid-cols-3 gap-2">
                <BotonAccion
                  onClick={() => alternarFavorito(abierto)}
                  pressed={abierto.favorito}
                  icono={<Star size={18} fill={abierto.favorito ? "currentColor" : "none"} />}
                  texto={abierto.favorito ? "En favoritos" : "Favorito"}
                  color={abierto.favorito ? "var(--nt-a)" : "var(--nt-dark)"}
                />
                <BotonAccion
                  onClick={() => actualizarDatos(abierto)}
                  disabled={actualizando}
                  icono={<RefreshCw size={18} className={actualizando ? "animate-spin" : ""} />}
                  texto={actualizando ? "Actualizando…" : "Actualizar datos"}
                  color="var(--nt-dark)"
                />
                <BotonAccion
                  onClick={() => borrarUno(abierto)}
                  icono={<Trash2 size={18} />}
                  texto="Borrar"
                  color="var(--nt-r)"
                />
              </div>
            </Card>
          }
        />
        {toast}
      </div>
    )
  }

  const hayAlgo = visibles.length > 0
  // El aviso de fallo va arriba de la lista; si no hay lista, lo dice el estado vacío.
  const conLista = lista !== null && (hayAlgo || hayFiltros(filtros))

  return (
    <div className="pb-28 space-y-6">
      {fallo === "red" && conLista && (
        <Card className="p-3 flex items-center gap-2">
          <WifiOff size={16} style={{ color: "var(--nt-soft)" }} />
          <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
            Sin conexión: ves la copia guardada en este móvil.
          </p>
        </Card>
      )}
      {fallo === "otro" && conLista && (
        <Card className="p-3 flex items-center gap-3">
          <p className="text-xs flex-1" style={{ color: "var(--nt-soft)" }}>
            No se ha podido cargar. Inténtalo de nuevo. Ves la copia guardada en este móvil.
          </p>
          <BotonReintentar onClick={reintentar} cargando={reintentando} />
        </Card>
      )}

      {lista === null ? (
        <div className="space-y-4">
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </div>
      ) : !hayAlgo && !hayFiltros(filtros) ? (
        fallo === "red" ? (
          <EmptyState
            icon="📶"
            title="Sin conexión"
            description="Cuando vuelvas a tener red verás aquí tu historial."
          />
        ) : fallo === "otro" ? (
          <EmptyState
            icon="⚠️"
            title="No se ha podido cargar"
            description="Inténtalo de nuevo."
            action={<BotonReintentar onClick={reintentar} cargando={reintentando} />}
          />
        ) : (
          <EmptyState
            icon="📷"
            title="Escanea tu primer producto"
            description="Los productos que escanees aparecerán aquí, también sin conexión."
            action={<FabButton onClick={onIrAEscanear}>Escanear</FabButton>}
          />
        )
      ) : (
        <>
          <div className="space-y-4">
            <SearchBar
              value={filtros.texto}
              onChange={texto => setFiltros(f => ({ ...f, texto }))}
              placeholder="Buscar por nombre o marca"
            />
            <div className="flex gap-2 overflow-x-auto -mx-4 px-4" style={{ scrollbarWidth: "none" }}>
              <BotonFiltro
                activo={filtros.soloFavoritos}
                onClick={() => setFiltros(f => ({ ...f, soloFavoritos: !f.soloFavoritos }))}
              >
                ★ Favoritos
              </BotonFiltro>
              <BotonFiltro
                activo={filtros.ultimos7}
                onClick={() => setFiltros(f => ({ ...f, ultimos7: !f.ultimos7 }))}
              >
                Últimos 7 días
              </BotonFiltro>
              {LETRAS.map(l => (
                <BotonFiltro
                  key={l}
                  activo={filtros.nutriScores.includes(l)}
                  etiqueta={`Nutri-Score ${l.toUpperCase()}`}
                  onClick={() =>
                    setFiltros(f => ({
                      ...f,
                      nutriScores: f.nutriScores.includes(l)
                        ? f.nutriScores.filter(x => x !== l)
                        : [...f.nutriScores, l],
                    }))
                  }
                >
                  {l.toUpperCase()}
                </BotonFiltro>
              ))}
            </div>
            <Tabs
              tabs={ORDENES}
              current={orden}
              onChange={id => setOrden(id as OrdenHistorial)}
              style={{ marginBottom: 0 }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
              {filtrados.length} {filtrados.length === 1 ? "producto" : "productos"}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setModoComparar(m => !m)
                  setSeleccionados([])
                }}
                aria-pressed={modoComparar}
                className="flex items-center gap-1.5 px-3 rounded-full text-xs font-semibold"
                style={{
                  minHeight: 36,
                  background: modoComparar ? "var(--nt-dark)" : "var(--nt-card)",
                  color: modoComparar ? "var(--nt-on-mid)" : "var(--nt-soft)",
                  border: "1px solid var(--nt-line)",
                }}
              >
                <Scale size={14} /> Comparar
              </button>
              <button
                onClick={() => setConfirmarTodo(true)}
                className="flex items-center gap-1.5 px-3 rounded-full text-xs font-semibold"
                style={{
                  minHeight: 36,
                  background: "var(--nt-card)",
                  color: "var(--nt-r)",
                  border: "1px solid var(--nt-line)",
                }}
              >
                <Trash2 size={14} /> Borrar todo
              </button>
            </div>
          </div>

          {confirmarTodo && (
            <Card className="p-4 space-y-4" style={{ borderColor: "var(--nt-r)" }}>
              <div className="space-y-1">
                <p className="text-sm font-semibold" style={{ color: "var(--nt-dark)" }}>
                  ¿Borrar todo tu historial?
                </p>
                <p className="text-xs" style={{ color: "var(--nt-soft)" }}>
                  Se borrarán los {visibles.length} productos, también los favoritos. No se puede deshacer.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={borrarTodo}
                  className="flex-1 rounded-xl text-sm font-semibold"
                  style={{ minHeight: 44, background: "var(--nt-r)", color: "var(--nt-bg)" }}
                >
                  Sí, borrar todo
                </button>
                <button
                  onClick={() => setConfirmarTodo(false)}
                  className="flex-1 rounded-xl text-sm font-semibold"
                  style={{ minHeight: 44, background: "var(--nt-bg)", color: "var(--nt-dark)", border: "1px solid var(--nt-line)" }}
                >
                  Cancelar
                </button>
              </div>
            </Card>
          )}

          {modoComparar && (
            <p className="text-xs text-center" style={{ color: "var(--nt-soft)" }}>
              Elige dos productos para compararlos ({seleccionados.length}/2)
            </p>
          )}

          {grupos.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="Nada coincide con tu búsqueda"
              action={
                <button
                  onClick={() => setFiltros(FILTROS_VACIOS)}
                  className="text-sm font-semibold underline"
                  style={{ color: "var(--nt-mid)" }}
                >
                  Quitar filtros
                </button>
              }
            />
          ) : (
            grupos.map(g => (
              <section key={g.grupo}>
                {g.titulo && (
                  <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--nt-dark)" }}>
                    {g.titulo}
                  </h3>
                )}
                <div className="space-y-4">
                  {g.items.map(e => (
                    <FilaEscaneo
                      key={e.id}
                      e={e}
                      ahora={ahora}
                      modoComparar={modoComparar}
                      seleccionado={seleccionados.includes(e.id)}
                      onTocar={() => tocar(e)}
                      onFavorito={() => alternarFavorito(e)}
                      onBorrar={() => borrarUno(e)}
                    />
                  ))}
                </div>
              </section>
            ))
          )}

          <p className="text-xs text-center" style={{ color: "var(--nt-soft)" }}>
            Desliza un producto a la izquierda para borrarlo.
            <br />
            Datos: Open Food Facts (ODbL).
          </p>
        </>
      )}

      {par.length === 2 && (
        <ModalComparar
          a={productoDesdeEscaneo(par[0])}
          b={productoDesdeEscaneo(par[1])}
          onCerrar={() => setSeleccionados([])}
        />
      )}

      {toast}
    </div>
  )
}

function BotonFiltro({
  activo,
  onClick,
  etiqueta,
  children,
}: {
  activo: boolean
  onClick: () => void
  etiqueta?: string
  children: ReactNode
}) {
  return (
    <button onClick={onClick} aria-pressed={activo} aria-label={etiqueta} className="py-1.5 flex-shrink-0 whitespace-nowrap">
      <Chip
        color={activo ? "dark" : "soft"}
        style={activo ? { border: "1px solid var(--nt-dark)" } : { border: "1px solid var(--nt-line)" }}
      >
        {children}
      </Chip>
    </button>
  )
}

function BotonReintentar({ onClick, cargando }: { onClick: () => void; cargando: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={cargando}
      className="inline-flex items-center gap-2 px-4 rounded-full text-sm font-semibold flex-shrink-0 disabled:opacity-60"
      style={{ minHeight: 44, background: "var(--nt-dark)", color: "var(--nt-on-mid)" }}
    >
      <RefreshCw size={16} className={cargando ? "animate-spin" : ""} />
      {cargando ? "Cargando…" : "Reintentar"}
    </button>
  )
}

function BotonAccion({
  onClick,
  icono,
  texto,
  color,
  pressed,
  disabled,
}: {
  onClick: () => void
  icono: ReactNode
  texto: string
  color: string
  pressed?: boolean
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className="flex flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold px-1 disabled:opacity-60"
      style={{ minHeight: 56, color, background: "var(--nt-bg)", border: "1px solid var(--nt-line)" }}
    >
      {icono}
      {texto}
    </button>
  )
}

function FilaEscaneo({
  e,
  ahora,
  modoComparar,
  seleccionado,
  onTocar,
  onFavorito,
  onBorrar,
}: {
  e: Escaneo
  ahora: Date
  modoComparar: boolean
  seleccionado: boolean
  onTocar: () => void
  onFavorito: () => void
  onBorrar: () => void
}) {
  const [dx, setDx] = useState(0)
  const [arrastrando, setArrastrando] = useState(false)
  const [fotoRota, setFotoRota] = useState(false)
  const inicioX = useRef<number | null>(null)
  const movido = useRef(false)
  const ns = e.datos?.nutriScore ?? null

  function abajo(ev: PointerEvent) {
    if (modoComparar) return
    inicioX.current = ev.clientX
    movido.current = false
  }
  function mover(ev: PointerEvent) {
    if (inicioX.current === null) return
    const d = ev.clientX - inicioX.current
    if (Math.abs(d) > 8) {
      movido.current = true
      setArrastrando(true)
    }
    setDx(Math.max(Math.min(d, 0), -140))
  }
  function soltar() {
    if (inicioX.current === null) return
    inicioX.current = null
    setArrastrando(false)
    if (dx <= UMBRAL_DESLIZAR) onBorrar()
    else setDx(0)
  }

  const estiloTarjeta: CSSProperties = {
    transform: `translateX(${dx}px)`,
    transition: arrastrando ? "none" : "transform 0.2s",
    touchAction: "pan-y",
    ...(seleccionado ? { background: "var(--nt-abg)", borderColor: "var(--nt-a)" } : {}),
  }

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div
        aria-hidden
        className="absolute inset-0 flex items-center justify-end gap-2 pr-5 text-sm font-semibold"
        style={{ background: "var(--nt-rbg)", color: "var(--nt-r)" }}
      >
        <Trash2 size={18} /> Borrar
      </div>
      <Card
        className="relative flex items-center gap-3 p-3"
        style={estiloTarjeta}
      >
        <div
          className="flex items-center gap-3 flex-1 min-w-0"
          onPointerDown={abajo}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerLeave={soltar}
          onPointerCancel={soltar}
        >
          <button
            onClick={() => {
              if (!movido.current) onTocar()
            }}
            aria-pressed={modoComparar ? seleccionado : undefined}
            className="flex items-center gap-3 flex-1 min-w-0 text-left"
          >
            {e.imagen_url && !fotoRota ? (
              <img
                src={e.imagen_url}
                alt=""
                onError={() => setFotoRota(true)}
                className="w-12 h-12 rounded-lg object-contain flex-shrink-0"
                style={{ background: "var(--nt-bg)" }}
              />
            ) : (
              <div
                className="w-12 h-12 rounded-lg flex-shrink-0 flex items-center justify-center text-xl"
                style={{ background: "var(--nt-bg)" }}
              >
                🏷️
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: "var(--nt-dark)" }}>
                {e.nombre}
              </p>
              {e.marca && (
                <p className="text-xs truncate" style={{ color: "var(--nt-soft)" }}>
                  {e.marca}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Chip color={colorNutriScore(ns)}>{textoNutriScore(ns)}</Chip>
                <span className="text-xs" style={{ color: "var(--nt-soft)" }}>
                  {fechaCorta(e.ultimo_escaneo, ahora)} · {vecesTexto(e.veces)}
                </span>
              </div>
            </div>
          </button>
        </div>
        <button
          onClick={onFavorito}
          aria-pressed={e.favorito}
          aria-label={e.favorito ? `Quitar ${e.nombre} de favoritos` : `Marcar ${e.nombre} como favorito`}
          className="w-11 h-11 flex items-center justify-center flex-shrink-0 rounded-full"
          style={{ color: e.favorito ? "var(--nt-a)" : "var(--nt-soft)" }}
        >
          <Star size={20} fill={e.favorito ? "currentColor" : "none"} />
        </button>
      </Card>
    </div>
  )
}
