import { TEMA, type RGB } from "./tema"
import type { ModeloPdf, DiaModelo } from "./modelo"
import type { NutriTotal } from "@/lib/constructor"

// Diseño compacto: 1) resumen visual, 2) semana de un vistazo (apaisada),
// 3) detalle por día en tarjetas a dos columnas, 4) lista de la compra.

const M = 12
const A4P: [number, number] = [210, 297]
const A4L: [number, number] = [297, 210]
const PIE = 14 // alto reservado al pie

const DIAS_L = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
const DIAS_C = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
const DISC = "Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista."

// Referencias dietéticas diarias orientativas (adultos)
const MICROS: Array<{ k: keyof NutriTotal; nombre: string; ref: number; u: string; dec: number }> = [
  { k: "fe",  nombre: "Hierro",       ref: 14,   u: "mg", dec: 1 },
  { k: "ca",  nombre: "Calcio",       ref: 1000, u: "mg", dec: 0 },
  { k: "mg",  nombre: "Magnesio",     ref: 350,  u: "mg", dec: 0 },
  { k: "vc",  nombre: "Vitamina C",   ref: 90,   u: "mg", dec: 0 },
  { k: "vd",  nombre: "Vitamina D",   ref: 15,   u: "mcg", dec: 1 },
  { k: "b12", nombre: "Vitamina B12", ref: 2.4,  u: "mcg", dec: 1 },
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = any
type Nivel = "verde" | "ambar" | "rojo"

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cFill(doc: Doc, c: RGB) { doc.setFillColor(c[0], c[1], c[2]) }
function cDraw(doc: Doc, c: RGB) { doc.setDrawColor(c[0], c[1], c[2]) }
function cText(doc: Doc, c: RGB) { doc.setTextColor(c[0], c[1], c[2]) }
function fuente(doc: Doc, size: number, estilo: "normal" | "bold" | "italic" = "normal") {
  doc.setFont("helvetica", estilo)
  doc.setFontSize(size)
}

function num(n: number, dec = 0): string {
  return n.toFixed(dec).replace(".", ",")
}

/** Recorta el texto al ancho disponible (con la fuente activa) sin romper tildes ni ñ. */
function ajustar(doc: Doc, s: string, maxW: number): string {
  if (doc.getTextWidth(s) <= maxW) return s
  let t = s
  while (t.length > 1 && doc.getTextWidth(t + "..") > maxW) t = t.slice(0, -1)
  return t.trimEnd() + ".."
}

function poligono(doc: Doc, pts: Array<[number, number]>) {
  const d: Array<[number, number]> = []
  for (let i = 1; i < pts.length; i++) d.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]])
  doc.lines(d, pts[0][0], pts[0][1], [1, 1], "F", true)
}

function semaforoKcal(kcal: number, objetivo?: number): Nivel {
  if (objetivo) {
    const pct = kcal / objetivo
    if (pct >= 0.85 && pct <= 1.15) return "verde"
    if (pct >= 0.70 && pct <= 1.30) return "ambar"
    return "rojo"
  }
  if (kcal >= 1500 && kcal <= 3000) return "verde"
  if (kcal >= 1200 && kcal <= 3500) return "ambar"
  return "rojo"
}
const NIVEL_TXT: Record<Nivel, string> = { verde: "Adecuado", ambar: "Revisar", rojo: "Fuera de rango" }
const NIVEL_COL: Record<Nivel, RGB> = { verde: TEMA.verde, ambar: TEMA.ambar, rojo: TEMA.rojo }
const NIVEL_BG: Record<Nivel, RGB> = { verde: TEMA.verdeBg, ambar: TEMA.ambarBg, rojo: TEMA.rojoBg }

function objetivoDe(modelo: ModeloPdf): number | undefined {
  return modelo.opciones.incluirObjetivoMacros ? modelo.opciones.objetivoKcal : undefined
}

/** Etiqueta de semáforo: color + texto (nunca solo color). Devuelve su ancho. */
function chip(doc: Doc, nivel: Nivel, xDer: number, y: number, size = 6): number {
  fuente(doc, size, "bold")
  const txt = NIVEL_TXT[nivel]
  const w = doc.getTextWidth(txt) + 5.5
  const h = size * 0.62
  cFill(doc, NIVEL_BG[nivel])
  doc.roundedRect(xDer - w, y - h * 0.72, w, h, h / 2, h / 2, "F")
  cFill(doc, NIVEL_COL[nivel])
  doc.circle(xDer - w + 2, y - h * 0.22, 0.8, "F")
  cText(doc, NIVEL_COL[nivel])
  doc.text(txt, xDer - w + 3.6, y)
  return w
}

