import type {
  Concepto,
  EstadoOrden,
  Etapa,
  PrioridadOrden,
  TareaEventoId,
  TipoEvento,
} from "./tipos";
import type { UnidadId } from "./grupo";

// Precios ficticios para la demo. Se reemplazan con una cotización real de Silveri.

export const TIPOS_EVENTO: Record<TipoEvento, string> = {
  boda: "Boda",
  rompehielos: "Rompehielos de boda",
  despedida: "Despedida de soltera",
  "baby-shower": "Baby shower",
  bautizo: "Bautizo",
  "primera-comunion": "Primera comunión",
  xv: "XV años",
  cumpleanos: "Cumpleaños",
  graduacion: "Graduación",
  empresa: "Evento de empresa",
  posada: "Posada",
};

export const PAQUETES = [
  { id: "clasico", nombre: "Clásico, tres tiempos", precio: 650 },
  { id: "italiano", nombre: "Italiano, cuatro tiempos", precio: 890 },
  {
    id: "premium",
    nombre: "Premium, cinco tiempos con estación de carnes",
    precio: 1250,
  },
  { id: "brunch", nombre: "Brunch y mesa de antojitos", precio: 520 },
  { id: "coctel", nombre: "Cóctel con canapés y tablas", precio: 560 },
] as const;

export type PaqueteId = (typeof PAQUETES)[number]["id"];

/** Para cuando solo contratan bebidas, coctelería o postres. */
export const SIN_MENU = "Sin menú, solo bebidas o postres";

/** Lo que ofrece cada cotización, en las palabras con las que lo pide el cliente. */
export type Servicio =
  "comida" | "bebidas" | "mixologia" | "postres" | "montaje";

export const SERVICIOS: Record<Servicio, string> = {
  comida: "Comida",
  bebidas: "Bebidas",
  mixologia: "Coctelería y mixología",
  postres: "Postres",
  montaje: "Servicio y montaje",
};

export const EXTRAS = [
  {
    id: "barra",
    nombre: "Barra libre nacional, 5 horas",
    precio: 380,
    porPersona: true,
    servicio: "bebidas",
  },
  {
    id: "mixologia",
    nombre: "Coctelería y mixología, barra de autor",
    precio: 320,
    porPersona: true,
    servicio: "mixologia",
  },
  {
    id: "cafe",
    nombre: "Estación de café",
    precio: 6500,
    porPersona: false,
    servicio: "bebidas",
  },
  {
    id: "postres",
    nombre: "Mesa de postres",
    precio: 9500,
    porPersona: false,
    servicio: "postres",
  },
  {
    id: "pastel",
    nombre: "Pastel de la casa",
    precio: 4800,
    porPersona: false,
    servicio: "postres",
  },
  {
    id: "mobiliario",
    nombre: "Mobiliario y mantelería premium",
    precio: 85,
    porPersona: true,
    servicio: "montaje",
  },
  {
    id: "meseros",
    nombre: "Servicio de meseros",
    precio: 60,
    porPersona: true,
    servicio: "montaje",
  },
] as const satisfies readonly {
  id: string;
  nombre: string;
  precio: number;
  porPersona: boolean;
  servicio: Servicio;
}[];

export type ExtraId = (typeof EXTRAS)[number]["id"];

/** Quién da el evento: Il Mercato en sus restaurantes y jardín, o Silveri como catering en otro lugar. */
export type Organiza = "il-mercato" | "silveri";

export interface Destino {
  zona: string;
  /** Desde la cocina de Silveri */
  traslado: string;
  enElLugar: string;
  llevamos: string;
  contacto: string;
}

/**
 * Dónde se hace el evento, para filtrar: en un restaurante, en los salones
 * ejecutivos (aparte, no dentro de un restaurante), en el jardín, o catering.
 */
export type DondeId =
  | "il-giardino"
  | "terrazza-romana"
  | "il-conde"
  | "la-cantina"
  | "barrica-de-fuego"
  | "salones"
  | "jardin"
  | "catering";

export const DONDE: { id: DondeId; nombre: string; organiza: Organiza }[] = [
  { id: "il-giardino", nombre: "Il Giardino", organiza: "il-mercato" },
  { id: "terrazza-romana", nombre: "Terrazza Romana", organiza: "il-mercato" },
  { id: "il-conde", nombre: "Il Conde", organiza: "il-mercato" },
  { id: "la-cantina", nombre: "La Cantina", organiza: "il-mercato" },
  {
    id: "barrica-de-fuego",
    nombre: "Barrica de Fuego",
    organiza: "il-mercato",
  },
  { id: "salones", nombre: "Salones ejecutivos", organiza: "il-mercato" },
  { id: "jardin", nombre: "Jardín Il Mercato", organiza: "il-mercato" },
  { id: "catering", nombre: "Catering Silveri", organiza: "silveri" },
];

export interface Lugar {
  nombre: string;
  unidad: UnidadId;
  organiza: Organiza;
  donde: DondeId;
  /** Solo para catering: lo que hay que saber del lugar */
  destino?: Destino;
}

