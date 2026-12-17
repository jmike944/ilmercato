// Campañas ya enviadas, armadas con los datos de visitas de cada fecha.
// Se mandaron por correo: WhatsApp necesita la cuenta de WhatsApp Business.

import { AHORA, local } from "../formato";
import type { UnidadId } from "./grupo";
import type { CampanaEnviada, Cliente, Cotizacion, Interaccion } from "./tipos";

function aleatorio(semilla: number) {
  let a = semilla;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DIA = 86_400_000;
const f = (m: number, d: number, h = 10, y = 2026) => local(y, m, d, h, 0);

interface Molde {
  id: string;
  nombre: string;
  segmento: string;
  publico: string;
  enviada: number;
  /** De qué restaurante sale; si no, del que más visita el cliente */
  unidad?: UnidadId;
  asunto: string;
  mensaje: string;
  /** Parte de quienes la recibieron que la usaron */
  tasa: number;
  /** Lo que gasta cada mesa, aproximado */
  ticket: [number, number];
  /** Quién entra, con lo que se sabía ese día */
  entra: (
    c: Cliente,
    visitas: Interaccion[],
    cot: Cotizacion[],
    enviada: number,
  ) => boolean;
}

/** Las campañas que salieron con el diseño de una plantilla de correo */
const PLANTILLA_DE: Record<string, string> = {
  "cmp-te-extranamos": "pl-c-extranamos",
  "cmp-posadas": "pl-c-posada",
  "cmp-cumple-octubre": "pl-c-cumple",
};

const MOLDES: Molde[] = [
  {
    id: "cmp-te-extranamos",
    nombre: "Te extrañamos",
    segmento: "dejaron",
    tasa: 0.14,
    ticket: [900, 2400],
    publico: "Venían seguido y llevaban más de dos meses sin venir",
    enviada: f(8, 8),
    asunto: "Hace mucho que no te vemos",
    mensaje:
      "Hola {nombre}, hace tiempo que no te vemos en {restaurante}. Esta semana te esperamos con el postre de la casa por nuestra cuenta.",
    entra: (_c, v, _q, d) => {
      const antes = v.filter((x) => x.fecha < d);
      return (
        antes.length >= 2 &&
        d - antes[0].fecha > 45 * DIA &&
        d - antes[0].fecha < 400 * DIA
      );
    },
  },
  {
    id: "cmp-posadas",
    nombre: "Aparta tu posada 2026",
    segmento: "silveri",
    tasa: 0.2,
    ticket: [0, 0],
    publico: "Celebraron un evento con Silveri",
    unidad: "silveri",
    enviada: f(8, 22),
    asunto: "Las fechas de diciembre se están llenando",
    mensaje:
      "Hola {nombre}, gracias por celebrar con Silveri. Ya estamos apartando fechas para posadas de diciembre; si nos escribes este mes, la degustación va por nuestra cuenta.",
    entra: (_c, _v, q, d) =>
      q.some(
        (x) =>
          x.creada < d &&
          (x.etapa === "realizada" ||
            x.etapa === "liquidada" ||
            x.etapa === "anticipo" ||
            x.etapa === "aprobada"),
      ),
  },
  {
    id: "cmp-cumple-octubre",
    nombre: "Cumpleaños y aniversarios de otoño",
    segmento: "aniversario",
    tasa: 0.3,
    ticket: [1800, 4200],
    publico: "Su cumpleaños o aniversario cae en octubre o noviembre",
    enviada: f(8, 28),
    asunto: "Se acerca tu fecha",
    mensaje:
      "Hola {nombre}, se acerca tu fecha especial. Reserva en {restaurante} y la botella de vino para brindar va por nuestra cuenta.",
    entra: (c) =>
      [c.cumpleanos?.mes, c.aniversario?.mes].some((m) => m === 9 || m === 10),
  },
  {
    id: "cmp-vinos-conde",
    nombre: "Noche de vinos en Il Conde",
    segmento: "favorita",
    tasa: 0.22,
    ticket: [2600, 5200],
    publico: "Ya fueron a Il Conde",
    unidad: "il-conde",
    enviada: f(9, 14),
    asunto: "Maridaje de cinco tiempos, jueves 29",
    mensaje:
      "Hola {nombre}, el jueves 29 hacemos una cena maridaje de cinco tiempos en Il Conde con vinos de Parras. Son 40 lugares.",
    entra: (_c, v, _q, d) =>
      v.filter((x) => x.fecha < d && x.unidad.startsWith("il-conde")).length >=
      1,
  },
  {
    id: "cmp-no-llegaron",
    nombre: "Te guardamos otra mesa",
    segmento: "no-llegaron",
    tasa: 0.2,
    ticket: [1100, 2800],
    publico: "No llegaron a una reservación en los últimos 60 días",
    enviada: f(10, 5),
    asunto: "¿Reagendamos?",
    mensaje:
      "Hola {nombre}, vimos que no pudiste llegar a tu reservación. Cuando quieras te guardamos otra mesa en {restaurante}.",
    entra: () => false,
  },
  {
    id: "cmp-navidad",
    nombre: "Cena de Navidad 2026",
    segmento: "fechas",
    tasa: 0.12,
    ticket: [2400, 6800],
    publico: "Vinieron en diciembre pasado",
    enviada: f(10, 25),
    asunto: "Tu mesa para Navidad",
    mensaje:
      "Hola {nombre}, el año pasado nos acompañaste en diciembre. Ya abrimos reservaciones para la cena del 24 en {restaurante}.",
    entra: (_c, v, _q, d) =>
      v.some(
        (x) =>
          x.fecha >= local(2025, 11, 1, 0, 0) &&
          x.fecha < local(2026, 0, 7, 0, 0) &&
          x.fecha < d,
      ),
  },
];

function favorita(visitas: Interaccion[]): UnidadId {
  const conteo = new Map<UnidadId, number>();
  for (const v of visitas)
    conteo.set(v.unidad, (conteo.get(v.unidad) ?? 0) + 1);
  return (
    [...conteo.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "terrazza-romana"
  );
}

export function campanasEnviadas(
  clientes: Cliente[],
  interacciones: Interaccion[],
  cotizaciones: Cotizacion[],
): { campanas: CampanaEnviada[]; interacciones: Interaccion[] } {
  const r = aleatorio(20261221);
  const visitasDe = new Map<string, Interaccion[]>();
  const noLlegoDe = new Map<string, number[]>();
  for (const i of interacciones) {
    if (i.tipo === "reserva" || i.tipo === "sin-reserva") {
      const l = visitasDe.get(i.clienteId) ?? [];
      l.push(i);
      visitasDe.set(i.clienteId, l);
    } else if (i.tipo === "no-llego") {
      noLlegoDe.set(i.clienteId, [
        ...(noLlegoDe.get(i.clienteId) ?? []),
        i.fecha,
      ]);
    }
  }
  for (const l of visitasDe.values()) l.sort((a, b) => b.fecha - a.fecha);
  const cotDe = new Map<string, Cotizacion[]>();
  for (const q of cotizaciones)
    cotDe.set(q.clienteId, [...(cotDe.get(q.clienteId) ?? []), q]);

  const campanas: CampanaEnviada[] = [];
  const mensajes: Interaccion[] = [];
  for (const m of MOLDES) {
    const ids = clientes
      .filter((c) => c.consentimiento.correo && c.creado < m.enviada)
      .filter((c) =>
        m.segmento === "no-llegaron"
          ? (noLlegoDe.get(c.id) ?? []).some(
              (t) => t < m.enviada && m.enviada - t < 60 * DIA,
            )
          : m.entra(
              c,
              visitasDe.get(c.id) ?? [],
              cotDe.get(c.id) ?? [],
              m.enviada,
            ),
      )
      .map((c) => c.id);
    const enviados = ids.length;
    const entregados = Math.round(enviados * (0.95 + r() * 0.04));
    const abrieron = Math.round(entregados * (0.34 + r() * 0.16));
    const bajas = Math.round(enviados * (0.004 + r() * 0.008));
    campanas.push({
      id: m.id,
      nombre: m.nombre,
      segmento: m.segmento,
      publico: m.publico,
      canal: "correo",
      asunto: m.asunto,
      mensaje: m.mensaje,
      plantillaId: PLANTILLA_DE[m.id],
      enviada: m.enviada,
      clienteIds: ids,
      entregados,
      abrieron,
      bajas,
    });
    // Quienes usaron la campaña: una visita (o una cotización, en la de Silveri) dentro de los 30 días.
    // Barajeo Fisher-Yates: un sort con comparador al azar da otro orden en
    // cada motor de JavaScript y el servidor no coincidiría con el navegador.
    const barajados = [...ids];
    for (let i = barajados.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [barajados[i], barajados[j]] = [barajados[j], barajados[i]];
    }
    const usaron = barajados.slice(
      0,
      Math.max(1, Math.round(ids.length * m.tasa)),
    );
    for (const id of usaron) {
      const dia = 2 + Math.floor(r() * 24);
      const fecha = m.enviada + dia * DIA + (r() < 0.5 ? 4 : 10.5) * 3_600_000;
      if (fecha > AHORA) continue;
      if (m.segmento === "silveri") {
        mensajes.push({
          id: `ic-${m.id}-${id}`,
          clienteId: id,
          fecha,
          tipo: "mensaje",
          unidad: "silveri",
          canal: "correo",
          detalle:
            "Hola, nos interesa cotizar la posada de este año. ¿Qué fechas tienen?",
          campanaId: m.id,
        });
        continue;
      }
      const personas = 2 + Math.floor(r() * 5);
      const monto =
        Math.round((m.ticket[0] + r() * (m.ticket[1] - m.ticket[0])) / 10) * 10;
      mensajes.push({
        id: `iv-${m.id}-${id}`,
        clienteId: id,
        fecha,
        tipo: "reserva",
        unidad:
          m.unidad && m.unidad !== "silveri"
            ? m.unidad
            : favorita(visitasDe.get(id) ?? []),
        canal: "correo",
        personas,
        monto,
        detalle: `Reservó desde la campaña «${m.nombre}».`,
        campanaId: m.id,
      });
    }
    for (const id of ids)
      mensajes.push({
        id: `im-${m.id}-${id}`,
        clienteId: id,
        fecha: m.enviada,
        tipo: "seguimiento",
        unidad: m.unidad ?? favorita(visitasDe.get(id) ?? []),
        canal: "correo",
        detalle: `Campaña «${m.nombre}».`,
      });
  }
  return {
    campanas: campanas.sort((a, b) => b.enviada - a.enviada),
    interacciones: mensajes,
  };
}
