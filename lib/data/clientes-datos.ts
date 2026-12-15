// Completa el perfil de los clientes de ejemplo: redes, cumpleaños, dónde viven,
// a qué se dedican y qué prefieren. No a todos: un perfil real tiene huecos.

import type { Cliente } from "./tipos";

/** Números al azar que siempre salen igual para el mismo cliente. */
function azar(semilla: string) {
  let h = 2166136261;
  for (let i = 0; i < semilla.length; i++)
    h = Math.imul(h ^ semilla.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const uno = <T>(r: () => number, xs: readonly T[]) =>
  xs[Math.floor(r() * xs.length)];

const sinAcentos = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z ]/g, "");

const COLONIAS = [
  "República",
  "Los Pinos",
  "San Isidro",
  "Lourdes",
  "Saltillo 2000",
  "Virreyes",
  "Los Doctores",
  "Bellavista",
  "Mirasierra",
  "San Patricio",
  "Valle Real",
  "Rincón de los Pastores",
  "Jardines del Valle",
  "Centro",
  "La Aurora",
];

const CIUDADES = [
  ["Saltillo", 0.78],
  ["Ramos Arizpe", 0.1],
  ["Arteaga", 0.06],
  ["Monterrey", 0.06],
] as const;

const OCUPACIONES = [
  "Médica",
  "Ingeniero en planta automotriz",
  "Abogada",
  "Contador",
  "Maestra",
  "Arquitecto",
  "Tiene su propio negocio",
  "Gerente de ventas",
  "Dentista",
  "Ingeniera de calidad",
  "Agente de seguros",
  "Jubilado",
  "Diseñadora",
  "Gerente de recursos humanos",
];

const MESAS = [
  "Terraza",
  "Junto a la ventana",
  "Lejos de la cocina",
  "Barra",
  "Mesa redonda para la familia",
];

const BEBIDAS = [
  "Vino tinto, Malbec",
  "Mezcal",
  "Agua mineral con limón",
  "Carajillo",
  "Cerveza artesanal",
  "Vino blanco",
  "Margarita",
  "Limonada sin azúcar",
];

const ALERGIAS = [
  "Sin gluten",
  "Alérgico a mariscos",
  "Vegetariana",
  "Sin lácteos",
  "Alérgica a la nuez",
];

export function completarClientes(clientes: Cliente[]) {
  clientes.forEach((c, k) => {
    const r = azar(c.id);
    const [nombre, apellido = ""] = sinAcentos(c.nombre).split(" ");
    const usuario = `${nombre}.${apellido}`;

    // Redes: los que tienen Instagram suelen aparecer también en Facebook.
    if (!c.instagram && r() < 0.32)
      c.instagram = `@${nombre}${apellido.slice(0, 3)}_${(k % 90) + 10}`;
    if (r() < (c.instagram ? 0.55 : 0.2))
      c.facebook = `${usuario}.${(k % 70) + 20}`;
    if (r() < 0.09) c.tiktok = `@${nombre}${(k % 80) + 11}`;

    // Fechas: la mitad tiene cumpleaños; uno de cada doce, aniversario.
    if (!c.cumpleanos && r() < 0.42)
      c.cumpleanos = {
        mes: Math.floor(r() * 12),
        dia: 1 + Math.floor(r() * 28),
      };
    if (c.cumpleanos && !c.cumpleanos.anio && r() < 0.6)
      c.cumpleanos.anio = 1960 + Math.floor(r() * 42);
    if (!c.aniversario && r() < 0.08)
      c.aniversario = {
        mes: Math.floor(r() * 12),
        dia: 1 + Math.floor(r() * 28),
      };
    if (c.aniversario && !c.aniversario.anio && r() < 0.7)
      c.aniversario.anio = 1990 + Math.floor(r() * 34);

    // Dónde vive y a qué se dedica.
    if (r() < 0.6) {
      let x = r();
      c.ciudad = CIUDADES.find(([, p]) => (x -= p) < 0)?.[0] ?? "Saltillo";
      if (c.ciudad === "Saltillo") c.colonia = uno(r, COLONIAS);
    }
    if (r() < 0.38) c.ocupacion = uno(r, OCUPACIONES);

    // Lo que el equipo de piso ya sabe de él.
    const etiquetas = c.etiquetas ?? [];
    const preferencias: NonNullable<Cliente["preferencias"]> = {};
    if (etiquetas.includes("Prefiere terraza")) preferencias.mesa = "Terraza";
    else if (r() < 0.2) preferencias.mesa = uno(r, MESAS);
    if (r() < 0.26) preferencias.bebida = uno(r, BEBIDAS);
    if (etiquetas.includes("Alergia o dieta"))
      preferencias.alergias = uno(r, ALERGIAS);
    if (Object.keys(preferencias).length) c.preferencias = preferencias;
  });
}
