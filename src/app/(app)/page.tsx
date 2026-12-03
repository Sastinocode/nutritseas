import Link from "next/link";
import { HeroCard } from "@/components/ui";

type Modulo = {
  href: string;
  emoji: string;
  titulo: string;
  descripcion: string;
  bg: string;
  acento: string;
};

const MODULOS: Modulo[] = [
  {
    href: "/aprende",
    emoji: "📚",
    titulo: "Aprende",
    descripcion: "Nutrientes, macros, micros e hidratación.",
    bg: "var(--nt-light)",
    acento: "var(--nt-dark)",
  },
  {
    href: "/dieta",
    emoji: "🥗",
    titulo: "Mi dieta",
    descripcion: "Menús semanales, escáner y exportación PDF.",
    bg: "var(--nt-gbg)",
    acento: "var(--nt-g)",
  },
  {
    href: "/dieta?tab=escanear&vista=historial",
    emoji: "🏷️",
    titulo: "Mis escaneos",
    descripcion: "Productos que has escaneado, también sin conexión.",
    bg: "var(--nt-light)",
    acento: "var(--nt-dark)",
  },
  {
    href: "/menus",
    emoji: "🍽️",
    titulo: "Menús y timing",
    descripcion: "Platos de ejemplo y timing de entreno.",
    bg: "var(--nt-abg)",
    acento: "var(--nt-a-text)",
  },
  {
    href: "/suplementos",
    emoji: "💊",
    titulo: "Suplementos",
    descripcion: "Semáforo de evidencia y detector de bulos.",
    bg: "var(--nt-abg)",
    acento: "var(--nt-a-text)",
  },
  {
    href: "/laboratorio",
    emoji: "🔬",
    titulo: "Laboratorio",
    descripcion: "Explora alimentos y crea tus platos.",
    bg: "var(--nt-gbg)",
    acento: "var(--nt-g)",
  },
  {
    href: "/plato",
    emoji: "🥘",
    titulo: "Mi plato",
    descripcion: "Monta un plato equilibrado por sectores.",
    bg: "var(--nt-gbg)",
    acento: "var(--nt-g)",
  },
  {
    href: "/retos",
    emoji: "🏆",
    titulo: "Retos y quiz",
    descripcion: "Quiz, mitos y el reto de las estaciones.",
    bg: "var(--nt-light)",
    acento: "var(--nt-dark)",
  },
  {
    href: "/jardin",
    emoji: "🌱",
    titulo: "Jardín",
    descripcion: "Riega cada día los grupos de alimentos.",
    bg: "var(--nt-gbg)",
    acento: "var(--nt-g)",
  },
  {
    href: "/calcular",
    emoji: "🧮",
    titulo: "Calcula",
    descripcion: "Gasto energético y macros personalizados.",
    bg: "var(--nt-abg)",
    acento: "var(--nt-a-text)",
  },
  {
    href: "/tareas",
    emoji: "📋",
    titulo: "Tareas",
    descripcion: "Tus tareas de clase y entregas.",
    bg: "var(--nt-light)",
    acento: "var(--nt-dark)",
  },
  {
    href: "/clase",
    emoji: "🎓",
    titulo: "Clase",
    descripcion: "Clasificación: XP, niveles y logros.",
    bg: "var(--nt-light)",
    acento: "var(--nt-dark)",
  },
];

export default function HomePage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">

      {/* Hero */}
      <HeroCard className="mb-8">
        <div className="text-6xl mb-4">🥗</div>
        <h1 className="text-3xl font-bold leading-tight mb-2">
          Come bien, rinde más
        </h1>
        <p className="text-sm" style={{ opacity: 0.9 }}>
          Nutrición deportiva y suplementación · TSEAS 26/27 · UD6
        </p>
      </HeroCard>

      {/* Rejilla de módulos */}
      <div className="grid grid-cols-2 gap-4">
        {MODULOS.map(({ href, emoji, titulo, descripcion, bg, acento }) => (
          <Link
            key={href}
            href={href}
            className="rounded-2xl border overflow-hidden flex flex-col transition-transform active:scale-95"
            style={{
              background: "var(--nt-card)",
              borderColor: "var(--nt-line)",
            }}
          >
            {/* Bloque visual con emoji */}
            <div
              className="flex items-center justify-center h-28"
              style={{ background: bg }}
            >
              <span className="text-5xl">{emoji}</span>
            </div>

            {/* Texto inferior */}
            <div className="p-3 flex flex-col flex-1">
              <strong
                className="text-sm font-bold leading-tight"
                style={{ color: "var(--nt-dark)" }}
              >
                {titulo}
              </strong>
              <span
                className="text-xs mt-1 leading-snug flex-1"
                style={{ color: "var(--nt-soft)" }}
              >
                {descripcion}
              </span>
              <span
                className="text-xs font-bold mt-2 self-end"
                style={{ color: acento }}
              >
                →
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Aviso legal */}
      <p
        className="text-xs mt-8 text-center px-4"
        style={{ color: "var(--nt-soft)" }}
      >
        Orientativo para adultos sanos. No sustituye a un médico o
        dietista-nutricionista. Tu peso, talla y edad se quedan en tu móvil.
      </p>
    </div>
  );
}
