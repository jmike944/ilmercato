import {
  AHORA,
  diaCorto,
  dias,
  diasEntre,
  dinero,
  local,
  partes,
  plural,
} from "./formato";
import { nombreUnidad, type UnidadId } from "./data/grupo";
import type {
  Cliente,
  Cotizacion,
  DemoState,
  FechaDelAnio,
  Interaccion,
  Requisicion,
} from "./data/tipos";
import { totales } from "./data/catalogo";

export type EstadoCliente = "frecuente" | "ocasional" | "dejo" | "nuevo";

export const ESTADO_CLIENTE: Record<EstadoCliente, string> = {
  frecuente: "Frecuente",
  ocasional: "Ocasional",
  dejo: "Dejó de venir",
  nuevo: "Nuevo",
};

export interface ResumenCliente {
  cliente: Cliente;
  visitas: Interaccion[];
  numVisitas: number;
  ultimaVisita: number | null;
  primeraVisita: number | null;
  unidades: UnidadId[];
  favorita: UnidadId | null;
  gasto12m: number;
  ticketPromedio: number | null;
  noLlego: number;
  ultimoNoLlego: number | null;
  frecuenciaDias: number | null;
  diasSinVenir: number | null;
  cotizaciones: Interaccion[];
  mensajes: Interaccion[];
  estado: EstadoCliente;
  proximaFecha: {
    tipo: "aniversario" | "cumpleanos";
    ms: number;
    dias: number;
  } | null;
}

/** La siguiente vez que cae esa fecha, contando desde hoy. */
export function siguienteVez(f: FechaDelAnio, ahora = AHORA) {
  const anio = partes(ahora).anio;
  let ms = local(anio, f.mes, f.dia, 12);
  if (diasEntre(ahora, ms) < 0) ms = local(anio + 1, f.mes, f.dia, 12);
  return ms;
}

/** Su cumpleaños o aniversario más cercano. */
export function proximaFecha(c: Cliente, ahora = AHORA) {
  const fechas = (["cumpleanos", "aniversario"] as const)
    .filter((tipo) => c[tipo])
    .map((tipo) => {
      const ms = siguienteVez(c[tipo]!, ahora);
      return { tipo, ms, dias: diasEntre(ahora, ms) };
    })
    .sort((a, b) => a.dias - b.dias);
  return fechas[0] ?? null;
}

