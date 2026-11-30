import { TEMA, type RGB } from "./tema"
import type { ModeloPdf, DiaModelo } from "./modelo"

// ─── Constantes de layout ─────────────────────────────────────────────────────

const M = 14                                     // margen mm
const A4P: [number, number] = [210, 297]         // portrait
const A4L: [number, number] = [297, 210]         // landscape

const DIAS_L = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
const DIAS_C = ["Lun",   "Mar",    "Mié",        "Jue",    "Vie",     "Sáb",    "Dom"]
const DISC = "Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista."

// Referencias dietéticas diarias orientativas (adultos)
const DRI = { fe: 14, ca: 1000, mg: 350, vc: 90, vd: 15, b12: 2.4 } as const

// Columnas de la tabla detalle (ancho total = 182 = 210 - 2*14)
const DET_COLS = [
  { label: "Alimento",    w: 72 },
  { label: "g",           w: 17 },
  { label: "kcal",        w: 22 },
  { label: "Prot.",       w: 18 },
  { label: "HC",          w: 18 },
  { label: "Grasas",      w: 18 },
  { label: "Fibra",       w: 14 },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = any

/** Trunca sin eliminar tildes ni ñ */
function trunc(s: string, max: number): string {
  return s.length > max ? s.slice(0, max - 2) + ".." : s
}

function cFill(doc: Doc, rgb: RGB) { doc.setFillColor(rgb[0], rgb[1], rgb[2]) }
function cDraw(doc: Doc, rgb: RGB) { doc.setDrawColor(rgb[0], rgb[1], rgb[2]) }
function cText(doc: Doc, rgb: RGB) { doc.setTextColor(rgb[0], rgb[1], rgb[2]) }

function divider(doc: Doc, y: number) {
  const W = doc.internal.pageSize.getWidth()
  cDraw(doc, TEMA.line)
  doc.setLineWidth(0.2)
  doc.line(M, y, W - M, y)
}

function semaforoKcal(kcal: number, objetivo?: number): "verde" | "ambar" | "rojo" {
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

function semaforoTexto(nivel: "verde" | "ambar" | "rojo"): string {
  if (nivel === "verde") return "Adecuado"
  if (nivel === "ambar") return "Revisar"
  return "Fuera de rango"
}

function semaforoColor(nivel: "verde" | "ambar" | "rojo"): RGB {
  if (nivel === "verde") return TEMA.verde
  if (nivel === "ambar") return TEMA.ambar
  return TEMA.rojo
}

// ─── Pie de página ────────────────────────────────────────────────────────────

function _footer(doc: Doc) {
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const y = H - 11
  cDraw(doc, TEMA.line)
  doc.setLineWidth(0.2)
  doc.line(M, y, W - M, y)
  doc.setFont("helvetica", "italic")
  doc.setFontSize(6.5)
  cText(doc, TEMA.soft)
  doc.text(DISC, M, y + 3.5)
}

function _addPageNumbers(doc: Doc) {
  const total = doc.internal.getNumberOfPages()
  const fecha = new Date().toLocaleDateString("es-ES", {
    day: "2-digit", month: "short", year: "numeric",
  })
  for (let i = 1; i <= total; i++) {
    doc.setPage(i)
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    doc.setFont("helvetica", "normal")
    doc.setFontSize(6.5)
    cText(doc, TEMA.soft)
    doc.text("Generado con NutriTSEAS · " + fecha, M, H - 2.5)
    doc.text("Página " + i + " de " + total, W - M, H - 2.5, { align: "right" })
  }
}

// ─── 1. Portada ───────────────────────────────────────────────────────────────

function _portada(doc: Doc, modelo: ModeloPdf) {
  const W = 210
  const contentW = W - M * 2

  // Banda cabecera oscura
  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 54, "F")
  cFill(doc, TEMA.mid)
  doc.rect(0, 51, W, 4, "F")

  doc.setFont("helvetica", "bold")
  doc.setFontSize(11)
  doc.setTextColor(255, 255, 255)
  doc.text("NutriTSEAS", M, 13)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.setTextColor(210, 190, 230)
  doc.text("TSEAS · Colegio El Ope", M, 21)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(16)
  doc.setTextColor(255, 255, 255)
  const titleLines: string[] = (doc.splitTextToSize(modelo.nombreMenu, contentW) as string[]).slice(0, 3)
  const titleStartY = 29
  const titleLineH = 6.5
  doc.text(titleLines, M, titleStartY)

  if (!modelo.opciones.paraCompartir && modelo.alumnoNombre) {
    const lastTitleY = titleStartY + (titleLines.length - 1) * titleLineH
    const alumnoY = Math.min(50, Math.max(46, lastTitleY + 7))
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(220, 205, 235)
    doc.text(modelo.alumnoNombre, M, alumnoY)
  }

  let y = 62

  // Fecha de generación
  const fecha = new Date().toLocaleDateString("es-ES", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  })
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  cText(doc, TEMA.soft)
  const fechaStr = fecha.charAt(0).toUpperCase() + fecha.slice(1)
  doc.text(fechaStr, M, y)
  y += 6

  const nd = modelo.dias.length
  doc.text(nd + " día" + (nd === 1 ? "" : "s") + " con datos", M, y)
  y += 12

  divider(doc, y)
  y += 10

  // Recuadro resumen diario medio
  const { media } = modelo.resumenSemanal
  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  cText(doc, TEMA.dark)
  doc.text("Totales medios del día", M, y)
  y += 8

  // Fondo del recuadro
  cFill(doc, TEMA.bg)
  cDraw(doc, TEMA.line)
  doc.setLineWidth(0.3)
  doc.rect(M, y, contentW, 28, "FD")
  doc.setLineWidth(0.1)

  // Banda superior de color
  cFill(doc, TEMA.mid)
  doc.rect(M, y, contentW, 2.5, "F")

  const stats = [
    { l: "kcal",     v: Math.round(media.kcal) + "",   col: TEMA.mid },
    { l: "Proteína", v: media.p.toFixed(1) + " g",     col: TEMA.prot },
    { l: "Hidratos", v: media.c.toFixed(1) + " g",     col: TEMA.carb },
    { l: "Grasas",   v: media.g.toFixed(1) + " g",     col: TEMA.fat },
    { l: "Fibra",    v: media.fib.toFixed(1) + " g",   col: TEMA.verde },
  ]
  const colW = contentW / stats.length

  for (let i = 0; i < stats.length; i++) {
    const sx = M + i * colW + colW / 2

    doc.setFont("helvetica", "bold")
    doc.setFontSize(13)
    cText(doc, stats[i].col)
    doc.text(stats[i].v, sx, y + 15, { align: "center" })

    doc.setFont("helvetica", "normal")
    doc.setFontSize(7)
    cText(doc, TEMA.soft)
    doc.text(stats[i].l, sx, y + 23, { align: "center" })

    if (i < stats.length - 1) {
      cDraw(doc, TEMA.line)
      doc.setLineWidth(0.1)
      doc.line(M + (i + 1) * colW, y + 2.5, M + (i + 1) * colW, y + 28)
    }
  }

  _footer(doc)
}

