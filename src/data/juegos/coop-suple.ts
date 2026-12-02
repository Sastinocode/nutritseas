export type PerfilCoop = {
  id: string
  nombre: string
  tipo: "resistencia" | "fuerza" | "mixto"
  contexto: string
  supIdeales: string[]
  supAceptables: string[]
}

export type SituacionCoop = {
  id: string
  semana: string
  objetivo: string
  perfiles: PerfilCoop[]
  suplementosAsignables: string[]
  maxPorPerfil: number
}

export const SITUACIONES_COOP: SituacionCoop[] = [
  {
    id: "padel-molino",
    semana: "Semana del torneo de pádel en Molino de Simón",
    objetivo:
      "El equipo compite dos días seguidos. Asigna a cada deportista los suplementos que más le benefician.",
    perfiles: [
      {
        id: "alex",
        nombre: "Alex · Pádel (mixto)",
        tipo: "mixto",
        contexto:
          "Dos partidos al día: necesita potencia en los puntos cortos y resistencia para aguantar la jornada.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["caf", "nit"],
      },
      {
        id: "sam",
        nombre: "Sam · Halterofilia (fuerza)",
        tipo: "fuerza",
        contexto:
          "Entrena fuerza por las mañanas antes de los partidos. Prioridad: recuperación muscular y potencia.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["bet"],
      },
      {
        id: "jordan",
        nombre: "Jordan · Ciclismo (resistencia)",
        tipo: "resistencia",
        contexto:
          "Viene de una semana de entrenos largos. Necesita mantener el rendimiento aeróbico y reponer depósitos.",
        supIdeales: ["nit", "pro"],
        supAceptables: ["cre", "carb"],
      },
    ],
    suplementosAsignables: ["cre", "pro", "caf", "nit", "carb", "bet"],
    maxPorPerfil: 2,
  },
  {
    id: "rio-remo",
    semana: "Preparación de la prueba de remo en Río Segura (Valle de Ricote)",
    objetivo:
      "Tres deportistas con distintos roles en el bote. Cada uno necesita un apoyo diferente.",
    perfiles: [
      {
        id: "marta",
        nombre: "Marta · Remo (resistencia)",
        tipo: "resistencia",
        contexto:
          "Proa del bote, mantiene el ritmo durante toda la prueba. Prioridad: oxigenación muscular y energía sostenida.",
        supIdeales: ["nit", "carb"],
        supAceptables: ["pro", "caf"],
      },
      {
        id: "luis",
        nombre: "Luis · Remo fuerza (fuerza)",
        tipo: "fuerza",
        contexto:
          "Popa del bote, genera la mayor potencia. Viene de un microciclo de fuerza máxima.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["bic"],
      },
      {
        id: "irene",
        nombre: "Irene · Polideportivo (mixto)",
        tipo: "mixto",
        contexto:
          "Deportista completa que combina remo con otros deportes. Necesita recuperación y potencia.",
        supIdeales: ["pro", "cre"],
        supAceptables: ["nit", "caf"],
      },
    ],
    suplementosAsignables: ["cre", "pro", "nit", "carb", "caf", "bic"],
    maxPorPerfil: 2,
  },
  {
    id: "balneario-acuatico",
    semana: "Semana de entrenos intensivos en el Balneario de Archena (aquafitness + natación)",
    objetivo:
      "Tres perfiles muy distintos en un entorno acuático. Elige los suplementos que más se ajustan a cada uno.",
    perfiles: [
      {
        id: "noa",
        nombre: "Noa · Natación (resistencia)",
        tipo: "resistencia",
        contexto:
          "Nada 3000-4000 m al día en la piscina termal del Balneario. Prioridad: aguantar el volumen y recuperar bien.",
        supIdeales: ["nit", "carb"],
        supAceptables: ["pro"],
      },
      {
        id: "raul",
        nombre: "Raúl · Waterpolo (mixto)",
        tipo: "mixto",
        contexto:
          "Sesiones de waterpolo de alta intensidad: sprints, saltos y forcejeos. Necesita potencia y recuperación.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["carb"],
      },
      {
        id: "vera",
        nombre: "Vera · Aquaerobic (resistencia baja)",
        tipo: "resistencia",
        contexto:
          "Clases de aquaerobic de intensidad moderada. Busca mantenerse activa y cuidar las articulaciones.",
        supIdeales: ["pro"],
        supAceptables: ["om3", "med"],
      },
    ],
    suplementosAsignables: ["cre", "pro", "nit", "carb", "om3", "med"],
    maxPorPerfil: 2,
  },
]
