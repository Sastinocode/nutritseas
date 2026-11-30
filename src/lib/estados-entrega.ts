export const ESTADOS_ENTREGA = [
  "pendiente",
  "enviada",
  "revisada",
  "aprobada",
  "rechazada",
] as const

export type EstadoEntrega = (typeof ESTADOS_ENTREGA)[number]