// ─── 2. Vista semanal (landscape, siempre 7 días) ─────────────────────────────

function _vistaSemanal(doc: Doc, modelo: ModeloPdf) {
  const W = doc.internal.pageSize.getWidth()   // 297
  const H = doc.internal.pageSize.getHeight()  // 210
  const contentW = W - M * 2

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 18, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(13)
  doc.setTextColor(255, 255, 255)
  doc.text("Vista semanal", M, 12)

  const diasMap = new Map<number, (typeof modelo.dias)[0]>()
  for (const d of modelo.dias) diasMap.set(d.dia, d)

  // Recopilar comidas únicas en orden
  const comidasOrden: string[] = []
  const comidasVistas = new Set<string>()
  for (const d of modelo.dias) {
    for (const c of d.comidas) {
      if (!comidasVistas.has(c.nombre)) {
        comidasOrden.push(c.nombre)
        comidasVistas.add(c.nombre)
      }
    }
  }
  if (comidasOrden.length === 0) { _footer(doc); return }

  const colLabel = 28
  const colDia = (contentW - colLabel) / 7
  const tableY = 22
  const availH = H - tableY - 18
  const nRows = comidasOrden.length + 1  // filas de comida + footer kcal
  const rowH = Math.min(26, Math.max(10, Math.floor(availH / nRows)))

  // Cabecera de días
  cFill(doc, TEMA.mid)
  doc.rect(M, tableY, contentW, 7, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(7.5)
  doc.setTextColor(255, 255, 255)
  doc.text("Comida", M + 2, tableY + 5)
  for (let di = 0; di < 7; di++) {
    const x = M + colLabel + di * colDia
    doc.text(DIAS_C[di], x + colDia / 2, tableY + 5, { align: "center" })
  }

  const startRow = tableY + 7

  for (let ri = 0; ri < comidasOrden.length; ri++) {
    const comidaNombre = comidasOrden[ri]
    const ry = startRow + ri * rowH

    if (ri % 2 === 1) {
      cFill(doc, [245, 240, 248] as RGB)
      doc.rect(M, ry, contentW, rowH, "F")
    }

    doc.setFont("helvetica", "bold")
    doc.setFontSize(7)
    cText(doc, TEMA.dark)
    doc.text(trunc(comidaNombre, 15), M + 2, ry + 5)

    for (let di = 0; di < 7; di++) {
      const diaModelo = diasMap.get(di)
      const cx = M + colLabel + di * colDia

      if (!diaModelo) {
        doc.setFont("helvetica", "italic")
        doc.setFontSize(7)
        cText(doc, TEMA.soft)
        doc.text("Sin planif.", cx + 1, ry + 6)
        continue
      }

      const comida = diaModelo.comidas.find(c => c.nombre === comidaNombre)
      if (!comida || comida.items.length === 0) {
        doc.setFontSize(6)
        cText(doc, [200, 195, 205] as RGB)
        doc.text("—", cx + colDia / 2, ry + 6, { align: "center" })
        continue
      }

      const itemLineH = 3.5
      const maxItems = Math.max(1, Math.floor((rowH - 9) / itemLineH))
      const toShow = comida.items.slice(0, maxItems)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7)
      cText(doc, TEMA.ink)
      let ly = ry + 5
      for (const item of toShow) {
        doc.text(trunc(item.nombre, Math.floor(colDia / 1.65)), cx + 1, ly)
        ly += itemLineH
      }
      if (comida.items.length > maxItems) {
        cText(doc, TEMA.soft)
        doc.setFontSize(6)
        doc.text("+" + (comida.items.length - maxItems) + " más", cx + 1, ly)
      }

      // kcal de la comida al pie de la celda
      doc.setFont("helvetica", "bold")
      doc.setFontSize(7)
      cText(doc, TEMA.mid)
      doc.text(Math.round(comida.totales.kcal) + " kcal", cx + 1, ry + rowH - 2)
    }

    cDraw(doc, TEMA.line)
    doc.setLineWidth(0.1)
    doc.line(M, ry + rowH, M + contentW, ry + rowH)
  }

  // Fila kcal/día con semáforo
  const kcalRowY = startRow + comidasOrden.length * rowH
  cFill(doc, [235, 225, 245] as RGB)
  doc.rect(M, kcalRowY, contentW, 7, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(7)
  cText(doc, TEMA.dark)
  doc.text("kcal/día", M + 2, kcalRowY + 5)

  for (let di = 0; di < 7; di++) {
    const diaModelo = diasMap.get(di)
    const cx = M + colLabel + di * colDia
    if (!diaModelo) {
      doc.setFont("helvetica", "italic")
      doc.setFontSize(6)
      cText(doc, TEMA.soft)
      doc.text("—", cx + colDia / 2, kcalRowY + 5, { align: "center" })
      continue
    }
    const kcal = diaModelo.totales.kcal
    const nivel = semaforoKcal(kcal, modelo.opciones.objetivoKcal)
    cFill(doc, semaforoColor(nivel))
    doc.circle(cx + 3, kcalRowY + 3.5, 1.5, "F")
    cText(doc, TEMA.dark)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(7)
    doc.text(Math.round(kcal) + "", cx + 6, kcalRowY + 5)
  }

  // Marco exterior y líneas verticales de la tabla
  const tableH = 7 + comidasOrden.length * rowH + 7
  cDraw(doc, TEMA.line)
  doc.setLineWidth(0.3)
  doc.rect(M, tableY, contentW, tableH)
  doc.setLineWidth(0.1)
  doc.line(M + colLabel, tableY, M + colLabel, tableY + tableH)
  for (let di = 1; di < 7; di++) {
    const x = M + colLabel + di * colDia
    doc.line(x, tableY, x, tableY + tableH)
  }

  _footer(doc)
}

// ─── 3. Detalle por día ───────────────────────────────────────────────────────

function _detTableHeader(doc: Doc, y: number) {
  const W = 210
  const contentW = W - M * 2
  cFill(doc, TEMA.mid)
  doc.rect(M, y, contentW, 7, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(7.5)
  doc.setTextColor(255, 255, 255)
  let xc = M
  for (const col of DET_COLS) {
    if (col.label === "Alimento") {
      doc.text(col.label, xc + 2, y + 5)
    } else {
      doc.text(col.label, xc + col.w, y + 5, { align: "right" })
    }
    xc += col.w
  }
}

function _detalleDia(doc: Doc, dia: DiaModelo, objetivoKcal?: number) {
  const W = 210
  const contentW = W - M * 2
  const H = 297
  const BOTTOM = H - 15

  // Cabecera del día
  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 20, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text(DIAS_L[dia.dia] ?? ("Día " + (dia.dia + 1)), M, 13)

  let y = 24
  _detTableHeader(doc, y)
  y += 11   // 7mm cabecera + 4mm padding para primer item

  for (const comida of dia.comidas) {
    if (comida.items.length === 0) continue

    if (y > BOTTOM - 10) {
      _footer(doc)
      doc.addPage(A4P)
      y = 14
      _detTableHeader(doc, y)
      y += 11
    }

    // Barra de nombre de la comida
    cFill(doc, [235, 225, 245] as RGB)
    doc.rect(M, y, contentW, 7, "F")
    cFill(doc, TEMA.mid)
    doc.rect(M, y, 3.5, 7, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8.5)
    cText(doc, TEMA.dark)
    doc.text(comida.nombre, M + 6, y + 5)
    y += 11   // FIX: 7mm barra + 4mm padding → texto a 4mm del borde inferior de la barra

    for (let ri = 0; ri < comida.items.length; ri++) {
      const item = comida.items[ri]
      if (y > BOTTOM - 6) {
        _footer(doc)
        doc.addPage(A4P)
        y = 14
        _detTableHeader(doc, y)
        y += 11
      }

      // Fondo alternado
      if (ri % 2 === 1) {
        cFill(doc, TEMA.bg)
        doc.rect(M, y - 4, contentW, 5.5, "F")
      }

      const f = item.gramos / 100
      const n = item.nutrPor100g
      const kcal = item.noDisponible ? 0 : n.kcal * f
      const p    = item.noDisponible ? 0 : n.p * f
      const c    = item.noDisponible ? 0 : n.c * f
      const g    = item.noDisponible ? 0 : n.g * f
      const fib  = item.noDisponible ? 0 : n.fib * f

      doc.setFont("helvetica", "normal")
      doc.setFontSize(8.5)
      cText(doc, item.noDisponible ? TEMA.soft : TEMA.ink)
      doc.text(trunc(item.nombre, 42), M + 2, y)

      if (!item.noDisponible) {
        let xc = M + DET_COLS[0].w
        doc.setFontSize(8)
        cText(doc, TEMA.soft)
        // g
        doc.text(item.gramos + "", xc + DET_COLS[1].w, y, { align: "right" })
        xc += DET_COLS[1].w
        // kcal
        cText(doc, TEMA.ink)
        doc.text(Math.round(kcal) + "", xc + DET_COLS[2].w, y, { align: "right" })
        xc += DET_COLS[2].w
        // macros
        cText(doc, TEMA.soft)
        doc.text(p.toFixed(1),   xc + DET_COLS[3].w, y, { align: "right" })
        xc += DET_COLS[3].w
        doc.text(c.toFixed(1),   xc + DET_COLS[4].w, y, { align: "right" })
        xc += DET_COLS[4].w
        doc.text(g.toFixed(1),   xc + DET_COLS[5].w, y, { align: "right" })
        xc += DET_COLS[5].w
        doc.text(fib.toFixed(1), xc + DET_COLS[6].w, y, { align: "right" })
      }
      y += 5.5
    }

    // Subtotal de comida
    if (y > BOTTOM - 10) {
      _footer(doc)
      doc.addPage(A4P)
      y = 14
    }
    const t = comida.totales
    cFill(doc, [245, 240, 248] as RGB)
    doc.rect(M, y - 4, contentW, 7, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8)
    cText(doc, TEMA.dark)
    doc.text("Subtotal:", M + 3, y)

    let xc = M + DET_COLS[0].w + DET_COLS[1].w
    cText(doc, TEMA.mid)
    doc.text(Math.round(t.kcal) + "", xc + DET_COLS[2].w, y, { align: "right" })
    xc += DET_COLS[2].w
    cText(doc, TEMA.soft)
    doc.text(t.p.toFixed(1),   xc + DET_COLS[3].w, y, { align: "right" })
    xc += DET_COLS[3].w
    doc.text(t.c.toFixed(1),   xc + DET_COLS[4].w, y, { align: "right" })
    xc += DET_COLS[4].w
    doc.text(t.g.toFixed(1),   xc + DET_COLS[5].w, y, { align: "right" })
    xc += DET_COLS[5].w
    doc.text(t.fib.toFixed(1), xc + DET_COLS[6].w, y, { align: "right" })
    y += 10
  }

  // Total del día con semáforo
  if (y < BOTTOM - 8) {
    divider(doc, y)
    y += 8
    const t = dia.totales
    const nivel = semaforoKcal(t.kcal, objetivoKcal)
    const col = semaforoColor(nivel)

    cFill(doc, col)
    doc.circle(M + 4.5, y, 3.5, "F")

    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    cText(doc, TEMA.dark)
    doc.text("Total del día: " + Math.round(t.kcal) + " kcal", M + 11, y + 1.5)

    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)
    cText(doc, col)
    doc.text(semaforoTexto(nivel), M + 85, y + 1.5)

    y += 8
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    cText(doc, TEMA.soft)
    doc.text(
      "P: " + t.p.toFixed(1) + " g   HC: " + t.c.toFixed(1) + " g   G: " + t.g.toFixed(1) + " g   Fibra: " + t.fib.toFixed(1) + " g",
      M + 11, y,
    )
  }

  _footer(doc)
}

// ─── 4. Resumen semanal ───────────────────────────────────────────────────────

type MicroLike = { p: number; fib: number; vc: number; vd: number; ca: number; b12: number }

function _generarConsejos(modelo: ModeloPdf): string[] {
  const { porDia, media } = modelo.resumenSemanal
  const objetivo = modelo.opciones.objetivoKcal
  const c: string[] = []

  // Semáforo real de kcal por día
  const diasConDatos = porDia.filter(d => d.totales.kcal > 0)
  if (diasConDatos.length > 0) {
    const diasAmbar = diasConDatos.filter(d => semaforoKcal(d.totales.kcal, objetivo) === "ambar")
    const diasRojo  = diasConDatos.filter(d => semaforoKcal(d.totales.kcal, objetivo) === "rojo")
    if (diasRojo.length > 0) {
      const nombres = diasRojo.map(d => DIAS_C[d.dia] ?? ("Día " + (d.dia + 1))).join(", ")
      c.push("Los días " + nombres + " están fuera del rango calórico (rojo). Una ingesta muy alejada del objetivo afecta el rendimiento y la recuperación; revisa cantidades y grupos de alimentos.")
    } else if (diasAmbar.length > 0) {
      const nombres = diasAmbar.map(d => DIAS_C[d.dia] ?? ("Día " + (d.dia + 1))).join(", ")
      c.push("Los días " + nombres + " están en zona de revisión calórica (ámbar). Ajusta ligeramente las raciones para acercarte al objetivo diario.")
    }
  }

  if (media.p < 60) c.push("La proteína media es baja (< 60 g/día). Incluye más huevos, legumbres, carne magra o pescado.")
  if (media.fib < 20) c.push("La fibra está por debajo de 25 g/día. Suma más frutas, verduras y cereales integrales.")
  if (media.vc < 45) c.push("La vitamina C es baja. Añade fruta fresca a diario: cítricos, kiwi o fresas.")
  if (media.vd < 7) c.push("La vitamina D es insuficiente. Considera exposición solar moderada o consulta un suplemento con tu médico.")
  if (media.ca < 600) c.push("El calcio está bajo (< 600 mg/día). Incorpora lácteos, almendras o verduras de hoja verde como el brócoli.")
  if (media.b12 < 1.0) c.push("La vitamina B12 es baja. Asegura una ingesta regular de carne, pescado, huevos o lácteos.")
  if (c.length === 0) c.push("El perfil nutricional medio del menú está equilibrado. ¡Mantén la variedad y la constancia!")
  if (c.length < 3) c.push("Recuerda hidratarte bien: 1,5–2 litros de agua al día según actividad y temperatura.")
  return c.slice(0, 5)
}

function _resumenSemanal(doc: Doc, modelo: ModeloPdf) {
  const W = 210
  const contentW = W - M * 2
  const H = 297
  const BOTTOM = H - 15

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 20, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text("Resumen semanal", M, 13)

  let y = 28

  // ── Tabla por días ──────────────────────────────────────────────────────────
  const cols = [
    { label: "Día",         w: 22 },
    { label: "kcal",        w: 24 },
    { label: "Prot. (g)",   w: 26 },
    { label: "HC (g)",      w: 24 },
    { label: "Grasas (g)",  w: 28 },
    { label: "Fibra (g)",   w: 24 },
  ]
  const tableW = cols.reduce((s, c) => s + c.w, 0)

  cFill(doc, TEMA.mid)
  doc.rect(M, y, tableW, 7, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8)
  doc.setTextColor(255, 255, 255)
  let xc = M
  for (const col of cols) {
    if (col.label === "Día") {
      doc.text(col.label, xc + 2, y + 5)
    } else {
      doc.text(col.label, xc + col.w, y + 5, { align: "right" })
    }
    xc += col.w
  }
  y += 7

  const { porDia, media } = modelo.resumenSemanal

  for (let di = 0; di < 7; di++) {
    const datos = porDia.find(d => d.dia === di)
    if (di % 2 === 1) {
      cFill(doc, [248, 243, 251] as RGB)
    } else {
      cFill(doc, TEMA.card)
    }
    doc.rect(M, y, tableW, 7, "F")

    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)

    if (!datos) {
      cText(doc, TEMA.soft)
      doc.text(DIAS_C[di], M + 2, y + 5)
      doc.setFont("helvetica", "italic")
      doc.setFontSize(7.5)
      doc.text("Sin planificar", M + 24, y + 5)
    } else {
      const t = datos.totales
      const nivel = semaforoKcal(t.kcal, modelo.opciones.objetivoKcal)
      cFill(doc, semaforoColor(nivel))
      doc.circle(M + 2.5, y + 3.5, 1.5, "F")
      cText(doc, TEMA.ink)
      doc.text(DIAS_C[di], M + 6, y + 5)

      xc = M + cols[0].w
      const vals = [
        Math.round(t.kcal) + "",
        t.p.toFixed(1),
        t.c.toFixed(1),
        t.g.toFixed(1),
        t.fib.toFixed(1),
      ]
      for (let ci = 1; ci < cols.length; ci++) {
        if (ci === 1) cText(doc, TEMA.mid)
        else cText(doc, TEMA.ink)
        doc.text(vals[ci - 1], xc + cols[ci].w, y + 5, { align: "right" })
        xc += cols[ci].w
      }
    }

    cDraw(doc, TEMA.line)
    doc.setLineWidth(0.1)
    doc.line(M, y + 7, M + tableW, y + 7)
    y += 7
  }

  // Fila media
  cFill(doc, [235, 225, 245] as RGB)
  doc.rect(M, y, tableW, 8, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8.5)
  cText(doc, TEMA.dark)
  doc.text("Media/día", M + 2, y + 5.5)
  xc = M + cols[0].w
  const mediaVals = [
    Math.round(media.kcal) + "",
    media.p.toFixed(1),
    media.c.toFixed(1),
    media.g.toFixed(1),
    media.fib.toFixed(1),
  ]
  for (let ci = 1; ci < cols.length; ci++) {
    doc.text(mediaVals[ci - 1], xc + cols[ci].w, y + 5.5, { align: "right" })
    xc += cols[ci].w
  }
  y += 12

  // ── Distribución de macros (barra apilada vectorial) ────────────────────────
  if (y < BOTTOM - 40) {
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    cText(doc, TEMA.dark)
    doc.text("Distribución de macros (media diaria)", M, y)
    y += 7

    const kcalP  = media.p * 4
    const kcalHC = media.c * 4
    const kcalG  = media.g * 9
    const totalMacro = kcalP + kcalHC + kcalG || 1
    const pctP  = kcalP  / totalMacro
    const pctHC = kcalHC / totalMacro
    const pctG  = kcalG  / totalMacro

    const barW = contentW
    const barH = 10

    let bx = M
    cFill(doc, TEMA.prot)
    doc.rect(bx, y, barW * pctP,  barH, "F")
    bx += barW * pctP
    cFill(doc, TEMA.carb)
    doc.rect(bx, y, barW * pctHC, barH, "F")
    bx += barW * pctHC
    cFill(doc, TEMA.fat)
    doc.rect(bx, y, barW * pctG,  barH, "F")

    y += barH + 4

    const legs = [
      { l: "Proteínas " + (pctP  * 100).toFixed(0) + "%  (" + media.p.toFixed(1) + " g)", col: TEMA.prot },
      { l: "Hidratos "  + (pctHC * 100).toFixed(0) + "%  (" + media.c.toFixed(1) + " g)", col: TEMA.carb },
      { l: "Grasas "    + (pctG  * 100).toFixed(0) + "%  (" + media.g.toFixed(1) + " g)", col: TEMA.fat },
    ]
    let lx = M
    const legColW = contentW / 3
    for (const leg of legs) {
      cFill(doc, leg.col)
      doc.rect(lx, y - 1, 5, 4, "F")
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      cText(doc, TEMA.ink)
      doc.text(leg.l, lx + 7, y + 2)
      lx += legColW
    }
    y += 10
  }

  // ── Micronutrientes vs referencia (2 columnas) ──────────────────────────────
  if (y < BOTTOM - 60) {
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    cText(doc, TEMA.dark)
    doc.text("Micronutrientes (media diaria vs. referencia orientativa)", M, y)
    y += 7

    const micros = [
      { label: "Hierro",       val: media.fe,   dri: DRI.fe,  unit: "mg", inverted: false },
      { label: "Vitamina C",   val: media.vc,   dri: DRI.vc,  unit: "mg", inverted: false },
      { label: "Calcio",       val: media.ca,   dri: DRI.ca,  unit: "mg", inverted: false },
      { label: "Vitamina D",   val: media.vd,   dri: DRI.vd,  unit: "μg", inverted: false },
      { label: "Magnesio",     val: media.mg,   dri: DRI.mg,  unit: "mg", inverted: false },
      { label: "Vitamina B12", val: media.b12,  dri: DRI.b12, unit: "μg", inverted: false },
    ]

    const colHalf = (contentW - 6) / 2   // 88mm per column
    const lW = 30                          // label
    const bW = 32                          // bar
    // val = colHalf - lW - bW = 88 - 30 - 32 = 26mm

    const nRows = Math.ceil(micros.length / 2)
    for (let mi = 0; mi < micros.length; mi++) {
      const isRight = mi % 2 === 1
      const mx = M + (isRight ? colHalf + 6 : 0)
      const my = y + Math.floor(mi / 2) * 9

      const { label, val, dri, unit } = micros[mi]
      const pct = Math.min(1, val / dri)
      const nivel: "verde" | "ambar" | "rojo" = pct >= 0.7 ? "verde" : pct >= 0.4 ? "ambar" : "rojo"
      const barCol = semaforoColor(nivel)

      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.5)
      cText(doc, TEMA.ink)
      doc.text(trunc(label, 18), mx, my + 4)

      cFill(doc, TEMA.line)
      doc.rect(mx + lW, my, bW, 5, "F")
      cFill(doc, barCol)
      doc.rect(mx + lW, my, bW * pct, 5, "F")

      cText(doc, TEMA.soft)
      doc.setFontSize(7)
      doc.text(val.toFixed(1) + " / " + dri + " " + unit, mx + lW + bW + 2, my + 4)
    }
    y += nRows * 9 + 8
  }

  // Objetivo personalizado (si se incluyó)
  if (modelo.opciones.incluirObjetivoMacros && modelo.opciones.objetivoKcal && y < BOTTOM - 20) {
    divider(doc, y)
    y += 7
    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    cText(doc, TEMA.dark)
    doc.text("Objetivo diario configurado:", M, y)
    y += 6
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    cText(doc, TEMA.ink)
    const { objetivoKcal: ok, objetivoProt: op, objetivoCarb: oc, objetivoGrasa: og } = modelo.opciones
    const partes = [
      ok ? ok + " kcal" : "",
      op ? "Prot.: " + op + " g" : "",
      oc ? "HC: " + oc + " g" : "",
      og ? "Grasas: " + og + " g" : "",
    ].filter(Boolean)
    doc.text(partes.join("   ·   "), M, y)
    y += 10
  }

  // ── Consejos ────────────────────────────────────────────────────────────────
  if (y < BOTTOM - 30) {
    divider(doc, y)
    y += 8
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    cText(doc, TEMA.dark)
    doc.text("Consejos", M, y)
    y += 7

    const consejos = _generarConsejos(modelo)
    for (const consejo of consejos) {
      if (y > BOTTOM - 12) break
      cFill(doc, TEMA.mid)
      doc.circle(M + 2.5, y - 1, 1.5, "F")
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8.5)
      cText(doc, TEMA.ink)
      const lines: string[] = doc.splitTextToSize(consejo, contentW - 8) as string[]
      doc.text(lines, M + 6, y)
      y += lines.length * 5 + 3
    }
  }

  // ── Suplementos ─────────────────────────────────────────────────────────────
  if (modelo.suplementos.length > 0 && y < BOTTOM - 10) {
    divider(doc, y)
    y += 8
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    cText(doc, TEMA.dark)
    doc.text("Suplementos en este menú", M, y)
    y += 7

    for (const sup of modelo.suplementos) {
      if (y > BOTTOM - 10) break
      doc.setFont("helvetica", "bold")
      doc.setFontSize(8.5)
      cText(doc, TEMA.ink)
      doc.text("• " + sup.nombre, M + 2, y)
      doc.setFont("helvetica", "italic")
      doc.setFontSize(8)
      cText(doc, TEMA.ambar)
      doc.text(sup.nota, M + 2, y + 5)
      y += 13
    }
  }

  _footer(doc)
}