/** Barra apilada proteína / hidratos / grasa según su aporte de energía. */
function barraMacros(doc: Doc, t: NutriTotal, x: number, y: number, w: number, h: number) {
  const kp = t.p * 4, kc = t.c * 4, kg = t.g * 9
  const tot = kp + kc + kg
  if (tot <= 0) { cFill(doc, TEMA.line); doc.rect(x, y, w, h, "F"); return }
  let cx = x
  for (const [k, col] of [[kp, TEMA.prot], [kc, TEMA.carb], [kg, TEMA.fat]] as Array<[number, RGB]>) {
    const ww = (k / tot) * w
    cFill(doc, col)
    doc.rect(cx, y, ww, h, "F")
    cx += ww
  }
}

function panel(doc: Doc, x: number, y: number, w: number, h: number, titulo: string) {
  cFill(doc, TEMA.card)
  cDraw(doc, TEMA.line)
  doc.setLineWidth(0.25)
  doc.roundedRect(x, y, w, h, 2, 2, "FD")
  fuente(doc, 8.5, "bold")
  cText(doc, TEMA.dark)
  doc.text(titulo, x + 4, y + 6)
}

function cabeceraPagina(doc: Doc, titulo: string, modelo: ModeloPdf) {
  const W = doc.internal.pageSize.getWidth()
  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 13, "F")
  cFill(doc, TEMA.mid)
  doc.rect(0, 13, W, 1, "F")
  fuente(doc, 11, "bold")
  cText(doc, TEMA.card)
  doc.text(titulo, M, 8.7)
  fuente(doc, 7.5)
  doc.text(ajustar(doc, modelo.nombreMenu, W / 2), W - M, 8.5, { align: "right" })
}

function pies(doc: Doc) {
  const total = doc.internal.getNumberOfPages()
  const fecha = new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })
  for (let i = 1; i <= total; i++) {
    doc.setPage(i)
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    cDraw(doc, TEMA.line)
    doc.setLineWidth(0.2)
    doc.line(M, H - 10, W - M, H - 10)
    fuente(doc, 6.5, "italic")
    cText(doc, TEMA.soft)
    doc.text(DISC, M, H - 6.5)
    fuente(doc, 6.5)
    doc.text("Generado con NutriTSEAS · " + fecha, M, H - 3.2)
    doc.text("Página " + i + " de " + total, W - M, H - 3.2, { align: "right" })
  }
}

// ─── Consejos (salen del semáforo real) ───────────────────────────────────────

function generarConsejos(modelo: ModeloPdf): string[] {
  const { porDia, media } = modelo.resumenSemanal
  const objetivo = objetivoDe(modelo)
  const c: string[] = []
  const conDatos = porDia.filter(d => d.totales.kcal > 0)
  if (conDatos.length > 0) {
    const nombres = (n: Nivel) => conDatos
      .filter(d => semaforoKcal(d.totales.kcal, objetivo) === n)
      .map(d => DIAS_C[d.dia] ?? "Día " + (d.dia + 1))
    const rojos = nombres("rojo"), ambar = nombres("ambar")
    if (rojos.length > 0) {
      c.push("Los días " + rojos.join(", ") + " quedan lejos del rango de energía (rojo). Comer muy por debajo o por encima de lo que necesitas afecta al rendimiento y a la recuperación: revisa cantidades y grupos de alimentos.")
    }
    if (ambar.length > 0) {
      c.push("Los días " + ambar.join(", ") + " están en zona de revisión (ámbar). Ajusta un poco las raciones para acercarte a tu referencia diaria.")
    }
  }
  if (media.p < 60) c.push("La proteína media es baja (menos de 60 g al día). Incluye más huevos, legumbres, carne magra o pescado.")
  if (media.fib < 25) c.push("La fibra se queda por debajo de 25 g al día. Suma fruta entera, verdura, legumbres y cereales integrales.")
  if (media.vc < 45) c.push("La vitamina C es baja. Añade fruta fresca a diario: cítricos, kiwi o fresas.")
  if (media.vd < 7) c.push("La vitamina D de la dieta es baja, algo habitual. El pescado azul y el huevo ayudan; ante dudas, consulta a tu médico.")
  if (media.ca < 600) c.push("El calcio está bajo (menos de 600 mg al día). Incorpora lácteos, almendras o verduras de hoja verde.")
  if (media.b12 < 1.0) c.push("La vitamina B12 es baja. Asegura carne, pescado, huevos o lácteos con regularidad.")
  if (c.length === 0) c.push("El perfil medio del menú está equilibrado. Mantén la variedad y la constancia.")
  if (c.length < 3) c.push("Hidrátate bien: en torno a 1,5-2 litros de agua al día, más si entrenas o hace calor.")
  return c.slice(0, 5)
}