// Los restaurantes no tienen privados adentro: el evento es en el restaurante.
// Los privados son los salones ejecutivos, aparte de los restaurantes.
export const LUGARES: Lugar[] = [
  {
    nombre: "Il Giardino",
    unidad: "il-giardino",
    organiza: "il-mercato",
    donde: "il-giardino",
  },
  {
    nombre: "Terrazza Romana",
    unidad: "terrazza-romana",
    organiza: "il-mercato",
    donde: "terrazza-romana",
  },
  {
    nombre: "Il Conde",
    unidad: "il-conde",
    organiza: "il-mercato",
    donde: "il-conde",
  },
  {
    nombre: "La Cantina",
    unidad: "la-cantina",
    organiza: "il-mercato",
    donde: "la-cantina",
  },
  {
    nombre: "Barrica de Fuego, Parras",
    unidad: "barrica-de-fuego",
    organiza: "il-mercato",
    donde: "barrica-de-fuego",
  },
  {
    nombre: "Salón ejecutivo 1",
    unidad: "silveri",
    organiza: "il-mercato",
    donde: "salones",
  },
  {
    nombre: "Salón ejecutivo 2",
    unidad: "silveri",
    organiza: "il-mercato",
    donde: "salones",
  },
  {
    nombre: "Jardín Il Mercato",
    unidad: "silveri",
    organiza: "il-mercato",
    donde: "jardin",
  },
  {
    nombre: "A domicilio, Silveri",
    unidad: "silveri",
    organiza: "silveri",
    donde: "catering",
    destino: {
      zona: "Saltillo y Ramos Arizpe",
      traslado: "20 a 40 minutos",
      enElLugar: "Depende de la casa: se revisa en la visita técnica",
      llevamos:
        "Cocina móvil, loza, mantelería, mobiliario y planta de luz si hace falta",
      contacto: "El mismo cliente",
    },
  },
  {
    nombre: "Viñedo en Parras",
    unidad: "barrica-de-fuego",
    organiza: "silveri",
    donde: "catering",
    destino: {
      zona: "Parras de la Fuente",
      traslado: "2 horas; el equipo llega la noche anterior",
      enElLugar:
        "Cocina de apoyo de Barrica de Fuego, agua y luz; jardín para 300 personas",
      llevamos: "Loza, mantelería, barra móvil y personal de servicio",
      contacto: "Gerencia de Barrica de Fuego",
    },
  },
  {
    nombre: "Quinta campestre en Arteaga",
    unidad: "silveri",
    organiza: "silveri",
    donde: "catering",
    destino: {
      zona: "Arteaga, sierra",
      traslado: "35 minutos",
      enElLugar: "Salón techado y jardín; sin cocina, con agua y luz",
      llevamos: "Cocina móvil, loza, mantelería y calentadores para exteriores",
      contacto: "Administración de la quinta",
    },
  },
  {
    nombre: "Hacienda en General Cepeda",
    unidad: "silveri",
    organiza: "silveri",
    donde: "catering",
    destino: {
      zona: "General Cepeda",
      traslado: "1 hora 10 minutos",
      enElLugar: "Patio central para 250 personas; luz limitada",
      llevamos:
        "Cocina móvil, planta de luz, loza, mantelería y baños portátiles si se piden",
      contacto: "Encargado de la hacienda",
    },
  },
];

export function dondeDe(lugar: string): DondeId {
  return lugarDe(lugar)?.donde ?? "jardin";
}

export function nombreDonde(id: DondeId) {
  return DONDE.find((d) => d.id === id)!.nombre;
}

/** Qué incluye una cotización, a partir de sus conceptos. */
export function serviciosDe(conceptos: Concepto[]): Servicio[] {
  const s = new Set<Servicio>();
  for (const c of conceptos) {
    if (c.concepto.startsWith("Menú ")) s.add("comida");
    const e = EXTRAS.find((x) => x.nombre === c.concepto);
    if (e) s.add(e.servicio);
  }
  return (Object.keys(SERVICIOS) as Servicio[]).filter((x) => s.has(x));
}

export function lugarDe(nombre: string) {
  return LUGARES.find((l) => l.nombre === nombre);
}

export function organiza(lugar: string): Organiza {
  return lugarDe(lugar)?.organiza ?? "il-mercato";
}

