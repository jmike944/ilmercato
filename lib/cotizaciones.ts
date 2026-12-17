// Cotizaciones: menús y platillos del catálogo, opciones A/B/C, versiones,
// facturas por pago y envío por WhatsApp.

import {
  ETAPAS,
  EXTRAS,
  SIN_MENU,
  TIPOS_EVENTO,
  serviciosDe,
  totales,
  type ExtraId,
  type Servicio,
} from "./data/catalogo";
import { MENUS_SEMILLA, PLATILLOS_SEMILLA } from "./data/menus-semilla";
import type {
  CategoriaPlatillo,
  Cliente,
  Concepto,
  ControlEvento,
  Cotizacion,
  DatosCotizacion,
  EnvioCotizacion,
  Etapa,
  EstadoEnvio,
  MenuCatalogo,
  OpcionMenu,
  Platillo,
  PlatilloCotizado,
  PlatilloSuelto,
  VersionCotizacion,
} from "./data/tipos";
import { pagosDe } from "./eventos";
import { dinero, fechaCorta, fechaLarga, inicioDelDia, numero } from "./formato";

export const CATEGORIAS: {
  id: CategoriaPlatillo;
  nombre: string;
  plural: string;
}[] = [
  { id: "entrada", nombre: "Entrada", plural: "Entradas" },
  { id: "sopa", nombre: "Sopa o crema", plural: "Sopas y cremas" },
  { id: "pasta", nombre: "Pasta", plural: "Pastas" },
  { id: "fuerte", nombre: "Plato fuerte", plural: "Platos fuertes" },
  { id: "postre", nombre: "Postre", plural: "Postres" },
  { id: "bebida", nombre: "Bebida", plural: "Bebidas" },
];

export const nombreCategoria = (c: CategoriaPlatillo) =>
  CATEGORIAS.find((x) => x.id === c)!.nombre;

export const MAX_OPCIONES = 3;
export const letra = (i: number) => String.fromCharCode(65 + i);

export const cobroTexto = (c: Platillo["cobro"]) =>
  c === "persona" ? "por persona" : "por pieza";

// ─── Menús y opciones ────────────────────────────────────────────────────────

export function cotizado(p: Platillo): PlatilloCotizado {
  return {
    id: p.id,
    nombre: p.nombre,
    descripcion: p.descripcion,
    precio: p.precio,
  };
}

/** Una opción para la cotización a partir de un menú del catálogo. */
export function opcionDesdeMenu(
  m: MenuCatalogo,
  platillos: Platillo[],
): OpcionMenu {
  const porId = new Map(platillos.map((p) => [p.id, p]));
  const tiempos = m.tiempos.map((t) => ({
    nombre: t.nombre,
    platillos: t.platilloIds
      .map((id) => porId.get(id))
      .filter((p): p is Platillo => !!p)
      .map(cotizado),
  }));
  const suma = tiempos.reduce(
    (s, t) => s + t.platillos.reduce((a, p) => a + p.precio, 0),
    0,
  );
  return { menuId: m.id, nombre: m.nombre, base: m.precio - suma, tiempos };
}

/** Precio por persona: lo fijo del menú más sus platillos. */
export function precioOpcion(o: OpcionMenu) {
  return (
    o.base +
    o.tiempos.reduce(
      (s, t) => s + t.platillos.reduce((a, p) => a + p.precio, 0),
      0,
    )
  );
}

/** Las opciones de menú de una cotización; las de la semilla salen de su paquete. */
export function opcionesDe(
  q: Pick<Cotizacion, "menus" | "paquete">,
): OpcionMenu[] {
  if (q.menus) return q.menus;
  const m = MENUS_SEMILLA.find((x) => x.nombre === q.paquete);
  return m ? [opcionDesdeMenu(m, PLATILLOS_SEMILLA)] : [];
}

/** Con varias opciones y sin elegir, el cliente todavía decide. */
export const porElegir = (q: Pick<Cotizacion, "menus" | "menuElegido" | "paquete">) =>
  opcionesDe(q).length > 1 && q.menuElegido == null;

/** Índice de la opción que cuenta para el total. */
export function opcionVigente(
  opciones: OpcionMenu[],
  elegida: number | undefined,
) {
  if (!opciones.length) return -1;
  return opciones.length > 1 && elegida != null && elegida < opciones.length
    ? elegida
    : 0;
}

