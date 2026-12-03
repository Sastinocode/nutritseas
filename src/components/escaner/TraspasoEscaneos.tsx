"use client"

import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { consultarOFF } from "@/lib/openfoodfacts"
import { registrarEscaneo } from "@/lib/escaneos"
import { traspasarHistorialLocal, LS_HISTORIAL_ANTIGUO } from "@/lib/traspasoEscaneos"
import { vaciarCola, LS_COLA_ESCANEOS } from "@/lib/colaEscaneos"

let enMarcha = false

// Sube lo que haya pendiente en el móvil: escaneos hechos sin conexión y el historial antiguo.
async function sincronizar() {
  if (enMarcha) return
  try {
    if (!localStorage.getItem(LS_COLA_ESCANEOS) && !localStorage.getItem(LS_HISTORIAL_ANTIGUO)) return
  } catch {
    return
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) return

  enMarcha = true
  try {
    const supabase = createClient()
    const { data } = await supabase.auth.getSession()
    const uid = data.session?.user.id
    if (!uid) return

    await vaciarCola({
      almacen: localStorage,
      uid,
      consultar: consultarOFF,
      registrar: (p, veces, cuando) => registrarEscaneo(supabase, p, { veces, cuando }),
    })

    if (localStorage.getItem(LS_HISTORIAL_ANTIGUO)) {
      await traspasarHistorialLocal({
        almacen: localStorage,
        consultar: consultarOFF,
        subir: async filas => {
          const { error } = await supabase
            .from("escaneos")
            .upsert(
              filas.map(f => ({ ...f, alumno_id: uid })),
              { onConflict: "alumno_id,codigo_barras", ignoreDuplicates: true },
            )
          return !error
        },
      })
    }
  } catch {
    // Se reintentará la próxima vez.
  } finally {
    enMarcha = false
  }
}

// Sin interfaz: sincroniza en segundo plano al entrar y cada vez que vuelve la red.
export function TraspasoEscaneos() {
  useEffect(() => {
    sincronizar()
    window.addEventListener("online", sincronizar)
    return () => window.removeEventListener("online", sincronizar)
  }, [])

  return null
}
