export type PerfilCoop = {
  id: string
  nombre: string
  rol: string
  tipo: "resistencia" | "fuerza" | "mixto"
  contexto: string
  supIdeales: string[]
  supAceptables: string[]
  ningunoCorrecto: boolean
  esMenor?: boolean
  explicacionNinguno?: string
}

export type SituacionCoop = {
  id: string
  dia: number
  semana: string
  objetivo: string
  perfiles: PerfilCoop[]
  suplementosAsignables: string[]
  suplementosTentacion?: string[]
  maxPorPerfil: number
}

export const SITUACIONES_COOP: SituacionCoop[] = [
  {
    id: "padel-molino",
    dia: 1,
    semana: "Semana del torneo de pádel en Molino de Simón",
    objetivo:
      "El equipo compite dos días seguidos. Asigna a cada deportista los suplementos que más le benefician.",
    perfiles: [
      {
        id: "alex",
        nombre: "Alex · Pádel (mixto)",
        rol: "Mixto",
        tipo: "mixto",
        contexto:
          "Dos partidos al día: necesita potencia en los puntos cortos y resistencia para aguantar la jornada.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["caf", "nit"],
        ningunoCorrecto: false,
      },
      {
        id: "sam",
        nombre: "Sam · Halterofilia (fuerza)",
        rol: "Fuerza",
        tipo: "fuerza",
        contexto:
          "Entrena fuerza por las mañanas antes de los partidos. Prioridad: recuperación muscular y potencia.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["bet"],
        ningunoCorrecto: false,
      },
      {
        id: "jordan",
        nombre: "Jordan · Ciclismo (resistencia)",
        rol: "Fondo",
        tipo: "resistencia",
        contexto:
          "Viene de una semana de entrenos largos. Necesita mantener el rendimiento aeróbico y reponer depósitos.",
        supIdeales: ["nit", "pro"],
        supAceptables: ["cre", "carb"],
        ningunoCorrecto: false,
      },
    ],
    suplementosAsignables: ["cre", "pro", "caf", "nit", "carb", "bet"],
    suplementosTentacion: ["mul"],
    maxPorPerfil: 2,
  },
  {
    id: "rio-remo",
    dia: 2,
    semana: "Preparación de la prueba de remo en Río Segura (Valle de Ricote)",
    objetivo:
      "Tres deportistas con distintos roles en el bote. Dos necesitan apoyo de rendimiento; una acaba de recibir los resultados de una analítica.",
    perfiles: [
      {
        id: "marta",
        nombre: "Marta · Remo (resistencia)",
        rol: "Fondo",
        tipo: "resistencia",
        contexto:
          "Proa del bote, mantiene el ritmo durante toda la prueba. Prioridad: oxigenación muscular y energía sostenida.",
        supIdeales: ["nit", "carb"],
        supAceptables: ["pro", "caf"],
        ningunoCorrecto: false,
      },
      {
        id: "luis",
        nombre: "Luis · Remo fuerza (fuerza)",
        rol: "Fuerza",
        tipo: "fuerza",
        contexto:
          "Popa del bote, genera la mayor potencia. Viene de un microciclo de fuerza máxima.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["bic"],
        ningunoCorrecto: false,
      },
      {
        id: "clara",
        nombre: "Clara · Remo fondo (resistencia)",
        rol: "Fondo",
        tipo: "resistencia",
        contexto:
          "Acaba de recibir los resultados de una analítica: tiene déficit de hierro confirmado. Entrena remo de fondo cinco días a la semana y nota cansancio inusual en los últimos meses.",
        supIdeales: ["med"],
        supAceptables: ["pro"],
        ningunoCorrecto: false,
      },
    ],
    suplementosAsignables: ["cre", "pro", "nit", "carb", "caf", "bic", "med"],
    maxPorPerfil: 2,
  },
  {
    id: "balneario-acuatico",
    dia: 3,
    semana: "Semana de entrenos intensivos en el Balneario de Archena (aquafitness + natación)",
    objetivo:
      "Tres perfiles muy distintos en un entorno acuático. Elige los suplementos que más se ajustan a cada uno.",
    perfiles: [
      {
        id: "noa",
        nombre: "Noa · Natación (resistencia)",
        rol: "Fondo",
        tipo: "resistencia",
        contexto:
          "Nada 3000-4000 m al día en la piscina termal del Balneario. Prioridad: aguantar el volumen y recuperar bien.",
        supIdeales: ["nit", "carb"],
        supAceptables: ["pro"],
        ningunoCorrecto: false,
      },
      {
        id: "raul",
        nombre: "Raúl · Waterpolo (mixto)",
        rol: "Potencia",
        tipo: "mixto",
        contexto:
          "Sesiones de waterpolo de alta intensidad: sprints, saltos y forcejeos. Necesita potencia y recuperación muscular.",
        supIdeales: ["cre", "pro"],
        supAceptables: ["carb"],
        ningunoCorrecto: false,
      },
      {
        id: "vera",
        nombre: "Vera · Aquaerobic (baja intensidad)",
        rol: "Mantenimiento",
        tipo: "resistencia",
        contexto:
          "Clases de aquaerobic de 45 min a intensidad muy suave. Come bien y no tiene objetivos de rendimiento ese día. Tiene 17 años.",
        supIdeales: [],
        supAceptables: [],
        ningunoCorrecto: true,
        esMenor: true,
        explicacionNinguno:
          "Tiene 17 años. Con esta intensidad y a su edad, no son necesarios suplementos. Lo mejor es una alimentación equilibrada. Si hay dudas sobre carencias, derivar al médico.",
      },
    ],
    suplementosAsignables: ["cre", "pro", "nit", "carb", "om3", "med"],
    maxPorPerfil: 2,
  },
  {
    id: "pabellon-basket",
    dia: 4,
    semana: "Jornada de baloncesto en el Pabellón Municipal de Archena",
    objetivo:
      "Dos jugadores compiten esta tarde. Un tercero está en recuperación. Asigna con criterio.",
    perfiles: [
      {
        id: "carlos",
        nombre: "Carlos · Baloncesto (mixto)",
        rol: "Base",
        tipo: "mixto",
        contexto:
          "Juega de base durante 30-35 minutos. Necesita mantener la concentración y la explosividad en los últimos cuartos.",
        supIdeales: ["caf", "cre"],
        supAceptables: ["carb", "pro"],
        ningunoCorrecto: false,
      },
      {
        id: "laura",
        nombre: "Laura · Baloncesto (fuerza)",
        rol: "Pívot",
        tipo: "fuerza",
        contexto:
          "Juega de pívot y disputa muchos rebotes. Prioridad: recuperación muscular rápida entre partidos.",
        supIdeales: ["pro", "cre"],
        supAceptables: ["carb", "bet"],
        ningunoCorrecto: false,
      },
      {
        id: "dani",
        nombre: "Dani · Fisio (recuperación)",
        rol: "Descanso",
        tipo: "mixto",
        contexto:
          "Tendinitis leve en el tobillo. Solo hace movilidad articular suave durante 20 minutos. Come equilibrado y sin carencias. Tiene 17 años.",
        supIdeales: [],
        supAceptables: [],
        ningunoCorrecto: true,
        esMenor: true,
        explicacionNinguno:
          "Tiene 17 años. Solo hace movilidad suave y su dieta está equilibrada. Los menores no necesitan suplementos. Si hay alguna carencia, que lo valore el médico.",
      },
    ],
    suplementosAsignables: ["caf", "cre", "pro", "carb", "bet"],
    suplementosTentacion: ["bca"],
    maxPorPerfil: 2,
  },
  {
    id: "total-crossfit",
    dia: 5,
    semana: "Sesión de CrossFit en Total Training · Archena",
    objetivo:
      "Dos atletas con alta demanda y una principiante en su primera semana. ¿Quién necesita qué?",
    perfiles: [
      {
        id: "ana",
        nombre: "Ana · CrossFit (fuerza)",
        rol: "Atleta",
        tipo: "fuerza",
        contexto:
          "Entrena CrossFit cinco días por semana. Esta sesión incluye levantamiento olímpico y circuito de alta intensidad.",
        supIdeales: ["pro", "cre"],
        supAceptables: ["bet", "carb"],
        ningunoCorrecto: false,
      },
      {
        id: "diego",
        nombre: "Diego · Running (resistencia)",
        rol: "Fondista",
        tipo: "resistencia",
        contexto:
          "Alterna CrossFit con sesiones largas de running. Hoy hace el WOD de cardio y siente los depósitos de glucógeno bajos.",
        supIdeales: ["carb", "nit"],
        supAceptables: ["pro", "caf"],
        ningunoCorrecto: false,
      },
      {
        id: "sofia",
        nombre: "Sofía · Iniciación",
        rol: "Principiante",
        tipo: "mixto",
        contexto:
          "Primera semana de entrenamiento. Entrena 2-3 días a intensidad muy baja. Su dieta es equilibrada y cubre todas sus necesidades. Tiene 17 años.",
        supIdeales: [],
        supAceptables: [],
        ningunoCorrecto: true,
        esMenor: true,
        explicacionNinguno:
          "Tiene 17 años y lleva una semana entrenando. Lo que necesita es una alimentación equilibrada, dormir bien y ser constante. Sin suplementos.",
      },
    ],
    suplementosAsignables: ["cre", "pro", "carb", "nit", "caf", "bet"],
    suplementosTentacion: ["qua"],
    maxPorPerfil: 2,
  },
  {
    id: "ope-multideporte",
    dia: 6,
    semana: "Jornada multideporte en la Escuela de Verano El Ope · Archena",
    objetivo:
      "Una mañana de actividades variadas. Identifica quién se beneficia de un suplemento y quién no lo necesita.",
    perfiles: [
      {
        id: "marcos",
        nombre: "Marcos · Fútbol sala (mixto)",
        rol: "Delantero",
        tipo: "mixto",
        contexto:
          "Juega 60 minutos de fútbol sala con alta intensidad y muchos cambios de ritmo. Necesita energía explosiva y atención sostenida.",
        supIdeales: ["caf", "carb"],
        supAceptables: ["cre", "nit"],
        ningunoCorrecto: false,
      },
      {
        id: "elena",
        nombre: "Elena · Atletismo (resistencia)",
        rol: "Medio fondo",
        tipo: "resistencia",
        contexto:
          "Entrena 800 m y 1500 m. Esta semana acumula mucho volumen y nota fatiga muscular. Busca apoyo para la recuperación.",
        supIdeales: ["nit", "pro"],
        supAceptables: ["carb"],
        ningunoCorrecto: false,
      },
      {
        id: "pablo",
        nombre: "Pablo · Descanso activo",
        rol: "Recuperación",
        tipo: "resistencia",
        contexto:
          "Termina un microciclo muy cargado. Hoy solo hace estiramientos y un paseo suave de 20 minutos. Se siente cansado y sospecha que puede tener déficit de hierro, pero no tiene analítica reciente.",
        supIdeales: [],
        supAceptables: [],
        ningunoCorrecto: true,
        explicacionNinguno:
          "Sin analítica confirmada no se debe pautar hierro. Lo correcto es derivar al médico para un análisis de sangre.",
      },
    ],
    suplementosAsignables: ["caf", "carb", "cre", "nit", "pro", "med"],
    maxPorPerfil: 2,
  },
  {
    id: "rio-domingo",
    dia: 7,
    semana: "Domingo de recuperación en el Valle de Ricote",
    objetivo:
      "Fin de semana intensa. ¿Quién necesita apoyo para la recuperación y quién solo necesita descanso?",
    perfiles: [
      {
        id: "marta-rec",
        nombre: "Marta · Vuelta a la calma (resistencia)",
        rol: "Recuperación",
        tipo: "resistencia",
        contexto:
          "Termina una semana de alto volumen. Esta tarde hace un trote suave de 20 minutos para activar la recuperación muscular nocturna.",
        supIdeales: ["pro"],
        supAceptables: ["om3"],
        ningunoCorrecto: false,
      },
      {
        id: "luis-rec",
        nombre: "Luis · Descanso total",
        rol: "Descanso",
        tipo: "fuerza",
        contexto:
          "Día de descanso completo después de competir ayer. Duerme bien y su dieta ya cubre todo lo que necesita.",
        supIdeales: [],
        supAceptables: [],
        ningunoCorrecto: true,
      },
      {
        id: "alex-rec",
        nombre: "Alex · Descanso activo",
        rol: "Descanso",
        tipo: "mixto",
        contexto:
          "Solo sale a pasear 30 minutos. Comió muy bien toda la semana y no tiene ninguna necesidad especial de suplementación.",
        supIdeales: [],
        supAceptables: [],
        ningunoCorrecto: true,
      },
    ],
    suplementosAsignables: ["pro", "om3", "carb"],
    maxPorPerfil: 1,
  },
]