export const esLineaMenu = (c: Concepto) => c.concepto.startsWith("Menú ");

export function lineaMenu(o: OpcionMenu, invitados: number): Concepto {
  return {
    concepto: `Menú ${o.nombre.toLowerCase()}`,
    cantidad: invitados,
    precio: precioOpcion(o),
  };
}

export function lineaSuelto(s: PlatilloSuelto, invitados: number): Concepto {
  return {
    concepto: s.nombre,
    cantidad: s.cobro === "persona" ? invitados : s.cantidad,
    precio: s.precio,
  };
}

/** Los conceptos de la cotización: menú vigente, platillos sueltos y servicios. */
export function conceptosDe({
  opciones,
  elegida,
  sueltos,
  extras,
  invitados,
}: {
  opciones: OpcionMenu[];
  elegida?: number;
  sueltos: PlatilloSuelto[];
  extras: ExtraId[];
  invitados: number;
}): Concepto[] {
  const i = opcionVigente(opciones, elegida);
  const lista: Concepto[] = i >= 0 ? [lineaMenu(opciones[i], invitados)] : [];
  for (const s of sueltos) lista.push(lineaSuelto(s, invitados));
  for (const id of extras) {
    const e = EXTRAS.find((x) => x.id === id)!;
    lista.push({
      concepto: e.nombre,
      cantidad: e.porPersona ? invitados : 1,
      precio: e.precio,
    });
  }
  return lista;
}

/** Nombre del paquete para listas y Eventos. */
export function paqueteDe(opciones: OpcionMenu[], elegida?: number) {
  if (!opciones.length) return SIN_MENU;
  if (opciones.length > 1 && elegida == null)
    return `${opciones.length} opciones de menú`;
  return opciones[opcionVigente(opciones, elegida)].nombre;
}

/** Los mismos conceptos, con el menú de otra opción. */
export function conceptosConOpcion(
  q: Pick<Cotizacion, "conceptos" | "invitados">,
  o: OpcionMenu,
): Concepto[] {
  return [
    lineaMenu(o, q.invitados),
    ...q.conceptos.filter((c) => !esLineaMenu(c)),
  ];
}

/** Total de la cotización con cada opción de menú. */
export function totalesPorOpcion(q: Cotizacion) {
  return opcionesDe(q).map((o, i) => ({
    i,
    letra: letra(i),
    opcion: o,
    precio: precioOpcion(o),
    ...totales(conceptosConOpcion(q, o), q.anticipoPct),
  }));
}

/** Servicios que se cotizan aparte (barra, montaje…), a partir de los conceptos. */
export function extrasDe(conceptos: Concepto[]): ExtraId[] {
  return EXTRAS.filter((e) => conceptos.some((c) => c.concepto === e.nombre)).map(
    (e) => e.id,
  );
}

/** Qué incluye la cotización, sumando los platillos sueltos. */
export function serviciosCotizacion(q: Cotizacion): Servicio[] {
  const s = new Set(serviciosDe(q.conceptos));
  if (opcionesDe(q).length) s.add("comida");
  for (const x of q.sueltos ?? [])
    s.add(
      x.categoria === "postre"
        ? "postres"
        : x.categoria === "bebida"
          ? "bebidas"
          : "comida",
    );
  const orden: Servicio[] = [
    "comida",
    "bebidas",
    "mixologia",
    "postres",
    "montaje",
  ];
  return orden.filter((x) => s.has(x));
}

/** Cotizaciones vivas que usan un menú del catálogo. */
export function usosMenu(cotizaciones: Cotizacion[], menuId: string) {
  return cotizaciones.filter(
    (q) =>
      q.etapa !== "perdida" &&
      q.etapa !== "realizada" &&
      opcionesDe(q).some((o) => o.menuId === menuId),
  );
}

// ─── Versiones ───────────────────────────────────────────────────────────────

export function datosDe(q: Cotizacion): DatosCotizacion {
  return {
    tipo: q.tipo,
    titulo: q.titulo,
    unidad: q.unidad,
    lugar: q.lugar,
    fechaEvento: q.fechaEvento,
    invitados: q.invitados,
    paquete: q.paquete,
    conceptos: q.conceptos,
    anticipoPct: q.anticipoPct,
    menus: q.menus,
    menuElegido: q.menuElegido,
    sueltos: q.sueltos,
  };
}

