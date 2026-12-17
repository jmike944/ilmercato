// Resumen del grupo: lo principal de cada unidad en una sola vista, para que
// dirección no tenga que entrar a cada módulo ni a cada restaurante.

import { unidadesEnAlcance } from "./sedes";
import { UNIDAD, SEDES, type UnidadId } from "./data/grupo";
import { MESES_DATOS, serie, acumulado } from "./data/metricas";
import { ETAPAS_ABIERTAS } from "./data/catalogo";
import type { Cotizacion, DemoState, OrdenTrabajo } from "./data/tipos";
import { esUrgente } from "@/components/cotizaciones/comun";
import {
  comoVa,
  gastoPeriodo,
  totalCotizacion,
  type GastoPeriodo,
  type ResumenCliente,
} from "./selectores";
import { invitadosDeHoy, motivo } from "./hoy";
import { controlDe, proximos, situacionDe } from "./eventos";
import { abierta, fueraDeTiempo } from "./mantenimiento";
import { pct, plural } from "./formato";

/** Último mes completo (noviembre): el archivo de diciembre llega al cerrar el mes. */
export const MES_RESUMEN = MESES_DATOS - 1;

export interface Comparacion {
  actual: number;
  anterior: number | null;
  /** Cambio contra el mismo periodo de 2025; null si no hay dato */
  cambio: number | null;
}

export interface Aviso {
  clave: string;
  tono: "alerta" | "revisar";
  texto: string;
  href: string;
}

export interface ResumenUnidad {
  unidad: UnidadId;
  /** Ventas, o ingreso por eventos en Silveri */
  principal: { etiqueta: string; mes: Comparacion | null; anio: Comparacion | null };
  ticket: number | null;
  regresaron: number | null;
  /** null en Silveri: no recibe comensales */
  hoy: {
    clientes: number;
    personas: number;
    porLlegar: number;
    porAtender: number;
  } | null;
  cotizaciones: { abiertas: Cotizacion[]; monto: number; urgentes: number };
  eventos: { proximos: Cotizacion[]; atrasados: number };
  presupuesto: GastoPeriodo | null;
  compras: { porAutorizar: number };
  mantenimiento: {
    abiertas: OrdenTrabajo[];
    fueraDeTiempo: number;
    detienen: number;
  };
  avisos: Aviso[];
}

function comparar(
  y2026: (number | null)[],
  y2025: (number | null)[],
  hasta?: number,
): Comparacion | null {
  const actual =
    hasta == null ? y2026[MES_RESUMEN] : sumar(y2026.slice(0, hasta));
  if (actual == null) return null;
  const anterior =
    hasta == null ? y2025[MES_RESUMEN] : sumar(y2025.slice(0, hasta));
  return {
    actual,
    anterior,
    cambio: anterior ? actual / anterior - 1 : null,
  };
}

function sumar(v: (number | null)[]) {
  const vals = v.filter((x): x is number => x != null);
  return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
}

