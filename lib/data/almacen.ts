// Almacén general: lo que compra el grupo y de donde cada restaurante pide.
// Precios, existencias y "lo de siempre" son de ejemplo.

import { AHORA, dias } from "../formato";
import { UNIDAD, type UnidadId } from "./grupo";
import type { Cotizacion } from "./tipos";

export type CategoriaAlmacen =
  | "carnes"
  | "pescados"
  | "lacteos"
  | "verduras"
  | "abarrotes"
  | "bebidas"
  | "cafeteria"
  | "consumibles";

export const CATEGORIAS: { id: CategoriaAlmacen; nombre: string }[] = [
  { id: "carnes", nombre: "Carnes" },
  { id: "pescados", nombre: "Pescados y mariscos" },
  { id: "lacteos", nombre: "Lácteos, quesos y huevo" },
  { id: "verduras", nombre: "Frutas y verduras" },
  { id: "abarrotes", nombre: "Abarrotes y aceites" },
  { id: "bebidas", nombre: "Vinos, licores y cerveza" },
  { id: "cafeteria", nombre: "Café y panadería" },
  { id: "consumibles", nombre: "Desechables, limpieza y leña" },
];

export interface Producto {
  id: string;
  nombre: string;
  categoria: CategoriaAlmacen;
  medida: string;
  precio: number;
  /** Lo que hay hoy en el almacén */
  existencia: number;
}

const p = (
  id: string,
  nombre: string,
  categoria: CategoriaAlmacen,
  medida: string,
  precio: number,
  existencia: number,
): Producto => ({ id, nombre, categoria, medida, precio, existencia });

export const PRODUCTOS: Producto[] = [
  p("rib-eye", "Rib eye", "carnes", "kg", 580, 64),
  p("arrachera", "Arrachera", "carnes", "kg", 410, 120),
  p("lomo-res", "Lomo de res", "carnes", "kg", 420, 90),
  p("pollo", "Pollo", "carnes", "kg", 140, 180),
  p("cordero", "Cordero", "carnes", "kg", 560, 30),
  p("cabrito", "Cabrito", "carnes", "piezas", 1900, 8),
  p("prosciutto", "Prosciutto", "carnes", "kg", 870, 14),
  p("camaron", "Camarón U15", "pescados", "kg", 340, 26),
  p("pulpo", "Pulpo", "pescados", "kg", 390, 12),
  p("salmon", "Salmón", "pescados", "kg", 520, 40),
  p("mozzarella", "Mozzarella fresca", "lacteos", "kg", 300, 60),
  p("parmigiano", "Parmigiano reggiano", "lacteos", "kg", 780, 18),
  p("burrata", "Burrata", "lacteos", "piezas", 110, 48),
  p("queso-chihuahua", "Queso Chihuahua", "lacteos", "kg", 85, 80),
  p("crema", "Crema", "lacteos", "litros", 62, 120),
  p("mantequilla", "Mantequilla", "lacteos", "kg", 190, 40),
  p("leche", "Leche entera", "lacteos", "litros", 26, 300),
  p("huevo", "Huevo orgánico", "lacteos", "kg", 120, 90),
  p("jitomate", "Jitomate", "verduras", "kg", 38, 300),
  p("lechuga", "Lechuga orgánica", "verduras", "piezas", 28, 200),
  p("hierbas", "Hierbas finas", "verduras", "manojos", 100, 80),
  p("verdura", "Verdura de temporada", "verduras", "kg", 75, 260),
  p("aguacate", "Aguacate", "verduras", "kg", 70, 140),
  p("limon", "Limón", "verduras", "kg", 32, 200),
  p("harina", "Harina 00", "abarrotes", "kg", 46, 400),
  p("pasta-seca", "Pasta seca artesanal", "abarrotes", "kg", 120, 150),
  p("pasta-fresca", "Pasta fresca", "abarrotes", "kg", 150, 80),
  p("aceite-oliva", "Aceite de oliva", "abarrotes", "litros", 200, 120),
  p("aceite-trufa", "Aceite de trufa", "abarrotes", "botellas", 650, 10),
  p("frijol", "Frijol", "abarrotes", "kg", 60, 300),
  p("tortilla", "Tortilla de harina", "abarrotes", "paquetes", 40, 200),
  p("vino", "Vino tinto del Valle de Parras", "bebidas", "botellas", 350, 240),
  p("tequila", "Tequila reposado", "bebidas", "botellas", 430, 60),
  p("mezcal", "Mezcal espadín", "bebidas", "botellas", 420, 30),
  p("cerveza", "Cerveza artesanal", "bebidas", "cajas", 340, 50),
  p("cafe", "Café de especialidad", "cafeteria", "kg", 490, 40),
  p("croissant", "Croissant para hornear", "cafeteria", "piezas", 18, 400),
  p("servilletas", "Servilletas", "consumibles", "paquetes", 85, 120),
  p(
    "contenedores",
    "Contenedores para llevar",
    "consumibles",
    "paquetes",
    180,
    70,
  ),
  p("desengrasante", "Desengrasante", "consumibles", "litros", 95, 60),
  p("lena", "Leña de encino", "consumibles", "cargas", 170, 25),
];