// ─── Página 1: resumen visual ─────────────────────────────────────────────────

function paginaResumen(doc: Doc, modelo: ModeloPdf) {
  const W = A4P[0]
  const ancho = W - 2 * M
  const { media, porDia } = modelo.resumenSemanal
  const objetivo = objetivoDe(modelo)
  const conDatos = porDia.filter(d => d.totales.kcal > 0)

  // Cabecera
  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 40, "F")
  cFill(doc, TEMA.mid)
  doc.rect(0, 40, W, 1.5, "F")
  fuente(doc, 8, "bold")
  cText(doc, TEMA.card)
  doc.text("NutriTSEAS  ·  TSEAS Colegio El Ope", M, 9)
  fuente(doc, 16, "bold")
  const lineas: string[] = doc.splitTextToSize(modelo.nombreMenu || "Menú semanal", ancho - 44).slice(0, 2)
  doc.text(lineas, M, 19)
  fuente(doc, 8.5)
  const fecha = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })
  const sub = [modelo.alumnoNombre, conDatos.length + (conDatos.length === 1 ? " día planificado" : " días planificados"), fecha]
    .filter(Boolean).join("  ·  ")
  doc.text(sub, M, 35)
  // Dato destacado
  fuente(doc, 22, "bold")
  doc.text(num(media.kcal), W - M, 22, { align: "right" })
  fuente(doc, 7.5)
  doc.text("kcal de media al día", W - M, 27.5, { align: "right" })

  if (conDatos.length === 0) {
    fuente(doc, 11)
    cText(doc, TEMA.soft)
    doc.text("Este menú todavía no tiene alimentos. Añade comidas en «Mi dieta» y vuelve a exportarlo.", M, 58)
    return
  }

  // Tarjetas de totales medios
  let y = 47
  const kTot = media.p * 4 + media.c * 4 + media.g * 9 || 1
  const tarjetas: Array<{ v: string; l: string; s: string; col: RGB }> = [
    { v: num(media.kcal), l: "kcal", s: objetivo ? "referencia " + num(objetivo) : "energía media", col: TEMA.mid },
    { v: num(media.p) + " g", l: "Proteínas", s: num((media.p * 4 / kTot) * 100) + " % de la energía", col: TEMA.prot },
    { v: num(media.c) + " g", l: "Hidratos", s: num((media.c * 4 / kTot) * 100) + " % de la energía", col: TEMA.carb },
    { v: num(media.g) + " g", l: "Grasas", s: num((media.g * 9 / kTot) * 100) + " % de la energía", col: TEMA.fat },
    { v: num(media.fib) + " g", l: "Fibra", s: "referencia 25-30 g", col: TEMA.fibra },
  ]
  const tw = (ancho - 4 * 3) / 5
  tarjetas.forEach((t, i) => {
    const x = M + i * (tw + 3)
    cFill(doc, TEMA.card); cDraw(doc, TEMA.line); doc.setLineWidth(0.25)
    doc.roundedRect(x, y, tw, 19, 2, 2, "FD")
    cFill(doc, t.col)
    doc.roundedRect(x, y, 2.2, 19, 1, 1, "F")
    fuente(doc, 6.5, "bold"); cText(doc, TEMA.soft)
    doc.text(t.l.toUpperCase(), x + 5, y + 5)
    fuente(doc, 13, "bold"); cText(doc, TEMA.ink)
    doc.text(t.v, x + 5, y + 11.5)
    fuente(doc, 6); cText(doc, TEMA.soft)
    doc.text(t.s, x + 5, y + 16)
  })

  // Reparto de macros (anillo) + energía por día (barras)
  y += 23
  const pw = (ancho - 4) / 2, ph = 58
  panel(doc, M, y, pw, ph, "Reparto de la energía")
  const cx = M + 27, cy = y + 33, rO = 19, rI = 11.5
  const segs: Array<[number, RGB]> = [[media.p * 4, TEMA.prot], [media.c * 4, TEMA.carb], [media.g * 9, TEMA.fat]]
  let a = -Math.PI / 2
  for (const [v, col] of segs) {
    const b = a + (v / kTot) * Math.PI * 2
    const pasos = Math.max(2, Math.ceil((b - a) / 0.05))
    const pts: Array<[number, number]> = []
    for (let i = 0; i <= pasos; i++) { const t = a + ((b - a) * i) / pasos; pts.push([cx + rO * Math.cos(t), cy + rO * Math.sin(t)]) }
    for (let i = pasos; i >= 0; i--) { const t = a + ((b - a) * i) / pasos; pts.push([cx + rI * Math.cos(t), cy + rI * Math.sin(t)]) }
    cFill(doc, col)
    poligono(doc, pts)
    a = b
  }
  fuente(doc, 11, "bold"); cText(doc, TEMA.ink)
  doc.text(num(media.kcal), cx, cy + 0.5, { align: "center" })
  fuente(doc, 6); cText(doc, TEMA.soft)
  doc.text("kcal/día", cx, cy + 4, { align: "center" })
  const ley: Array<[string, number, number, RGB]> = [
    ["Proteínas", media.p, media.p * 4, TEMA.prot],
    ["Hidratos", media.c, media.c * 4, TEMA.carb],
    ["Grasas", media.g, media.g * 9, TEMA.fat],
  ]
  ley.forEach(([n, g, k, col], i) => {
    const lx = M + 52, ly = y + 21 + i * 11
    cFill(doc, col); doc.roundedRect(lx, ly - 3, 3.2, 3.2, 0.8, 0.8, "F")
    fuente(doc, 8, "bold"); cText(doc, TEMA.ink)
    doc.text(n, lx + 5, ly)
    fuente(doc, 7); cText(doc, TEMA.soft)
    doc.text(num((k / kTot) * 100) + " %  ·  " + num(g) + " g al día", lx + 5, ly + 4)
  })

  const bx = M + pw + 4
  panel(doc, bx, y, pw, ph, "Energía por día (kcal)")
  const gx = bx + 6, gw = pw - 12, gBase = y + ph - 9, gAlt = ph - 26
  const maxK = Math.max(...porDia.map(d => d.totales.kcal), objetivo ?? 0, 1) * 1.08
  const bw = gw / 7
  for (let d = 0; d < 7; d++) {
    const dia = porDia.find(x => x.dia === d)
    const k = dia?.totales.kcal ?? 0
    const x = gx + d * bw + bw * 0.18, w = bw * 0.64
    fuente(doc, 6.5); cText(doc, TEMA.soft)
    doc.text(DIAS_C[d], x + w / 2, gBase + 4.5, { align: "center" })
    if (k <= 0) { cFill(doc, TEMA.line); doc.rect(x, gBase - 0.6, w, 0.6, "F"); continue }
    const h = (k / maxK) * gAlt
    cFill(doc, NIVEL_COL[semaforoKcal(k, objetivo)])
    doc.roundedRect(x, gBase - h, w, h, 1, 1, "F")
    fuente(doc, 6.5, "bold"); cText(doc, TEMA.ink)
    doc.text(num(k), x + w / 2, gBase - h - 1.3, { align: "center" })
  }
  if (objetivo) {
    const oy = gBase - (objetivo / maxK) * gAlt
    cDraw(doc, TEMA.dark); doc.setLineWidth(0.3); doc.setLineDashPattern([1.2, 1], 0)
    doc.line(gx, oy, gx + gw, oy)
    doc.setLineDashPattern([], 0)
    fuente(doc, 6, "bold"); cText(doc, TEMA.dark)
    doc.text("referencia " + num(objetivo), gx + gw, oy - 1, { align: "right" })
  }
  // Leyenda del semáforo: color + palabra
  let lx = bx + pw - 4
  for (const n of ["rojo", "ambar", "verde"] as Nivel[]) lx -= chip(doc, n, lx, y + 6.2, 5.5) + 1.5

  // Micronutrientes
  y += ph + 4
  const mh = 31
  panel(doc, M, y, ancho, mh, "Micronutrientes: media diaria frente a la referencia orientativa")
  const cw = (ancho - 8) / 3
  MICROS.forEach((m, i) => {
    const x = M + 4 + (i % 3) * cw, yy = y + 13 + Math.floor(i / 3) * 9.5
    const v = media[m.k] as number
    const pct = v / m.ref
    const nivel: Nivel = pct >= 0.8 ? "verde" : pct >= 0.5 ? "ambar" : "rojo"
    fuente(doc, 7, "bold"); cText(doc, TEMA.ink)
    doc.text(m.nombre, x, yy)
    fuente(doc, 6.5); cText(doc, TEMA.soft)
    doc.text(num(v, m.dec) + " de " + num(m.ref, m.ref < 10 ? 1 : 0) + " " + m.u + "  ·  " + num(pct * 100) + " %", x + cw - 6, yy, { align: "right" })
    cFill(doc, TEMA.light); doc.roundedRect(x, yy + 1.5, cw - 6, 2.4, 1.2, 1.2, "F")
    cFill(doc, NIVEL_COL[nivel]); doc.roundedRect(x, yy + 1.5, Math.max(2.4, Math.min(1, pct) * (cw - 6)), 2.4, 1.2, 1.2, "F")
  })

  // Consejos + semáforo de la semana
  y += mh + 4
  const consejos = generarConsejos(modelo)
  const cwid = ancho * 0.66, swid = ancho - cwid - 4
  fuente(doc, 7.5)
  const bloques = consejos.map(t => doc.splitTextToSize(t, cwid - 13) as string[])
  const sup = modelo.suplementos
  const altoC = 10 + bloques.reduce((s, b) => s + b.length * 3.4 + 2.2, 0)
  const altoS = 31 + (objetivo ? 13 : 0) + (sup.length ? 7 + sup.length * 9 : 0) + 2
  const ch = Math.max(altoC, altoS, 36)
  panel(doc, M, y, cwid, ch, "Consejos para mejorar este menú")
  let ty = y + 12
  bloques.forEach((b, i) => {
    cFill(doc, TEMA.mid); doc.circle(M + 6, ty - 1, 2.1, "F")
    fuente(doc, 6.5, "bold"); cText(doc, TEMA.card)
    doc.text(String(i + 1), M + 6, ty - 0.2, { align: "center" })
    fuente(doc, 7.5); cText(doc, TEMA.ink)
    doc.text(b, M + 10.5, ty)
    ty += b.length * 3.4 + 2.2
  })
  const sx = M + cwid + 4
  panel(doc, sx, y, swid, ch, "Semáforo de la semana")
  let sy = y + 12.5
  for (const n of ["verde", "ambar", "rojo"] as Nivel[]) {
    const cuenta = conDatos.filter(d => semaforoKcal(d.totales.kcal, objetivo) === n).length
    fuente(doc, 11, "bold"); cText(doc, NIVEL_COL[n])
    doc.text(String(cuenta), sx + 5, sy + 0.6)
    fuente(doc, 7); cText(doc, TEMA.ink)
    doc.text(cuenta === 1 ? "día" : "días", sx + 10.5, sy)
    chip(doc, n, sx + swid - 4, sy, 6)
    sy += 6.2
  }
  if (objetivo) {
    const o = modelo.opciones
    fuente(doc, 6.5, "bold"); cText(doc, TEMA.dark)
    doc.text("Tu referencia diaria", sx + 5, sy + 3)
    fuente(doc, 6.5); cText(doc, TEMA.soft)
    const partes = [num(objetivo) + " kcal", o.objetivoProt ? "P " + num(o.objetivoProt) + " g" : "", o.objetivoCarb ? "H " + num(o.objetivoCarb) + " g" : "", o.objetivoGrasa ? "G " + num(o.objetivoGrasa) + " g" : ""].filter(Boolean)
    doc.text(doc.splitTextToSize(partes.join("  ·  "), swid - 9), sx + 5, sy + 6.8)
    sy += 13
  }
  if (sup.length) {
    fuente(doc, 6.5, "bold"); cText(doc, TEMA.dark)
    doc.text("Suplementos en este menú", sx + 5, sy + 3)
    sy += 7
    for (const s of sup) {
      fuente(doc, 6.8, "bold"); cText(doc, TEMA.ink)
      doc.text(ajustar(doc, s.nombre, swid - 9), sx + 5, sy)
      fuente(doc, 5.8, "italic"); cText(doc, TEMA.ambar)
      doc.text((doc.splitTextToSize(s.nota, swid - 9) as string[]).slice(0, 2), sx + 5, sy + 2.9)
      sy += 9
    }
  }
}

