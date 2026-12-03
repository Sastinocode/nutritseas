"use client"

import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { consultarOFF } from "@/lib/openfoodfacts"
import { traspasarHistorialLocal, LS_HISTORIAL_ANTIGUO } from "@/lib/traspasoEscaneos"

let enMarcha = false

// Sin interfaz: pasa en segundo plano el historial antiguo del móvil a Supabase.
export function TraspasoEscaneos() {
  useEffect(() => {
    if (enMarcha) return
    try {
      if (!localStorage.getItem(LS_HISTORIAL_ANTIGUO)) return
    } catch {
      return
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) return

    enMarcha = true
    const supabase = createClient()
    ;(async () => {
      const { data } = await supabase.auth.getSession()
      const uid = data.session?.user.id
      if (!uid) return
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
    })()
      .catch(() => {})
      .finally(() => {
        enMarcha = false
      })
  }, [])

  return null
}
