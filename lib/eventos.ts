// Control de eventos: lo que pasa después de que una cotización se aprueba.
// Pagos, pendientes antes del evento, ocupación de espacios y seguimiento al terminar.

import {
  DIAS_ANTICIPO,
  DIAS_SALDO,
  TAREAS_EVENTO,
  totales,
} from "./data/catalogo";
import type {
  ControlEvento,
  Cotizacion,
  DemoState,
  TareaEventoId,
} from "./data/tipos";
import { AHORA, dias, diasEntre, inicioDelDia } from "./formato";

/** Con el anticipo la fecha queda apartada y ya es evento; al liquidarse se cierra la venta. */
export const ETAPAS_EVENTO = ["anticipo", "liquidada", "realizada"] as const;

/** Eventos que todavía no pasan: apartados con anticipo o liquidados. */
export const esVigente = (q: Cotizacion) =>
  q.etapa === "anticipo" || q.etapa === "liquidada";

export function esEvento(q: Cotizacion) {
  return (ETAPAS_EVENTO as readonly string[]).includes(q.etapa);
}

export function controlDe(
  estado: Pick<DemoState, "eventos">,
  q: Cotizacion,
): ControlEvento {
  return (
    estado.eventos[q.id] ?? {
      coordinador: "Sin asignar",
      tareas: {},
      pagos: [],
      mensajes: {},
    }
  );
}

export function fechaDeEtapa(q: Cotizacion, etapa: Cotizacion["etapa"]) {
  return q.historial.find((h) => h.etapa === etapa)?.fecha ?? null;
}

export function pagosDe(q: Cotizacion, c: ControlEvento) {
  const t = totales(q.conceptos, q.anticipoPct);
  const total = t.total;
  const fechaAnticipo = fechaDeEtapa(q, "anticipo");
  // Cotizaciones: si cambió después de pagar el anticipo, cuenta lo que sí pagó.
  const anticipo = fechaAnticipo ? (q.anticipoPagado ?? t.anticipo) : t.anticipo;
  const otros = c.pagos.reduce((s, p) => s + p.monto, 0);
  const pagado = Math.min(total, (fechaAnticipo ? anticipo : 0) + otros);
  return {
    total,
    anticipo,
    fechaAnticipo,
    pagado,
    saldo: total - pagado,
    venceSaldo: dias(-DIAS_SALDO, q.fechaEvento),
  };
}

export type EstadoPendiente = "hecho" | "vencido" | "pronto" | "en-tiempo";
export type ClavePendiente = TareaEventoId | "anticipo" | "saldo";

export interface Pendiente {
  id: ClavePendiente;
  nombre: string;
  vence: number;
  hecho: number | null;
  delCliente: boolean;
  estado: EstadoPendiente;
}

function estadoDe(
  vence: number,
  hecho: number | null,
  ahora: number,
): EstadoPendiente {
  if (hecho) return "hecho";
  if (vence < inicioDelDia(ahora)) return "vencido";
  if (diasEntre(ahora, vence) <= 3) return "pronto";
  return "en-tiempo";
}

/** Pendientes del evento en orden de vencimiento. */
export function pendientesDe(
  q: Cotizacion,
  c: ControlEvento,
  ahora = AHORA,
): Pendiente[] {
  const p = pagosDe(q, c);
  const aprobada = fechaDeEtapa(q, "aprobada") ?? q.creada;
  const venceAnticipo = Math.min(
    dias(DIAS_ANTICIPO, aprobada),
    dias(-DIAS_SALDO, q.fechaEvento),
  );
  const lista: Pendiente[] = [
    {
      id: "anticipo",
      nombre: `Anticipo del ${Math.round(q.anticipoPct * 100)}%`,
      vence: venceAnticipo,
      hecho: p.fechaAnticipo,
      delCliente: true,
      estado: "en-tiempo",
    },
  ];
  for (const t of TAREAS_EVENTO) {
    if (t.soloTipos && !t.soloTipos.includes(q.tipo)) continue;
    lista.push({
      id: t.id,
      nombre: t.nombre,
      vence: dias(-t.diasAntes, q.fechaEvento),
      hecho: c.tareas[t.id] ?? null,
      delCliente: t.delCliente,
      estado: "en-tiempo",
    });
  }
  const ultimoPago = c.pagos.reduce<number | null>(
    (m, x) => (m == null || x.fecha > m ? x.fecha : m),
    null,
  );
  lista.push({
    id: "saldo",
    nombre: "Saldo liquidado",
    vence: p.venceSaldo,
    hecho: p.saldo <= 0 ? (ultimoPago ?? p.fechaAnticipo) : null,
    delCliente: true,
    estado: "en-tiempo",
  });
  return lista
    .map((x) => ({ ...x, estado: estadoDe(x.vence, x.hecho, ahora) }))
    .sort((a, b) => a.vence - b.vence);
}

