// Umbrales del semáforo nutricional por 100 g de producto
// Fuente: Food Standards Agency UK, "Front-of-pack traffic light labelling" (2016)
// https://www.food.gov.uk/business-guidance/front-of-pack-nutrition-labelling
// TODO-profe: la UE no tiene umbrales oficiales idénticos; estos son orientativos del sistema FSA del Reino Unido.

export type SemaforoNutriente = "verde" | "ambar" | "rojo"

export interface UmbralFSA {
  verde: number  // ≤ verde
  ambar: number  // > verde y ≤ ambar; > ambar = rojo
  unidad: string
  fuente: string
}

/** Umbrales orientativos por 100 g */
export const UMBRALES: Record<"grasa" | "saturadas" | "azucares" | "sal", UmbralFSA> = {
  grasa:     { verde: 3.0,  ambar: 17.5, unidad: "g", fuente: "Food Standards Agency UK (2016)" },
  saturadas: { verde: 1.5,  ambar: 5.0,  unidad: "g", fuente: "Food Standards Agency UK (2016)" },
  azucares:  { verde: 5.0,  ambar: 22.5, unidad: "g", fuente: "Food Standards Agency UK (2016)" },
  sal:       { verde: 0.3,  ambar: 1.5,  unidad: "g", fuente: "Food Standards Agency UK (2016)" },
}

/** Calcula semáforo FSA para un valor dado por 100 g */
export function semFSA(tipo: keyof typeof UMBRALES, valor: number): SemaforoNutriente {
  const u = UMBRALES[tipo]
  if (valor <= u.verde) return "verde"
  if (valor <= u.ambar) return "ambar"
  return "rojo"
}
