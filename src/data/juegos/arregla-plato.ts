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
    contexto: "Cena de recuperacion post-WOD. El cuerpo necesita proteina + hidratos para reparar musculo.",
    platoCon: [
      { id: "arroz", emoji: "🍚", nombre: "Arroz blanco", esError: false },
      { id: "pollo", emoji: "🍗", nombre: "Pollo a la plancha", esError: false },
      {
        id: "refresco",
        emoji: "🥤",
        nombre: "Refresco de cola",
        esError: true,
        motivoError:
          "El azucar del refresco provoca un pico de insulina que puede interferir con la recuperacion muscular, y la cafeina dificulta el sueno reparador.",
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
              "La mejor bebida post-entreno. Rehidrata sin azucar ni cafeina y no interfiere con la recuperacion.",
          },
          {
            id: "leche",
            emoji: "🥛",
            nombre: "Leche desnatada",
            puntos: 10,
            razon:
              "Aporta proteina de rapida absorcion (caseina + suero) e hidratos lacteos. Excelente para la recuperacion nocturna.",
          },
          {
            id: "cerveza",
            emoji: "🍺",
            nombre: "Cerveza sin alcohol",
            puntos: 0,
            razon:
              "Aunque rehidrata levemente, el alcohol —incluso en cantidades bajas— retrasa la sintesis proteica. No es la mejor opcion tras un WOD intenso.",
          },
        ],
      },
    ],
  },
  {
    id: "molino-almuerzo-pre",
    lugar: "Molino de Simon · Calasparra",
    contexto: "Almuerzo previo a clase de padel (90 min). Hay dos errores en este plato.",
    platoCon: [
      {
        id: "patatas-fritas",
        emoji: "🍟",
        nombre: "Patatas fritas de bolsa",
        esError: true,
        motivoError:
          "La grasa de las patatas fritas ralentiza el vaciado gastrico y puede provocar pesadez durante el partido. Ademas, apenas aportan hidratos utiles.",
      },
      { id: "bocadillo", emoji: "🥪", nombre: "Bocadillo de pavo", esError: false },
      {
        id: "mantecado",
        emoji: "🍮",
        nombre: "Mantecado",
        esError: true,
        motivoError:
          "El mantecado es azucar refinado con mucha grasa. Pico de glucemia seguido de caida brusca, sin fibra ni nutrientes utiles para el esfuerzo.",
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
              "Hidratos complejos de liberacion lenta: energia estable durante los 90 minutos de padel sin molestar al estomago.",
          },
          {
            id: "verdura-asada",
            emoji: "🥦",
            nombre: "Verdura asada",
            puntos: 10,
            razon:
              "Fibra, vitaminas y minerales sin la grasa. Complementa muy bien el bocadillo y no pesa en el estomago.",
          },
          {
            id: "bravas",
            emoji: "🌶️",
            nombre: "Patatas bravas",
            puntos: 0,
            razon:
              "Aunque son patatas, la fritura y la salsa añaden mucha grasa. Siguen siendo una opcion peor que un hidrato complejo antes del ejercicio.",
          },
        ],
      },
      {
        idOrigen: "mantecado",
        opciones: [
          {
            id: "platano",
            emoji: "🍌",
            nombre: "Platano",
            puntos: 10,
            razon:
              "Hidratos de media absorcion, potasio y magnesio. El postre ideal antes de un esfuerzo de 90 min.",
          },
          {
            id: "fruta-variada",
            emoji: "🍊",
            nombre: "Fruta de temporada",
            puntos: 10,
            razon:
              "Vitaminas, fibra y glucosa natural. Mucho mejor que un dulce industrial para mantener la energia.",
          },
          {
            id: "gominolas",
            emoji: "🍬",
            nombre: "Gominolas",
            puntos: 0,
            razon:
              "Como el mantecado, son azucar rapido sin fibra. El pico de glucemia se agota antes de terminar el calentamiento.",
          },
        ],
      },
    ],
  },
  {
    id: "ope-desayuno-post",
    lugar: "Escuela de Verano El Ope · Archena",
    contexto: "Desayuno tras sesion matinal de multideporte. Hay un error en este plato.",
    platoCon: [
      { id: "tostada", emoji: "🍞", nombre: "Tostada con aceite", esError: false },
      {
        id: "zumo-comercial",
        emoji: "🧃",
        nombre: "Zumo de naranja envasado",
        esError: true,
        motivoError:
          "El zumo comercial tiene azucar añadido y ha perdido la fibra de la fruta entera. Sube la glucemia de golpe sin los beneficios de la fruta natural.",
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
              "La fruta entera conserva la fibra que ralentiza la absorcion de azucares y aporta vitamina C real. Mucho mejor que el zumo.",
          },
          {
            id: "manzana",
            emoji: "🍎",
            nombre: "Manzana",
            puntos: 10,
            razon:
              "Fibra, vitaminas y azucares naturales de absorcion media. Perfecta para acompanar un desayuno post-entreno.",
          },
          {
            id: "batido-comercial",
            emoji: "🥤",
            nombre: "Batido de frutas industrial",
            puntos: 0,
            razon:
              "Como el zumo envasado, suele tener azucar añadido y poca fibra. No mejora el problema del original.",
          },
        ],
      },
    ],
  },
  {
    id: "pabellon-snack-pre",
    lugar: "Pabellon Municipal · Archena",
    contexto: "Snack de media tarde antes del partido. Hay dos errores en este plato.",
    platoCon: [
      { id: "platano", emoji: "🍌", nombre: "Platano", esError: false },
      {
        id: "chucherias",
        emoji: "🍬",
        nombre: "Chucherias",
        esError: true,
        motivoError:
          "Pico de glucemia fulminante sin fibra ni nutrientes. La energia dura 15-20 minutos y llega la bajada justo cuando empieza el partido.",
      },
      { id: "agua", emoji: "💧", nombre: "Agua", esError: false },
      {
        id: "cruasan",
        emoji: "🥐",
        nombre: "Cruasan de mantequilla",
        esError: true,
        motivoError:
          "La masa hojaldrada tiene mucha grasa trans. Retrasa la digestion y puede causar pesadez durante el calentamiento.",
      },
    ],
    mejoras: [
      {
        idOrigen: "chucherias",
        opciones: [
          {
            id: "fruta-seca",
            emoji: "🍇",
            nombre: "Pasas o datiles",
            puntos: 10,
            razon:
              "Hidratos concentrados de media absorcion: energia mas sostenida que las chuches, sin la caida de glucemia.",
          },
          {
            id: "galleta-avena",
            emoji: "🌾",
            nombre: "Galleta de avena casera",
            puntos: 10,
            razon:
              "La avena libera energia lentamente. Con poca grasa y nada de azucar refinado, es un snack pre-deportivo mucho mejor.",
          },
          {
            id: "gominolas-light",
            emoji: "🍬",
            nombre: "Gominolas sin azucar",
            puntos: 0,
            razon:
              "Sin azucar pero con edulcorantes que no aportan energia. No solucionan el problema: el cuerpo sigue sin combustible.",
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
              "Hidratos complejos con fibra: energia sostenida y digestion rapida. El sustituto perfecto del cruasan graso.",
          },
          {
            id: "crackers",
            emoji: "🫙",
            nombre: "Crackers de cereales",
            puntos: 10,
            razon:
              "Livianos, faciles de digerir y con hidratos lentos. Mucho mejor que el cruasan antes de un esfuerzo.",
          },
          {
            id: "napolitana",
            emoji: "🥐",
            nombre: "Napolitana de chocolate",
            puntos: 0,
            razon:
              "Igual de grasa que el cruasan, mas el azucar del chocolate. No mejora el problema original.",
          },
        ],
      },
    ],
  },
]
