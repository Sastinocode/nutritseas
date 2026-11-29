import { TEMA, type RGB } from "./tema"
import type { ModeloPdf, DiaModelo } from "./modelo"

// ─── Constantes de layout ─────────────────────────────────────────────────────

const M = 14
const A4P = [210, 297]  // portrait  [width, height] mm
const A4L = [297, 210]  // landscape [width, height] mm

const DIAS_L = ["Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado", "Domingo"]
const DIAS_C = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"]
const DISC = "Orientativo, para adultos sanos. No sustituye a un medico o dietista-nutricionista."

// ─── Helpers ──────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = any

function ac(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "")
}

function trunc(s: string, max: number): string {
  const t = ac(s)
  return t.length > max ? t.slice(0, max - 2) + ".." : t
}

function cFill(doc: Doc, rgb: RGB) { doc.setFillColor(rgb[0], rgb[1], rgb[2]) }
function cDraw(doc: Doc, rgb: RGB) { doc.setDrawColor(rgb[0], rgb[1], rgb[2]) }
function cText(doc: Doc, rgb: RGB) { doc.setTextColor(rgb[0], rgb[1], rgb[2]) }

function divider(doc: Doc, y: number) {
  const w = doc.internal.pageSize.getWidth()
  cDraw(doc, TEMA.line)
  doc.line(M, y, w - M, y)
}

function _footer(doc: Doc) {
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const y = H - 7
  cDraw(doc, TEMA.line)
  doc.line(M, y - 2, W - M, y - 2)
  doc.setFont("helvetica", "italic")
  doc.setFontSize(7)
  cText(doc, TEMA.soft)
  const lines = doc.splitTextToSize(DISC, W - M * 2)
  doc.text(lines, M, y)
}

// ─── 1. Portada ──────────────────────────────────────────────────────────────

function _portada(doc: Doc, modelo: ModeloPdf) {
  const W = 210

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 46, "F")
  cFill(doc, TEMA.mid)
  doc.rect(0, 42, W, 4, "F")

  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  doc.setTextColor(255, 255, 255)
  doc.text("NutriTSEAS", M, 16)

  doc.setFontSize(20)
  doc.text(trunc(modelo.nombreMenu, 36), M, 31)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text("Menu semanal", M, 40)

  let y = 58

  if (!modelo.opciones.paraCompartir && modelo.alumnoNombre) {
    cText(doc, TEMA.soft)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.text("Alumno/a:", M, y)
    doc.setFont("helvetica", "bold")
    cText(doc, TEMA.dark)
    doc.text(ac(modelo.alumnoNombre), M + 22, y)
    y += 8
  }

  const fecha = new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "long", year: "numeric" })
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  cText(doc, TEMA.soft)
  doc.text(ac("Generado el " + fecha), M, y)
  y += 6
  doc.text(modelo.dias.length + " dia(s) con datos", M, y)
  y += 14

  divider(doc, y)
  y += 10

  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  cText(doc, TEMA.dark)
  doc.text("Contenido:", M, y)
  y += 7

  const secciones = [
    "1. Vista semanal (tabla)",
    "2. Detalle por dia (" + modelo.dias.length + " dia(s))",
    "3. Resumen nutricional semanal",
    "4. Lista de la compra",
  ]
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  cText(doc, TEMA.ink)
  for (const s of secciones) {
    doc.text("  " + s, M + 2, y)
    y += 6
  }

  _footer(doc)
}

// ─── 2. Vista semanal (landscape) ────────────────────────────────────────────

