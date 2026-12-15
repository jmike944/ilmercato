// Mantenimiento: tiempos, expedientes por equipo y tareas preventivas.

import { PRIORIDADES } from "./data/catalogo";
import type { DemoState, OrdenTrabajo, Preventivo } from "./data/tipos";
import { AHORA, dias, diasEntre, inicioDelDia, partes } from "./formato";

export const abierta = (o: OrdenTrabajo) => o.estado !== "cerrada";

export function horasObjetivo(o: OrdenTrabajo) {
  return PRIORIDADES.find((p) => p.id === o.prioridad)!.horas;
}

/** Horas desde que se reportó hasta que se terminó (o hasta ahora). */
export function horasAbierta(o: OrdenTrabajo, ahora = AHORA) {
  return ((o.terminada ?? ahora) - o.creada) / 3600_000;
}

export function fueraDeTiempo(o: OrdenTrabajo, ahora = AHORA) {
  return (
    o.estado !== "cerrada" &&
    o.estado !== "terminada" &&
    horasAbierta(o, ahora) > horasObjetivo(o)
  );
}

/** "5 h", "2 días" */
export function duracion(horas: number) {
  if (horas < 1) return "menos de 1 h";
  if (horas < 36) return `${Math.round(horas)} h`;
  const d = Math.round(horas / 24);
  return d === 1 ? "1 día" : `${d} días`;
}

/** Lo que necesita a alguien: sin asignar o esperando autorización. */
export function porAtender(estado: Pick<DemoState, "ordenes">) {
  return estado.ordenes.filter(
    (o) => o.estado === "nueva" || o.autorizacion === "pendiente",
  ).length;
}

export function expediente(
  estado: Pick<DemoState, "ordenes" | "equipos">,
  equipoId: string,
  ahora = AHORA,
) {
  const equipo = estado.equipos.find((e) => e.id === equipoId);
  const ordenes = estado.ordenes
    .filter((o) => o.equipoId === equipoId)
    .sort((a, b) => b.creada - a.creada);
  const hace12 = dias(-365, ahora);
  const del12 = ordenes.filter((o) => o.creada >= hace12);
  const reparadas = del12.filter(
    (o) => o.estado === "cerrada" || o.estado === "terminada",
  );
  const gasto12 = reparadas.reduce((s, o) => s + (o.costo ?? 0), 0);
  const proporcion = equipo ? gasto12 / equipo.reemplazo : 0;
  return {
    equipo,
    ordenes,
    fallas12: del12.length,
    reparadas12: reparadas.length,
    gasto12,
    proporcion,
    revisarReemplazo: del12.length >= 4 && proporcion >= 0.25,
  };
}

export type EstadoPreventivo = "vencido" | "pronto" | "al-dia";

export function proximoPreventivo(p: Preventivo, ahora = AHORA) {
  const proximo = dias(p.cadaDias, p.ultimo);
  const faltan = diasEntre(ahora, proximo);
  const estado: EstadoPreventivo =
    proximo < inicioDelDia(ahora)
      ? "vencido"
      : faltan <= 7
        ? "pronto"
        : "al-dia";
  return { proximo, faltan, estado };
}

/** Lo gastado en reparaciones terminadas este mes. */
export function gastoDelMes(estado: Pick<DemoState, "ordenes">, ahora = AHORA) {
  const p = partes(ahora);
  return estado.ordenes
    .filter(
      (o) =>
        o.terminada &&
        partes(o.terminada).mes === p.mes &&
        partes(o.terminada).anio === p.anio,
    )
    .reduce((s, o) => s + (o.costo ?? 0), 0);
}

/** Promedio de horas para resolver las órdenes cerradas de los últimos 90 días. */
export function promedioResolver(
  estado: Pick<DemoState, "ordenes">,
  ahora = AHORA,
) {
  const lista = estado.ordenes.filter(
    (o) =>
      o.estado === "cerrada" && o.terminada && o.terminada >= dias(-90, ahora),
  );
  if (!lista.length) return null;
  return lista.reduce((s, o) => s + horasAbierta(o, ahora), 0) / lista.length;
}