/** Todas las versiones; sin cambios, solo la primera. */
export function versionesDe(q: Cotizacion): VersionCotizacion[] {
  if (q.versiones?.length) return q.versiones;
  return [
    {
      n: 1,
      fecha: q.historial[0]?.fecha ?? q.creada,
      nota: "Primera versión",
      datos: datosDe(q),
    },
  ];
}

export const versionActual = (q: Cotizacion) =>
  versionesDe(q)[versionesDe(q).length - 1];

const firmaMenus = (o: OpcionMenu[] | undefined) =>
  JSON.stringify(
    (o ?? []).map((x) => [x.nombre, x.tiempos.map((t) => t.platillos.map((p) => p.id))]),
  );

function lista(xs: string[]) {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`;
}

/** Qué cambió entre dos versiones, en una frase. Vacío si nada cambió. */
export function resumenCambios(a: DatosCotizacion, b: DatosCotizacion) {
  const c: string[] = [];
  if (a.invitados !== b.invitados)
    c.push(`invitados de ${numero(a.invitados)} a ${numero(b.invitados)}`);
  if (inicioDelDia(a.fechaEvento) !== inicioDelDia(b.fechaEvento))
    c.push(`fecha al ${fechaCorta(b.fechaEvento)}`);
  if (a.lugar !== b.lugar) c.push(`lugar: ${b.lugar}`);
  if (a.tipo !== b.tipo) c.push(`ahora es ${TIPOS_EVENTO[b.tipo].toLowerCase()}`);
  const oa = opcionesDe(a);
  const ob = opcionesDe(b);
  if (ob.length > oa.length)
    c.push(
      oa.length === 0
        ? "se agregó el menú"
        : ob.length - oa.length === 1
          ? "una opción de menú más"
          : `${ob.length - oa.length} opciones de menú más`,
    );
  else if (ob.length < oa.length)
    c.push(ob.length === 0 ? "sin menú" : "se quitó una opción de menú");
  else if (firmaMenus(oa) !== firmaMenus(ob)) c.push("cambios en el menú");
  if (b.menuElegido != null && a.menuElegido !== b.menuElegido)
    c.push(`eligió la opción ${letra(b.menuElegido)}`);
  const na = a.conceptos.filter((x) => !esLineaMenu(x));
  const nb = b.conceptos.filter((x) => !esLineaMenu(x));
  const agregados = nb
    .filter((x) => !na.some((y) => y.concepto === x.concepto))
    .map((x) => x.concepto.toLowerCase());
  const quitados = na
    .filter((x) => !nb.some((y) => y.concepto === x.concepto))
    .map((x) => x.concepto.toLowerCase());
  if (agregados.length) c.push(`se agregó ${lista(agregados)}`);
  if (quitados.length) c.push(`se quitó ${lista(quitados)}`);
  if (a.anticipoPct !== b.anticipoPct)
    c.push(`anticipo del ${Math.round(b.anticipoPct * 100)}%`);
  if (!c.length) {
    const ta = totales(a.conceptos, a.anticipoPct).total;
    const tb = totales(b.conceptos, b.anticipoPct).total;
    if (ta !== tb) c.push("ajuste de precios");
  }
  if (!c.length) return "";
  const s = c.join("; ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ─── Pagos y facturas ────────────────────────────────────────────────────────

export interface PagoFacturable {
  clave: string;
  nombre: string;
  fecha: number;
  monto: number;
  nota?: string;
}

/** Cada pago que se puede facturar: el anticipo y los que vinieron después. */
export function pagosFacturables(
  q: Cotizacion,
  c: ControlEvento,
): PagoFacturable[] {
  const p = pagosDe(q, c);
  const salida: PagoFacturable[] = [];
  let acumulado = 0;
  if (p.fechaAnticipo) {
    salida.push({
      clave: "anticipo",
      nombre: "Anticipo",
      fecha: p.fechaAnticipo,
      monto: p.anticipo,
    });
    acumulado = p.anticipo;
  }
  for (const x of [...c.pagos].sort((a, b) => a.fecha - b.fecha)) {
    acumulado += x.monto;
    salida.push({
      clave: `pago-${x.fecha}`,
      nombre: acumulado >= p.total ? "Liquidación" : "Pago",
      fecha: x.fecha,
      monto: x.monto,
      nota: x.nota,
    });
  }
  return salida;
}

/** Pagos de la cotización que ya tienen factura. */
export function pagosFacturados(q: Cotizacion, c: ControlEvento) {
  return pagosFacturables(q, c).filter((p) => q.facturas?.[p.clave]);
}

/** Folio fiscal de ejemplo con forma de UUID, siempre igual para la misma semilla. */
export function folioFiscalEjemplo(semilla: string) {
  let h = 2166136261;
  for (const ch of semilla) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  let hex = "";
  while (hex.length < 32) {
    h ^= h >>> 13;
    h = Math.imul(h, 2654435761);
    hex += (h >>> 0).toString(16).padStart(8, "0");
  }
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `a${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ]
    .join("-")
    .toUpperCase();
}

