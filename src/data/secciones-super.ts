export const SECCIONES_SUPER = [
  "Frutas y verduras",
  "Carnes, pescados y huevos",
  "Lácteos y alternativas vegetales",
  "Pan, cereales y legumbres",
  "Despensa",
  "Bebidas",
  "Deportivo y suplementos",
  "Otros",
] as const

export type SeccionSuper = (typeof SECCIONES_SUPER)[number]

const GRUPO_A_SECCION: Record<string, SeccionSuper> = {
  "Verduras":                      "Frutas y verduras",
  "Frutas":                        "Frutas y verduras",
  "Carnes":                        "Carnes, pescados y huevos",
  "Pescados y mariscos":           "Carnes, pescados y huevos",
  "Huevos y lácteos":              "Lácteos y alternativas vegetales",
  "Cereales y tubérculos":         "Pan, cereales y legumbres",
  "Legumbres":                     "Pan, cereales y legumbres",
  "Frutos secos y semillas":       "Despensa",
  "Grasas y aceites":              "Despensa",
  "Salsas y condimentos":          "Despensa",
  "Bebidas":                       "Bebidas",
  "Suplementos":                   "Deportivo y suplementos",
  "Dulces y snacks":               "Otros",
  "Precocinados y comida rápida":  "Otros",
  "Platos caseros":                "Otros",
}

export function grupoASeccion(grupo: string): SeccionSuper {
  return GRUPO_A_SECCION[grupo] ?? "Otros"
}