// ─── Página 2: la semana de un vistazo (apaisada) ─────────────────────────────

function paginaSemana(doc: Doc, modelo: ModeloPdf) {
  cabeceraPagina(doc, "La semana de un vistazo", modelo)
  const W = A4L[0], H = A4L[1]
  const objetivo = objetivoDe(modelo)
  const gap = 2.2, cw = (W - 2 * M - gap * 6) / 7
  const y0 = 18, alto = H - y0 - PIE
  for (let d = 0; d < 7; d++) {
    const dia = modelo.dias.find(x => x.dia === d)
    const x = M + d * (cw + gap)
    cFill(doc, TEMA.card); cDraw(doc, TEMA.line); doc.setLineWidth(0.25)
    doc.roundedRect(x, y0, cw, alto, 2, 2, "FD")
    cFill(doc, TEMA.mid)
    doc.roundedRect(x, y0, cw, 9, 2, 2, "F")
    doc.rect(x, y0 + 5, cw, 4, "F")
    fuente(doc, 8.5, "bold"); cText(doc, TEMA.card)
    doc.text(DIAS_L[d], x + 3, y0 + 6)
    const kcal = dia?.totales.kcal ?? 0
    if (!dia || kcal <= 0) {
      fuente(doc, 7, "italic"); cText(doc, TEMA.soft)
      doc.text("Sin planificar", x + cw / 2, y0 + 22, { align: "center" })
      continue
    }
    fuente(doc, 7.5, "bold")
    doc.text(num(kcal) + " kcal", x + cw - 3, y0 + 6, { align: "right" })
    barraMacros(doc, dia.totales, x, y0 + 9, cw, 1.6)
    let y = y0 + 16.5
    const limite = y0 + alto - 15
    for (const c of dia.comidas) {
      if (c.items.length === 0 || y > limite) continue
      cFill(doc, TEMA.light); doc.roundedRect(x + 2, y - 3.6, cw - 4, 5.2, 1, 1, "F")
      fuente(doc, 7.6, "bold"); cText(doc, TEMA.dark)
      doc.text(c.nombre, x + 3.5, y)
      fuente(doc, 6.6); cText(doc, TEMA.soft)
      doc.text(num(c.totales.kcal) + " kcal", x + cw - 3.5, y, { align: "right" })
      y += 5.4
      for (const it of c.items) {
        if (y > limite) break
        fuente(doc, 7.2); cText(doc, TEMA.ink)
        const ls = (doc.splitTextToSize(it.nombre, cw - 15.5) as string[]).slice(0, 2)
        doc.text(ls, x + 3.5, y)
        fuente(doc, 6.4); cText(doc, TEMA.soft)
        doc.text(num(it.gramos) + " g", x + cw - 3.5, y, { align: "right" })
        y += ls.length * 3.1 + 1
      }
      y += 2.6
    }
    // Pie de la tarjeta: macros del día + semáforo con texto
    const py = y0 + alto - 11
    cDraw(doc, TEMA.line); doc.setLineWidth(0.2); doc.line(x + 2, py, x + cw - 2, py)
    fuente(doc, 6); cText(doc, TEMA.soft)
    doc.text("P " + num(dia.totales.p) + "  ·  H " + num(dia.totales.c) + "  ·  G " + num(dia.totales.g) + " g", x + cw / 2, py + 3.6, { align: "center" })
    const n = semaforoKcal(kcal, objetivo)
    fuente(doc, 6, "bold")
    const wChip = doc.getTextWidth(NIVEL_TXT[n]) + 5.5
    chip(doc, n, x + cw / 2 + wChip / 2, py + 8.3, 6)
  }
  // Leyenda de la barra de macros
  let lx = W - M
  fuente(doc, 6)
  for (const [t, col] of [["Grasas", TEMA.fat], ["Hidratos", TEMA.carb], ["Proteínas", TEMA.prot]] as Array<[string, RGB]>) {
    cText(doc, TEMA.soft)
    const w = doc.getTextWidth(t)
    doc.text(t, lx - w, y0 - 1.3)
    cFill(doc, col); doc.rect(lx - w - 3, y0 - 3.2, 2, 2, "F")
    lx -= w + 6
  }
}

