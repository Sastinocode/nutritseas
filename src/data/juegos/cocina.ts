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
    lugar: "Pabellón Municipal · Archena",
    actividad: "Partido de baloncesto · 60 min · alta intensidad",
    tipoActividad: "mixto",
    momentoComida: "pre",
    descripcion:
      "Tienes partido esta tarde en el Pabellón. Elige 3 alimentos para tu comida previa (2-3 h antes).",
    numSelecciones: 3,
    opciones: [
      {
        id: "platano-yogur",
        emoji: "🍌",
        nombre: "Plátano + yogur natural",
        puntos: 10,
        razon:
          "Hidratos de absorción media (plátano) más proteína de calidad (yogur). Una combinación clásica pre-esfuerzo que proporciona energía sostenida sin pesadez.",
      },
      {
        id: "pasta-atun",
        emoji: "🍝",
        nombre: "Pasta con atún al natural",
        puntos: 10,
        razon:
          "Los hidratos complejos de la pasta llenan los depósitos de glucógeno; el atún aporta proteína sin exceso de grasa. Ideal si lo comes 2-3 h antes.",
      },
      {
        id: "bocadillo-embutido",
        emoji: "🥪",
        nombre: "Bocadillo de salchichón",
        puntos: 5,
        razon:
          "El pan aporta hidratos pero el embutido graso ralentiza la digestión. No es la peor opción, pero con alta intensidad puedes notar pesadez en el estómago.",
      },
      {
        id: "patatas-fritas",
        emoji: "🍟",
        nombre: "Patatas fritas de bolsa",
        puntos: 0,
        razon:
          "Mucha grasa y sal, muy pocos hidratos útiles. No llenan los depósitos de glucógeno y pueden provocar malestar digestivo durante el partido.",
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
        nombre: "Bebida energética (cafeína+azúcar)",
        puntos: 0,
        razon:
          "El pico de azúcar rápido se agota antes de que empiece el partido y la cafeína puede provocar nervios o taquicardia. Hay mejores formas de activarse.",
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
      "Acabas de terminar un WOD intenso. Elige 2 alimentos para tu comida de recuperación (en la primera hora).",
    numSelecciones: 2,
    opciones: [
      {
        id: "batido-platano",
        emoji: "🥤",
        nombre: "Batido de proteína + plátano",
        puntos: 10,
        razon:
          "Proteína de rápida absorción para reparar el músculo más hidratos del plátano para reponer glucógeno. Perfecto en la ventana post-entreno.",
      },
      {
        id: "pollo-arroz",
        emoji: "🍗",
        nombre: "Pollo a la plancha + arroz",
        puntos: 10,
        razon:
          "La combinación proteína magra + hidrato complejo es el referente de la recuperación muscular. Muy efectivo si puedes comer en la primera hora.",
      },
      {
        id: "fruta",
        emoji: "🍎",
        nombre: "Fruta variada",
        puntos: 5,
        razon:
          "La fruta repone algo de glucosa y aporta vitaminas antioxidantes, pero le falta proteína para reparar el músculo. Úsala como complemento, no como única opción.",
      },
      {
        id: "galletas",
        emoji: "🍪",
        nombre: "Galletas de chocolate",
        puntos: 0,
        razon:
          "Azúcar refinado y grasa sin proteína. Suben la glucemia de golpe y no aportan nada útil para la recuperación muscular.",
      },
      {
        id: "nada",
        emoji: "🚫",
        nombre: "No comer nada todavía",
        puntos: 0,
        razon:
          "Esperar más de 2 horas reduce la síntesis proteica y retrasa la recuperación. El cuerpo necesita nutrientes pronto después del esfuerzo.",
      },
      {
        id: "yogur-nueces",
        emoji: "🥣",
        nombre: "Yogur griego + nueces",
        puntos: 5,
        razon:
          "Buena fuente de proteína (yogur) y grasas saludables (nueces), aunque los hidratos son escasos para reponer el glucógeno agotado. Mejor que nada.",
      },
    ],
  },
  {
    id: "molino-simon-pre",
    lugar: "Molino de Simón · Pádel",
    actividad: "Clase de pádel · 90 min · intensidad media",
    tipoActividad: "mixto",
    momentoComida: "pre",
    descripcion:
      "Clase de pádel de hora y media esta mañana. Elige 3 alimentos para el desayuno (1,5-2 h antes).",
    numSelecciones: 3,
    opciones: [
      {
        id: "tostada-jamon",
        emoji: "🍞",
        nombre: "Tostada integral + jamón york",
        puntos: 10,
        razon:
          "Los hidratos de la tostada integral se liberan despacio (glucemia estable), y el jamón añade proteína ligera sin ralentizar la digestión.",
      },
      {
        id: "fruta-seca-agua",
        emoji: "🍇",
        nombre: "Fruta seca (dátiles/pasas) + agua",
        puntos: 10,
        razon:
          "La fruta seca concentra hidratos de rápida y media absorción: ideal para un esfuerzo de 90 min. El agua previene la deshidratación desde el inicio.",
      },
      {
        id: "empanada",
        emoji: "🫓",
        nombre: "Empanada de atún",
        puntos: 5,
        razon:
          "Aporta hidratos y proteína, pero la masa con grasa ralentiza bastante la digestión. Si la comes muy cerca del ejercicio puede provocar pesadez.",
      },
      {
        id: "refresco",
        emoji: "🥤",
        nombre: "Refresco azucarado",
        puntos: 0,
        razon:
          "Azúcar de rápida absorción sin fibra: pico y caída de glucemia antes de llegar al minuto 30 de juego. Sin valor nutricional útil para el rendimiento.",
      },
      {
        id: "platano",
        emoji: "🍌",
        nombre: "Plátano maduro",
        puntos: 5,
        razon:
          "El plátano es una buena fuente de hidratos y potasio, pero solo no cubre las necesidades de un esfuerzo largo. Mejor combinarlo con algo más.",
      },
      {
        id: "bocadillo-mermelada",
        emoji: "🥐",
        nombre: "Bocadillo de mantequilla y mermelada",
        puntos: 5,
        razon:
          "Los hidratos del pan están bien, pero la mermelada es azúcar rápido y la mantequilla añade grasa sin beneficio. Funciona, aunque hay opciones mejores.",
      },
    ],
  },
  {
    id: "ope-verano-pre",
    lugar: "Escuela de Verano El Ope · Archena",
    actividad: "Sesión multideporte · 2 h · intensidad media",
    tipoActividad: "resistencia",
    momentoComida: "pre",
    descripcion:
      "Mañana de multideporte en la Escuela de Verano. Elige 2 alimentos para el desayuno antes de la sesión.",
    numSelecciones: 2,
    opciones: [
      {
        id: "cereales-leche",
        emoji: "🥣",
        nombre: "Cereales integrales + leche",
        puntos: 10,
        razon:
          "Los hidratos de los cereales integrales dan energía sostenida; la leche añade proteína y calcio. Un desayuno completo para aguantar 2 h de actividad.",
      },
      {
        id: "bocadillo-pavo",
        emoji: "🥪",
        nombre: "Bocadillo de pavo + tomate",
        puntos: 10,
        razon:
          "Pan con proteína magra y verdura: hidratos + proteína + algo de vitaminas. Un desayuno muy equilibrado para un esfuerzo largo.",
      },
      {
        id: "donuts",
        emoji: "🍩",
        nombre: "Donuts industriales",
        puntos: 0,
        razon:
          "Grasa trans y azúcar refinado: energía fugaz que se acaba a los 20 min. Sin proteína, sin fibra, con mucha cafeína oculta en algunos. No es la mejor apuesta para 2 h de deporte.",
      },
      {
        id: "zumo-tostada",
        emoji: "🍊",
        nombre: "Zumo de naranja + tostada blanca",
        puntos: 5,
        razon:
          "El zumo aporta vitamina C y algo de glucosa, pero sin la fibra de la fruta entera. La tostada blanca da hidratos de rápida absorción. Funciona, aunque hay opciones más completas.",
      },
      {
        id: "nada",
        emoji: "🚫",
        nombre: "No desayunar",
        puntos: 0,
        razon:
          "Sin combustible, el rendimiento cae, la concentración baja y el riesgo de hipoglucemia aumenta. Siempre hay que desayunar antes de una sesión de 2 h.",
      },
    ],
  },
  {
    id: "rio-segura-pre",
    lugar: "Río Segura · Valle de Ricote",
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
          "Máxima carga de glucógeno. Los hidratos complejos de la pasta integral se liberan lentamente durante las 3 horas de esfuerzo. La base clásica para esfuerzos de resistencia.",
      },
      {
        id: "platano-avena",
        emoji: "🌾",
        nombre: "Plátano + porridge de avena",
        puntos: 10,
        razon:
          "La avena libera energía de forma sostenida gracias a su fibra; el plátano añade glucosa de media absorción y potasio para los músculos. Perfecto para la resistencia.",
      },
      {
        id: "bocadillo-chorizo",
        emoji: "🥩",
        nombre: "Bocadillo de chorizo",
        puntos: 5,
        razon:
          "Aporta algo de hidratos y energía, pero la grasa del chorizo ralentiza la digestión. En un esfuerzo largo puede aparecer malestar estomacal.",
      },
      {
        id: "bebida-isotonica",
        emoji: "💧",
        nombre: "Bebida isotónica",
        puntos: 5,
        razon:
          "Hidratos rápidos y electrolitos: útil durante el esfuerzo, pero como única fuente de energía antes de la ruta se queda corta. Mejor reservarla para el intra.",
      },
      {
        id: "cafe-cruasan",
        emoji: "☕",
        nombre: "Café solo + cruasán de mantequilla",
        puntos: 0,
        razon:
          "La cafeína puede ayudar al rendimiento, pero el cruasán es grasa sin hidratos lentos. Para 3 h en bici necesitas mucha más energía de calidad.",
      },
      {
        id: "nada",
        emoji: "🚫",
        nombre: "Solo agua, sin comer",
        puntos: 0,
        razon:
          "Sin glucógeno, el cuerpo se queda sin combustible en la primera hora (el llamado 'muro'). Jamás salgas a una ruta larga sin haber comido.",
      },
    ],
  },
]