function _vistaSemanal(doc: Doc, modelo: ModeloPdf) {
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const contentW = W - M * 2

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 18, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(13)
  doc.setTextColor(255, 255, 255)
  doc.text("Vista semanal", M, 12)

  const dias = modelo.dias
  if (dias.length === 0) return

  // Comidas únicas en orden de primera aparición
  const comidasOrden: string[] = []
  const comidasVistas = new Set<string>()
  for (const d of dias) {
    for (const c of d.comidas) {
      if (!comidasVistas.has(c.nombre)) {
        comidasOrden.push(c.nombre)
        comidasVistas.add(c.nombre)
      }
    }
  }

  const nDias = dias.length
  const colLabel = 30
  const colDia = (contentW - colLabel) / nDias
  const tableY = 22
  const availH = H - tableY - 18
  const rowH = Math.min(30, Math.floor(availH / (comidasOrden.length + 1)))

  // Cabecera de días
  cFill(doc, TEMA.mid)
  doc.rect(M, tableY, contentW, 7, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(7.5)
  doc.setTextColor(255, 255, 255)
  doc.text("Comida", M + 2, tableY + 5)
  for (let i = 0; i < nDias; i++) {
    const dIdx = dias[i].dia
    const x = M + colLabel + i * colDia
    doc.text(DIAS_C[dIdx] ?? ("D" + (dIdx + 1)), x + 2, tableY + 5)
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
    doc.text(ac(comidaNombre), M + 2, ry + 5)

    for (let di = 0; di < nDias; di++) {
      const dia = dias[di]
      const comida = dia.comidas.find(c => c.nombre === comidaNombre)
      const cx = M + colLabel + di * colDia

      if (comida && comida.items.length > 0) {
        const maxItems = Math.max(1, Math.floor((rowH - 7) / 3.3))
        const toShow = comida.items.slice(0, maxItems)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(5.5)
        cText(doc, TEMA.ink)
        let ly = ry + 4
        for (const item of toShow) {
          doc.text(trunc(item.nombre, Math.floor(colDia / 1.55)), cx + 1, ly)
          ly += 3.3
        }
        if (comida.items.length > maxItems) {
          cText(doc, TEMA.soft)
          doc.text("+" + (comida.items.length - maxItems), cx + 1, ly)
        }

        doc.setFont("helvetica", "bold")
        doc.setFontSize(5.5)
        cText(doc, TEMA.mid)
        doc.text(Math.round(comida.totales.kcal) + " kcal", cx + 1, ry + rowH - 2)
      }
    }

    cDraw(doc, TEMA.line)
    doc.line(M, ry + rowH, M + contentW, ry + rowH)
  }

  const tableH = 7 + comidasOrden.length * rowH
  cDraw(doc, TEMA.line)
  doc.rect(M, tableY, contentW, tableH)

  // Separadores verticales
  doc.line(M + colLabel, tableY, M + colLabel, tableY + tableH)
  for (let i = 1; i < nDias; i++) {
    const x = M + colLabel + i * colDia
    doc.line(x, tableY, x, tableY + tableH)
  }

  _footer(doc)
}

// ─── 3. Detalle por día ───────────────────────────────────────────────────────

function _detalleDia(doc: Doc, dia: DiaModelo) {
  const W = 210
  const contentW = W - M * 2

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 20, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text(DIAS_L[dia.dia] ?? ("Dia " + (dia.dia + 1)), M, 13)

  let y = 28

  for (const comida of dia.comidas) {
    if (comida.items.length === 0) continue

    if (y > 262) {
      _footer(doc)
      doc.addPage(A4P)
      y = 20
    }

    cFill(doc, TEMA.mid)
    doc.rect(M, y, contentW, 7, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    doc.setTextColor(255, 255, 255)
    doc.text(ac(comida.nombre), M + 3, y + 5)
    y += 9

    for (const item of comida.items) {
      if (y > 272) {
        _footer(doc)
        doc.addPage(A4P)
        y = 20
      }

      const kcal = item.noDisponible ? 0 : (item.nutrPor100g.kcal * item.gramos / 100)

      doc.setFont("helvetica", "normal")
      doc.setFontSize(9)
      cText(doc, item.noDisponible ? TEMA.soft : TEMA.ink)
      doc.text(trunc(item.nombre, 52), M + 2, y)

      cText(doc, TEMA.soft)
      doc.setFontSize(8.5)
      doc.text(item.gramos + " g", W - M - 26, y)
      doc.text(Math.round(kcal) + " kcal", W - M, y, { align: "right" })

      y += 5.5
    }

    // Total comida
    y += 1
    if (y > 272) {
      _footer(doc)
      doc.addPage(A4P)
      y = 20
    }
    cFill(doc, [245, 240, 248] as RGB)
    doc.rect(M, y, contentW, 8, "F")
    const t = comida.totales
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8)
    cText(doc, TEMA.dark)
    doc.text("Total: " + Math.round(t.kcal) + " kcal", M + 3, y + 5.5)
    doc.setFont("helvetica", "normal")
    cText(doc, TEMA.soft)
    doc.text("P: " + t.p.toFixed(1) + "g  HC: " + t.c.toFixed(1) + "g  G: " + t.g.toFixed(1) + "g", M + 50, y + 5.5)
    y += 12
  }

  if (y < 262) {
    divider(doc, y)
    y += 7
    const t = dia.totales
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    cText(doc, TEMA.dark)
    doc.text("Total del dia: " + Math.round(t.kcal) + " kcal", M, y)
    y += 6
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    cText(doc, TEMA.soft)
    doc.text(
      "P: " + t.p.toFixed(1) + "g   HC: " + t.c.toFixed(1) + "g   G: " + t.g.toFixed(1) + "g   Fib: " + t.fib.toFixed(1) + "g",
      M, y,
    )
  }

  _footer(doc)
}

// ─── 4. Resumen semanal ───────────────────────────────────────────────────────

function _resumenSemanal(doc: Doc, modelo: ModeloPdf) {
  const W = 210
  const contentW = W - M * 2

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 20, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text("Resumen semanal", M, 13)

  let y = 28

  const cols = [
    { label: "Dia",          w: 24 },
    { label: "kcal",         w: 24 },
    { label: "Prot (g)",     w: 26 },
    { label: "HC (g)",       w: 24 },
    { label: "Grasas (g)",   w: 28 },
    { label: "Fibra (g)",    w: 26 },
  ] as const
  const tableW = cols.reduce((s, c) => s + c.w, 0)

  cFill(doc, TEMA.mid)
  doc.rect(M, y, tableW, 8, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8)
  doc.setTextColor(255, 255, 255)
  let xc = M
  for (const col of cols) {
    doc.text(col.label, xc + 2, y + 5.5)
    xc += col.w
  }
  y += 8

  const { porDia, media } = modelo.resumenSemanal
  const filas = [
    ...porDia.map(d => ({ dia: d.dia, t: d.totales, isMedia: false })),
    { dia: -1, t: media, isMedia: true },
  ]

  for (let i = 0; i < filas.length; i++) {
    const { dia, t, isMedia } = filas[i]

    if (isMedia)       cFill(doc, [235, 225, 245] as RGB)
    else if (i % 2)    cFill(doc, [248, 243, 251] as RGB)
    else               cFill(doc, TEMA.card)
    doc.rect(M, y, tableW, 7, "F")

    doc.setFont("helvetica", isMedia ? "bold" : "normal")
    doc.setFontSize(8.5)
    cText(doc, isMedia ? TEMA.dark : TEMA.ink)

    const dLabel = isMedia ? "Media/dia" : (DIAS_C[dia] ?? ("D" + (dia + 1)))
    const vals = [dLabel, Math.round(t.kcal).toString(), t.p.toFixed(1), t.c.toFixed(1), t.g.toFixed(1), t.fib.toFixed(1)]
    xc = M
    for (let ci = 0; ci < cols.length; ci++) {
      doc.text(vals[ci], xc + 2, y + 5)
      xc += cols[ci].w
    }

    cDraw(doc, TEMA.line)
    doc.line(M, y + 7, M + tableW, y + 7)
    y += 7
  }

  y += 14

  // Grafico de barras: kcal por día
  if (porDia.length > 0 && y < 240) {
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    cText(doc, TEMA.dark)
    doc.text("kcal por dia", M, y)
    y += 6

    const maxKcal = Math.max(...porDia.map(d => d.totales.kcal), 1)
    const barMaxW = contentW - 30
    const barH = 6
    const gap = 2.5

    for (const { dia, totales: t } of porDia) {
      const lbl = DIAS_C[dia] ?? ("D" + (dia + 1))
      const bw = Math.max(1, barMaxW * (t.kcal / maxKcal))

      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.5)
      cText(doc, TEMA.soft)
      doc.text(lbl, M, y + barH - 1)

      cFill(doc, TEMA.line)
      doc.rect(M + 14, y, barMaxW, barH, "F")
      cFill(doc, TEMA.mid)
      doc.rect(M + 14, y, bw, barH, "F")

      doc.setFont("helvetica", "bold")
      doc.setFontSize(7)
      cText(doc, TEMA.dark)
      doc.text(Math.round(t.kcal).toString(), M + 14 + bw + 2, y + barH - 1)

      y += barH + gap
    }
  }

  // Objetivo kcal y macros (si se incluyó)
  if (modelo.opciones.incluirObjetivoMacros && modelo.opciones.objetivoKcal && y < 260) {
    y += 8
    divider(doc, y)
    y += 7
    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    cText(doc, TEMA.dark)
    doc.text("Objetivo diario:", M, y)
    y += 6
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    cText(doc, TEMA.ink)
    const { objetivoKcal: ok, objetivoProt: op, objetivoCarb: oc, objetivoGrasa: og } = modelo.opciones
    const partes = [ok ? ok + " kcal" : "", op ? "P: " + op + "g" : "", oc ? "HC: " + oc + "g" : "", og ? "G: " + og + "g" : ""].filter(Boolean)
    doc.text(partes.join("   "), M, y)
  }

  _footer(doc)
}

