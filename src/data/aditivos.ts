export type SemaforoAditivo = "verde" | "ambar" | "rojo"

export interface Aditivo {
  codigo: string
  nombre: string
  categoria: string
  semaforo: SemaforoAditivo
  descripcion: string
  fuente: string
}

// Solo los aditivos explícitamente NO autorizados en la UE van en ROJO.
// Todos los autorizados (aunque tengan debate) van en verde o ámbar.

export const ADITIVOS: Aditivo[] = [
  // ── Colorantes ─────────────────────────────────────────────────────────
  {
    codigo: "E100", nombre: "Curcumina", categoria: "Colorante", semaforo: "verde",
    descripcion: "Colorante natural del cúrcuma, con propiedades antioxidantes.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E101", nombre: "Riboflavina (B2)", categoria: "Colorante", semaforo: "verde",
    descripcion: "Vitamina B2 usada como colorante amarillo natural.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E102", nombre: "Tartrazina", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante amarillo azo autorizado en la UE. La UE obliga a indicar en la etiqueta: «puede tener efectos negativos sobre la actividad y la atención de los niños».",
    fuente: "Reglamento (CE) 1333/2008 Anexo V; EFSA",
  },
  {
    codigo: "E104", nombre: "Amarillo de quinoleína", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante amarillo sintético autorizado en la UE. La UE obliga a indicar en la etiqueta: «puede tener efectos negativos sobre la actividad y la atención de los niños».",
    fuente: "Reglamento (CE) 1333/2008 Anexo V",
  },
  {
    codigo: "E110", nombre: "Amarillo ocaso FCF", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante naranja azo autorizado en la UE. La UE obliga a indicar en la etiqueta: «puede tener efectos negativos sobre la actividad y la atención de los niños».",
    fuente: "Reglamento (CE) 1333/2008 Anexo V; EFSA",
  },
  {
    codigo: "E120", nombre: "Carmín (cochinilla)", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante natural de origen animal; puede provocar reacciones alérgicas en personas sensibles.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E122", nombre: "Azorrubina (carmoisina)", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante azo rojo autorizado en la UE. La UE obliga a indicar en la etiqueta: «puede tener efectos negativos sobre la actividad y la atención de los niños».",
    fuente: "Reglamento (CE) 1333/2008 Anexo V",
  },
  {
    codigo: "E124", nombre: "Rojo Ponceau 4R", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante azo rojo autorizado en la UE. La UE obliga a indicar en la etiqueta: «puede tener efectos negativos sobre la actividad y la atención de los niños».",
    fuente: "Reglamento (CE) 1333/2008 Anexo V",
  },
  {
    codigo: "E129", nombre: "Rojo Allura AC", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante azo rojo autorizado en la UE. La UE obliga a indicar en la etiqueta: «puede tener efectos negativos sobre la actividad y la atención de los niños».",
    fuente: "Reglamento (CE) 1333/2008 Anexo V",
  },
  {
    codigo: "E131", nombre: "Azul patentado V", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante azul sintético autorizado en la UE; puede causar reacciones alérgicas en personas sensibles.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E133", nombre: "Azul brillante FCF", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante azul sintético autorizado en la UE.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E140", nombre: "Clorofilas", categoria: "Colorante", semaforo: "verde",
    descripcion: "Colorante verde natural de las plantas.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E150a", nombre: "Caramelo (cáustico)", categoria: "Colorante", semaforo: "verde",
    descripcion: "Colorante marrón natural obtenido por calentamiento de azúcar sin aditivos.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E150c", nombre: "Caramelo (amoníaco)", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Caramelo producido con amoníaco. Se forma 4-metilimidazol (4-MEI) como subproducto; la EFSA evaluó el nivel de exposición como de bajo riesgo.",
    fuente: "EFSA 2011; Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E150d", nombre: "Caramelo (sulfito-amoníaco)", categoria: "Colorante", semaforo: "ambar",
    descripcion: "El más usado en refrescos de cola. Presencia de 4-MEI como subproducto; la EFSA evaluó el nivel de exposición como de bajo riesgo.",
    fuente: "EFSA 2011; Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E160a", nombre: "Beta-carotenos", categoria: "Colorante", semaforo: "verde",
    descripcion: "Provitamina A. Colorante naranja natural.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E160b", nombre: "Annatto (bixina)", categoria: "Colorante", semaforo: "ambar",
    descripcion: "Colorante natural de semilla de achiote; puede provocar reacciones alérgicas en personas sensibles.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },

  // ── E171 — PROHIBIDO en la UE desde 2022 ───────────────────────────────
  {
    codigo: "E171", nombre: "Dióxido de titanio", categoria: "Colorante", semaforo: "rojo",
    descripcion: "No autorizado como aditivo alimentario en la UE desde abril de 2022 por preocupaciones de genotoxicidad.",
    fuente: "Reglamento de ejecución (UE) 2022/63",
  },

  // ── Conservantes ───────────────────────────────────────────────────────
  {
    codigo: "E200", nombre: "Ácido sórbico", categoria: "Conservante", semaforo: "verde",
    descripcion: "Conservante para hongos y levaduras; bien tolerado.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E202", nombre: "Sorbato potásico", categoria: "Conservante", semaforo: "verde",
    descripcion: "Sal del ácido sórbico; amplio uso en alimentos.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E210", nombre: "Ácido benzoico", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Puede combinarse con vitamina C (E300) generando trazas de benceno; evitar en niños como medida de precaución.",
    fuente: "EFSA 2016; Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E211", nombre: "Benzoato sódico", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Sal del ácido benzoico; frecuente en refrescos. Misma precaución que E210.",
    fuente: "EFSA 2016; Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E220", nombre: "Dióxido de azufre", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Sulfito autorizado en la UE; puede provocar asma y reacciones alérgicas en personas sensibles. Declaración obligatoria en etiqueta.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E221", nombre: "Sulfito sódico", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Sulfito antifúngico autorizado en la UE; alérgeno de declaración obligatoria.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E228", nombre: "Bisulfito potásico", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Sulfito frecuente en vinos; alérgeno de declaración obligatoria.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E249", nombre: "Nitrito potásico", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Conservante de embutidos y carnes curadas. La OMS recomienda moderar el consumo de carnes procesadas.",
    fuente: "Reglamento (CE) 1333/2008; OMS/IARC Monografías 2015",
  },
  {
    codigo: "E250", nombre: "Nitrito sódico", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Conservante de embutidos y carnes curadas. La OMS recomienda moderar el consumo de carnes procesadas.",
    fuente: "Reglamento (CE) 1333/2008; OMS/IARC Monografías 2015",
  },
  {
    codigo: "E251", nombre: "Nitrato sódico", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Precursor de nitritos usado en curado de carnes. La OMS recomienda moderar el consumo de carnes procesadas.",
    fuente: "Reglamento (CE) 1333/2008; OMS/IARC",
  },
  {
    codigo: "E252", nombre: "Nitrato potásico (salitre)", categoria: "Conservante", semaforo: "ambar",
    descripcion: "Usado en curado de carnes; puede convertirse en nitrito. La OMS recomienda moderar el consumo de carnes procesadas.",
    fuente: "Reglamento (CE) 1333/2008; OMS/IARC",
  },
  {
    codigo: "E270", nombre: "Ácido láctico", categoria: "Conservante/Acidulante", semaforo: "verde",
    descripcion: "Producido naturalmente en la fermentación; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },

  // ── Antioxidantes ──────────────────────────────────────────────────────
  {
    codigo: "E300", nombre: "Ácido ascórbico (vitamina C)", categoria: "Antioxidante", semaforo: "verde",
    descripcion: "Vitamina C usada como antioxidante. Es el mismo compuesto que el que contienen las frutas y verduras. El código E no implica peligro.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E301", nombre: "Ascorbato sódico", categoria: "Antioxidante", semaforo: "verde",
    descripcion: "Forma sódica de la vitamina C; antioxidante natural.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E306", nombre: "Tocoferol (vitamina E)", categoria: "Antioxidante", semaforo: "verde",
    descripcion: "Vitamina E natural; antioxidante.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E320", nombre: "BHA (butilhidroxianisol)", categoria: "Antioxidante", semaforo: "ambar",
    descripcion: "Antioxidante sintético autorizado en la UE; en revisión por algunos organismos. La EFSA mantiene su ingesta diaria admisible.",
    fuente: "Reglamento (CE) 1333/2008; EFSA 2011",
  },
  {
    codigo: "E321", nombre: "BHT (butilhidroxitolueno)", categoria: "Antioxidante", semaforo: "ambar",
    descripcion: "Antioxidante sintético autorizado en la UE; en estudio por posibles efectos hormonales.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },

  // ── Emulgentes / Espesantes ────────────────────────────────────────────
  {
    codigo: "E322", nombre: "Lecitinas", categoria: "Emulgente", semaforo: "verde",
    descripcion: "Lecitina de soja o girasol; emulgente natural y seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E407", nombre: "Carragenano", categoria: "Emulgente", semaforo: "ambar",
    descripcion: "Gelificante de algas rojas autorizado en la UE. Algunas investigaciones en modelos animales lo relacionan con inflamación intestinal, aunque la EFSA lo considera seguro a las dosis autorizadas.",
    fuente: "Reglamento (CE) 1333/2008; EFSA 2018",
  },
  {
    codigo: "E401", nombre: "Alginato sódico", categoria: "Espesante", semaforo: "verde",
    descripcion: "Polisacárido de algas pardas; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E410", nombre: "Harina de algarrobo", categoria: "Espesante", semaforo: "verde",
    descripcion: "Fibra natural de algarrobo; prebiótica.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E412", nombre: "Goma guar", categoria: "Espesante", semaforo: "verde",
    descripcion: "Fibra soluble de semilla de guar; prebiótica.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E414", nombre: "Goma arábiga", categoria: "Espesante", semaforo: "verde",
    descripcion: "Fibra soluble de acacia; prebiótica.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E415", nombre: "Goma xantana", categoria: "Espesante", semaforo: "verde",
    descripcion: "Polisacárido fermentado; muy bien tolerado.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E422", nombre: "Glicerol", categoria: "Humectante", semaforo: "verde",
    descripcion: "Humectante de origen natural.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E440", nombre: "Pectinas", categoria: "Espesante", semaforo: "verde",
    descripcion: "Fibra vegetal natural presente en frutas.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E450", nombre: "Difosfatos", categoria: "Estabilizante", semaforo: "ambar",
    descripcion: "Fosfato que, en consumo elevado habitual, puede alterar la relación calcio/fósforo; autorizado en la UE con ingesta admisible.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E451", nombre: "Trifosfatos", categoria: "Estabilizante", semaforo: "ambar",
    descripcion: "Fosfatos; como E450, misma consideración.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E452", nombre: "Polifosfatos", categoria: "Estabilizante", semaforo: "ambar",
    descripcion: "Fosfatos; como E450, preocupación solo en consumo habitual elevado.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E460", nombre: "Celulosa microcristalina", categoria: "Espesante", semaforo: "verde",
    descripcion: "Fibra inerte no absorbible; segura.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E461", nombre: "Metilcelulosa", categoria: "Espesante", semaforo: "verde",
    descripcion: "Derivado de celulosa; usado en alimentos sin gluten.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E466", nombre: "Carboximetilcelulosa (CMC)", categoria: "Espesante", semaforo: "ambar",
    descripcion: "Espesante autorizado en la UE. Algunos estudios en modelos animales sugieren posible efecto en microbiota; la evidencia en humanos es limitada.",
    fuente: "Reglamento (CE) 1333/2008; TODO-profe: revisión EFSA pendiente",
  },
  {
    codigo: "E471", nombre: "Mono y diglicéridos de ácidos grasos", categoria: "Emulgente", semaforo: "ambar",
    descripcion: "Emulgente frecuente en bollería industrial; puede proceder de grasas animales o vegetales.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E472e", nombre: "DATEM", categoria: "Emulgente", semaforo: "ambar",
    descripcion: "Emulgente usado en pan industrial; bien tolerado.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E476", nombre: "Poliglicerol poliricinoleato", categoria: "Emulgente", semaforo: "ambar",
    descripcion: "Emulgente para reducir grasa en chocolate; considerado seguro por la EFSA.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E481", nombre: "Estearoil-2-lactilato sódico (SSL)", categoria: "Emulgente", semaforo: "verde",
    descripcion: "Emulgente panario; bien tolerado.",
    fuente: "Reglamento (CE) 1333/2008",
  },

  // ── Edulcorantes ───────────────────────────────────────────────────────
  {
    codigo: "E420", nombre: "Sorbitol", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Poliol con efecto laxante en dosis altas (> 20 g/día); obligatorio indicarlo en la etiqueta.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E421", nombre: "Manitol", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Poliol con efecto laxante similar al sorbitol; obligatorio indicarlo en la etiqueta.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E950", nombre: "Acesulfamo K", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Edulcorante intensivo sin aporte calórico. Autorizado por la EFSA con ingesta diaria admisible.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E951", nombre: "Aspartamo", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Edulcorante intensivo; contraindicado en fenilcetonuria (obligatorio indicarlo). En 2023, IARC lo clasificó grupo 2B; la EFSA mantiene su ingesta diaria admisible.",
    fuente: "Reglamento (CE) 1333/2008; EFSA 2013; IARC 2023",
  },
  {
    codigo: "E952", nombre: "Ciclamato", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Edulcorante autorizado en la UE con ingesta diaria admisible.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E954", nombre: "Sacarina", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "El edulcorante más antiguo; autorizado en la UE con ingesta diaria admisible.",
    fuente: "Reglamento (CE) 1333/2008; EFSA 2016",
  },
  {
    codigo: "E955", nombre: "Sucralosa", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Edulcorante derivado del azúcar; sin calorías. Autorizado en la UE con ingesta diaria admisible.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E960", nombre: "Glucósidos de esteviol (stevia)", categoria: "Edulcorante", semaforo: "verde",
    descripcion: "Edulcorante natural de la planta stevia.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E961", nombre: "Neotamo", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Similar al aspartamo pero sin fenilalanina libre; autorizado en la UE.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E965", nombre: "Maltitol", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Poliol con efecto laxante en dosis altas.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E966", nombre: "Lactitol", categoria: "Edulcorante", semaforo: "ambar",
    descripcion: "Poliol derivado de la lactosa; efecto laxante en dosis altas.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E967", nombre: "Xilitol", categoria: "Edulcorante", semaforo: "verde",
    descripcion: "Poliol natural; beneficioso para la salud dental.",
    fuente: "Reglamento (CE) 1333/2008",
  },

  // ── Potenciadores del sabor ─────────────────────────────────────────────
  {
    codigo: "E620", nombre: "Ácido glutámico", categoria: "Potenciador sabor", semaforo: "ambar",
    descripcion: "Glutamato presente de forma natural en tomates, parmesano y soja. En exceso puede causar cefalea en personas sensibles.",
    fuente: "Reglamento (CE) 1333/2008; EFSA 2017",
  },
  {
    codigo: "E621", nombre: "Glutamato monosódico (GMS)", categoria: "Potenciador sabor", semaforo: "ambar",
    descripcion: "Potenciador del sabor presente de forma natural en tomates, queso parmesano y soja. La EFSA fijó una ingesta diaria admisible en 2017.",
    fuente: "Reglamento (CE) 1333/2008; EFSA 2017",
  },
  {
    codigo: "E627", nombre: "Guanilato disódico", categoria: "Potenciador sabor", semaforo: "ambar",
    descripcion: "Nucleótido potenciador del sabor; contraindicado en gota.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E631", nombre: "Inosinato disódico", categoria: "Potenciador sabor", semaforo: "ambar",
    descripcion: "Nucleótido potenciador del sabor; contraindicado en gota.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E635", nombre: "Ribonucleótidos disódicos", categoria: "Potenciador sabor", semaforo: "ambar",
    descripcion: "Mezcla de E627+E631; contraindicado en gota y alergia a mariscos.",
    fuente: "Reglamento (CE) 1333/2008",
  },

  // ── Acidulantes / Reguladores de acidez ─────────────────────────────────
  {
    codigo: "E330", nombre: "Ácido cítrico", categoria: "Acidulante", semaforo: "verde",
    descripcion: "Ácido natural de frutas; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E331", nombre: "Citratos sódicos", categoria: "Regulador acidez", semaforo: "verde",
    descripcion: "Sales del ácido cítrico; seguros.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E334", nombre: "Ácido tartárico", categoria: "Acidulante", semaforo: "verde",
    descripcion: "Ácido natural de uvas; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E338", nombre: "Ácido fosfórico", categoria: "Acidulante", semaforo: "ambar",
    descripcion: "Presente en refrescos de cola; consumo elevado puede afectar la densidad ósea.",
    fuente: "Reglamento (CE) 1333/2008; EFSA",
  },
  {
    codigo: "E341", nombre: "Ortofosfatos de calcio", categoria: "Regulador acidez", semaforo: "verde",
    descripcion: "Fuente de calcio; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },

  // ── Antiaglomerantes / Humectantes ──────────────────────────────────────
  {
    codigo: "E500", nombre: "Carbonatos de sodio", categoria: "Regulador acidez", semaforo: "verde",
    descripcion: "Bicarbonato sódico; usado como levadura química.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E503", nombre: "Carbonatos de amonio", categoria: "Regulador acidez", semaforo: "verde",
    descripcion: "Levadura química clásica; residuos mínimos.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E551", nombre: "Dióxido de silicio", categoria: "Antiaglomerante", semaforo: "verde",
    descripcion: "Sílice amorfa natural; previene apelmazamiento en polvos.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E553b", nombre: "Talco", categoria: "Antiaglomerante", semaforo: "ambar",
    descripcion: "Mineral inerte autorizado en la UE; preocupación por posible contaminación con asbesto en minas.",
    fuente: "Reglamento (CE) 1333/2008; TODO-profe",
  },

  // ── Gasificantes / Propulsores ──────────────────────────────────────────
  {
    codigo: "E290", nombre: "Dióxido de carbono", categoria: "Gasificante", semaforo: "verde",
    descripcion: "Gas carbónico para bebidas carbonatadas; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E941", nombre: "Nitrógeno", categoria: "Propulsor", semaforo: "verde",
    descripcion: "Gas inerte para envasado; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E948", nombre: "Oxígeno", categoria: "Propulsor", semaforo: "verde",
    descripcion: "Gas usado en envasado en atmósfera modificada; seguro.",
    fuente: "Reglamento (CE) 1333/2008",
  },

  // ── Agentes de recubrimiento ────────────────────────────────────────────
  {
    codigo: "E901", nombre: "Cera de abeja", categoria: "Agente recubrimiento", semaforo: "verde",
    descripcion: "Cera natural; usada para dar brillo a frutas y confitería.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E903", nombre: "Cera carnauba", categoria: "Agente recubrimiento", semaforo: "verde",
    descripcion: "Cera vegetal; vegana y segura.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E904", nombre: "Shellac", categoria: "Agente recubrimiento", semaforo: "ambar",
    descripcion: "Resina de insecto; no apta para veganos ni vegetarianos estrictos.",
    fuente: "Reglamento (CE) 1333/2008",
  },

  // ── Almidones modificados ──────────────────────────────────────────────
  {
    codigo: "E1420", nombre: "Almidón acetilado", categoria: "Espesante", semaforo: "ambar",
    descripcion: "Almidón modificado con acetato; frecuente en salsas industriales.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E1422", nombre: "Almidón acetilado de dialmidón adipato", categoria: "Espesante", semaforo: "ambar",
    descripcion: "Almidón modificado; frecuente en salsas industriales.",
    fuente: "Reglamento (CE) 1333/2008",
  },
  {
    codigo: "E1442", nombre: "Almidón fosfatado de dialmidón", categoria: "Espesante", semaforo: "ambar",
    descripcion: "Almidón modificado; usado en alimentos ultra-procesados.",
    fuente: "Reglamento (CE) 1333/2008",
  },
]

/** Busca un aditivo por código E (insensible a mayúsculas) */
export function buscarAditivo(codigo: string): Aditivo | undefined {
  const c = codigo.toLowerCase().replace(/^e/, "e")
  return ADITIVOS.find((a) => a.codigo.toLowerCase() === c)
}
