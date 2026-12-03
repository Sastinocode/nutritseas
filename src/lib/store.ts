"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Sexo } from "./nutricion";
import { CLAVE_STORE, cerrarSesionLocal, prepararDatosDeUsuario, type ModoCierre } from "./datosLocales";

export interface Perfil {
  nombre: string;
  peso: number | null;
  talla: number | null;
  edad: number | null;
  sexo: Sexo;
  actividad: number;
}

export interface Progreso {
  quiz: number;
  mitos: number;
  supq: number;
  bulos: number;
  seccionesVistas: string[];
}

interface NutriStore {
  perfil: Perfil;
  progreso: Progreso;

  setPerfil: (p: Partial<Perfil>) => void;
  marcarSeccion: (id: string) => void;
  guardarPuntuacion: (key: keyof Omit<Progreso, "seccionesVistas">, valor: number) => void;
  resetProgreso: () => void;
  resetAll: (uid: string | null, modo: ModoCierre) => void;
}

const perfilInicial: Perfil = {
  nombre: "",
  peso: null,
  talla: null,
  edad: null,
  sexo: "hombre",
  actividad: 1.55
};

const progresoInicial: Progreso = {
  quiz: 0,
  mitos: 0,
  supq: 0,
  bulos: 0,
  seccionesVistas: []
};

export const useNutriStore = create<NutriStore>()(
  persist(
    (set) => ({
      perfil: perfilInicial,
      progreso: progresoInicial,

      setPerfil: (p) =>
        set((s) => ({ perfil: { ...s.perfil, ...p } })),

      marcarSeccion: (id) =>
        set((s) => ({
          progreso: {
            ...s.progreso,
            seccionesVistas: s.progreso.seccionesVistas.includes(id)
              ? s.progreso.seccionesVistas
              : [...s.progreso.seccionesVistas, id]
          }
        })),

      guardarPuntuacion: (key, valor) =>
        set((s) => ({
          progreso: {
            ...s.progreso,
            [key]: Math.max(s.progreso[key], valor)
          }
        })),

      resetProgreso: () =>
        set({ progreso: progresoInicial }),

      // Al cerrar sesión. "normal": lo que solo está en el móvil se guarda aparte a nombre
      // del usuario. "borrar": se borra todo lo suyo. En ambos casos no queda nada a la vista.
      resetAll: (uid, modo) => {
        if (typeof window === "undefined") return set({ perfil: perfilInicial, progreso: progresoInicial })
        // Primero se aparta (el store aún guarda los datos reales), luego se vacía.
        cerrarSesionLocal(window.localStorage, uid, modo)
        set({ perfil: perfilInicial, progreso: progresoInicial })
        window.localStorage.removeItem(CLAVE_STORE)
      }
    }),
    {
      name: "nutritseas-v1",
      /* Solo persiste lo necesario; datos sensibles (peso/talla) quedan en dispositivo */
      partialize: (s) => ({
        perfil: s.perfil,
        progreso: s.progreso
      })
    }
  )
);

// Al entrar: recupera los datos que este usuario dejó guardados en el móvil (si los hay)
// y aparta los de otro usuario que hubiera dentro.
export function entrarComoUsuario(uid: string): void {
  if (typeof window === "undefined") return
  const ls = window.localStorage
  prepararDatosDeUsuario(ls, uid)
  if (ls.getItem(CLAVE_STORE)) {
    void useNutriStore.persist.rehydrate()
  } else {
    useNutriStore.setState({ perfil: perfilInicial, progreso: progresoInicial })
    ls.removeItem(CLAVE_STORE)
  }
}
