export type ItemPlato = {
  id: string
  emoji: string
  nombre: string
  esError: boolean
  motivoError?: string
}

export type OpcionMejora = {
  id: string
  emoji: string
  nombre: string
  puntos: 0 | 10
  razon: string
}

export type Mejora = {
  idOrigen: string
  opciones: OpcionMejora[]
}

export type EscenarioArregla = {
  id: string
  lugar: string
  contexto: string
  platoCon: ItemPlato[]
  mejoras: Mejora[]
}

export const ESCENARIOS_ARREGLA: EscenarioArregla[] = [
  {
    id: "total-cena-post",
    lugar: "Total Training · Archena",
    contexto: "Cena de recuperación post-WOD. El cuerpo necesita proteína + hidratos para reparar músculo.",
    platoCon: [
      { id: "arroz", emoji: "🍚", nombre: "Arroz blanco", esError: false },
      { id: "pollo", emoji: "🍗", nombre: "Pollo a la plancha", esError: false },
      {
        id: "refresco",
        emoji: "🥤",
        nombre: "Refresco de cola",
        esError: true,
        motivoError:
          "El azúcar del refresco provoca un pico de insulina que puede interferir con la recuperación muscular, y la cafeína dificulta el sueño reparador.",
      },
    ],
    mejoras: [
      {
        idOrigen: "refresco",
        opciones: [
          {
            id: "agua",
            emoji: "💧",
            nombre: "Agua",
            puntos: 10,
            razon:
              "La mejor bebida post-entreno. Rehidrata sin azúcar ni cafeína y no interfiere con la recuperación.",
          },
          {
            id: "leche",
            emoji: "🥛",
            nombre: "Leche desnatada",
            puntos: 10,
            razon:
              "Aporta proteína de rápida absorción (caseína + suero) e hidratos lácteos. Excelente para la recuperación nocturna.",
          },
          {
            id: "cerveza",
            emoji: "🍺",
            nombre: "Cerveza sin alcohol",
            puntos: 0,
            razon:
              "Aunque rehidrata levemente, el alcohol —incluso en cantidades bajas— retrasa la síntesis proteica. No es la mejor opción tras un WOD intenso.",
          },
        ],
      },
    ],
  },
  {
    id: "molino-almuerzo-pre",
    lugar: "Molino de Simón",
    contexto: "Almuerzo previo a clase de pádel (90 min). Hay dos errores en este plato.",
    platoCon: [
      {
        id: "patatas-fritas",
        emoji: "🍟",
        nombre: "Patatas fritas de bolsa",
        esError: true,
        motivoError:
          "La grasa de las patatas fritas ralentiza el vaciado gástrico y puede provocar pesadez durante el partido. Además, apenas aportan hidratos útiles.",
      },
      { id: "bocadillo", emoji: "🥪", nombre: "Bocadillo de pavo", esError: false },
      {
        id: "mantecado",
        emoji: "🍮",
        nombre: "Mantecado",
        esError: true,
        motivoError:
          "El mantecado es azúcar refinado con mucha grasa. Pico de glucemia seguido de caída brusca, sin fibra ni nutrientes útiles para el esfuerzo.",
      },
    ],
    mejoras: [
      {
        idOrigen: "patatas-fritas",
        opciones: [
          {
            id: "arroz",
            emoji: "🍚",
            nombre: "Arroz o pasta",
            puntos: 10,
            razon:
              "Hidratos complejos de liberación lenta: energía estable durante los 90 minutos de pádel sin molestar al estómago.",
          },
          {
            id: "verdura-asada",
            emoji: "🥦",
            nombre: "Verdura asada",
            puntos: 10,
            razon:
              "Fibra, vitaminas y minerales sin la grasa. Complementa muy bien el bocadillo y no pesa en el estómago.",
          },
          {
            id: "bravas",
            emoji: "🌶️",
            nombre: "Patatas bravas",
            puntos: 0,
            razon:
              "Aunque son patatas, la fritura y la salsa añaden mucha grasa. Siguen siendo una opción peor que un hidrato complejo antes del ejercicio.",
          },
        ],
      },
      {
        idOrigen: "mantecado",
        opciones: [
          {
            id: "platano",
            emoji: "🍌",
            nombre: "Plátano",
            puntos: 10,
            razon:
              "Hidratos de media absorción, potasio y magnesio. El postre ideal antes de un esfuerzo de 90 min.",
          },
          {
            id: "fruta-variada",
            emoji: "🍊",
            nombre: "Fruta de temporada",
            puntos: 10,
            razon:
              "Vitaminas, fibra y glucosa natural. Mucho mejor que un dulce industrial para mantener la energía.",
          },
          {
            id: "gominolas",
            emoji: "🍬",
            nombre: "Gominolas",
            puntos: 0,
            razon:
              "Como el mantecado, son azúcar rápido sin fibra. El pico de glucemia se agota antes de terminar el calentamiento.",
          },
        ],
      },
    ],
  },
  {
    id: "ope-desayuno-post",
    lugar: "Escuela de Verano El Ope · Archena",
    contexto: "Desayuno tras sesión matinal de multideporte. Hay un error en este plato.",
    platoCon: [
      { id: "tostada", emoji: "🍞", nombre: "Tostada con aceite", esError: false },
      {
        id: "zumo-comercial",
        emoji: "🧃",
        nombre: "Zumo de naranja envasado",
        esError: true,
        motivoError:
          "El zumo comercial tiene azúcar añadido y ha perdido la fibra de la fruta entera. Sube la glucemia de golpe sin los beneficios de la fruta natural.",
      },
      { id: "huevo", emoji: "🍳", nombre: "Huevo a la plancha", esError: false },
    ],
    mejoras: [
      {
        idOrigen: "zumo-comercial",
        opciones: [
          {
            id: "naranja-entera",
            emoji: "🍊",
            nombre: "Naranja entera",
            puntos: 10,
            razon:
              "La fruta entera conserva la fibra que ralentiza la absorción de azúcares y aporta vitamina C real. Mucho mejor que el zumo.",
          },
          {
            id: "manzana",
            emoji: "🍎",
            nombre: "Manzana",
            puntos: 10,
            razon:
              "Fibra, vitaminas y azúcares naturales de absorción media. Perfecta para acompañar un desayuno post-entreno.",
          },
          {
            id: "batido-comercial",
            emoji: "🥤",
            nombre: "Batido de frutas industrial",
            puntos: 0,
            razon:
              "Como el zumo envasado, suele tener azúcar añadido y poca fibra. No mejora el problema del original.",
          },
        ],
      },
    ],
  },
  {
    id: "pabellon-snack-pre",
    lugar: "Pabellón Municipal · Archena",
    contexto: "Snack de media tarde antes del partido. Hay dos errores en este plato.",
    platoCon: [
      { id: "platano", emoji: "🍌", nombre: "Plátano", esError: false },
      {
        id: "chucherias",
        emoji: "🍬",
        nombre: "Chuches",
        esError: true,
        motivoError:
          "Pico de glucemia fulminante sin fibra ni nutrientes. La energía dura 15-20 minutos y llega la bajada justo cuando empieza el partido.",
      },
      { id: "agua", emoji: "💧", nombre: "Agua", esError: false },
      {
        id: "cruasan",
        emoji: "🥐",
        nombre: "Cruasán de mantequilla",
        esError: true,
        motivoError:
          "La masa hojaldrada tiene mucha grasa trans. Retrasa la digestión y puede causar pesadez durante el calentamiento.",
      },
    ],
    mejoras: [
      {
        idOrigen: "chucherias",
        opciones: [
          {
            id: "fruta-seca",
            emoji: "🍇",
            nombre: "Pasas o dátiles",
            puntos: 10,
            razon:
              "Hidratos concentrados de media absorción: energía más sostenida que las chuches, sin la caída de glucemia.",
          },
          {
            id: "galleta-avena",
            emoji: "🌾",
            nombre: "Galleta de avena casera",
            puntos: 10,
            razon:
              "La avena libera energía lentamente. Con poca grasa y nada de azúcar refinado, es un snack pre-deportivo mucho mejor.",
          },
          {
            id: "gominolas-light",
            emoji: "🍬",
            nombre: "Gominolas sin azúcar",
            puntos: 0,
            razon:
              "Sin azúcar pero con edulcorantes que no aportan energía. No solucionan el problema: el cuerpo sigue sin combustible.",
          },
        ],
      },
      {
        idOrigen: "cruasan",
        opciones: [
          {
            id: "tostada-integral",
            emoji: "🍞",
            nombre: "Tostada integral",
            puntos: 10,
            razon:
              "Hidratos complejos con fibra: energía sostenida y digestión rápida. El sustituto perfecto del cruasán graso.",
          },
          {
            id: "crackers",
            emoji: "🫙",
            nombre: "Crackers de cereales",
            puntos: 10,
            razon:
              "Livianos, fáciles de digerir y con hidratos lentos. Mucho mejor que el cruasán antes de un esfuerzo.",
          },
          {
            id: "napolitana",
            emoji: "🥐",
            nombre: "Napolitana de chocolate",
            puntos: 0,
            razon:
              "Igual de grasa que el cruasán, más el azúcar del chocolate. No mejora el problema original.",
          },
        ],
      },
    ],
  },
]
