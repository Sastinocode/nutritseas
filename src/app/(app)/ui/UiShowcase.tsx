"use client"
import { useState } from "react"
import { Plus } from "lucide-react"
import {
  Card, HeroCard, Chip, Tabs, Accordion, SearchBar, FabButton,
  NutrientRow, ProgressRing, EmptyState, Toast, Skeleton, SkeletonCard,
  BottomSheet, CategoryGrid,
} from "@/components/ui"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--nt-soft)" }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

export function UiShowcase() {
  const [tab, setTab] = useState("a")
  const [pillTab, setPillTab] = useState("x")
  const [accordion, setAccordion] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  return (
    <div>
      {/* Card */}
      <Section title="Card">
        <Card className="p-5">
          <p className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>Tarjeta base</p>
          <p className="text-xs mt-1" style={{ color: "var(--nt-soft)" }}>
            rounded-xl border con fondo nt-card y borde nt-line.
          </p>
        </Card>
      </Section>

      {/* HeroCard */}
      <Section title="HeroCard">
        <HeroCard>
          <div className="text-3xl mb-2">🥗</div>
          <p className="text-xl font-bold">Hero card</p>
          <p className="text-sm opacity-80 mt-1">Gradiente dark→mid, texto blanco</p>
        </HeroCard>
      </Section>

      {/* Chip */}
      <Section title="Chip">
        <div className="flex flex-wrap gap-2">
          <Chip color="g">Verde</Chip>
          <Chip color="a">Ambar</Chip>
          <Chip color="r">Rojo</Chip>
          <Chip color="dark">Oscuro</Chip>
          <Chip color="soft">Suave</Chip>
        </div>
      </Section>

      {/* Tabs segmented */}
      <Section title="Tabs · segmented">
        <Tabs
          tabs={[{ id: "a", label: "Tab A" }, { id: "b", label: "Tab B" }, { id: "c", label: "Tab C" }]}
          current={tab}
          onChange={setTab}
        />
        <Card className="p-4">
          <p className="text-sm" style={{ color: "var(--nt-soft)" }}>Contenido del tab: {tab.toUpperCase()}</p>
        </Card>
      </Section>

      {/* Tabs pill */}
      <Section title="Tabs · pill">
        <Tabs
          variant="pill"
          tabs={[
            { id: "x", label: "Macros" },
            { id: "y", label: "Vitaminas" },
            { id: "z", label: "Minerales" },
          ]}
          current={pillTab}
          onChange={setPillTab}
        />
      </Section>

      {/* Accordion */}
      <Section title="Accordion">
        <Accordion
          isOpen={accordion}
          onToggle={() => setAccordion(v => !v)}
          accentColor="var(--nt-mid)"
          header={
            <span className="text-sm font-medium" style={{ color: "var(--nt-dark)" }}>
              Creatina · toca para expandir
            </span>
          }
        >
          <p style={{ color: "var(--nt-ink)" }}>Mejora la fuerza y potencia en esfuerzos maximos.</p>
        </Accordion>
      </Section>

      {/* SearchBar */}
      <Section title="SearchBar">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar alimento..." />
        {search && (
          <p className="text-xs mt-2" style={{ color: "var(--nt-soft)" }}>Buscando: {search}</p>
        )}
      </Section>

      {/* FabButton */}
      <Section title="FabButton">
        <FabButton onClick={() => setToast("FabButton pulsado")} label="Anadir">
          <Plus size={16} /> Anadir elemento
        </FabButton>
      </Section>

      {/* NutrientRow */}
      <Section title="NutrientRow">
        <div className="space-y-3">
          <NutrientRow label="Proteinas" value={32} unit="g" color="var(--nt-mid)" pct={64} />
          <NutrientRow label="Hidratos" value={58} unit="g" color="var(--nt-a)" pct={39} />
          <NutrientRow label="Grasas" value={14} unit="g" color="var(--nt-g)" pct={51} />
        </div>
      </Section>

      {/* ProgressRing */}
      <Section title="ProgressRing">
        <div className="flex gap-6 flex-wrap">
          <ProgressRing pct={72} color="var(--nt-mid)" size={100}>
            <span className="text-lg font-bold" style={{ color: "var(--nt-dark)" }}>72%</span>
          </ProgressRing>
          <ProgressRing pct={40} color="var(--nt-a)" size={80}>
            <span className="text-sm font-bold" style={{ color: "var(--nt-dark)" }}>40%</span>
          </ProgressRing>
          <ProgressRing pct={90} color="var(--nt-g)" size={80}>
            <span className="text-sm font-bold" style={{ color: "var(--nt-dark)" }}>90%</span>
          </ProgressRing>
        </div>
      </Section>

      {/* EmptyState */}
      <Section title="EmptyState">
        <Card className="overflow-hidden">
          <EmptyState
            icon="🍽️"
            title="Aun no hay platos"
            description="Crea tu primer plato en el laboratorio."
          />
        </Card>
      </Section>

      {/* Toast */}
      <Section title="Toast">
        <div className="flex gap-2 flex-wrap">
          <button
            className="px-4 py-2 rounded-xl text-sm font-medium"
            style={{ background: "var(--nt-gbg)", color: "var(--nt-g)", minHeight: 44 }}
            onClick={() => setToast("success")}
          >
            Toast exito
          </button>
          <button
            className="px-4 py-2 rounded-xl text-sm font-medium"
            style={{ background: "var(--nt-rbg)", color: "var(--nt-r)", minHeight: 44 }}
            onClick={() => setToast("error")}
          >
            Toast error
          </button>
        </div>
      </Section>

      {/* Skeleton */}
      <Section title="Skeleton + SkeletonCard">
        <div className="space-y-3">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <SkeletonCard lines={3} />
        </div>
      </Section>

      {/* BottomSheet */}
      <Section title="BottomSheet">
        <button
          className="px-5 py-3 rounded-xl text-sm font-medium"
          style={{ background: "var(--nt-dark)", color: "var(--nt-on-mid)", minHeight: 44 }}
          onClick={() => setSheet(true)}
        >
          Abrir BottomSheet
        </button>
        <BottomSheet isOpen={sheet} onClose={() => setSheet(false)} title="Titulo del panel">
          <p className="text-sm" style={{ color: "var(--nt-ink)" }}>
            Contenido del BottomSheet. Toca fuera o arrastra para cerrar.
          </p>
          <Card className="mt-4 p-4">
            <p className="text-xs" style={{ color: "var(--nt-soft)" }}>Un Card dentro del sheet.</p>
          </Card>
        </BottomSheet>
      </Section>

      {/* CategoryGrid */}
      <Section title="CategoryGrid">
        <CategoryGrid
          cols={3}
          items={[
            { href: "#", icon: "🥗", label: "Verduras", color: "var(--nt-g)" },
            { href: "#", icon: "🍎", label: "Frutas", color: "var(--nt-a-text)" },
            { href: "#", icon: "🍳", label: "Proteinas", color: "var(--nt-mid)" },
            { href: "#", icon: "🌾", label: "Cereales", color: "var(--nt-a-text)" },
            { href: "#", icon: "🥛", label: "Lacteos", color: "var(--nt-soft)" },
            { href: "#", icon: "🥜", label: "Legumbres", color: "var(--nt-r)" },
          ]}
        />
      </Section>

      {/* Toast rendered */}
      {toast && (
        <Toast
          message={toast === "error" ? "Ha ocurrido un error" : toast === "success" ? "Guardado correctamente" : toast}
          variant={toast === "error" ? "error" : toast === "success" ? "success" : "info"}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
