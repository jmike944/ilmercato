// Google Calendar (simulado): qué calendarios crea la plataforma, en cuál cae
// cada evento y cómo se ve ahí. Nada se guarda dos veces: todo sale de la etapa
// de la cotización. Con anticipo aparece como apartado, al liquidarse queda
// confirmado y si se pierde se borra. Va en un solo sentido, de la plataforma a Google.

import { COORDINADORES, LUGARES, lugarDe, organiza } from "./data/catalogo";
import { colorUnidad } from "./data/grupo";
import { gerenteDe } from "./data/mantenimiento-semilla";
import type {
  ControlEvento,
  Cotizacion,
  DemoState,
  Etapa,
  GoogleCalendar,
  ModoCalendario,
} from "./data/tipos";
import { controlDe, pagosDe } from "./eventos";
import {
  dinero,
  diasEntre,
  fechaCorta,
  fechaLarga,
  hora,
  inicioDelDia,
  plural,
} from "./formato";

const DOMINIO = "ilmercato.ejemplo.mx";
/** Cuenta de Google del grupo (ficticia) */
export const CUENTA_GOOGLE = `eventos@${DOMINIO}`;
const ENLACE = `${DOMINIO}/eventos`;
export const RUTA_GOOGLE = "/eventos/google-calendar";

export const MODOS: Record<
  ModoCalendario,
  { nombre: string; detalle: string }
> = {
  lugar: {
    nombre: "Un calendario por lugar",
    detalle:
      "Cada gerente ve lo que pasa en su restaurante o salón, y Silveri lo que sale a domicilio.",
  },
  coordinador: {
    nombre: "Uno por coordinador",
    detalle: "Cada coordinador ve solo los eventos que lleva.",
  },
};

export interface Persona {
  correo: string;
  quien: string;
}

export interface Calendario {
  id: string;
  nombre: string;
  color: string;
  /** Con quién se comparte este calendario en particular */
  propios: Persona[];
}

export type EstadoGoogle = "apartado" | "confirmado";

