// Paleta RGB para jsPDF. Copiada de los tokens CSS en src/app/globals.css.
// EXCEPCIÓN DOCUMENTADA: valores RGB directos solo permitidos en este fichero.
// En el código de dibujo usar siempre las constantes de TEMA, nunca RGB inline.

export type RGB = [number, number, number]

export const TEMA = {
  dark:  [91,  44,  111] as RGB,  // --nt-dark  #5B2C6F
  mid:   [142, 68,  173] as RGB,  // --nt-mid   #8E44AD
  ink:   [38,  32,   43] as RGB,  // --nt-ink   #26202B
  soft:  [107, 98,  115] as RGB,  // --nt-soft  #6B6273
  line:  [227, 216, 233] as RGB,  // --nt-line  #E3D8E9
  bg:    [251, 248, 252] as RGB,  // --nt-bg    #FBF8FC
  card:  [255, 255, 255] as RGB,  // --nt-card  #FFFFFF
  verde: [46,  125,  50] as RGB,  // --nt-g     #2E7D32
  ambar: [183, 121,  31] as RGB,  // --nt-a     #B7791F
  rojo:  [192,  57,  43] as RGB,  // --nt-r     #C0392B
  carb:  [249, 168,  37] as RGB,  // --nt-carb  #F9A825
  prot:  [230,  74,  25] as RGB,  // --nt-prot  #E64A19
  fat:   [30,  136, 229] as RGB,  // --nt-fat   #1E88E5
} as const