// ─── Detalle por día: tarjetas a dos columnas ─────────────────────────────────

const COLS = [8.5, 9.5, 8, 8.5, 8, 8.5] // g, kcal, P, H, G, fibra
const COLS_TXT = ["g", "kcal", "Prot.", "Hidr.", "Gras.", "Fibra"]
const FILA = 3.55, FILA_COMIDA = 4.4

function altoTarjetaDia(dia: DiaModelo): number {
  const comidas = dia.comidas.filter(c => c.items.length > 0)
  if (comidas.length === 0) return 22
  const filas = comidas.reduce((s, c) => s + c.items.length, 0)
  return 9 + 1.6 + 4.6 + comidas.length * (FILA_COMIDA + 1) + filas * FILA + 6.5
}

function celdas(doc: Doc, vals: string[], xDer: number, y: number) {
  let x = xDer - 1.5
  for (let i = COLS.length - 1; i >= 0; i--) { doc.text(vals[i], x, y, { align: "right" }); x -= COLS[i] }
}

function tarjetaDia(doc: Doc, dia: DiaModelo, x: number, y: number, w: number, objetivo?: number) {
  const h = altoTarjetaDia(dia)
  const wNum = COLS.reduce((a, b) => a + b, 0)
  cFill(doc, TEMA.card); cDraw(doc, TEMA.line); doc.setLineWidth(0.25)
  doc.roundedRect(x, y, w, h, 2, 2, "FD")
  cFill(doc, TEMA.dark)
  doc.roundedRect(x, y, w, 9, 2, 2, "F")
  doc.rect(x, y + 5, w, 4, "F")
  fuente(doc, 9, "bold"); cText(doc, TEMA.card)
  doc.text(DIAS_L[dia.dia] ?? "Día " + (dia.dia + 1), x + 3.5, y + 6.1)
  const comidas = dia.comidas.filter(c => c.items.length > 0)
  if (comidas.length === 0) {
    fuente(doc, 7.5, "italic"); cText(doc, TEMA.soft)
    doc.text("Sin planificar", x + w / 2, y + 16, { align: "center" })
    return
  }
  fuente(doc, 8, "bold")
  doc.text(num(dia.totales.kcal) + " kcal", x + w - 3.5, y + 6.1, { align: "right" })
  barraMacros(doc, dia.totales, x, y + 9, w, 1.6)
  let yy = y + 14
  fuente(doc, 5.8, "bold"); cText(doc, TEMA.soft)
  doc.text("ALIMENTO", x + 3, yy)
  celdas(doc, COLS_TXT, x + w, yy)
  yy += 1.4
  const macros = (n: NutriTotal) => [num(n.p, 1), num(n.c, 1), num(n.g, 1), num(n.fib, 1)]
  for (const c of comidas) {
    yy += 1
    cFill(doc, TEMA.light); doc.rect(x + 0.3, yy, w - 0.6, FILA_COMIDA, "F")
    cFill(doc, TEMA.mid); doc.rect(x + 0.3, yy, 1.1, FILA_COMIDA, "F")
    fuente(doc, 6.6, "bold"); cText(doc, TEMA.dark)
    doc.text(c.nombre, x + 3, yy + 3.1)
    fuente(doc, 6, "bold")
    celdas(doc, ["", num(c.totales.kcal), ...macros(c.totales)], x + w, yy + 3.1)
    yy += FILA_COMIDA
    for (const it of c.items) {
      fuente(doc, 6.3); cText(doc, TEMA.ink)
      doc.text(ajustar(doc, it.noDisponible ? "Alimento no disponible" : it.nombre, w - wNum - 5.5), x + 3, yy + 2.6)
      cText(doc, TEMA.soft)
      const esc = it.gramos / 100, n = it.nutrPor100g
      const vals = it.noDisponible
        ? [num(it.gramos), "-", "-", "-", "-", "-"]
        : [num(it.gramos), num(n.kcal * esc), num(n.p * esc, 1), num(n.c * esc, 1), num(n.g * esc, 1), num(n.fib * esc, 1)]
      celdas(doc, vals, x + w, yy + 2.6)
      yy += FILA
    }
  }
  // Total del día
  yy += 1.2
  cDraw(doc, TEMA.line); doc.setLineWidth(0.2); doc.line(x + 2, yy, x + w - 2, yy)
  fuente(doc, 6.6, "bold"); cText(doc, TEMA.dark)
  doc.text("Total", x + 3, yy + 3.6)
  celdas(doc, ["", num(dia.totales.kcal), ...macros(dia.totales)], x + w, yy + 3.6)
  chip(doc, semaforoKcal(dia.totales.kcal, objetivo), x + 3 + 8 + 21, yy + 3.6, 5.6)
}

