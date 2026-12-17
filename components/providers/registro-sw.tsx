"use client";

import { useEffect } from "react";
import { escucharInstalacion } from "@/lib/instalar";

/** Escucha el aviso de instalación y registra el service worker. */
export function RegistroSW() {
  useEffect(() => {
    escucharInstalacion();
    // Solo en producción: en desarrollo guardaría copias viejas de las páginas.
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => undefined);
  }, []);
  return null;
}
