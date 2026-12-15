// Resultados de una campaña: quién volvió en los 30 días siguientes al envío.

import type { UnidadId } from "./data/grupo";
import type { CampanaEnviada, DemoState } from "./data/tipos";
import { mideCotizaciones } from "./listas";

export const DIAS_MEDICION = 30;
const DIA = 86_400_000;

export interface Regreso {
  clienteId: string;
  fecha: number;
  unidad: UnidadId;
  personas?: number;
  monto: number;
  visitas: number;
}

export function resultadoCampana(
  estado: Pick<DemoState, "interacciones" | "cotizaciones">,
  c: CampanaEnviada,
  ahora: number,
) {
  const fin = c.enviada + DIAS_MEDICION * DIA;
  const hasta = Math.min(fin, ahora);
  const quienes = new Set(c.clienteIds);
  const porCliente = new Map<string, Regreso>();
  for (const i of estado.interacciones) {
    if (
      i.campanaId !== c.id ||
      !quienes.has(i.clienteId) ||
      (i.tipo !== "reserva" && i.tipo !== "sin-reserva")
    )
      continue;
    if (i.fecha < c.enviada || i.fecha > hasta) continue;
    const prev = porCliente.get(i.clienteId);
    if (!prev)
      porCliente.set(i.clienteId, {
        clienteId: i.clienteId,
        fecha: i.fecha,
        unidad: i.unidad,
        personas: i.personas,
        monto: i.monto ?? 0,
        visitas: 1,
      });
    else {
      prev.visitas++;
      prev.monto += i.monto ?? 0;
      if (i.fecha < prev.fecha)
        Object.assign(prev, {
          fecha: i.fecha,
          unidad: i.unidad,
          personas: i.personas,
        });
    }
  }
  const volvieron = [...porCliente.values()].sort((a, b) => a.fecha - b.fecha);
  // Pidieron cotización: respondieron la campaña o abrieron una cotización en esos días
  const cotizaron = [
    ...new Set([
      ...estado.interacciones
        .filter((i) => i.campanaId === c.id && i.tipo === "mensaje")
        .map((i) => i.clienteId),
      ...estado.cotizaciones
        .filter(
          (q) =>
            quienes.has(q.clienteId) &&
            q.creada >= c.enviada &&
            q.creada <= hasta,
        )
        .map((q) => q.clienteId),
    ]),
  ];
  const ventas = volvieron.reduce((s, v) => s + v.monto, 0);
  const enviados = c.clienteIds.length;
  // Las de clientes de eventos y empresas buscan cotizaciones, no visitas
  const buscaCotizar = mideCotizaciones(c.segmento);
  const respondieron = buscaCotizar ? cotizaron.length : volvieron.length;
  return {
    enviados,
    volvieron,
    cotizaron,
    ventas,
    buscaCotizar,
    respondieron,
    tasa: enviados ? respondieron / enviados : 0,
    midiendo: ahora < fin,
    diasRestantes: Math.max(0, Math.ceil((fin - ahora) / DIA)),
    fin,
  };
}