export function resumenUnidad(
  estado: DemoState,
  resumenes: Map<string, ResumenCliente>,
  u: UnidadId,
  gastos = gastoPeriodo(estado),
): ResumenUnidad {
  const esCatering = u === "silveri";

  // Ventas (OneSoft); en Silveri, lo que dejan sus eventos.
  const sv = serie(esCatering ? "eventos" : "ventas", u);
  const principal = {
    etiqueta: esCatering ? "Ingreso por eventos" : "Ventas",
    mes: comparar(sv.y2026, sv.y2025),
    anio: comparar(sv.y2026, sv.y2025, MESES_DATOS),
  };
  const ticket = serie("ticket", u).y2026[MES_RESUMEN];
  const regresaron = serie("regresaron", u).y2026[MES_RESUMEN];

  // Clientes de hoy, según el archivo de OpenTable.
  let hoy: ResumenUnidad["hoy"] = null;
  if (!esCatering) {
    const invitados = invitadosDeHoy(estado, u);
    const vienen = invitados.filter((i) => i.sinMesa !== "no-llego");
    hoy = {
      clientes: vienen.length,
      personas: vienen.reduce((s, i) => s + i.personas, 0),
      porLlegar: invitados.filter((i) => i.situacion === "Por llegar").length,
      porAtender: invitados.filter(
        (i) =>
          motivo(i, resumenes.get(i.clienteId), estado).accion &&
          !estado.acciones[i.clienteId],
      ).length,
    };
  }

  const abiertas = estado.cotizaciones
    .filter((q) => q.unidad === u && ETAPAS_ABIERTAS.includes(q.etapa))
    .sort((a, b) => a.fechaEvento - b.fechaEvento);
  const urgentes = abiertas.filter(esUrgente);
  const cotizaciones = {
    abiertas,
    monto: abiertas.reduce((s, q) => s + totalCotizacion(q).total, 0),
    urgentes: urgentes.length,
  };

  const vienenEventos = proximos(estado).filter((q) => q.unidad === u);
  const atrasados = vienenEventos.filter(
    (q) => situacionDe(q, controlDe(estado, q)).clave === "atrasado",
  );

  const presupuesto = gastos.find((g) => g.unidad === u) ?? null;
  const porAutorizar = estado.requisiciones.filter(
    (q) => q.unidad === u && q.estado === "excede",
  );

  const ordenes = estado.ordenes
    .filter((o) => o.unidad === u && abierta(o))
    .sort((a, b) => a.creada - b.creada);
  const tarde = ordenes.filter((o) => fueraDeTiempo(o));
  const detienen = ordenes.filter(
    (o) => o.detieneServicio && o.estado !== "terminada",
  );

  // Lo que pide atención, de lo más grave a lo menos.
  const avisos: Aviso[] = [];
  for (const o of detienen)
    avisos.push({
      clave: `detiene-${o.id}`,
      tono: "alerta",
      texto: `${o.titulo}: detiene el servicio`,
      href: `/mantenimiento/${o.id}`,
    });
  if (tarde.length)
    avisos.push({
      clave: "mant-tarde",
      tono: "alerta",
      texto: `${plural(tarde.length, "orden de mantenimiento", "órdenes de mantenimiento")} fuera de tiempo`,
      href: tarde.length === 1 ? `/mantenimiento/${tarde[0].id}` : "/mantenimiento",
    });
  if (atrasados.length)
    avisos.push({
      clave: "eventos",
      tono: "alerta",
      texto: `${plural(atrasados.length, "evento", "eventos")} con pendientes atrasados`,
      href:
        atrasados.length === 1 ? `/eventos/${atrasados[0].id}` : "/eventos",
    });
  if (presupuesto) {
    const c = comoVa(presupuesto);
    if (c.tono !== "ok")
      avisos.push({
        clave: "presupuesto",
        tono: c.tono,
        texto: `Presupuesto: ${c.texto.charAt(0).toLowerCase()}${c.texto.slice(1)}`,
        href: `/presupuestos/${u}`,
      });
  }
  if (porAutorizar.length)
    avisos.push({
      clave: "compras",
      tono: "revisar",
      texto: `${plural(porAutorizar.length, "compra", "compras")} por autorizar`,
      href:
        porAutorizar.length === 1
          ? `/presupuestos/pedidos/${porAutorizar[0].id}`
          : `/presupuestos/${u}`,
    });
  if (urgentes.length)
    avisos.push({
      clave: "cotizaciones",
      tono: "revisar",
      texto: `${plural(urgentes.length, "cotización", "cotizaciones")} por seguir`,
      href:
        urgentes.length === 1
          ? `/cotizaciones/${urgentes[0].id}`
          : "/cotizaciones",
    });
  const cambio = principal.mes?.cambio;
  if (cambio != null && cambio < 0)
    avisos.push({
      clave: "ventas",
      tono: "revisar",
      texto: `${esCatering ? "Ingresó" : "Vendió"} ${pct(-cambio)} menos que en noviembre de 2025`,
      href: "/tableros",
    });

  return {
    unidad: u,
    principal,
    ticket,
    regresaron,
    hoy,
    cotizaciones,
    eventos: { proximos: vienenEventos, atrasados: atrasados.length },
    presupuesto,
    compras: { porAutorizar: porAutorizar.length },
    mantenimiento: {
      abiertas: ordenes,
      fueraDeTiempo: tarde.length,
      detienen: detienen.length,
    },
    avisos: [
      ...avisos.filter((a) => a.tono === "alerta"),
      ...avisos.filter((a) => a.tono === "revisar"),
    ],
  };
}

