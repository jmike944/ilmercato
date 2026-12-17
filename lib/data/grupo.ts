// Estructura del grupo. Los nombres vienen de una conversación hablada y
// están por confirmar con Il Mercato: corrígelos aquí y se actualiza toda la demo.

export type SedeId = "principal" | "centro" | "parras" | "catering";
/** Lo que se ve en toda la plataforma: una sede o todas. */
export type Alcance = SedeId | "todas";

export type UnidadId =
  | "terrazza-romana"
  | "il-giardino"
  | "il-conde"
  | "il-bacco"
  | "el-alamo"
  | "hugos-la-juerta"
  | "la-cantina"
  | "cafeteria"
  | "terrazza-romana-centro"
  | "il-conde-centro"
  | "barrica-de-fuego"
  | "silveri";

export type MarcaId =
  | "terrazza-romana"
  | "il-giardino"
  | "il-conde"
  | "il-bacco"
  | "el-alamo"
  | "hugos-la-juerta"
  | "la-cantina"
  | "cafeteria"
  | "barrica-de-fuego"
  | "silveri";

export interface Marca {
  id: MarcaId;
  nombre: string;
  tipo: "restaurante" | "bar" | "cafetería" | "catering";
  /** Color de identidad: puntos, series de gráficas, venta cruzada. */
  color: string;
}

export interface Unidad {
  id: UnidadId;
  marca: MarcaId;
  sede: SedeId;
  /** Propia del grupo u operada para un tercero (Barrica de Fuego). */
  propiedad: "propia" | "operada";
  mesas: number;
  /**
   * Tiene OpenTable contratado. Solo Terrazza Romana, Il Giardino, El Álamo y
   * La Cantina (dicho por Il Mercato). Por confirmar: la Terrazza Romana del centro.
   * Las demás registran a sus clientes en la plataforma (call center y QR de mesa).
   */
  openTable: boolean;
}

export interface Sede {
  id: SedeId;
  nombre: string;
  detalle: string;
}

export const SEDES: Sede[] = [
  { id: "principal", nombre: "Il Mercato", detalle: "Sede principal" },
  { id: "centro", nombre: "Mini Il Mercato", detalle: "Centro de Saltillo" },
  { id: "parras", nombre: "Parras", detalle: "Dentro de un viñedo" },
  { id: "catering", nombre: "Silveri", detalle: "Catering y eventos" },
];

export const MARCAS: Record<MarcaId, Marca> = {
  "terrazza-romana": {
    id: "terrazza-romana",
    nombre: "Terrazza Romana",
    tipo: "restaurante",
    color: "#3a63d8",
  },
  "il-giardino": {
    id: "il-giardino",
    nombre: "Il Giardino",
    tipo: "restaurante",
    color: "#3e9b62",
  },
  "il-conde": {
    id: "il-conde",
    nombre: "Il Conde",
    tipo: "restaurante",
    color: "#b5475c",
  },
  "il-bacco": {
    id: "il-bacco",
    nombre: "Il Bacco",
    tipo: "restaurante",
    color: "#8a5bd0",
  },
  "el-alamo": {
    id: "el-alamo",
    nombre: "El Álamo",
    tipo: "restaurante",
    color: "#93a23a",
  },
  "hugos-la-juerta": {
    id: "hugos-la-juerta",
    nombre: "Hugos La Juerta",
    tipo: "restaurante",
    color: "#e57f35",
  },
  "la-cantina": {
    id: "la-cantina",
    nombre: "La Cantina",
    tipo: "bar",
    color: "#2a9d9d",
  },
  cafeteria: {
    id: "cafeteria",
    nombre: "Cafetería & Panadería",
    tipo: "cafetería",
    color: "#a97b50",
  },
  "barrica-de-fuego": {
    id: "barrica-de-fuego",
    nombre: "Barrica de Fuego",
    tipo: "restaurante",
    color: "#cf4b3a",
  },
  silveri: {
    id: "silveri",
    nombre: "Silveri",
    tipo: "catering",
    color: "#d1a52b",
  },
};

