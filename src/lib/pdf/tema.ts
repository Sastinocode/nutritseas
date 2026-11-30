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
  fibra: [67,  160,  71] as RGB,  // --nt-green #43A047
  light: [244, 236, 247] as RGB,  // --nt-light #F4ECF7
  verdeBg: [232, 245, 233] as RGB, // --nt-gbg  #E8F5E9
  ambarBg: [255, 244, 214] as RGB, // --nt-abg  #FFF4D6
  rojoBg:  [253, 237, 236] as RGB, // --nt-rbg  #FDEDEC
} as const