// ─── 5. Lista de la compra ────────────────────────────────────────────────────

function _listaCompra(doc: Doc, modelo: ModeloPdf) {
  const W = 210
  const contentW = W - M * 2

  cFill(doc, TEMA.dark)
  doc.rect(0, 0, W, 20, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text(ac("Lista de la compra"), M, 13)

  let y = 28

  for (const { seccion, items } of modelo.listaCompra) {
    if (y > 262) {
      _footer(doc)
      doc.addPage(A4P)
      y = 20
    }

    cFill(doc, TEMA.mid)
    doc.rect(M, y, contentW, 7, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8.5)
    doc.setTextColor(255, 255, 255)
    doc.text(ac(seccion), M + 3, y + 5)
    y += 9

    for (const item of items) {
      if (y > 274) {
        _footer(doc)
        doc.addPage(A4P)
        y = 20
      }

      cDraw(doc, TEMA.line)
      doc.rect(M + 1, y - 3.5, 4, 4)

      doc.setFont("helvetica", "normal")
      doc.setFontSize(9)
      cText(doc, TEMA.ink)
      doc.text(trunc(item.nombre, 46), M + 7, y)

      cText(doc, TEMA.soft)
      doc.setFontSize(8.5)
      doc.text(Math.round(item.gramosTotal) + " g", W - M, y, { align: "right" })

      y += 5.5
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
    _detalleDia(doc, dia)
  }

  doc.addPage(A4P)
  _resumenSemanal(doc, modelo)

  if (modelo.listaCompra.length > 0) {
    doc.addPage(A4P)
    _listaCompra(doc, modelo)
  }

  const ab = doc.output("arraybuffer")
  return new Uint8Array(ab)
}
