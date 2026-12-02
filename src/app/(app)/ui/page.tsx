import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { UiShowcase } from "./UiShowcase"

export const dynamic = "force-dynamic"

export default async function UiPage() {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect("/auth")

  const { data: perfil } = await sb.from("perfiles").select("rol").eq("id", user.id).single()
  if (perfil?.rol !== "profe") redirect("/")

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 pb-20">
      <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--nt-dark)" }}>
        Design system · NutriTSEAS
      </h1>
      <p className="text-sm mb-8" style={{ color: "var(--nt-soft)" }}>
        Componentes de UI reutilizables. Solo visible para el profe.
      </p>
      <UiShowcase />
    </main>
  )
}
