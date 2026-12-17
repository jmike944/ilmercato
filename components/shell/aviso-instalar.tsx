"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { useInstalar } from "@/lib/instalar";
import { Button } from "@/components/ui/button";

/**
 * Aviso arriba del contenido para instalar la app. Sale solo donde se puede
 * instalar (Chrome, Android o el iPhone) y, una vez cerrado, no vuelve en este
 * navegador. No se borra al reiniciar la demo: es una preferencia, no un dato.
 */
const CLAVE = "il-mercato-aviso-instalar";
const EVENTO = "il-mercato-aviso-instalar";

const cerradoAhora = () => {
  try {
    return localStorage.getItem(CLAVE) === "cerrado";
  } catch {
    return false;
  }
};

function suscribir(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

export function AvisoInstalar() {
  const { estado, instalar } = useInstalar();
  // En el servidor no se sabe: se dibuja ya en el navegador.
  const cerrado = useSyncExternalStore(suscribir, cerradoAhora, () => true);

  if (cerrado || (estado !== "lista" && estado !== "ios")) return null;

  const cerrar = () => {
    try {
      localStorage.setItem(CLAVE, "cerrado");
    } catch {
      // Sin almacenamiento: se cierra solo en esta visita.
    }
    window.dispatchEvent(new Event(EVENTO));
  };

  return (
    <section
      aria-label="Instalar la app"
      className="mb-3 flex items-center gap-3 rounded-[20px] border bg-card py-2.5 pr-2.5 pl-3 lg:mb-4"
    >
      <Image
        src="/iconos/icono-192.png"
        alt=""
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-[11px]"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-snug">
          Instala la app en este dispositivo
        </p>
        <p className="text-[12.5px] leading-snug text-muted-foreground">
          {estado === "ios"
            ? "En Safari, toca Compartir y luego «Agregar a inicio»."
            : "Abre directo desde tu pantalla de inicio, sin el navegador."}
        </p>
      </div>
      {estado === "lista" && (
        <Button variant="talavera" onClick={instalar}>
          Instalar
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        onClick={cerrar}
        aria-label="Cerrar el aviso para instalar"
      >
        <X />
      </Button>
    </section>
  );
}
