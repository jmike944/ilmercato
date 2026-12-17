// Meta (Facebook e Instagram): listas como públicos y resultados simulados de
// los anuncios. En la demo no se manda nada a Meta.

import { diasEntre } from "./formato";
import type {
  AnuncioMeta,
  Cliente,
  DemoState,
  ObjetivoAnuncio,
} from "./data/tipos";
import type { Miembro } from "./listas";

const DIA = 86_400_000;

/** Solo va a Meta quien aceptó recibir promociones, por WhatsApp o por correo. */
export const aceptaMeta = (c: Cliente) =>
  c.consentimiento.whatsapp || c.consentimiento.correo;

function azar(texto: string) {
  let h = 2166136261;
  for (const ch of texto) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h / 4294967296;
}

/** Qué parte de la lista encuentra Meta: entre 55 y 70 %, fija por lista. */
export const tasaMeta = (listaId: string) =>
  (55 + Math.round(azar(listaId) * 15)) / 100;

export const publicoDe = (estado: Pick<DemoState, "meta">, listaId: string) =>
  estado.meta.publicos.find((p) => p.lista === listaId);

/** Cuántos de la lista van a Meta y cuántos encuentra. */
export function cuentaPublico(miembros: Miembro[], tasa: number) {
  const enviados = miembros.filter((m) => aceptaMeta(m.cliente)).length;
  return {
    enviados,
    encontrados: Math.round(enviados * tasa),
    sinPermiso: miembros.length - enviados,
  };
}

/** Meta pide al menos esto para mostrarle un anuncio a una lista. */
export const MINIMO_PUBLICO = 100;

export const OBJETIVOS: Record<
  ObjetivoAnuncio,
  { nombre: string; resultado: string; boton: string; descripcion: string }
> = {
  mensajes: {
    nombre: "Mensajes por WhatsApp",
    resultado: "Mensajes",
    boton: "Enviar mensaje",
    descripcion: "El botón abre un chat de WhatsApp con el restaurante.",
  },
  reservaciones: {
    nombre: "Reservaciones",
    resultado: "Reservaciones",
    boton: "Reservar",
    descripcion: "El botón lleva a reservar en línea.",
  },
  sitio: {
    nombre: "Visitas al sitio",
    resultado: "Visitas al sitio",
    boton: "Más información",
    descripcion: "El botón lleva a la página del restaurante.",
  },
};

export type DatosSimulacion = Pick<
  AnuncioMeta,
  "id" | "uso" | "personas" | "objetivo" | "presupuestoDiario"
>;

/** Lo que daría un anuncio después de cierto número de días (simulado). */
export function simular(a: DatosSimulacion, dias: number) {
  const j = azar(a.id);
  // A quien ya es cliente le cuesta más cada impresión, pero responde más.
  const conocidos = a.uso === "lista";
  const cpm = conocidos ? 80 + 20 * j : 36 + 12 * j;
  const posibles = ((a.presupuestoDiario * 0.97) / cpm) * 1000;
  // Un público chico no deja gastar todo: Meta no repite el anuncio sin fin.
  const tope = conocidos ? a.personas * 1.6 : Infinity;
  const porDia = Math.min(posibles, tope);
  const impresiones = Math.round(porDia * dias);
  const gasto = Math.round((impresiones * cpm) / 1000);
  const frecuencia = Math.min(conocidos ? 6 : 3.2, 1.2 + 0.11 * dias);
  const alcance = Math.round(
    Math.min(a.personas * (conocidos ? 0.93 : 0.8), impresiones / frecuencia),
  );
  const ctr = conocidos ? 0.022 + 0.01 * j : 0.009 + 0.005 * j;
  const clics = Math.round(impresiones * ctr);
  const conversion =
    { mensajes: 0.2, reservaciones: 0.06, sitio: 0.78 }[a.objetivo] *
    (conocidos ? 1.4 : 1);
  const resultados = Math.round(clics * Math.min(0.95, conversion));
  return {
    alcance,
    impresiones,
    clics,
    gasto,
    resultados,
    costoPorResultado: resultados ? gasto / resultados : 0,
    /** Meta gastó menos del presupuesto porque el público es chico */
    limitado: porDia < posibles * 0.9,
    gastoDia: Math.round((porDia * cpm) / 1000),
  };
}

export function diasDeAnuncio(a: Pick<AnuncioMeta, "inicio" | "fin">) {
  return Math.max(1, diasEntre(a.inicio, a.fin) + 1);
}

/** En qué va el anuncio: programado, activo (día n de m) o terminado. */
export function estadoAnuncio(a: AnuncioMeta, ahora: number) {
  const duracion = diasDeAnuncio(a);
  if (ahora < a.inicio)
    return { tipo: "programado" as const, dia: 0, duracion };
  if (ahora >= a.fin + DIA)
    return { tipo: "terminado" as const, dia: duracion, duracion };
  const dia = Math.min(duracion, diasEntre(a.inicio, ahora) + 1);
  return { tipo: "activo" as const, dia, duracion };
}

export function resultadosAnuncio(a: AnuncioMeta, ahora: number) {
  const estado = estadoAnuncio(a, ahora);
  return {
    estado,
    presupuesto: a.presupuestoDiario * estado.duracion,
    ...simular(a, estado.dia),
  };
}
