import { useSyncExternalStore } from "react";

/** Aviso de Chrome y Android para instalar la app; Safari no lo tiene. */
type AvisoInstalar = Event & { prompt: () => Promise<void> };
export type EstadoInstalar = "lista" | "ios" | "instalada" | "no";

let aviso: AvisoInstalar | null = null;
let instalada = false;
let escuchando = false;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

/** Se llama una vez al cargar la app: el aviso llega antes de que se abra el menú. */
export function escucharInstalacion() {
  if (escuchando) return;
  escuchando = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    aviso = e as AvisoInstalar;
    avisar();
  });
  window.addEventListener("appinstalled", () => {
    aviso = null;
    instalada = true;
    avisar();
  });
}

function suscribir(f: () => void) {
  oyentes.add(f);
  return () => {
    oyentes.delete(f);
  };
}

function leer(): EstadoInstalar {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (instalada || standalone) return "instalada";
  if (aviso) return "lista";
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return "ios";
  return "no";
}

export function useInstalar() {
  const estado = useSyncExternalStore<EstadoInstalar>(
    suscribir,
    leer,
    () => "no",
  );
  const instalar = async () => {
    if (!aviso) return;
    await aviso.prompt();
    aviso = null;
    avisar();
  };
  return { estado, instalar };
}