// ─── 5. Lista de la compra (dos columnas) ─────────────────────────────────────

function _listaCompra(doc: Doc, modelo: ModeloPdf) {
  const W = 210
  const contentW = W - M * 2
  const H = 297
  const BOTTOM = H - 15
  const colW = (contentW - 6) / 2   // dos columnas con 6mm de separación entre ellas

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 20, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text("Lista de la compra", M, 13)

  let y = 28

  for (const { seccion, items } of modelo.listaCompra) {
    if (y > BOTTOM - 14) {
      _footer(doc)
      doc.addPage(A4P)
      y = 20
    }

    cFill(doc, TEMA.mid)
    doc.rect(M, y, contentW, 7, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8.5)
    doc.setTextColor(255, 255, 255)
    doc.text(seccion, M + 3, y + 5)
    y += 11   // 7mm barra + 4mm padding → checkbox no queda tapado

    const col1 = items.filter((_, i) => i % 2 === 0)
    const col2 = items.filter((_, i) => i % 2 === 1)

    for (let ri = 0; ri < col1.length; ri++) {
      if (y > BOTTOM - 6) {
        _footer(doc)
        doc.addPage(A4P)
        y = 20
      }

      const rowH = 5.5

      // Columna izquierda
      const item1 = col1[ri]
      cDraw(doc, TEMA.mid)
      doc.setLineWidth(0.3)
      doc.rect(M + 1, y - 3.5, 3.5, 3.5)
      doc.setLineWidth(0.1)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8.5)
      cText(doc, TEMA.ink)
      doc.text(trunc(item1.nombre, 24), M + 7, y)
      cText(doc, TEMA.soft)
      doc.setFontSize(8)
      doc.text(Math.round(item1.gramosTotal) + " g", M + colW, y, { align: "right" })

      // Columna derecha (si existe)
      const item2 = col2[ri]
      if (item2) {
        const cx = M + colW + 6
        cDraw(doc, TEMA.mid)
        doc.setLineWidth(0.3)
        doc.rect(cx + 1, y - 3.5, 3.5, 3.5)
        doc.setLineWidth(0.1)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(8.5)
        cText(doc, TEMA.ink)
        doc.text(trunc(item2.nombre, 24), cx + 7, y)
        cText(doc, TEMA.soft)
        doc.setFontSize(8)
        doc.text(Math.round(item2.gramosTotal) + " g", M + contentW, y, { align: "right" })
      }

      y += rowH
    }
    y += 4
  }

  _footer(doc)
}

// ─── Función principal ────────────────────────────────────────────────────────

export async function dibujarPdf(modelo: ModeloPdf): Promise<Uint8Array> {
  const { jsPDF } = await import("jspdf")

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })

  _portada(doc, modelo)

  doc.addPage(A4L)
  _vistaSemanal(doc, modelo)

  for (const dia of modelo.dias) {
    doc.addPage(A4P)
    _detalleDia(doc, dia, modelo.opciones.objetivoKcal)
  }

  doc.addPage(A4P)
  _resumenSemanal(doc, modelo)

  if (modelo.listaCompra.length > 0) {
    doc.addPage(A4P)
    _listaCompra(doc, modelo)
  }

  _addPageNumbers(doc)

  const ab = doc.output("arraybuffer") as ArrayBuffer
  return new Uint8Array(ab)
}