export function armarConceptos(
  paquete: PaqueteId | null,
  extras: ExtraId[],
  invitados: number,
): Concepto[] {
  const p = PAQUETES.find((x) => x.id === paquete);
  const lista: Concepto[] = p
    ? [
        {
          concepto: `Menú ${p.nombre.toLowerCase()}`,
          cantidad: invitados,
          precio: p.precio,
        },
      ]
    : [];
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

export const IVA = 0.16;

export function totales(conceptos: Concepto[], anticipoPct: number) {
  const subtotal = conceptos.reduce((s, c) => s + c.cantidad * c.precio, 0);
  const iva = Math.round(subtotal * IVA);
  const total = subtotal + iva;
  return { subtotal, iva, total, anticipo: Math.round(total * anticipoPct) };
}

export const ETAPAS: { id: Etapa; nombre: string; aviso: string }[] = [
  { id: "solicitada", nombre: "Solicitada", aviso: "Cotización en proceso" },
  { id: "enviada", nombre: "Enviada", aviso: "Tu cotización está lista" },
  {
    id: "aprobada",
    nombre: "Aprobada",
    aviso: "Cotización aprobada, falta el anticipo",
  },
  {
    id: "anticipo",
    nombre: "Anticipo",
    aviso: "Recibimos tu anticipo, tu fecha está apartada",
  },
  {
    id: "liquidada",
    nombre: "Liquidada",
    aviso: "Tu evento está liquidado y confirmado",
  },
  {
    id: "realizada",
    nombre: "Realizada",
    aviso: "Gracias por celebrar con nosotros",
  },
  { id: "perdida", nombre: "Perdida", aviso: "" },
];

export const ETAPAS_ABIERTAS: Etapa[] = [
  "solicitada",
  "enviada",
  "aprobada",
  "anticipo",
];

export function siguienteEtapa(e: Etapa): Etapa | null {
  const orden: Etapa[] = [
    "solicitada",
    "enviada",
    "aprobada",
    "anticipo",
    "liquidada",
    "realizada",
  ];
  const i = orden.indexOf(e);
  return i >= 0 && i < orden.length - 1 ? orden[i + 1] : null;
}

export const MOTIVOS_PERDIDA = [
  "Sin respuesta",
  "Precio",
  "Fecha no disponible",
  "Eligió otro lugar",
];

/** Días en una etapa a partir de los cuales conviene dar seguimiento */
export const DIAS_ALERTA: Partial<Record<Etapa, number>> = {
  solicitada: 2,
  enviada: 5,
  aprobada: 7,
};

// ─── Control de eventos ──────────────────────────────────────────────────────

/** Lo que tiene que estar resuelto antes de cada evento, con cuántos días de anticipación. */
export const TAREAS_EVENTO: {
  id: TareaEventoId;
  nombre: string;
  diasAntes: number;
  delCliente: boolean;
  soloTipos?: TipoEvento[];
}[] = [
  {
    id: "degustacion",
    nombre: "Degustación con los novios",
    diasAntes: 30,
    delCliente: true,
    soloTipos: ["boda"],
  },
  { id: "menu", nombre: "Menú definido", diasAntes: 21, delCliente: true },
  {
    id: "invitados",
    nombre: "Número final de invitados",
    diasAntes: 7,
    delCliente: true,
  },
  {
    id: "montaje",
    nombre: "Montaje y acomodo de mesas",
    diasAntes: 7,
    delCliente: false,
  },
  {
    id: "personal",
    nombre: "Meseros y capitán asignados",
    diasAntes: 5,
    delCliente: false,
  },
  {
    id: "hoja",
    nombre: "Hoja del evento a cocina y piso",
    diasAntes: 2,
    delCliente: false,
  },
];

/** El saldo se liquida tantos días antes del evento. */
export const DIAS_SALDO = 3;
/** Días después de aprobada para pagar el anticipo. */
export const DIAS_ANTICIPO = 7;

export const COORDINADORES = [
  "Lucía Herrera",
  "Marco Salinas",
  "Andrea Pámanes",
];

// ─── Mantenimiento ──────────────────────────────────────────────────────────
// Técnicos y proveedores ficticios para la demo.

export const TECNICOS = ["Raúl Medina", "Óscar Villalobos"];

export const PROVEEDORES = [
  { nombre: "Refrigeración Ártica del Norte", ramo: "Refrigeración" },
  { nombre: "Frío Comercial Arteaga", ramo: "Refrigeración" },
  { nombre: "Climas y Ductos Zertuche", ramo: "Aire acondicionado" },
  { nombre: "Equipos de Cocina Valdés", ramo: "Cocina" },
  { nombre: "Hidráulica Ramos", ramo: "Plomería" },
  { nombre: "Eléctrica Garza Peña", ramo: "Electricidad" },
];

export const AREAS = [
  "Cocina",
  "Barra",
  "Comedor",
  "Terraza",
  "Baños",
  "Instalaciones",
];

export const ESTADOS_ORDEN: { id: EstadoOrden; nombre: string }[] = [
  { id: "nueva", nombre: "Sin asignar" },
  { id: "asignada", nombre: "Asignada" },
  { id: "en-proceso", nombre: "En proceso" },
  { id: "esperando", nombre: "Esperando" },
  { id: "terminada", nombre: "Por validar" },
  { id: "cerrada", nombre: "Cerrada" },
];

export const PRIORIDADES: {
  id: PrioridadOrden;
  nombre: string;
  horas: number;
  ayuda: string;
}[] = [
  {
    id: "urgente",
    nombre: "Urgente",
    horas: 24,
    ayuda: "Detiene el servicio o pone en riesgo comida o personas",
  },
  {
    id: "alta",
    nombre: "Alta",
    horas: 72,
    ayuda: "Afecta el servicio pero se puede trabajar",
  },
  { id: "normal", nombre: "Normal", horas: 168, ayuda: "Se puede programar" },
];

/** Arriba de este monto, la reparación la autoriza dirección. */
export const LIMITE_AUTORIZACION = 15_000;