export const UNIDADES: Unidad[] = [
  {
    id: "terrazza-romana",
    marca: "terrazza-romana",
    sede: "principal",
    propiedad: "propia",
    openTable: true,
    mesas: 42,
  },
  {
    id: "il-giardino",
    marca: "il-giardino",
    sede: "principal",
    propiedad: "propia",
    openTable: true,
    mesas: 28,
  },
  {
    id: "il-conde",
    marca: "il-conde",
    sede: "principal",
    propiedad: "propia",
    openTable: false,
    mesas: 30,
  },
  {
    id: "il-bacco",
    marca: "il-bacco",
    sede: "principal",
    propiedad: "propia",
    openTable: false,
    mesas: 22,
  },
  {
    id: "el-alamo",
    marca: "el-alamo",
    sede: "principal",
    propiedad: "propia",
    openTable: true,
    mesas: 26,
  },
  {
    id: "hugos-la-juerta",
    marca: "hugos-la-juerta",
    sede: "principal",
    propiedad: "propia",
    openTable: false,
    mesas: 24,
  },
  {
    id: "la-cantina",
    marca: "la-cantina",
    sede: "principal",
    propiedad: "propia",
    openTable: true,
    mesas: 18,
  },
  {
    id: "cafeteria",
    marca: "cafeteria",
    sede: "principal",
    propiedad: "propia",
    openTable: false,
    mesas: 14,
  },
  {
    id: "terrazza-romana-centro",
    marca: "terrazza-romana",
    sede: "centro",
    propiedad: "propia",
    openTable: false,
    mesas: 20,
  },
  {
    id: "il-conde-centro",
    marca: "il-conde",
    sede: "centro",
    propiedad: "propia",
    openTable: false,
    mesas: 16,
  },
  {
    id: "barrica-de-fuego",
    marca: "barrica-de-fuego",
    sede: "parras",
    propiedad: "operada",
    openTable: false,
    mesas: 20,
  },
  {
    id: "silveri",
    marca: "silveri",
    sede: "catering",
    propiedad: "propia",
    openTable: false,
    mesas: 0,
  },
];

export const UNIDAD = Object.fromEntries(
  UNIDADES.map((u) => [u.id, u]),
) as Record<UnidadId, Unidad>;

export function marcaDe(id: UnidadId) {
  return MARCAS[UNIDAD[id].marca];
}

/** "Terrazza Romana" o "Terrazza Romana · Centro" cuando la marca tiene dos sucursales. */
export function nombreUnidad(id: UnidadId, conSede = true) {
  const u = UNIDAD[id];
  const marca = MARCAS[u.marca];
  if (!conSede) return marca.nombre;
  const repetida = UNIDADES.filter((x) => x.marca === u.marca).length > 1;
  if (!repetida) return marca.nombre;
  return u.sede === "centro" ? `${marca.nombre} Centro` : marca.nombre;
}

export function colorUnidad(id: UnidadId) {
  return marcaDe(id).color;
}

export function unidadesDeSede(sede: SedeId) {
  return UNIDADES.filter((u) => u.sede === sede);
}

export const RESTAURANTES = UNIDADES.filter((u) => u.id !== "silveri");

// Roles: cada uno ve solo su parte de la plataforma.
export type Rol =
  | "direccion"
  | "hostess"
  | "eventos"
  | "marketing"
  | "almacen"
  | "mantenimiento";

export const ROLES: { id: Rol; nombre: string; persona: string }[] = [
  { id: "direccion", nombre: "Dirección", persona: "Dirección general" },
  { id: "hostess", nombre: "Hostess", persona: "Recepción del restaurante" },
  {
    id: "eventos",
    nombre: "Ventas de eventos",
    persona: "Il Mercato y Silveri",
  },
  { id: "marketing", nombre: "Marketing", persona: "Marketing del grupo" },
  { id: "almacen", nombre: "Gerencia y almacén", persona: "Operación" },
  {
    id: "mantenimiento",
    nombre: "Mantenimiento",
    persona: "Técnico de planta",
  },
];
