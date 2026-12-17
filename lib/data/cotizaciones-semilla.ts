// Cotizaciones: ejemplos de opciones de menú, versiones, facturas y envíos por
// WhatsApp sobre las cotizaciones de la semilla. Datos ficticios.

import {
  datosDe,
  folioFiscalEjemplo,
  opcionDesdeMenu,
  pagosFacturables,
  paqueteDe,
} from "../cotizaciones";
import { AHORA, dias, local } from "../formato";
import { armarConceptos, totales } from "./catalogo";
import { MENUS_SEMILLA, PLATILLOS_SEMILLA } from "./menus-semilla";
import type { ControlEvento, Cotizacion, EnvioCotizacion } from "./tipos";

const f = (mes: number, dia: number, h = 12, m = 0) =>
  local(2026, mes, dia, h, m);

const menu = (id: string) =>
  opcionDesdeMenu(MENUS_SEMILLA.find((m) => m.id === id)!, PLATILLOS_SEMILLA);

const envio = (
  id: string,
  fecha: number,
  via: EnvioCotizacion["via"],
  version: number,
  mensaje: string,
): EnvioCotizacion => ({
  id,
  fecha,
  via,
  version,
  mensaje,
  ...(via === "negocio" ? { estado: "leido" as const } : {}),
});

export function enriquecerCotizaciones(
  cotizaciones: Cotizacion[],
  eventos: Record<string, ControlEvento>,
) {
  const q = (id: string) => cotizaciones.find((x) => x.id === id);

  // Boda Garza Treviño: dos opciones de menú; la segunda se agregó en la versión 2.
  const boda = q("q-118");
  if (boda) {
    const v1 = datosDe({
      ...boda,
      menus: [menu("italiano")],
      paquete: "Italiano, cuatro tiempos",
    });
    boda.menus = [menu("italiano"), menu("premium")];
    boda.paquete = paqueteDe(boda.menus);
    boda.versiones = [
      { n: 1, fecha: boda.historial[0].fecha, nota: "Primera versión", datos: v1 },
      {
        n: 2,
        fecha: f(11, 10, 12, 0),
        nota: "Se agregó la opción B, premium con estación de carnes, a petición de la novia",
        datos: datosDe(boda),
      },
    ];
    boda.envios = [
      envio("w-118-1", f(11, 9, 17, 30), "negocio", 1, `Cotización ${boda.folio}, versión 1`),
      envio("w-118-2", f(11, 10, 12, 15), "negocio", 2, `Cotización ${boda.folio}, versión 2`),
    ];
  }

  // Posada de la planta: subieron los invitados después de pagar el anticipo.
  const posada = q("q-121");
  if (posada) {
    const conceptos1 = armarConceptos("clasico", ["barra", "postres"], 120);
    posada.anticipoPagado = totales(conceptos1, posada.anticipoPct).anticipo;
    posada.versiones = [
      {
        n: 1,
        fecha: posada.historial[0].fecha,
        nota: "Primera versión",
        datos: { ...datosDe(posada), invitados: 120, conceptos: conceptos1 },
      },
      {
        n: 2,
        fecha: f(11, 15, 10, 30),
        nota: "Invitados de 120 a 140; el saldo se recalculó con el anticipo ya pagado",
        datos: datosDe(posada),
      },
    ];
    posada.envios = [
      envio("w-121-1", f(11, 15, 10, 40), "negocio", 2, "Cotización con 140 invitados"),
    ];
  }

  // Cena de un despacho: tuvo dos opciones y eligieron la B.
  const cena = q("q-127");
  if (cena) {
    cena.menus = [menu("italiano"), menu("premium")];
    cena.menuElegido = 1;
  }

  const comunion = q("q-124");
  if (comunion)
    comunion.envios = [
      envio("w-124-1", f(11, 11, 16, 5), "negocio", 1, "Cotización con opción sin gluten"),
    ];

  const cumple = q("q-129");
  if (cumple)
    cumple.envios = [
      envio("w-129-1", f(11, 3, 12, 10), "personal", 1, "Cotización por WhatsApp del vendedor"),
    ];

  // Los pagos de hace más de una semana ya se facturaron; los recientes, todavía no.
  for (const x of cotizaciones) {
    if (!["anticipo", "liquidada", "realizada"].includes(x.etapa)) continue;
    const c = eventos[x.id] ?? {
      coordinador: "",
      tareas: {},
      pagos: [],
      mensajes: {},
    };
    for (const p of pagosFacturables(x, c)) {
      if (p.fecha > dias(-7, AHORA)) continue;
      x.facturas = {
        ...x.facturas,
        [p.clave]: {
          folioFiscal: folioFiscalEjemplo(`${x.id}-${p.clave}`),
          fecha: Math.min(dias(1, p.fecha), AHORA),
        },
      };
    }
  }
}
