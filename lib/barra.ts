"use client";

import { useSyncExternalStore } from "react";

/**
 * Menú lateral plegado o abierto. Es una preferencia del navegador, no de la
 * demo: no se borra al reiniciarla. Se guarda en `data-barra` del <html>; un
 * script en el layout lo pone antes de pintar, para que no brinque al cargar.
 */
const CLAVE = "il-mercato-barra";

export const SCRIPT_BARRA = `(function(){try{if(localStorage.getItem("${CLAVE}")==="plegada")document.documentElement.setAttribute("data-barra","plegada")}catch(e){}})()`;

const plegadaAhora = () =>
  document.documentElement.getAttribute("data-barra") === "plegada";

function suscribir(avisar: () => void) {
  const observador = new MutationObserver(avisar);
  observador.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-barra"],
  });
  return () => observador.disconnect();
}

export function useBarraPlegada() {
  const plegada = useSyncExternalStore(suscribir, plegadaAhora, () => false);
  const alternar = () => {
    const siguiente = !plegadaAhora();
    if (siguiente)
      document.documentElement.setAttribute("data-barra", "plegada");
    else document.documentElement.removeAttribute("data-barra");
    try {
      localStorage.setItem(CLAVE, siguiente ? "plegada" : "abierta");
    } catch {
      // Sin almacenamiento (modo privado): se pliega solo en esta visita.
    }
  };
  return { plegada, alternar };
}