export function resumenGrupo(
  estado: DemoState,
  resumenes: Map<string, ResumenCliente>,
) {
  const gastos = gastoPeriodo(estado);
  // Solo las unidades de la sede elegida arriba del menú.
  const unidades = unidadesEnAlcance(estado.sede).map((u) =>
    resumenUnidad(estado, resumenes, u.id, gastos),
  );

  // Ventas de los restaurantes (Silveri se cuenta aparte, como ingreso por
  // eventos). Si la sede elegida es Silveri, la cifra es su ingreso por eventos.
  const soloCatering = unidades.every((r) => r.unidad === "silveri");
  const conVentas = soloCatering
    ? unidades
    : unidades.filter((r) => r.unidad !== "silveri");
  const ventasMes = conVentas.reduce((s, r) => s + (r.principal.mes?.actual ?? 0), 0);
  const ventasMes2025 = conVentas.reduce(
    (s, r) => s + (r.principal.mes?.anterior ?? 0),
    0,
  );
  const ventasAnio = acumulado(
    Array.from({ length: 12 }, (_, i) =>
      conVentas.reduce(
        (s, r) =>
          s +
          (serie(r.unidad === "silveri" ? "eventos" : "ventas", r.unidad).y2026[i] ??
            0),
        0,
      ),
    ),
    "ventas",
  );

  return {
    unidades,
    ventas: {
      soloCatering,
      mes: ventasMes,
      cambio: ventasMes2025 ? ventasMes / ventasMes2025 - 1 : null,
      anio: ventasAnio,
    },
    hoy: unidades.reduce(
      (t, r) => ({
        clientes: t.clientes + (r.hoy?.clientes ?? 0),
        personas: t.personas + (r.hoy?.personas ?? 0),
        porAtender: t.porAtender + (r.hoy?.porAtender ?? 0),
      }),
      { clientes: 0, personas: 0, porAtender: 0 },
    ),
    cotizaciones: unidades.reduce(
      (t, r) => ({
        abiertas: t.abiertas + r.cotizaciones.abiertas.length,
        monto: t.monto + r.cotizaciones.monto,
      }),
      { abiertas: 0, monto: 0 },
    ),
    conAvisos: unidades.filter((r) => r.avisos.length),
    urgentes: unidades.filter((r) => r.avisos.some((a) => a.tono === "alerta")),
  };
}

/** "Il Mercato, 42 mesas", "Parras, operada para un tercero" */
export function detalleUnidad(u: UnidadId) {
  const x = UNIDAD[u];
  if (u === "silveri") return "Catering y eventos";
  const lugar =
    x.sede === "centro"
      ? "Centro de Saltillo"
      : SEDES.find((s) => s.id === x.sede)!.nombre;
  return x.propiedad === "operada"
    ? `${lugar}, operada para un tercero`
    : `${lugar}, ${x.mesas} mesas`;
}

/** Estado de la tarjeta: lo peor de sus avisos. */
export function estadoUnidad(r: ResumenUnidad): {
  tono: "ok" | "revisar" | "alerta";
  texto: string;
} {
  if (!r.avisos.length) return { tono: "ok", texto: "En orden" };
  const tono = r.avisos.some((a) => a.tono === "alerta") ? "alerta" : "revisar";
  return {
    tono,
    texto: plural(r.avisos.length, "pendiente", "pendientes"),
  };
}
