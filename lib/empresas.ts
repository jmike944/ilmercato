// Lo que se sabe de cada cliente empresarial a partir de sus eventos.

import { AHORA, fechaCorta, hace, local } from "./formato";
import { totales } from "./data/catalogo";
import type { Cotizacion, DemoState, Empresa } from "./data/tipos";

/** Temporada de posadas y comidas de fin de año: del 15 de nov al 31 de ene. */
function enTemporada(ms: number, anio: number) {
  return ms >= local(anio, 10, 15, 0) && ms <= local(anio + 1, 0, 31, 23);
}

export function eventosDe(cotizaciones: Cotizacion[], empresaId: string) {
  return cotizaciones
    .filter((q) => q.empresaId === empresaId)
    .sort((a, b) => b.fechaEvento - a.fechaEvento);
}

/** La posada que hicieron el año pasado, si este año no han apartado otra. */
export function posadaSinRepetir(eventos: Cotizacion[]) {
  const pasada = eventos.find(
    (q) => q.etapa === "realizada" && enTemporada(q.fechaEvento, 2025),
  );
  const estaTemporada = eventos.some(
    (q) => q.etapa !== "perdida" && enTemporada(q.fechaEvento, 2026),
  );
  return pasada && !estaTemporada ? pasada : null;
}

/** Su última cotización perdida, si después no hicieron ni pidieron otra. */
export function perdidaReciente(eventos: Cotizacion[]) {
  const ultima = [...eventos].sort((a, b) => b.creada - a.creada)[0];
  return ultima?.etapa === "perdida" && AHORA - ultima.creada < 365 * 86_400_000
    ? ultima
    : null;
}

export function resumenEmpresa(
  estado: Pick<DemoState, "cotizaciones">,
  e: Empresa,
) {
  const eventos = eventosDe(estado.cotizaciones, e.id);
  const hechos = eventos.filter((q) => q.etapa === "realizada");
  const proximo = eventos
    .filter(
      (q) =>
        (q.etapa === "anticipo" || q.etapa === "liquidada") &&
        q.fechaEvento >= AHORA,
    )
    .sort((a, b) => a.fechaEvento - b.fechaEvento)[0];
  const abierta = eventos.find(
    (q) => q.etapa === "solicitada" || q.etapa === "enviada",
  );
  const gasto = hechos.reduce(
    (s, q) => s + totales(q.conceptos, q.anticipoPct).total,
    0,
  );
  const posada = posadaSinRepetir(eventos);
  const perdida = perdidaReciente(eventos);
  const ultimo = hechos[0] ?? null;

  const siguiente: {
    tono: "ok" | "revisar" | "alerta" | "neutral";
    texto: string;
  } = proximo
    ? { tono: "ok", texto: `Evento el ${fechaCorta(proximo.fechaEvento)}` }
    : abierta
      ? { tono: "revisar", texto: "Tiene una cotización abierta" }
      : posada
        ? { tono: "alerta", texto: "Hizo posada en 2025; este año no" }
        : perdida
          ? { tono: "alerta", texto: "Cotizó y no cerró" }
          : ultimo
            ? {
                tono: "neutral",
                texto: `Último evento ${hace(ultimo.fechaEvento)}`,
              }
            : { tono: "neutral", texto: "Sin eventos todavía" };

  return {
    eventos,
    hechos,
    proximo,
    abierta,
    gasto,
    posada,
    perdida,
    ultimo,
    siguiente,
  };
}

export type ResumenEmpresa = ReturnType<typeof resumenEmpresa>;
