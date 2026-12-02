export type OpcionCocina = {
  id: string
  emoji: string
  nombre: string
  puntos: 0 | 5 | 10
  razon: string
}

export type EscenarioCocina = {
  id: string
  lugar: string
  actividad: string
  tipoActividad: "resistencia" | "fuerza" | "mixto"
  momentoComida: "pre" | "intra" | "post"
  descripcion: string
  opciones: OpcionCocina[]
  numSelecciones: 2 | 3
}

export const ESCENARIOS_COCINA: EscenarioCocina[] = [
  {
    id: "pabellon-pre",
    lugar: "Pabellon Municipal · Archena",
    actividad: "Partido de baloncesto · 60 min · alta intensidad",
    tipoActividad: "mixto",
    momentoComida: "pre",
    descripcion:
      "Tienes partido esta tarde en el Pabellon. Elige 3 alimentos para tu comida previa (2-3 h antes).",
    numSelecciones: 3,
    opciones: [
      {
        id: "platano-yogur",
        emoji: "🍌",
        nombre: "Platano + yogur natural",
        puntos: 10,
        razon:
          "Hidratos de absorcion media (platano) mas proteina de calidad (yogur). Una combinacion clasica pre-esfuerzo que proporciona energia sostenida sin pesadez.",
      },
      {
        id: "pasta-atun",
        emoji: "🍝",
        nombre: "Pasta con atun al natural",
        puntos: 10,
        razon:
          "Los hidratos complejos de la pasta llenan los depositos de glucogeno; el atun aporta proteina sin exceso de grasa. Ideal si lo comes 2-3 h antes.",
      },
      {
        id: "bocadillo-embutido",
        emoji: "🥪",
        nombre: "Bocadillo de salchichon",
        puntos: 5,
        razon:
          "El pan aporta hidratos pero el embutido graso ralentiza la digestion. No es la peor opcion, pero con alta intensidad puedes notar pesadez en el estomago.",
      },
      {
        id: "patatas-fritas",
        emoji: "🍟",
        nombre: "Patatas fritas de bolsa",
        puntos: 0,
        razon:
          "Mucha grasa y sal, muy pocos hidratos utiles. No llenan los depositos de glucogeno y pueden provocar malestar digestivo durante el partido.",
      },
      {
        id: "fruta-agua",
        emoji: "🍊",
        nombre: "Naranja + agua",
        puntos: 5,
        razon:
          "La fruta aporta algo de glucosa y vitaminas, pero es insuficiente en hidratos para un partido de 60 min. Mejor como complemento que como base.",
      },
      {
        id: "bebida-energetica",
        emoji: "⚡",
        nombre: "Bebida energetica (cafeina+azucar)",
        puntos: 0,
        razon:
          "El pico de azucar rapido se agota antes de que empiece el partido y la cafeina puede provocar nervios o taquicardia. Hay mejores formas de activarse.",
      },
    ],
  },
  {
    id: "total-training-post",
    lugar: "Total Training · Archena",
    actividad: "WOD crossfit · 45 min · alta intensidad",
    tipoActividad: "fuerza",
    momentoComida: "post",
    descripcion:
      "Acabas de terminar un WOD intenso. Elige 2 alimentos para tu comida de recuperacion (en la primera hora).",
    numSelecciones: 2,
    opciones: [
      {
        id: "batido-platano",
        emoji: "🥤",
        nombre: "Batido de proteina + platano",
        puntos: 10,
        razon:
          "Proteina de rapida absorcion para reparar el musculo mas hidratos del platano para reponer glucogeno. Perfecto en la ventana post-entreno.",
      },
      {
        id: "pollo-arroz",
        emoji: "🍗",
        nombre: "Pollo a la plancha + arroz",
        puntos: 10,
        razon:
          "La combinacion proteina magra + hidrato complejo es el referente de la recuperacion muscular. Muy efectivo si puedes comer en la primera hora.",
      },
      {
        id: "fruta",
        emoji: "🍎",
        nombre: "Fruta variada",
        puntos: 5,
        razon:
          "La fruta repone algo de glucosa y aporta vitaminas antioxidantes, pero le falta proteina para reparar el musculo. Usala como complemento, no como unica opcion.",
      },
      {
        id: "galletas",
        emoji: "🍪",
        nombre: "Galletas de chocolate",
        puntos: 0,
        razon:
          "Azucar refinado y grasa sin proteina. Suben la glucemia de golpe y no aportan nada util para la recuperacion muscular.",
      },
      {
        id: "nada",
        emoji: "🚫",
        nombre: "No comer nada todavia",
        puntos: 0,
        razon:
          "Esperar mas de 2 horas reduce la sintesis proteica y retrasa la recuperacion. El cuerpo necesita nutrientes pronto despues del esfuerzo.",
      },
      {
        id: "yogur-nueces",
        emoji: "🥣",
        nombre: "Yogur griego + nueces",
        puntos: 5,
        razon:
          "Buena fuente de proteina (yogur) y grasas saludables (nueces), aunque los hidratos son escasos para reponer el glucogeno agotado. Mejor que nada.",
      },
    ],
  },
  {
    id: "molino-simon-pre",
    lugar: "Molino de Simon · Calasparra (padel)",
    actividad: "Clase de padel · 90 min · intensidad media",
    tipoActividad: "mixto",
    momentoComida: "pre",
    descripcion:
      "Clase de padel de hora y media esta manana. Elige 3 alimentos para el desayuno (1,5-2 h antes).",
    numSelecciones: 3,
    opciones: [
      {
        id: "tostada-jamon",
        emoji: "🍞",
        nombre: "Tostada integral + jamon york",
        puntos: 10,
        razon:
          "Los hidratos de la tostada integral se liberan despacio (glucemia estable), y el jamon añade proteina ligera sin ralentizar la digestion.",
      },
      {
        id: "fruta-seca-agua",
        emoji: "🍇",
        nombre: "Fruta seca (datiles/pasas) + agua",
        puntos: 10,
        razon:
          "La fruta seca concentra hidratos de rapida y media absorcion: ideal para un esfuerzo de 90 min. El agua previene la deshidratacion desde el inicio.",
      },
      {
        id: "empanada",
        emoji: "🫓",
        nombre: "Empanada de atun",
        puntos: 5,
        razon:
          "Aporta hidratos y proteina, pero la masa con grasa ralentiza bastante la digestion. Si la comes muy cerca del ejercicio puede provocar pesadez.",
      },
      {
        id: "refresco",
        emoji: "🥤",
        nombre: "Refresco azucarado",
        puntos: 0,
        razon:
          "Azucar de rapida absorcion sin fibra: pico y caida de glucemia antes de llegar al minuto 30 de juego. Sin valor nutricional util para el rendimiento.",
      },
      {
        id: "platano",
        emoji: "🍌",
        nombre: "Platano maduro",
        puntos: 5,
        razon:
          "El platano es una buena fuente de hidratos y potasio, pero solo no cubre las necesidades de un esfuerzo largo. Mejor combinarlo con algo mas.",
      },
      {
        id: "bocadillo-mermelada",
        emoji: "🥐",
        nombre: "Bocadillo de mantequilla y mermelada",
        puntos: 5,
        razon:
          "Los hidratos del pan estan bien, pero la mermelada es azucar rapido y la mantequilla añade grasa sin beneficio. Funciona, aunque hay opciones mejores.",
      },
    ],
  },
  {
    id: "ope-verano-pre",
    lugar: "Escuela de Verano El Ope · Archena",
    actividad: "Sesion multideporte · 2 h · intensidad media",
    tipoActividad: "resistencia",
    momentoComida: "pre",
    descripcion:
      "Manana de multideporte en la Escuela de Verano. Elige 2 alimentos para el desayuno antes de la sesion.",
    numSelecciones: 2,
    opciones: [
      {
        id: "cereales-leche",
        emoji: "🥣",
        nombre: "Cereales integrales + leche",
        puntos: 10,
        razon:
          "Los hidratos de los cereales integrales dan energia sostenida; la leche añade proteina y calcio. Un desayuno completo para aguantar 2 h de actividad.",
      },
      {
        id: "bocadillo-pavo",
        emoji: "🥪",
        nombre: "Bocadillo de pavo + tomate",
        puntos: 10,
        razon:
          "Pan con proteina magra y verdura: hidratos + proteina + algo de vitaminas. Un desayuno muy equilibrado para un esfuerzo largo.",
      },
      {
        id: "donuts",
        emoji: "🍩",
        nombre: "Donuts industriales",
        puntos: 0,
        razon:
          "Grasa trans y azucar refinado: energia fugaz que se acaba a los 20 min. Sin proteina, sin fibra, con mucha cafeina oculta en algunos. No es la mejor apuesta para 2 h de deporte.",
      },
      {
        id: "zumo-tostada",
        emoji: "🍊",
        nombre: "Zumo de naranja + tostada blanca",
        puntos: 5,
        razon:
          "El zumo aporta vitamina C y algo de glucosa, pero sin la fibra de la fruta entera. La tostada blanca da hidratos de rapida absorcion. Funciona, aunque hay opciones mas completas.",
      },
      {
        id: "nada",
        emoji: "🚫",
        nombre: "No desayunar",
        puntos: 0,
        razon:
          "Sin combustible, el rendimiento cae, la concentracion baja y el riesgo de hipoglucemia aumenta. Siempre hay que desayunar antes de una sesion de 2 h.",
      },
    ],
  },
  {
    id: "rio-segura-pre",
    lugar: "Rio Segura · Valle de Ricote",
    actividad: "Ruta cicloturista · 3 h · intensidad media",
    tipoActividad: "resistencia",
    momentoComida: "pre",
    descripcion:
      "Ruta en bici por el Valle de Ricote: 3 horas de pedales. Elige 3 alimentos para la comida previa.",
    numSelecciones: 3,
    opciones: [
      {
        id: "pasta-integral",
        emoji: "🍝",
        nombre: "Pasta integral con aceite de oliva",
        puntos: 10,
        razon:
          "Maxima carga de glucogeno. Los hidratos complejos de la pasta integral se liberan lentamente durante las 3 horas de esfuerzo. La base clasica para esfuerzos de resistencia.",
      },
      {
        id: "platano-avena",
        emoji: "🌾",
        nombre: "Platano + porridge de avena",
        puntos: 10,
        razon:
          "La avena libera energia de forma sostenida gracias a su fibra; el platano añade glucosa de media absorcion y potasio para los musculos. Perfecto para la resistencia.",
      },
      {
        id: "bocadillo-chorizo",
        emoji: "🥩",
        nombre: "Bocadillo de chorizo",
        puntos: 5,
        razon:
          "Aporta algo de hidratos y energia, pero la grasa del chorizo ralentiza la digestion. En un esfuerzo largo puede aparecer malestar estomacal.",
      },
      {
        id: "bebida-isotonica",
        emoji: "💧",
        nombre: "Bebida isotonica",
        puntos: 5,
        razon:
          "Hidratos rapidos y electrolitos: util durante el esfuerzo, pero como unica fuente de energia antes de la ruta se queda corta. Mejor reservarla para el intra.",
      },
      {
        id: "cafe-cruasan",
        emoji: "☕",
        nombre: "Cafe solo + cruasan de mantequilla",
        puntos: 0,
        razon:
          "La cafeina puede ayudar al rendimiento, pero el cruasan es grasa sin hidratos lentos. Para 3 h en bici necesitas mucha mas energia de calidad.",
      },
      {
        id: "nada",
        emoji: "🚫",
        nombre: "Solo agua, sin comer",
        puntos: 0,
        razon:
          "Sin glucogeno, el cuerpo se queda sin combustible en la primera hora (el llamado 'muro'). Jamas salgas a una ruta larga sin haber comido.",
      },
    ],
  },
]
