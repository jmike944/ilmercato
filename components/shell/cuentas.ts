import { useMemo } from "react";
import { useDemo } from "@/lib/store";
import { ETAPAS_ABIERTAS } from "@/lib/data/catalogo";
import { esUrgente } from "@/components/cotizaciones/comun";
import { pendientesHoy } from "@/lib/hoy";
import { atrasados } from "@/lib/eventos";
import { porAtender } from "@/lib/mantenimiento";

/** Número junto a cada sección del menú: lo que espera a alguien ahí. */
export function useCuentasNav() {
  const { estado, resumenes, verTodos } = useDemo();
  return useMemo(() => {
    const seguimiento = estado.cotizaciones.filter(
      (q) => ETAPAS_ABIERTAS.includes(q.etapa) && esUrgente(q),
    ).length;
    const porAutorizar = estado.requisiciones.filter(
      (q) => q.estado === "excede",
    ).length;
    return {
      "/hoy": pendientesHoy(
        estado,
        resumenes,
        verTodos ? "todos" : estado.unidad,
      ),
      "/cotizaciones": seguimiento,
      "/eventos": atrasados(estado),
      "/mantenimiento": porAtender(estado),
      "/presupuestos": porAutorizar,
    } as Record<string, number>;
  }, [estado, resumenes, verTodos]);
}