export type Tono = "ok" | "revisar" | "alerta" | "neutral" | "talavera";

export interface Situacion {
  clave:
    "realizado" | "por-cerrar" | "atrasado" | "pronto" | "listo" | "en-tiempo";
  etiqueta: string;
  tono: Tono;
}

export function situacionDe(
  q: Cotizacion,
  c: ControlEvento,
  ahora = AHORA,
): Situacion {
  if (q.etapa === "realizada")
    return { clave: "realizado", etiqueta: "Realizado", tono: "ok" };
  if (q.fechaEvento < inicioDelDia(ahora))
    return { clave: "por-cerrar", etiqueta: "Por cerrar", tono: "revisar" };
  const pend = pendientesDe(q, c, ahora);
  const vencidos = pend.filter((x) => x.estado === "vencido").length;
  if (vencidos)
    return {
      clave: "atrasado",
      etiqueta: vencidos === 1 ? "1 atrasado" : `${vencidos} atrasados`,
      tono: "alerta",
    };
  if (pend.some((x) => x.estado === "pronto"))
    return {
      clave: "pronto",
      etiqueta: "Vence pronto",
      tono: "revisar",
    };
  if (pend.every((x) => x.hecho))
    return { clave: "listo", etiqueta: "Listo", tono: "ok" };
  return { clave: "en-tiempo", etiqueta: "En tiempo", tono: "neutral" };
}

/** Eventos apartados o liquidados que todavía no pasan. */
export function proximos(
  estado: Pick<DemoState, "cotizaciones">,
  ahora = AHORA,
) {
  return estado.cotizaciones
    .filter((q) => esVigente(q) && q.fechaEvento >= inicioDelDia(ahora))
    .sort((a, b) => a.fechaEvento - b.fechaEvento);
}

/** Eventos de los últimos 30 días: los que falta cerrar y los realizados. */
export function recientes(
  estado: Pick<DemoState, "cotizaciones">,
  ahora = AHORA,
) {
  const desde = dias(-30, inicioDelDia(ahora));
  return estado.cotizaciones
    .filter(
      (q) =>
        esEvento(q) &&
        q.fechaEvento < inicioDelDia(ahora) &&
        q.fechaEvento >= desde,
    )
    .sort((a, b) => b.fechaEvento - a.fechaEvento);
}

/** Eventos atrasados para la insignia del menú. */
export function atrasados(
  estado: Pick<DemoState, "cotizaciones" | "eventos">,
  ahora = AHORA,
) {
  return proximos(estado, ahora).filter(
    (q) => situacionDe(q, controlDe(estado, q), ahora).clave === "atrasado",
  ).length;
}

/** Dos eventos vivos en el mismo espacio el mismo día. "A domicilio" no ocupa espacio. */
export function choques(cotizaciones: Cotizacion[], ahora = AHORA) {
  // Solo importa de hoy en adelante; "A domicilio" no ocupa espacio.
  const vivos = cotizaciones.filter(
    (q) =>
      q.etapa !== "perdida" &&
      q.fechaEvento >= inicioDelDia(ahora) &&
      !q.lugar.startsWith("A domicilio"),
  );
  const porClave = new Map<string, Cotizacion[]>();
  for (const q of vivos) {
    const clave = `${q.lugar}|${inicioDelDia(q.fechaEvento)}`;
    porClave.set(clave, [...(porClave.get(clave) ?? []), q]);
  }
  const ids = new Set<string>();
  for (const lista of porClave.values())
    if (lista.length > 1) for (const q of lista) ids.add(q.id);
  return ids;
}

/** Seguimiento al terminar el evento, según el tipo. */
export function seguimientoDe(q: Cotizacion) {
  const acciones = [
    {
      clave: "gracias",
      boton: "Mandar agradecimiento",
      hecho: "Agradecimiento enviado",
      detalle: `Le escribimos para agradecer ${q.titulo}.`,
    },
    {
      clave: "resena",
      boton: "Pedir reseña en Google",
      hecho: "Reseña pedida",
      detalle: "Le pedimos una reseña en Google.",
    },
  ];
  if (q.tipo === "boda")
    acciones.push({
      clave: "proximo",
      boton: "Guardar su aniversario",
      hecho: "Aniversario guardado",
      detalle:
        "Su aniversario de bodas queda en su perfil para felicitarlos cada año.",
    });
  else if (q.tipo === "posada" || q.tipo === "empresa")
    acciones.push({
      clave: "proximo",
      boton: "Ofrecer la fecha de 2027",
      hecho: "Fecha de 2027 ofrecida",
      detalle: "Le ofrecimos apartar la misma fecha el próximo año.",
    });
  else if (q.tipo === "cumpleanos")
    acciones.push({
      clave: "proximo",
      boton: "Guardar su cumpleaños",
      hecho: "Cumpleaños guardado",
      detalle:
        "Su cumpleaños queda en su perfil para la campaña del próximo año.",
    });
  return acciones;
}
