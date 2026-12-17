// Avisos al equipo: a quién le llega cada nota de Clientes de hoy y por dónde.
// Cada persona elige sus canales: notificación en la app, WhatsApp, SMS o correo.

import { COORDINADORES } from "./data/catalogo";
import { gerenteDe } from "./data/mantenimiento-semilla";
import { RESTAURANTES, type UnidadId } from "./data/grupo";
import type { CanalAviso, DemoState } from "./data/tipos";

export type { CanalAviso };

export const CANALES_AVISO: {
  id: CanalAviso;
  nombre: string;
  corto: string;
  detalle: string;
}[] = [
  {
    id: "app",
    nombre: "Notificación en la app",
    corto: "la app",
    detalle: "Le suena en el celular con la app instalada",
  },
  {
    id: "whatsapp",
    nombre: "WhatsApp",
    corto: "WhatsApp",
    detalle: "Desde el número de WhatsApp del grupo",
  },
  {
    id: "sms",
    nombre: "Mensaje de texto",
    corto: "SMS",
    detalle: "Sirve aunque no tenga datos",
  },
  {
    id: "correo",
    nombre: "Correo",
    corto: "correo",
    detalle: "Para lo que no es urgente",
  },
];

export const CANALES_INICIALES: CanalAviso[] = ["app", "whatsapp"];

/** Gerentes que no están en la semilla de mantenimiento (sucursal centro y Parras). */
const OTROS_GERENTES: Partial<Record<UnidadId, string>> = {
  "terrazza-romana-centro": "Iván Treviño, gerente",
  "il-conde-centro": "Mónica Dávila, gerente",
  "barrica-de-fuego": "Rodrigo Arizpe, gerente",
};

function gerenteCompleto(u: UnidadId) {
  const g = gerenteDe(u);
  return g === "Gerencia" ? (OTROS_GERENTES[u] ?? "Gerencia, gerente") : g;
}

/** "Paty Cárdenas" */
export function gerenteEnTurno(u: UnidadId) {
  return gerenteCompleto(u).split(",")[0];
}

export interface PersonaEquipo {
  nombre: string;
  puesto: string;
  unidad?: UnidadId;
  telefono: string;
  correo: string;
  /** Para qué le llegan avisos */
  motivo: string;
}

function contacto(nombre: string, i: number) {
  const [n, a = ""] = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(" ");
  return {
    telefono: `844 410 ${String(2100 + i * 37).padStart(4, "0")}`,
    correo: `${n}.${a}@ilmercato.mx`,
  };
}

/** Gerentes en turno de cada restaurante y coordinadores de eventos. */
export function equipo(): PersonaEquipo[] {
  const gerentes = RESTAURANTES.map((u, i) => {
    const [nombre, puesto = "gerente"] = gerenteCompleto(u.id).split(", ");
    return {
      nombre,
      puesto: `${puesto[0].toUpperCase()}${puesto.slice(1)} en turno`,
      unidad: u.id,
      motivo: "Cumpleaños, aniversarios y clientes que regresan",
      ...contacto(nombre, i),
    };
  });
  const coordinadores = COORDINADORES.map((nombre, i) => ({
    nombre,
    puesto: "Coordinación de eventos",
    motivo: "Clientes con un evento apartado que vienen hoy",
    ...contacto(nombre, 40 + i),
  }));
  return [...gerentes, ...coordinadores];
}

export function canalesDe(
  estado: Pick<DemoState, "avisosEquipo">,
  nombre: string,
): CanalAviso[] {
  return estado.avisosEquipo[nombre] ?? CANALES_INICIALES;
}

/** "la app y WhatsApp", "la app, WhatsApp y SMS" */
export function listaCanales(canales: CanalAviso[]) {
  const nombres = CANALES_AVISO.filter((c) => canales.includes(c.id)).map(
    (c) => c.corto,
  );
  if (nombres.length <= 1) return nombres[0] ?? "ningún canal";
  return `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}
