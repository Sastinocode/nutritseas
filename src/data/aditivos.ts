export type SemaforoAditivo = "verde" | "ambar" | "rojo"

export interface Aditivo {
  codigo: string
  nombre: string
  categoria: string
  semaforo: SemaforoAditivo
  descripcion: string
}

export const ADITIVOS: Aditivo[] = [
  // ── Colorantes ─────────────────────────────────────────────────────────
  { codigo: "E100", nombre: "Curcumina", categoria: "Colorante", semaforo: "verde", descripcion: "Colorante natural del cúrcuma, antioxidante." },
  { codigo: "E101", nombre: "Riboflavina (B2)", categoria: "Colorante", semaforo: "verde", descripcion: "Vitamina B2 usada como colorante amarillo." },
  { codigo: "E102", nombre: "Tartrazina", categoria: "Colorante", semaforo: "rojo", descripcion: "Colorante amarillo azo. Puede causar hiperactividad en niños." },
  { codigo: "E104", nombre: "Amarillo de quinoleína", categoria: "Colorante", semaforo: "ambar", descripcion: "Colorante amarillo sintético; pendiente de revisión en niños." },
  { codigo: "E110", nombre: "Amarillo ocaso FCF", categoria: "Colorante", semaforo: "rojo", descripcion: "Colorante naranja azo; asociado a hiperactividad en niños." },
  { codigo: "E120", nombre: "Carmín (cochinilla)", categoria: "Colorante", semaforo: "ambar", descripcion: "Colorante natural de insecto; puede provocar alergia en personas sensibles." },
  { codigo: "E122", nombre: "Azorrubina (carmoisina)", categoria: "Colorante", semaforo: "rojo", descripcion: "Colorante azo rojo; forma parte del grupo de los 'seis de Southampton'." },
  { codigo: "E124", nombre: "Rojo Ponceau 4R", categoria: "Colorante", semaforo: "rojo", descripcion: "Colorante azo rojo; vinculado a hiperactividad en niños." },
  { codigo: "E129", nombre: "Rojo Allura AC", categoria: "Colorante", semaforo: "rojo", descripcion: "Colorante azo rojo; forma parte del grupo 'seis de Southampton'." },
  { codigo: "E131", nombre: "Azul patentado V", categoria: "Colorante", semaforo: "ambar", descripcion: "Colorante azul sintético; puede causar reacciones alérgicas." },
  { codigo: "E133", nombre: "Azul brillante FCF", categoria: "Colorante", semaforo: "ambar", descripcion: "Colorante azul sintético." },
  { codigo: "E140", nombre: "Clorofilas", categoria: "Colorante", semaforo: "verde", descripcion: "Colorante verde natural de las plantas." },
  { codigo: "E150a", nombre: "Caramelo (cáustico)", categoria: "Colorante", semaforo: "verde", descripcion: "Colorante marrón natural obtenido por calentamiento de azúcar." },
  { codigo: "E150c", nombre: "Caramelo (amoníaco)", categoria: "Colorante", semaforo: "ambar", descripcion: "Caramelo producido con amoníaco; algunas preocupaciones sobre 4-MEI." },
  { codigo: "E150d", nombre: "Caramelo (sulfito-amoníaco)", categoria: "Colorante", semaforo: "ambar", descripcion: "El más usado en refrescos de cola; presencia de 4-MEI." },
  { codigo: "E160a", nombre: "Beta-carotenos", categoria: "Colorante", semaforo: "verde", descripcion: "Provitamina A. Colorante naranja natural." },
  { codigo: "E160b", nombre: "Annatto (bixina)", categoria: "Colorante", semaforo: "ambar", descripcion: "Colorante amarillo-naranja natural; puede causar alergia." },

  // ── Conservantes ───────────────────────────────────────────────────────
  { codigo: "E200", nombre: "Ácido sórbico", categoria: "Conservante", semaforo: "verde", descripcion: "Conservante para hongos y levaduras; bien tolerado." },
  { codigo: "E202", nombre: "Sorbato potásico", categoria: "Conservante", semaforo: "verde", descripcion: "Sal del ácido sórbico; amplio uso en alimentos." },
  { codigo: "E210", nombre: "Ácido benzoico", categoria: "Conservante", semaforo: "ambar", descripcion: "Puede combinarse con vitamina C formando benceno; evitar en niños." },
  { codigo: "E211", nombre: "Benzoato sódico", categoria: "Conservante", semaforo: "ambar", descripcion: "Sal del ácido benzoico; frecuente en refrescos." },
  { codigo: "E220", nombre: "Dióxido de azufre", categoria: "Conservante", semaforo: "ambar", descripcion: "Sulfito; puede provocar asma y alergias en personas sensibles." },
  { codigo: "E221", nombre: "Sulfito sódico", categoria: "Conservante", semaforo: "ambar", descripcion: "Sulfito antifúngico; alérgeno declarado." },
  { codigo: "E228", nombre: "Bisulfito potásico", categoria: "Conservante", semaforo: "ambar", descripcion: "Sulfito frecuente en vinos; alérgeno declarado." },
  { codigo: "E249", nombre: "Nitrito potásico", categoria: "Conservante", semaforo: "rojo", descripcion: "Nitritos en embutidos; forman nitrosaminas cancerígenas." },
  { codigo: "E250", nombre: "Nitrito sódico", categoria: "Conservante", semaforo: "rojo", descripcion: "Muy utilizado en charcutería; cancerígeno potencial (grupo 2A IARC)." },
  { codigo: "E251", nombre: "Nitrato sódico", categoria: "Conservante", semaforo: "ambar", descripcion: "Precursor de nitritos; menor riesgo si se controla la temperatura." },
  { codigo: "E252", nombre: "Nitrato potásico (salitre)", categoria: "Conservante", semaforo: "ambar", descripcion: "Usado en curado de carnes; puede convertirse en nitrito." },

  // ── Antioxidantes ──────────────────────────────────────────────────────
  { codigo: "E300", nombre: "Ácido ascórbico (vitamina C)", categoria: "Antioxidante", semaforo: "verde", descripcion: "Vitamina C. Totalmente seguro y beneficioso." },
  { codigo: "E301", nombre: "Ascorbato sódico", categoria: "Antioxidante", semaforo: "verde", descripcion: "Forma sódica de la vitamina C." },
  { codigo: "E306", nombre: "Tocoferol (vitamina E)", categoria: "Antioxidante", semaforo: "verde", descripcion: "Vitamina E natural." },
  { codigo: "E320", nombre: "BHA (butilhidroxianisol)", categoria: "Antioxidante", semaforo: "rojo", descripcion: "Posible carcinógeno; clasificado por IARC como posiblemente cancerígeno (2B)." },
  { codigo: "E321", nombre: "BHT (butilhidroxitolueno)", categoria: "Antioxidante", semaforo: "ambar", descripcion: "Sintético; en estudio por posibles efectos hormonales." },

  // ── Emulgentes ─────────────────────────────────────────────────────────
  { codigo: "E322", nombre: "Lecitinas", categoria: "Emulgente", semaforo: "verde", descripcion: "Lecitina de soja o girasol; natural y segura." },
  { codigo: "E407", nombre: "Carragenano", categoria: "Emulgente", semaforo: "ambar", descripcion: "Gel de alga roja; algunas investigaciones señalan efectos inflamatorios intestinales." },
  { codigo: "E412", nombre: "Goma guar", categoria: "Espesante", semaforo: "verde", descripcion: "Fibra soluble de semilla de guar; prebiótico." },
  { codigo: "E415", nombre: "Goma xantana", categoria: "Espesante", semaforo: "verde", descripcion: "Polisacárido fermentado; muy seguro." },
  { codigo: "E422", nombre: "Glicerol", categoria: "Humectante", semaforo: "verde", descripcion: "Humectante y edulcorante de origen natural." },
  { codigo: "E440", nombre: "Pectinas", categoria: "Espesante", semaforo: "verde", descripcion: "Fibra vegetal natural; presente en frutas." },
  { codigo: "E450", nombre: "Difosfatos", categoria: "Estabilizante", semaforo: "ambar", descripcion: "Fosfato que puede alterar la relación calcio/fósforo en exceso." },
  { codigo: "E451", nombre: "Trifosfatos", categoria: "Estabilizante", semaforo: "ambar", descripcion: "Fosfatos; como E450." },
  { codigo: "E452", nombre: "Polifosfatos", categoria: "Estabilizante", semaforo: "ambar", descripcion: "Fosfatos; preocupación si consumo habitual elevado." },
  { codigo: "E471", nombre: "Mono y diglicéridos de ácidos grasos", categoria: "Emulgente", semaforo: "ambar", descripcion: "Emulgente frecuente en bollería; puede contener grasas trans." },
  { codigo: "E472e", nombre: "DATEM", categoria: "Emulgente", semaforo: "ambar", descripcion: "Emulgente en pan industrial; bien tolerado pero no natural." },
  { codigo: "E476", nombre: "Poliglicerol poliricinoleato", categoria: "Emulgente", semaforo: "ambar", descripcion: "Emulgente para reducir grasa en chocolate; considerado seguro." },
  { codigo: "E481", nombre: "Estearoil-2-lactilato sódico (SSL)", categoria: "Emulgente", semaforo: "verde", descripcion: "Emulgente panario; bien tolerado." },

  // ── Edulcorantes ───────────────────────────────────────────────────────
  { codigo: "E420", nombre: "Sorbitol", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Poliol; laxante en altas dosis (> 20 g/día)." },
  { codigo: "E421", nombre: "Manitol", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Poliol; efecto laxante como sorbitol." },
  { codigo: "E950", nombre: "Acesulfamo K", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Edulcorante intensivo; bien establecido pero sin beneficio metabólico probado." },
  { codigo: "E951", nombre: "Aspartamo", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Edulcorante intensivo; contraindicado en fenilcetonuria. IARC 2B (2023)." },
  { codigo: "E952", nombre: "Ciclamato", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Prohibido en EE.UU.; aceptado en UE con IDA de 7 mg/kg." },
  { codigo: "E954", nombre: "Sacarina", categoria: "Edulcorante", semaforo: "ambar", descripcion: "El edulcorante más antiguo; en revisión por posibles efectos en microbiota." },
  { codigo: "E955", nombre: "Sucralosa", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Derivado clorado del azúcar; estudios recientes sobre microbiota." },
  { codigo: "E960", nombre: "Glucósidos de esteviol (stevia)", categoria: "Edulcorante", semaforo: "verde", descripcion: "Edulcorante natural de la planta stevia." },
  { codigo: "E961", nombre: "Neotamo", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Similar al aspartamo pero sin fenilalanina libre." },
  { codigo: "E965", nombre: "Maltitol", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Poliol; efecto laxante en dosis altas." },
  { codigo: "E966", nombre: "Lactitol", categoria: "Edulcorante", semaforo: "ambar", descripcion: "Poliol derivado de la lactosa; efecto laxante." },
  { codigo: "E967", nombre: "Xilitol", categoria: "Edulcorante", semaforo: "verde", descripcion: "Poliol natural; beneficioso para la salud dental." },

  // ── Potenciadores del sabor ─────────────────────────────────────────────
  { codigo: "E620", nombre: "Ácido glutámico", categoria: "Potenciador sabor", semaforo: "ambar", descripcion: "Glutamato natural; en exceso puede producir cefalea en personas sensibles." },
  { codigo: "E621", nombre: "Glutamato monosódico (GMS)", categoria: "Potenciador sabor", semaforo: "ambar", descripcion: "Potenciador del sabor umami; en altas dosis relacionado con 'síndrome del restaurante chino' en personas sensibles." },
  { codigo: "E627", nombre: "Guanilato disódico", categoria: "Potenciador sabor", semaforo: "ambar", descripcion: "Nucleótido potenciador; contraindicado en gota." },
  { codigo: "E631", nombre: "Inosinato disódico", categoria: "Potenciador sabor", semaforo: "ambar", descripcion: "Nucleótido potenciador; contraindicado en gota." },
  { codigo: "E635", nombre: "Ribonucleótidos disódicos", categoria: "Potenciador sabor", semaforo: "ambar", descripcion: "Mezcla de E627+E631; contraindicado en gota y alergia a mariscos." },

  // ── Espesantes / Estabilizantes ─────────────────────────────────────────
  { codigo: "E401", nombre: "Alginato sódico", categoria: "Espesante", semaforo: "verde", descripcion: "Polisacárido de algas pardas; seguro." },
  { codigo: "E410", nombre: "Harina de algarrobo", categoria: "Espesante", semaforo: "verde", descripcion: "Fibra natural de algarrobo; prebiótica." },
  { codigo: "E414", nombre: "Goma arábiga", categoria: "Espesante", semaforo: "verde", descripcion: "Fibra soluble de acacia; prebiótica." },
  { codigo: "E460", nombre: "Celulosa microcristalina", categoria: "Espesante", semaforo: "verde", descripcion: "Fibra inerte no absorbible; segura." },
  { codigo: "E461", nombre: "Metilcelulosa", categoria: "Espesante", semaforo: "verde", descripcion: "Derivado de celulosa; usado en alimentos sin gluten." },
  { codigo: "E466", nombre: "Carboximetilcelulosa (CMC)", categoria: "Espesante", semaforo: "ambar", descripcion: "Estudio en ratones sugiere efecto en microbiota intestinal." },

  // ── Acidulantes / Reguladores de acidez ─────────────────────────────────
  { codigo: "E330", nombre: "Ácido cítrico", categoria: "Acidulante", semaforo: "verde", descripcion: "Ácido natural de frutas; seguro." },
  { codigo: "E331", nombre: "Citratos sódicos", categoria: "Regulador acidez", semaforo: "verde", descripcion: "Sales del ácido cítrico; seguros." },
  { codigo: "E334", nombre: "Ácido tartárico", categoria: "Acidulante", semaforo: "verde", descripcion: "Ácido natural de uvas; seguro." },
  { codigo: "E338", nombre: "Ácido fosfórico", categoria: "Acidulante", semaforo: "ambar", descripcion: "Presente en refrescos de cola; consumo elevado puede afectar densidad ósea." },
  { codigo: "E341", nombre: "Ortofosfatos de calcio", categoria: "Regulador acidez", semaforo: "verde", descripcion: "Fuente de calcio; seguro." },
  { codigo: "E270", nombre: "Ácido láctico", categoria: "Conservante/Acidulante", semaforo: "verde", descripcion: "Producido naturalmente en la fermentación; seguro." },

  // ── Humectantes / Antiaglomerantes ──────────────────────────────────────
  { codigo: "E500", nombre: "Carbonatos de sodio", categoria: "Regulador acidez", semaforo: "verde", descripcion: "Bicarbonato sódico; usado como levadura química." },
  { codigo: "E503", nombre: "Carbonatos de amonio", categoria: "Regulador acidez", semaforo: "verde", descripcion: "Levadura química clásica; residuos mínimos." },
  { codigo: "E551", nombre: "Dióxido de silicio", categoria: "Antiaglomerante", semaforo: "verde", descripcion: "Sílice amorfa natural; previene apelmazamiento en polvos." },
  { codigo: "E553b", nombre: "Talco", categoria: "Antiaglomerante", semaforo: "ambar", descripcion: "Mineral inerte; preocupación por posible contaminación con asbesto en minas." },

  // ── Gasificantes / Propulsores ──────────────────────────────────────────
  { codigo: "E290", nombre: "Dióxido de carbono", categoria: "Gasificante", semaforo: "verde", descripcion: "Gas carbónico para bebidas carbonatadas; seguro." },
  { codigo: "E941", nombre: "Nitrógeno", categoria: "Propulsor", semaforo: "verde", descripcion: "Gas inerte para envasado; seguro." },
  { codigo: "E948", nombre: "Oxígeno", categoria: "Propulsor", semaforo: "verde", descripcion: "Gas inerte para envasado; seguro." },

  // ── Agentes de recubrimiento ────────────────────────────────────────────
  { codigo: "E901", nombre: "Cera de abeja", categoria: "Agente recubrimiento", semaforo: "verde", descripcion: "Cera natural; usada para dar brillo a frutas y confitería." },
  { codigo: "E903", nombre: "Cera carnauba", categoria: "Agente recubrimiento", semaforo: "verde", descripcion: "Cera vegetal; vegana y segura." },
  { codigo: "E904", nombre: "Shellac", categoria: "Agente recubrimiento", semaforo: "ambar", descripcion: "Resina de insecto; no apta para veganos." },

  // ── Otros ──────────────────────────────────────────────────────────────
  { codigo: "E1442", nombre: "Almidón fosfatado de dialmidón", categoria: "Espesante", semaforo: "ambar", descripcion: "Almidón modificado; seguro pero ultra-procesado." },
  { codigo: "E1422", nombre: "Almidón acetilado de dialmidón adipato", categoria: "Espesante", semaforo: "ambar", descripcion: "Almidón modificado; frecuente en salsas industriales." },
  { codigo: "E1420", nombre: "Almidón acetilado", categoria: "Espesante", semaforo: "ambar", descripcion: "Almidón modificado con acetato." },
]

/** Busca un aditivo por código E (insensible a mayúsculas) */
export function buscarAditivo(codigo: string): Aditivo | undefined {
  const c = codigo.toLowerCase().replace(/^e/, "e")
  return ADITIVOS.find((a) => a.codigo.toLowerCase() === c)
}
