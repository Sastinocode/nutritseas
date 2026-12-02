import { describe, it, expect } from "vitest"
import { readFileSync } from "fs"
import { join } from "path"

const BASE = join(process.cwd(), "src/data/juegos")

function leer(nombre: string) {
  return readFileSync(join(BASE, nombre), "utf-8")
}

// Palabras habituales que deben llevar tilde en estos archivos.
// Cada entrada: [patrón sin tilde, descripción legible]
const PALABRAS_SIN_TILDE: [RegExp, string][] = [
  [/\bPabellon\b/g, "Pabellon → Pabellón"],
  [/(?<!-)padel(?!-)\b/gi, "padel → pádel"],
  [/\bSimon\b/g, "Simon → Simón"],
  [/\bRio\s+Segura\b/g, "Rio Segura → Río Segura"],
  [/\bRecuperacion\b/gi, "Recuperacion → Recuperación"],
  [/\brecuperacion\b/g, "recuperacion → recuperación"],
  [/\bdigestion\b/gi, "digestion → digestión"],
  [/\babsorcion\b/gi, "absorcion → absorción"],
  [/\benergia\b(?![:.,])/gi, "energia → energía"],
  [/(?<!-)energetica(?!-)\b/gi, "energetica → energética"],
  [/\bcafeina\b/gi, "cafeina → cafeína"],
  [/\bazucar\b/gi, "azucar → azúcar"],
  [/\bglucogeno\b/gi, "glucogeno → glucógeno"],
  [/\bproteina\b/gi, "proteina → proteína"],
  [/\bdepositos\b/gi, "depositos → depósitos"],
  [/\bmusculo\b/gi, "musculo → músculo"],
  [/\bmusculos\b/gi, "musculos → músculos"],
  [/\bsesion\b/gi, "sesion → sesión"],
  [/\bmanana\b/gi, "manana → mañana"],
  [/\bnatacion\b/gi, "natacion → natación"],
  [/\baerobico\b/gi, "aerobico → aeróbico"],
  [/\boxigenacion\b/gi, "oxigenacion → oxigenación"],
  [/\bRaul\b/g, "Raul → Raúl"],
  [/\bsueno\b/gi, "sueno → sueño"],
  [/\bsintesis\b/gi, "sintesis → síntesis"],
  [/\bdeshidratacion\b/gi, "deshidratacion → deshidratación"],
  [/\butiles\b/gi, "utiles → útiles"],
  [/\bcaida\b/gi, "caida → caída"],
  [/\bRaúl/g, ""], // aceptable — solo para evitar falso positivo
]

// Solo los patrones sin tilde (excluye el último que es el "buen caso")
const CHECKS = PALABRAS_SIN_TILDE.slice(0, -1)

const ARCHIVOS = ["cocina.ts", "arregla-plato.ts", "coop-suple.ts"]

describe("tildes en src/data/juegos", () => {
  for (const archivo of ARCHIVOS) {
    const texto = leer(archivo)

    for (const [patron, descripcion] of CHECKS) {
      it(`${archivo}: no debe contener "${descripcion}"`, () => {
        const coincidencias = texto.match(patron) ?? []
        expect(
          coincidencias,
          `Encontrado en ${archivo}: ${coincidencias.join(", ")}`,
        ).toHaveLength(0)
      })
    }
  }
})
