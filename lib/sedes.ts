import {
  SEDES,
  UNIDAD,
  UNIDADES,
  type Alcance,
  type SedeId,
  type UnidadId,
} from "./data/grupo";
import { dondeDe, organiza, type DondeId } from "./data/catalogo";
import type { Cotizacion, DemoState } from "./data/tipos";

// La sede que se elige arriba del menú filtra toda la plataforma. Cada
// registro pertenece a una unidad, y cada unidad a una sede. Los eventos se
// cuentan donde pasan: los salones y el jardín son de la sede principal aunque
// los registre Silveri; lo que sale a domicilio es de Silveri.

export const TODAS = {
  nombre: "Todas las sedes",
  detalle: "Grupo Il Mercato",
} as const;

export function nombreAlcance(a: Alcance) {
  if (a === "todas") return TODAS;
  const s = SEDES.find((x) => x.id === a)!;
  return { nombre: s.nombre, detalle: s.detalle };
}

export function unidadesEnAlcance(a: Alcance) {
  return a === "todas" ? UNIDADES : UNIDADES.filter((u) => u.sede === a);
}

export function sedesEnAlcance(a: Alcance) {
  return a === "todas" ? SEDES : SEDES.filter((s) => s.id === a);
}

export function enAlcance(a: Alcance, u: UnidadId) {
  return a === "todas" || UNIDAD[u].sede === a;
}

/** De qué sede es un lugar de eventos. */
export function sedeDeDonde(d: DondeId): SedeId {
  if (d === "catering") return "catering";
  if (d === "salones" || d === "jardin") return "principal";
  return UNIDAD[d].sede;
}

export function dondeEnAlcance(a: Alcance, d: DondeId) {
  return a === "todas" || sedeDeDonde(d) === a;
}

/** Dónde pasa el evento de una cotización. */
export function sedeDeCotizacion(
  q: Pick<Cotizacion, "lugar" | "unidad">,
): SedeId {
  if (organiza(q.lugar) === "silveri") return "catering";
  return sedeDeDonde(dondeDe(q.lugar));
}

export function cotizacionEnAlcance(
  a: Alcance,
  q: Pick<Cotizacion, "lugar" | "unidad">,
) {
  return a === "todas" || sedeDeCotizacion(q) === a;
}

/**
 * Lo que ve la plataforma con la sede elegida: reservas, cotizaciones,
 * presupuestos, mantenimiento y clientes de esa sede. Lo que es de todo el
 * grupo (empresas, campañas enviadas, plantillas, catálogo) no se filtra.
 */
export function filtrarPorSede(e: DemoState): DemoState {
  const a = e.sede;
  if (a === "todas") return e;
  const dentro = (u: UnidadId) => UNIDAD[u].sede === a;

  const cotizaciones = e.cotizaciones.filter((q) => cotizacionEnAlcance(a, q));
  const reservas = e.reservas.filter((r) => dentro(r.unidad));
  const espera = e.espera.filter((w) => dentro(w.unidad));
  const interacciones = e.interacciones.filter((i) => dentro(i.unidad));

  // Un cliente es de la sede si vino, reservó o cotizó ahí.
  const ids = new Set<string>();
  for (const i of interacciones) ids.add(i.clienteId);
  for (const r of reservas) ids.add(r.clienteId);
  for (const w of espera) if (w.clienteId) ids.add(w.clienteId);
  for (const q of cotizaciones) ids.add(q.clienteId);

  // Clientes de hoy: si el restaurante elegido no es de esta sede, el primero que sí.
  const restaurantes = unidadesEnAlcance(a).filter((u) => u.id !== "silveri");
  const unidad = dentro(e.unidad)
    ? e.unidad
    : (restaurantes[0]?.id ?? e.unidad);

  return {
    ...e,
    unidad,
    clientes: e.clientes.filter((c) => ids.has(c.id)),
    interacciones,
    reservas,
    espera,
    sinDatos: Object.fromEntries(
      Object.entries(e.sinDatos).filter(([u]) => dentro(u as UnidadId)),
    ),
    cotizaciones,
    requisiciones: e.requisiciones.filter((x) => dentro(x.unidad)),
    presupuestos: e.presupuestos.filter((x) => dentro(x.unidad)),
    responsables: e.responsables.filter((x) => dentro(x.unidad)),
    ordenes: e.ordenes.filter((x) => dentro(x.unidad)),
    equipos: e.equipos.filter((x) => dentro(x.unidad)),
    preventivos: e.preventivos.filter((x) => dentro(x.unidad)),
  };
}