export const PRODUCTO = Object.fromEntries(
  PRODUCTOS.map((x) => [x.id, x]),
) as Record<string, Producto>;

export function productoPorNombre(nombre: string) {
  return PRODUCTOS.find((x) => x.nombre === nombre);
}

/** Lo que cada restaurante suele pedir en un pedido normal. */
export const HABITUAL: Record<UnidadId, [string, number][]> = {
  "terrazza-romana": [
    ["rib-eye", 24],
    ["pollo", 32],
    ["camaron", 6],
    ["jitomate", 40],
    ["lechuga", 60],
    ["hierbas", 30],
    ["aceite-oliva", 10],
    ["vino", 36],
  ],
  "il-giardino": [
    ["harina", 50],
    ["mozzarella", 25],
    ["burrata", 12],
    ["pasta-fresca", 15],
    ["jitomate", 30],
    ["hierbas", 15],
    ["aceite-oliva", 12],
  ],
  "il-conde": [
    ["arrachera", 30],
    ["queso-chihuahua", 10],
    ["tortilla", 50],
    ["aguacate", 20],
    ["limon", 15],
    ["cerveza", 6],
  ],
  "il-bacco": [
    ["pasta-seca", 40],
    ["parmigiano", 4],
    ["prosciutto", 4],
    ["burrata", 20],
    ["aceite-oliva", 16],
    ["vino", 24],
  ],
  "el-alamo": [
    ["cabrito", 3],
    ["frijol", 40],
    ["tortilla", 30],
    ["aguacate", 15],
    ["cerveza", 8],
  ],
  "hugos-la-juerta": [
    ["verdura", 70],
    ["huevo", 20],
    ["aguacate", 20],
    ["leche", 30],
  ],
  "la-cantina": [
    ["tequila", 15],
    ["mezcal", 6],
    ["cerveza", 10],
    ["limon", 20],
    ["servilletas", 6],
  ],
  cafeteria: [
    ["cafe", 8],
    ["leche", 60],
    ["croissant", 120],
    ["mantequilla", 4],
  ],
  "terrazza-romana-centro": [
    ["rib-eye", 6],
    ["pasta-fresca", 20],
    ["jitomate", 20],
    ["vino", 12],
  ],
  "il-conde-centro": [
    ["arrachera", 10],
    ["queso-chihuahua", 10],
    ["tortilla", 20],
    ["aguacate", 10],
  ],
  "barrica-de-fuego": [
    ["cordero", 10],
    ["rib-eye", 12],
    ["vino", 24],
    ["lena", 10],
  ],
  silveri: [
    ["lomo-res", 40],
    ["salmon", 20],
    ["verdura", 55],
    ["crema", 20],
    ["contenedores", 10],
  ],
};

/** Eventos confirmados de la unidad en los próximos 7 días. */
export function eventosDeLaSemana(
  unidad: UnidadId,
  cotizaciones: Cotizacion[],
) {
  return cotizaciones
    .filter(
      (q) =>
        q.unidad === unidad &&
        (q.etapa === "anticipo" || q.etapa === "liquidada") &&
        q.fechaEvento >= AHORA &&
        q.fechaEvento < dias(7),
    )
    .sort((a, b) => a.fechaEvento - b.fechaEvento);
}

export interface Sugerencia {
  producto: Producto;
  habitual: number;
  sugerido: number;
}

/**
 * Cuánto pedir: lo de siempre, ajustado por los eventos de la semana.
 * En un restaurante los invitados se suman a sus comensales normales;
 * Silveri vive de eventos, así que su pedido sube o baja con ellos.
 */
export function sugerencias(unidad: UnidadId, cotizaciones: Cotizacion[]) {
  const eventos = eventosDeLaSemana(unidad, cotizaciones);
  const invitados = eventos.reduce((s, q) => s + q.invitados, 0);
  const factor =
    unidad === "silveri"
      ? Math.min(2.5, Math.max(0.6, invitados / 400))
      : 1 + invitados / (UNIDAD[unidad].mesas * 30);
  const lista: Sugerencia[] = HABITUAL[unidad].map(([id, habitual]) => ({
    producto: PRODUCTO[id],
    habitual,
    sugerido: Math.max(1, Math.round(habitual * factor)),
  }));
  return { eventos, invitados, lista };
}