const sinAcentos = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slug = (s: string) =>
  sinAcentos(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const correoDe = (nombre: string) =>
  `${sinAcentos(nombre).toLowerCase().trim().replace(/\s+/g, ".")}@${DOMINIO}`;

/** Se comparten en todos los calendarios, con permiso de solo ver. */
export function paraTodos(modo: ModoCalendario): Persona[] {
  const base = [
    { correo: `cocina.eventos@${DOMINIO}`, quien: "Cocina de eventos" },
    { correo: `direccion@${DOMINIO}`, quien: "Dirección" },
  ];
  return modo === "lugar"
    ? [
        {
          correo: `coordinacion@${DOMINIO}`,
          quien: "Coordinadores de eventos",
        },
        ...base,
      ]
    : base;
}

// ─── Calendarios ─────────────────────────────────────────────────────────────

const SILVERI = "lugar:silveri";
const COLORES_EXTRA = ["#5b6fa8", "#7d6bb0", "#4f8a6e", "#a06a4f", "#6b7a8c"];

function idLugar(lugar: string) {
  return organiza(lugar) === "silveri" ? SILVERI : `lugar:${slug(lugar)}`;
}
const idCoordinador = (nombre: string) => `coord:${slug(nombre)}`;

/** Quién lleva el lugar: el gerente del restaurante, banquetes o Silveri. */
function encargadoDe(lugar: string): Persona {
  const l = lugarDe(lugar);
  if (l?.donde === "salones" || l?.donde === "jardin")
    return { correo: `banquetes@${DOMINIO}`, quien: "Capitán de banquetes" };
  if (l?.unidad === "barrica-de-fuego")
    return {
      correo: `barrica@${DOMINIO}`,
      quien: "Gerencia de Barrica de Fuego",
    };
  const [nombre, puesto] = gerenteDe(l?.unidad ?? "silveri").split(", ");
  return puesto
    ? { correo: correoDe(nombre), quien: `${nombre}, ${puesto}` }
    : { correo: `gerencia@${DOMINIO}`, quien: "Gerencia" };
}

function calendariosPorLugar(extra: string[]): Calendario[] {
  const propios = LUGARES.filter((l) => l.organiza === "il-mercato").map(
    (l, i) => ({
      id: idLugar(l.nombre),
      nombre: l.nombre,
      color:
        l.unidad === "silveri"
          ? COLORES_EXTRA[i % COLORES_EXTRA.length]
          : colorUnidad(l.unidad),
      propios: [encargadoDe(l.nombre)],
    }),
  );
  const silveri: Calendario = {
    id: SILVERI,
    nombre: "Silveri a domicilio",
    color: colorUnidad("silveri"),
    propios: [
      {
        correo: `logistica.silveri@${DOMINIO}`,
        quien: "Logística de Silveri",
      },
    ],
  };
  // Un lugar que no está en el catálogo también tiene su calendario.
  const otros = extra
    .filter((x) => !propios.some((c) => c.id === idLugar(x)))
    .filter((x) => idLugar(x) !== SILVERI)
    .map((x, i) => ({
      id: idLugar(x),
      nombre: x,
      color: COLORES_EXTRA[(i + 2) % COLORES_EXTRA.length],
      propios: [encargadoDe(x)],
    }));
  return [...propios, ...otros, silveri];
}

function calendariosPorCoordinador(extra: string[]): Calendario[] {
  const nombres = [
    ...COORDINADORES,
    ...extra.filter((x) => !(COORDINADORES as string[]).includes(x)),
  ];
  return nombres.map((n, i) => ({
    id: idCoordinador(n),
    nombre: n === "Sin asignar" ? "Sin coordinador asignado" : n,
    color: COLORES_EXTRA[i % COLORES_EXTRA.length],
    propios:
      n === "Sin asignar"
        ? [
            {
              correo: `coordinacion@${DOMINIO}`,
              quien: "Coordinadores de eventos",
            },
          ]
        : [{ correo: correoDe(n), quien: `${n}, coordinación` }],
  }));
}

/** Calendarios que crea la plataforma en la cuenta del grupo; desde = primer día que se sube. */
export function calendarios(
  estado: Pick<DemoState, "cotizaciones" | "eventos">,
  modo: ModoCalendario,
  desde: number,
): Calendario[] {
  const eventos = estado.cotizaciones.filter(
    (q) => estadoDeEtapa(q.etapa) && q.fechaEvento >= inicioDelDia(desde),
  );
  return modo === "lugar"
    ? calendariosPorLugar([...new Set(eventos.map((q) => q.lugar))])
    : calendariosPorCoordinador([
        ...new Set(eventos.map((q) => controlDe(estado, q).coordinador)),
      ]);
}

/** Id del calendario donde cae un evento. */
export function calendarioDe(
  q: Cotizacion,
  c: ControlEvento,
  modo: ModoCalendario,
) {
  return modo === "lugar" ? idLugar(q.lugar) : idCoordinador(c.coordinador);
}

// ─── Cada evento en Google ───────────────────────────────────────────────────

function estadoDeEtapa(e: Etapa | null): EstadoGoogle | null {
  if (e === "anticipo") return "apartado";
  if (e === "liquidada" || e === "realizada") return "confirmado";
  return null;
}

/** Etapa que tenía la cotización en un momento, según su historial. */
function etapaAl(q: Cotizacion, ms: number): Etapa | null {
  let mejor: { etapa: Etapa; fecha: number } | null = null;
  for (const h of q.historial)
    if (h.fecha <= ms && (!mejor || h.fecha >= mejor.fecha)) mejor = h;
  return mejor?.etapa ?? null;
}

const conectado = (
  g: GoogleCalendar,
): g is GoogleCalendar & {
  cuenta: string;
  conectadoEn: number;
} => !!g.cuenta && g.conectadoEn != null;

/** La plataforma sube los eventos del día en que se conecta en adelante. */
const entraPorFecha = (q: Cotizacion, g: { conectadoEn: number }) =>
  q.fechaEvento >= inicioDelDia(g.conectadoEn);

/**
 * Cómo está el evento en Google, o null si no está ahí.
 * Sale de la etapa: anticipo = apartado (tentativo); liquidada o realizada = confirmado.
 */
export function enGoogle(
  q: Cotizacion,
  g: GoogleCalendar,
): EstadoGoogle | null {
  if (!conectado(g) || !entraPorFecha(q, g)) return null;
  return estadoDeEtapa(q.etapa);
}

/** Última vez que la plataforma tocó este evento en Google. */
export function sincronizadoEn(
  q: Cotizacion,
  c: ControlEvento,
  g: GoogleCalendar,
) {
  if (!conectado(g)) return null;
  // Cada cambio de etapa o de saldo se sube en ese momento.
  const cambios = [q.etapaDesde, ...c.pagos.map((p) => p.fecha)].filter(
    (t) => t >= g.conectadoEn,
  );
  return Math.max(g.conectadoEn, g.ultimaSync ?? 0, ...cambios);
}

/** Si un evento apartado o confirmado se perdió después de conectar, cuándo se borró. */
export function borradoEn(q: Cotizacion, g: GoogleCalendar) {
  if (!conectado(g) || q.etapa !== "perdida" || !entraPorFecha(q, g))
    return null;
  const h = [...q.historial].reverse().find((x) => x.etapa === "perdida");
  if (!h) return null;
  const antes = estadoDeEtapa(etapaAl(q, h.fecha - 1));
  if (!antes) return null;
  return Math.max(h.fecha, g.conectadoEn);
}

/** Así se ve la entrada en Google Calendar. */
export function entradaGoogle(
  q: Cotizacion,
  c: ControlEvento,
  estado: EstadoGoogle,
) {
  const p = pagosDe(q, c);
  const horas = q.tipo === "boda" || q.tipo === "xv" ? 6 : 5;
  const fin = q.fechaEvento + horas * 3600_000;
  const destino = lugarDe(q.lugar)?.destino;
  const dia = fechaLarga(q.fechaEvento);
  return {
    titulo: `${estado === "apartado" ? "Apartado · " : ""}${q.titulo} · ${q.invitados} personas`,
    cuando: `${dia[0].toUpperCase()}${dia.slice(1)}, ${hora(q.fechaEvento)} a ${hora(fin)}`,
    lugar: destino
      ? `${q.lugar}, ${destino.zona}`
      : q.lugar.includes("Parras")
        ? q.lugar
        : q.lugar.includes("Il Mercato")
          ? `${q.lugar}, Saltillo`
          : `${q.lugar}, Il Mercato, Saltillo`,
    /** Así lo marca Google: tentativo o confirmado */
    estado: estado === "apartado" ? "Tentativo" : "Confirmado",
    descripcion: [
      ["Folio", q.folio],
      ["Invitados", String(q.invitados)],
      ["Menú", q.paquete],
      ["Coordina", c.coordinador],
      [
        "Saldo",
        p.saldo > 0
          ? `${dinero(p.saldo)}, vence el ${fechaCorta(p.venceSaldo)}`
          : "Pagado completo",
      ],
    ] as const,
    enlace: `${ENLACE}/${q.id}`,
  };
}

// ─── Resumen y movimientos ───────────────────────────────────────────────────

/** Eventos próximos que hay en cada calendario. */
export function resumenCalendarios(
  estado: Pick<DemoState, "cotizaciones" | "eventos" | "googleCalendar">,
  modo: ModoCalendario,
  ahora: number,
) {
  const g = estado.googleCalendar;
  const proximos = estado.cotizaciones.filter(
    (q) =>
      q.fechaEvento >= inicioDelDia(ahora) &&
      estadoDeEtapa(q.etapa) &&
      (!conectado(g) || entraPorFecha(q, g)),
  );
  const desde = conectado(g) ? Math.min(g.conectadoEn, ahora) : ahora;
  return calendarios(estado, modo, desde).map((cal) => {
    const eventos = proximos.filter(
      (q) => calendarioDe(q, controlDe(estado, q), modo) === cal.id,
    );
    return {
      cal,
      eventos,
      apartados: eventos.filter((q) => q.etapa === "anticipo").length,
      confirmados: eventos.filter((q) => q.etapa !== "anticipo").length,
    };
  });
}

export interface Movimiento {
  fecha: number;
  texto: string;
  tono: "ok" | "revisar" | "alerta" | "neutral";
  q?: Cotizacion;
}

/** Lo que la plataforma ha subido a Google, a partir del historial de las cotizaciones. */
export function movimientos(
  estado: Pick<DemoState, "cotizaciones" | "eventos" | "googleCalendar">,
): Movimiento[] {
  const g = estado.googleCalendar;
  if (!conectado(g)) return [];
  const desde = g.conectadoEn;
  const lista: Movimiento[] = [];
  const subidos = estado.cotizaciones.filter(
    (q) => entraPorFecha(q, g) && estadoDeEtapa(etapaAl(q, desde)),
  ).length;
  lista.push({
    fecha: desde,
    texto: `Se conectó y se subieron ${plural(subidos, "evento", "eventos")}`,
    tono: "neutral",
  });
  for (const q of estado.cotizaciones) {
    if (!entraPorFecha(q, g)) continue;
    const etapas = new Set<number>();
    for (const h of q.historial) {
      if (h.fecha <= desde) continue;
      const antes = estadoDeEtapa(etapaAl(q, h.fecha - 1));
      const cambio: Omit<Movimiento, "fecha" | "q"> | null =
        h.etapa === "anticipo" && !antes
          ? { texto: "Se agregó como apartado", tono: "revisar" }
          : h.etapa === "liquidada" && antes !== "confirmado"
            ? { texto: "Pasó a confirmado", tono: "ok" }
            : h.etapa === "perdida" && antes
              ? { texto: "Se borró del calendario", tono: "alerta" }
              : null;
      if (!cambio) continue;
      lista.push({ ...cambio, fecha: h.fecha, q });
      etapas.add(h.fecha);
    }
    // Un pago cambia el saldo de la descripción.
    if (!estadoDeEtapa(q.etapa)) continue;
    for (const p of controlDe(estado, q).pagos)
      if (p.fecha > desde && !etapas.has(p.fecha))
        lista.push({
          fecha: p.fecha,
          texto: "Se actualizó el saldo",
          tono: "neutral",
          q,
        });
  }
  if (g.ultimaSync && g.ultimaSync > desde)
    lista.push({
      fecha: g.ultimaSync,
      texto: "Se sincronizó todo",
      tono: "neutral",
    });
  return lista.sort((a, b) => b.fecha - a.fecha);
}

/** "hace un momento", "hace 12 min", "hoy a las 14:05", "el 12 dic a las 9:30" */
export function cuandoSync(ms: number, ahora: number) {
  const min = Math.round((ahora - ms) / 60_000);
  if (min < 1) return "hace un momento";
  if (min < 60) return `hace ${min} min`;
  if (diasEntre(ms, ahora) === 0) return `hoy a las ${hora(ms)}`;
  return `el ${fechaCorta(ms)} a las ${hora(ms)}`;
}

/** Validación sencilla de correo para compartir. */
export const correoValido = (s: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