type Hueco = { x: number; y: number; w: number }

/** Dibuja las tarjetas de los días. Devuelve la y libre y, si el último día queda solo, el hueco a su derecha. */
function paginasDetalle(doc: Doc, modelo: ModeloPdf): { y: number; hueco?: Hueco } {
  const objetivo = objetivoDe(modelo)
  const gap = 4, w = (A4P[0] - 2 * M - gap) / 2
  const limite = A4P[1] - PIE
  let y = 0
  let hueco: Hueco | undefined
  const nueva = () => { doc.addPage(A4P, "portrait"); cabeceraPagina(doc, "Detalle por día", modelo); y = 18 }
  nueva()
  const dias = [...modelo.dias].sort((a, b) => a.dia - b.dia)
  for (let i = 0; i < dias.length; i += 2) {
    const par = dias.slice(i, i + 2)
    const alto = Math.max(...par.map(altoTarjetaDia))
    if (y + alto > limite) nueva()
    par.forEach((d, k) => tarjetaDia(doc, d, M + k * (w + gap), y, w, objetivo))
    hueco = par.length === 1 ? { x: M + w + gap, y, w } : undefined
    y += alto + gap
  }
  return { y, hueco }
}

// ─── Lista de la compra: tres columnas con casillas ───────────────────────────