// ─── WhatsApp ────────────────────────────────────────────────────────────────

export const ESTADO_ENVIO: Record<
  EstadoEnvio,
  { nombre: string; tono: "neutral" | "talavera" }
> = {
  enviado: { nombre: "Enviado", tono: "neutral" },
  entregado: { nombre: "Entregado", tono: "neutral" },
  leido: { nombre: "Leído", tono: "talavera" },
};

/** Mensaje para mandar la cotización. Con url va el enlace; sin url, el PDF va adjunto. */
export function mensajeCotizacion(
  q: Cotizacion,
  cliente: Cliente | undefined,
  {
    url,
    pagado = 0,
    saldo,
  }: { url?: string; pagado?: number; saldo?: number } = {},
) {
  const nombre = cliente?.nombre.split(/\s+/)[0] ?? "";
  const v = versionActual(q).n;
  const t = totales(q.conceptos, q.anticipoPct);
  const opciones = porElegir(q) ? totalesPorOpcion(q) : [];
  const que = v > 1 ? `la versión ${v} de la cotización` : "la cotización";
  const lineas = [
    `Hola${nombre ? ` ${nombre}` : ""}, ${url ? "te comparto" : "te mandamos"} ${que} ${q.folio} para ${q.titulo}: ${fechaLarga(q.fechaEvento)} en ${q.lugar}, ${numero(q.invitados)} invitados.`,
    opciones.length
      ? `Incluye ${opciones.length} opciones de menú: ${opciones.map((o) => `${o.letra}, ${dinero(o.total)}`).join("; ")}. Nos dices cuál prefieres.`
      : `Total: ${dinero(t.total)} con IVA.`,
    pagado > 0 && saldo != null
      ? `Ya recibimos ${dinero(pagado)}; quedan ${dinero(saldo)} por pagar.`
      : `Para apartar la fecha se deja un anticipo del ${Math.round(q.anticipoPct * 100)}%.`,
  ];
  if (url) lineas.push(`Aquí la puedes ver y descargar: ${url}`);
  lineas.push("Si quieres cambiar algo, responde a este mensaje.");
  return lineas.join("\n\n");
}

/** Enlace que abre WhatsApp con el mensaje escrito, desde el teléfono de quien lo toca. */
export function enlaceWhatsApp(telefono: string, texto: string) {
  return `https://wa.me/52${telefono.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
}

export type Aviso =
  | { tipo: "etapa"; fecha: number; texto: string }
  | { tipo: "envio"; fecha: number; envio: EnvioCotizacion };

/** Lo que se le ha mandado al cliente: avisos de cada etapa y envíos de la cotización. */
export function avisosDe(q: Cotizacion): Aviso[] {
  const vistos = new Set<Etapa>();
  const etapas: Aviso[] = [];
  for (const h of q.historial) {
    const texto = ETAPAS.find((e) => e.id === h.etapa)?.aviso;
    if (!texto || vistos.has(h.etapa)) continue;
    vistos.add(h.etapa);
    etapas.push({ tipo: "etapa", fecha: h.fecha, texto });
  }
  const envios: Aviso[] = (q.envios ?? []).map((envio) => ({
    tipo: "envio",
    fecha: envio.fecha,
    envio,
  }));
  return [...etapas, ...envios].sort((a, b) => b.fecha - a.fecha);
}