export function resumir(c: Cliente, propias: Interaccion[]): ResumenCliente {
  const visitas = propias
    .filter((i) => i.tipo === "reserva" || i.tipo === "sin-reserva")
    .sort((a, b) => b.fecha - a.fecha);
  const numVisitas = visitas.length;
  const ultimaVisita = visitas[0]?.fecha ?? null;
  const primeraVisita = visitas[numVisitas - 1]?.fecha ?? null;
  const conteo = new Map<UnidadId, number>();
  for (const v of visitas)
    conteo.set(v.unidad, (conteo.get(v.unidad) ?? 0) + 1);
  const unidades = [...conteo.keys()];
  const favorita =
    [...conteo.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const hace12 = dias(-365);
  const conMonto = visitas.filter((v) => v.monto != null);
  const gasto12m = conMonto
    .filter((v) => v.fecha >= hace12)
    .reduce((s, v) => s + (v.monto ?? 0), 0);
  const ticketPromedio = conMonto.length
    ? conMonto.reduce((s, v) => s + (v.monto ?? 0), 0) / conMonto.length
    : null;
  const frecuenciaDias =
    numVisitas >= 2 && ultimaVisita && primeraVisita
      ? diasEntre(primeraVisita, ultimaVisita) / (numVisitas - 1)
      : null;
  const diasSinVenir = ultimaVisita ? diasEntre(ultimaVisita, AHORA) : null;

  let estado: EstadoCliente = "ocasional";
  if (numVisitas <= 1 && diasEntre(c.creado, AHORA) <= 45) estado = "nuevo";
  else if (
    numVisitas >= 4 &&
    frecuenciaDias != null &&
    frecuenciaDias <= 35 &&
    (diasSinVenir ?? 999) < 60
  )
    estado = "frecuente";
  else if (
    numVisitas >= 3 &&
    frecuenciaDias != null &&
    frecuenciaDias <= 40 &&
    (diasSinVenir ?? 0) >= 60
  )
    estado = "dejo";

  return {
    cliente: c,
    visitas,
    numVisitas,
    ultimaVisita,
    primeraVisita,
    unidades,
    favorita,
    gasto12m,
    ticketPromedio,
    noLlego: propias.filter((i) => i.tipo === "no-llego").length,
    ultimoNoLlego: propias
      .filter((i) => i.tipo === "no-llego")
      .reduce<number | null>(
        (m, i) => (m == null || i.fecha > m ? i.fecha : m),
        null,
      ),
    frecuenciaDias,
    diasSinVenir,
    cotizaciones: propias.filter((i) => i.tipo === "cotizacion"),
    mensajes: propias.filter((i) => i.tipo === "mensaje"),
    estado,
    proximaFecha: proximaFecha(c),
  };
}

export function indexarInteracciones(interacciones: Interaccion[]) {
  const m = new Map<string, Interaccion[]>();
  for (const i of interacciones) {
    const l = m.get(i.clienteId);
    if (l) l.push(i);
    else m.set(i.clienteId, [i]);
  }
  return m;
}

export function primerNombre(nombre: string) {
  return nombre.split(" ")[0];
}

// ─── Segmentos para campañas ─────────────────────────────────────────────────

export interface Segmento {
  id: string;
  nombre: string;
  regla: string;
  filtro: (r: ResumenCliente) => boolean;
  plantilla: string;
}

export const SEGMENTOS: Segmento[] = [
  {
    id: "dejaron",
    nombre: "Dejaron de venir",
    regla:
      "Venían por lo menos una vez al mes y no han vuelto en más de 60 días.",
    filtro: (r) => r.estado === "dejo",
    plantilla:
      "Hola {nombre}, hace {tiempo} que no te vemos en {restaurante}. Esta semana te guardamos tu mesa de siempre y el postre corre por nuestra cuenta. ¿Te apartamos lugar?",
  },
  {
    id: "aniversario",
    nombre: "Su fecha especial se acerca",
    regla:
      "Tienen un aniversario o cumpleaños registrado en los próximos 30 días.",
    filtro: (r) => r.proximaFecha != null && r.proximaFecha.dias <= 30,
    plantilla:
      "Hola {nombre}, el {fecha} es tu {ocasion}. El año pasado lo celebraste en {restaurante}; ¿quieres que te apartemos la misma mesa?",
  },
  {
    id: "fechas",
    nombre: "Vinieron en estas fechas el año pasado",
    regla:
      "Visitaron algún restaurante entre el 10 de diciembre y el 6 de enero pasados y no tienen visita este mes.",
    filtro: (r) =>
      r.visitas.some(
        (v) =>
          v.fecha >= local(2025, 11, 10, 0) && v.fecha <= local(2026, 0, 6, 23),
      ) && !r.visitas.some((v) => v.fecha >= local(2026, 11, 1, 0)),
    plantilla:
      "Hola {nombre}, el año pasado celebraste estas fechas con nosotros en {restaurante}. Ya abrimos reservaciones para Navidad y Año Nuevo; ¿te apartamos mesa?",
  },
  {
    id: "no-llegaron",
    nombre: "No llegaron a su reservación",
    regla:
      "Reservaron por el call center u OpenTable en los últimos 60 días y no se presentaron.",
    filtro: (r) =>
      r.ultimoNoLlego != null && diasEntre(r.ultimoNoLlego, AHORA) <= 60,
    plantilla:
      "Hola {nombre}, te extrañamos en {restaurante}. Cuando quieras reprogramar, contesta este mensaje y te apartamos mesa.",
  },
  {
    id: "silveri",
    nombre: "Celebraron con Silveri",
    regla:
      "Pidieron una cotización de evento y no han visitado un restaurante del grupo en 60 días.",
    filtro: (r) =>
      r.cotizaciones.length > 0 &&
      (r.diasSinVenir == null || r.diasSinVenir >= 60),
    plantilla:
      "Hola {nombre}, gracias por celebrar con Silveri. Te invitamos a conocer {restaurante}: muestra este mensaje y la primera ronda es cortesía de la casa.",
  },
];

const OCASION_TEXTO = {
  aniversario: "aniversario",
  cumpleanos: "cumpleaños",
} as const;

export function llenarPlantilla(
  plantilla: string,
  r: ResumenCliente | undefined,
) {
  if (!r) return plantilla;
  const tiempo =
    r.diasSinVenir == null
      ? "un tiempo"
      : r.diasSinVenir >= 60
        ? `${Math.round(r.diasSinVenir / 30)} meses`
        : `${r.diasSinVenir} días`;
  const restaurante = r.favorita ? nombreUnidad(r.favorita) : "Terrazza Romana";
  const fecha = r.proximaFecha ? fechaDiaMes(r.proximaFecha.ms) : "pronto";
  return plantilla
    .replaceAll("{nombre}", primerNombre(r.cliente.nombre))
    .replaceAll("{tiempo}", tiempo)
    .replaceAll("{restaurante}", restaurante)
    .replaceAll("{fecha}", fecha)
    .replaceAll(
      "{ocasion}",
      r.proximaFecha ? OCASION_TEXTO[r.proximaFecha.tipo] : "fecha especial",
    );
}

function fechaDiaMes(ms: number) {
  const meses = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  const p = partes(ms);
  return `${p.dia} de ${meses[p.mes]}`;
}

// ─── Cotizaciones ────────────────────────────────────────────────────────────

export function totalCotizacion(q: Cotizacion) {
  return totales(q.conceptos, q.anticipoPct);
}

export function diasEnEtapa(q: Cotizacion) {
  return diasEntre(q.etapaDesde, AHORA);
}

// ─── Presupuestos ────────────────────────────────────────────────────────────

export function montoRequisicion(q: Requisicion) {
  return q.articulos.reduce((s, a) => s + a.cantidad * a.precio, 0);
}

/** Lo que un pedido ya descuenta del presupuesto: al pedirlo, no al surtirlo. */
export function montoQueCuenta(q: Requisicion) {
  if (
    q.estado === "surtida" ||
    q.estado === "autorizada" ||
    q.estado === "pendiente"
  )
    return montoRequisicion(q);
  if (q.estado === "parcial") return q.montoAutorizado ?? 0;
  return 0;
}

const HOY = partes(AHORA);
const DIA_SEMANA = (HOY.semana + 6) % 7; // lunes = 0

export const PERIODOS = {
  semana: {
    adjetivo: "semanal",
    del: "de la semana",
    dias: 7,
    transcurridos: DIA_SEMANA + 1,
    inicio: local(HOY.anio, HOY.mes, HOY.dia - DIA_SEMANA, 0, 0),
    siguiente: "la próxima semana",
  },
  mes: {
    adjetivo: "mensual",
    del: "del mes",
    dias: new Date(Date.UTC(HOY.anio, HOY.mes + 1, 0)).getUTCDate(),
    transcurridos: HOY.dia,
    inicio: local(HOY.anio, HOY.mes, 1, 0, 0),
    siguiente: "el próximo mes",
  },
} as const;

export function gastoPeriodo(
  state: Pick<DemoState, "presupuestos" | "requisiciones">,
) {
  return state.presupuestos.map((p) => {
    const per = PERIODOS[p.periodo];
    const pedidos = state.requisiciones.filter((q) => q.unidad === p.unidad);
    const gastado = p.base + pedidos.reduce((s, q) => s + montoQueCuenta(q), 0);
    const porAutorizar = pedidos
      .filter((q) => q.estado === "excede")
      .reduce((s, q) => s + montoRequisicion(q), 0);
    const restante = p.monto - gastado;
    const diario = gastado / per.transcurridos;
    const faltan = per.dias - per.transcurridos;
    const proyeccion = diario * per.dias;
    // A este ritmo, qué día se acaba el presupuesto (null si alcanza). Los
    // pedidos no son parejos (el lunes se surte más), así que hay 15% de holgura.
    const seAcaba =
      restante <= 0
        ? AHORA
        : proyeccion > p.monto * 1.15
          ? dias(Math.floor(p.monto / diario), per.inicio)
          : null;
    return {
      ...p,
      gastado,
      porAutorizar,
      restante,
      uso: gastado / p.monto,
      ritmo: per.transcurridos / per.dias,
      faltan,
      proyeccion,
      seAcaba,
      porDia: faltan > 0 ? Math.max(0, restante) / faltan : 0,
    };
  });
}

export type GastoPeriodo = ReturnType<typeof gastoPeriodo>[number];

/** Cómo va un presupuesto, en una frase y un tono. */
export function comoVa(g: GastoPeriodo): {
  tono: "ok" | "revisar" | "alerta";
  texto: string;
} {
  if (g.restante <= 0)
    return {
      tono: "alerta",
      texto:
        g.restante < 0
          ? `Se pasó por ${dinero(-g.restante)}`
          : "Ya usó todo su presupuesto",
    };
  if (g.seAcaba != null)
    return {
      tono: g.uso >= 0.9 ? "alerta" : "revisar",
      texto: `A este ritmo se acaba el ${diaCorto(g.seAcaba)}`,
    };
  return {
    tono: "ok",
    texto: `Quedan ${dinero(g.restante)} para ${plural(g.faltan, "día", "días")}`,
  };
}

export function nivelUso(uso: number): "ok" | "revisar" | "alerta" {
  if (uso >= 0.9) return "alerta";
  if (uso >= 0.75) return "revisar";
  return "ok";
}