function listaCompra(doc: Doc, modelo: ModeloPdf, libre: { y: number; hueco?: Hueco }) {
  if (modelo.listaCompra.length === 0) return
  const LIN = 4.3, CAB = 6.6
  const total = modelo.listaCompra.reduce((s, sec) => s + CAB + sec.items.length * LIN + 2, 0)
  const limite = A4P[1] - PIE
  let x0 = M, ancho = A4P[0] - 2 * M, nCols = 3
  let y0: number
  const titulo = (x: number, y: number, w: number) => {
    fuente(doc, 10, "bold"); cText(doc, TEMA.dark)
    doc.text("Lista de la compra de la semana", x, y + 3.5)
    cDraw(doc, TEMA.mid); doc.setLineWidth(0.5); doc.line(x, y + 5.2, x + w, y + 5.2)
  }
  const colsHueco = libre.hueco
    ? [1, 2].find(n => libre.hueco!.y + 12 + (n === 1 ? total : total / n + CAB + 2 * LIN) <= limite)
    : undefined
  if (libre.hueco && colsHueco) {
    // Cabe junto al último día: se aprovecha ese hueco en vez de abrir otra página
    x0 = libre.hueco.x; ancho = libre.hueco.w; nCols = colsHueco
    titulo(x0, libre.hueco.y + 1, ancho)
    y0 = libre.hueco.y + 11
  } else if (libre.y + 11 + total / 3 + CAB + LIN <= limite) {
    titulo(M, libre.y + 2, ancho)
    y0 = libre.y + 12
  } else {
    doc.addPage(A4P, "portrait")
    cabeceraPagina(doc, "Lista de la compra de la semana", modelo)
    y0 = 20
  }
  const gap = nCols === 2 ? 4 : 5, cw = (ancho - gap * (nCols - 1)) / nCols
  const altoCol = nCols === 1 ? total + 10 : total / nCols + CAB + LIN
  const ult = nCols - 1
  let col = 0, y = y0
  const fin = y0 + altoCol
  for (const sec of modelo.listaCompra) {
    if (col < ult && y > y0 && y + CAB + Math.min(2, sec.items.length) * LIN > fin) { col++; y = y0 }
    const x = x0 + col * (cw + gap)
    cFill(doc, TEMA.light); doc.roundedRect(x, y, cw, 5, 1.2, 1.2, "F")
    cFill(doc, TEMA.mid); doc.roundedRect(x, y, 1.4, 5, 0.7, 0.7, "F")
    fuente(doc, 7, "bold"); cText(doc, TEMA.dark)
    doc.text(sec.seccion, x + 3.2, y + 3.5)
    y += CAB
    for (const it of sec.items) {
      if (col < ult && y + LIN > fin + LIN) { col++; y = y0 }
      const xi = x0 + col * (cw + gap)
      cDraw(doc, TEMA.mid); doc.setLineWidth(0.3)
      doc.roundedRect(xi + 0.8, y, 2.6, 2.6, 0.5, 0.5, "S")
      fuente(doc, 6.8); cText(doc, TEMA.soft)
      const cant = it.gramosTotal >= 1000 ? num(it.gramosTotal / 1000, 1) + " kg" : num(it.gramosTotal) + " g"
      doc.text(cant, xi + cw - 0.5, y + 2.2, { align: "right" })
      cText(doc, TEMA.ink)
      doc.text(ajustar(doc, it.nombre, cw - 6 - doc.getTextWidth(cant) - 2), xi + 5, y + 2.2)
      y += LIN
    }
    y += 2
  }
}

// ─── Entrada ──────────────────────────────────────────────────────────────────

export async function dibujarPdf(modelo: ModeloPdf): Promise<Uint8Array> {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })

  paginaResumen(doc, modelo)

  const hayDatos = modelo.dias.some(d => d.totales.kcal > 0)
  if (hayDatos) {
    doc.addPage(A4L, "landscape")
    paginaSemana(doc, modelo)
    listaCompra(doc, modelo, paginasDetalle(doc, modelo))
  }

  pies(doc)
  return new Uint8Array(doc.output("arraybuffer") as ArrayBuffer)
}
