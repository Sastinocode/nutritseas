import Link from "next/link";

const MODULOS = [
  {
    href: "/aprende",
    emoji: "📚",
    titulo: "Aprende",
    descripcion: "Nutrientes, macros, micros e hidratación. La base que necesitas."
  },
  {
    href: "/dieta",
    emoji: "🥗",
    titulo: "Mi dieta",
    descripcion: "Crea tus menús de la semana, escanea productos y expórtalos en PDF."
  },
  {
    href: "/menus",
    emoji: "🍽️",
    titulo: "Menús y timing",
    descripcion: "Platos de ejemplo, timing de entreno y guía para competición."
  },
  {
    href: "/suplementos",
    emoji: "💊",
    titulo: "Suplementos",
    descripcion: "Semáforo de evidencia, checklist y detector de bulos."
  },
  {
    href: "/laboratorio",
    emoji: "🔬",
    titulo: "Laboratorio",
    descripcion: "Explora y compara alimentos, y crea tus propios platos."
  },
  {
    href: "/plato",
    emoji: "🥘",
    titulo: "Mi plato",
    descripcion: "Monta un plato equilibrado por sectores y descárgalo."
  },
  {
    href: "/retos",
    emoji: "🏆",
    titulo: "Retos y quiz",
    descripcion: "Pon a prueba lo aprendido con el quiz, los mitos y el reto de las estaciones."
  },
  {
    href: "/jardin",
    emoji: "🌱",
    titulo: "Jardín",
    descripcion: "Riega cada día los grupos de alimentos y mira cómo crecen."
  },
  {
    href: "/calcular",
    emoji: "🧮",
    titulo: "Calcula",
    descripcion: "Tu gasto energético y macros con la fórmula Mifflin-St Jeor."
  },
  {
    href: "/tareas",
    emoji: "📋",
    titulo: "Tareas",
    descripcion: "Tus tareas de clase y el estado de cada entrega."
  },
  {
    href: "/clase",
    emoji: "🎓",
    titulo: "Clase",
    descripcion: "Clasificación de la clase: XP, niveles y logros."
  }
];

export default function HomePage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Hero */}
      <div
        className="rounded-2xl px-5 py-6 mb-6"
        style={{
          background: "linear-gradient(135deg, var(--nt-dark), var(--nt-mid))",
          color: "#fff"
        }}
      >
        <p className="text-xs font-semibold tracking-widest uppercase opacity-75 mb-1">
          TSEAS 26/27 · UD6
        </p>
        <h1 className="text-2xl font-bold leading-tight mb-1">Come bien, rinde más</h1>
        <p className="text-sm opacity-80">
          Nutrición deportiva y suplementación para el ciclo TSEAS.
        </p>
      </div>

      {/* Módulos */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {MODULOS.map(({ href, emoji, titulo, descripcion }) => (
          <Link
            key={href}
            href={href}
            className="rounded-xl border p-4 flex flex-col gap-1 transition-colors hover:border-[var(--nt-mid)]"
            style={{
              background: "var(--nt-card)",
              borderColor: "var(--nt-line)"
            }}
          >
            <span className="text-2xl">{emoji}</span>
            <strong style={{ color: "var(--nt-dark)" }}>{titulo}</strong>
            <span className="text-sm" style={{ color: "var(--nt-soft)" }}>{descripcion}</span>
          </Link>
        ))}
      </div>

      {/* Aviso */}
      <p
        className="text-xs mt-6 text-center"
        style={{ color: "var(--nt-soft)" }}
      >
        Orientativo para adultos sanos. No sustituye a un médico o dietista-nutricionista.
        Tu peso, talla y edad se quedan en tu móvil.
      </p>
    </div>
  );
}
