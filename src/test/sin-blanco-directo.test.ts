import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

// El blanco directo no se adapta al modo oscuro: encima del morado hay que usar
// var(--nt-on-mid). Este test falla si vuelve a colarse en pantallas o componentes.
const CARPETAS = ["src/app", "src/components"];

const PROHIBIDO = [
  /\b(?:text|bg|border|fill|stroke)-white\b/,
  /#fff(?:fff)?\b/i,
  /["'`]white["'`]/,
  /rgba?\(\s*255\s*,\s*255\s*,\s*255/,
];

// Casos que de verdad necesitan blanco. Cada uno con su motivo.
const EXCEPCIONES = [
  {
    archivo: "src/app/(app)/dieta/page.tsx",
    fragmento: 'background: "white"',
    motivo: "Perilla de los interruptores del PDF: blanca en los dos modos, como en iOS y Android.",
  },
  {
    archivo: "src/app/(app)/dieta/page.tsx",
    fragmento: "rounded-full bg-white shadow",
    motivo: "Perilla de los interruptores del modal de exportar: blanca en los dos modos.",
  },
];

function ficheros(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return ficheros(p);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [p] : [];
  });
}

const raiz = process.cwd();
const lineas = CARPETAS.flatMap((c) => ficheros(path.join(raiz, c))).flatMap((abs) => {
  const archivo = path.relative(raiz, abs).split(path.sep).join("/");
  return fs.readFileSync(abs, "utf8").split(/\r?\n/).map((texto, i) => ({ archivo, n: i + 1, texto }));
});

describe("sin blanco directo en src/app y src/components", () => {
  it("no aparece text-white, #fff, 'white' ni rgba(255,255,255) fuera de las excepciones", () => {
    const fallos = lineas
      .filter((l) => PROHIBIDO.some((re) => re.test(l.texto)))
      .filter((l) => !EXCEPCIONES.some((e) => e.archivo === l.archivo && l.texto.includes(e.fragmento)))
      .map((l) => `${l.archivo}:${l.n}  ${l.texto.trim()}  → usa var(--nt-on-mid)`);
    expect(fallos).toEqual([]);
  });

  it("cada excepción sigue existiendo (si no, se borra de la lista)", () => {
    const sinUso = EXCEPCIONES.filter(
      (e) => !lineas.some((l) => l.archivo === e.archivo && l.texto.includes(e.fragmento)),
    );
    expect(sinUso).toEqual([]);
  });
});
