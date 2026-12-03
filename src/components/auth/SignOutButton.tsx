"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useNutriStore } from "@/lib/store"
import { BottomSheet } from "@/components/ui/BottomSheet"
import { leerCola } from "@/lib/colaEscaneos"
import { propietarioActual, type ModoCierre } from "@/lib/datosLocales"

export function SignOutButton() {
  const router = useRouter()
  const resetAll = useNutriStore((s) => s.resetAll)
  const [abierto, setAbierto] = useState(false)
  const [uid, setUid] = useState<string | null>(null)
  const [sinSubir, setSinSubir] = useState(0)
  const [saliendo, setSaliendo] = useState(false)

  async function abrir() {
    const supabase = createClient()
    const { data } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }))
    const id = data.session?.user.id ?? propietarioActual(localStorage)
    setUid(id)
    setSinSubir(id ? leerCola(localStorage, id).reduce((n, p) => n + p.veces, 0) : 0)
    setAbierto(true)
  }

  async function salir(modo: ModoCierre) {
    setSaliendo(true)
    resetAll(uid, modo)
    await createClient().auth.signOut().catch(() => {})
    router.push("/auth")
    router.refresh()
  }

  return (
    <>
      <button onClick={abrir} className="w-full text-sm font-medium"
        style={{ minHeight: 44, color: "var(--nt-r)", background: "var(--nt-rbg)", borderRadius: 10, border: "none" }}>
        Cerrar sesión
      </button>

      <BottomSheet isOpen={abierto} onClose={() => !saliendo && setAbierto(false)} title="¿Cerrar sesión?">
        <div className="space-y-4 max-w-md mx-auto">
          {sinSubir > 0 && (
            <p className="text-sm rounded-xl p-3" role="alert"
              style={{ background: "var(--nt-abg)", color: "var(--nt-ink)", border: "1px solid var(--nt-a)" }}>
              Tienes {sinSubir} {sinSubir === 1 ? "escaneo" : "escaneos"} sin subir: conéctate antes de cerrar sesión o se perderán.
            </p>
          )}

          <div className="space-y-2">
            <button onClick={() => salir("normal")} disabled={saliendo}
              className="w-full rounded-xl text-sm font-semibold disabled:opacity-50"
              style={{ minHeight: 48, background: "var(--nt-dark)", color: "var(--nt-on-mid)", border: "none" }}>
              Cerrar sesión
            </button>
            <p className="text-xs px-1" style={{ color: "var(--nt-soft)" }}>
              Tu diario, tu jardín, tu plan semanal y tu perfil se quedan guardados en este móvil a tu nombre. Nadie más que entre los verá.
            </p>
          </div>

          <div className="h-px" style={{ background: "var(--nt-line)" }} />

          <div className="space-y-2">
            <button onClick={() => salir("borrar")} disabled={saliendo}
              className="w-full rounded-xl text-sm font-semibold disabled:opacity-50"
              style={{ minHeight: 48, background: "var(--nt-rbg)", color: "var(--nt-r)", border: "1px solid var(--nt-r)" }}>
              Cerrar sesión y borrar mis datos de este móvil
            </button>
            <p className="text-xs px-1" style={{ color: "var(--nt-soft)" }}>
              Para móviles compartidos. Se borrarán de este móvil tu diario, tu jardín, tu plan semanal y tus datos de peso y talla. No se pueden recuperar.
            </p>
          </div>

          <button onClick={() => setAbierto(false)} disabled={saliendo}
            className="w-full text-sm font-medium"
            style={{ minHeight: 44, color: "var(--nt-soft)", background: "transparent", border: "none" }}>
            Cancelar
          </button>
        </div>
      </BottomSheet>
    </>
  )
}
