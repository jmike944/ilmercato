// Datos ficticios de mantenimiento: equipos, órdenes de trabajo de los últimos 12 meses
// y tareas preventivas. Fecha de la demo: jueves 17 de diciembre de 2026, 14:05.

import { AHORA, dias, local } from "../formato";
import { PROVEEDORES, TECNICOS } from "./catalogo";
import type { UnidadId } from "./grupo";
import type {
  EstadoOrden,
  Equipo,
  OrdenTrabajo,
  Preventivo,
  PrioridadOrden,
} from "./tipos";

const f = (m: number, d: number, h = 10, mi = 0, y = 2026) =>
  local(y, m, d, h, mi);

function aleatorio(semilla: number) {
  let a = semilla;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const e = (
  id: string,
  unidad: UnidadId,
  nombre: string,
  area: string,
  marca: string,
  anio: number,
  reemplazo: number,
): Equipo => ({
  id,
  unidad,
  nombre,
  area,
  marca,
  instalado: f(5, 1, 12, 0, anio),
  reemplazo,
});

export const EQUIPOS: Equipo[] = [
  e(
    "eq-tr-camara",
    "terrazza-romana",
    "Cámara de refrigeración",
    "Cocina",
    "Cámara de 3 × 2 m",
    2016,
    165_000,
  ),
  e(
    "eq-tr-horno",
    "terrazza-romana",
    "Horno de leña",
    "Cocina",
    "Horno de bóveda",
    2018,
    120_000,
  ),
  e(
    "eq-tr-campana",
    "terrazza-romana",
    "Campana de extracción",
    "Cocina",
    "Campana de 4 m",
    2019,
    95_000,
  ),
  e(
    "eq-tr-lavaloza",
    "terrazza-romana",
    "Lavaloza",
    "Cocina",
    "Lavaloza de capota",
    2021,
    88_000,
  ),
  e(
    "eq-tr-aire",
    "terrazza-romana",
    "Aire acondicionado del comedor",
    "Comedor",
    "Equipo de 5 toneladas",
    2020,
    110_000,
  ),
  e(
    "eq-gi-hielo",
    "il-giardino",
    "Máquina de hielo",
    "Barra",
    "Máquina de 150 kg",
    2022,
    48_000,
  ),
  e(
    "eq-gi-freidora",
    "il-giardino",
    "Freidora",
    "Cocina",
    "Freidora doble de gas",
    2020,
    32_000,
  ),
  e(
    "eq-co-parrilla",
    "il-conde",
    "Parrilla de carbón",
    "Cocina",
    "Parrilla de 1.2 m",
    2019,
    60_000,
  ),
  e(
    "eq-co-cava",
    "il-conde",
    "Cava de vinos",
    "Comedor",
    "Cava de 300 botellas",
    2021,
    75_000,
  ),
  e(
    "eq-co-aire",
    "il-conde",
    "Aire acondicionado del comedor",
    "Comedor",
    "Minisplit de 2 toneladas",
    2022,
    28_000,
  ),
  e(
    "eq-ca-hielo",
    "la-cantina",
    "Fábrica de hielo",
    "Barra",
    "Fábrica de 250 kg",
    2017,
    70_000,
  ),
  e(
    "eq-ca-enfriador",
    "la-cantina",
    "Enfriador de cerveza",
    "Barra",
    "Enfriador de 6 llaves",
    2019,
    54_000,
  ),
  e(
    "eq-ba-horno",
    "il-bacco",
    "Horno de convección",
    "Cocina",
    "Horno de 10 charolas",
    2020,
    140_000,
  ),
  e(
    "eq-al-camara",
    "el-alamo",
    "Cámara de refrigeración",
    "Cocina",
    "Cámara de 2 × 2 m",
    2019,
    130_000,
  ),
  e(
    "eq-si-planta",
    "silveri",
    "Planta de luz",
    "Instalaciones",
    "Planta de 60 kW",
    2018,
    210_000,
  ),
  e(
    "eq-si-camara",
    "silveri",
    "Cámara de conservación",
    "Cocina",
    "Cámara de 4 × 3 m",
    2020,
    190_000,
  ),
];

const equipo = (id: string) => EQUIPOS.find((x) => x.id === id)!;

/** Fallas típicas por equipo, para las órdenes ya cerradas. */
const FALLAS: Record<string, [string, number, number][]> = {
  "eq-tr-camara": [
    ["No baja de temperatura", 6800, 12000],
    ["Fuga de gas refrigerante", 7500, 11000],
    ["Empaque de la puerta roto", 1800, 2600],
  ],
  "eq-tr-horno": [["Se agrietó el piso del horno", 9000, 14000]],
  "eq-tr-campana": [["Banda del motor rota", 1200, 2400]],
  "eq-tr-lavaloza": [
    ["No calienta el agua del enjuague", 3200, 5400],
    ["Fuga en la manguera de desagüe", 900, 1600],
  ],
  "eq-tr-aire": [["No enfría", 4200, 7800]],
  "eq-gi-hielo": [["Hace poco hielo", 1500, 3200]],
  "eq-gi-freidora": [["No prende el piloto", 900, 1800]],
  "eq-co-parrilla": [["Rejilla dañada", 2400, 3800]],
  "eq-co-cava": [["Sube la temperatura en la noche", 3500, 6000]],
  "eq-ca-hielo": [
    ["Hace hielo a medias", 2800, 5200],
    ["Fuga de agua", 1200, 2500],
  ],
  "eq-ca-enfriador": [["Sale la cerveza tibia", 2600, 4800]],
  "eq-ba-horno": [["El ventilador no gira", 3800, 6200]],
  "eq-al-camara": [["Escarcha en el evaporador", 2200, 4000]],
  "eq-si-planta": [["No arranca sola al cortarse la luz", 4500, 8500]],
};

const LOCAL: [UnidadId, string, string, number, number][] = [
  ["terrazza-romana", "Baños", "Fuga en el WC del baño de hombres", 600, 1400],
  ["il-giardino", "Terraza", "Lámpara de la terraza fundida", 400, 900],
  ["il-conde", "Comedor", "Puerta de la entrada no cierra bien", 500, 1200],
  ["la-cantina", "Barra", "Tarja de la barra tapada", 450, 1100],
  ["el-alamo", "Baños", "Secador de manos no sirve", 700, 1500],
  ["hugos-la-juerta", "Comedor", "Sillas flojas en el comedor", 800, 2200],
  [
    "cafeteria",
    "Instalaciones",
    "Contacto quemado junto a la cafetera",
    350,
    900,
  ],
];

const GERENTES: Partial<Record<UnidadId, string>> = {
  "terrazza-romana": "Paty Cárdenas, gerente",
  "il-giardino": "Luis Fuentes, gerente",
  "il-conde": "Ana Ríos, gerente",
  "la-cantina": "Jorge Saucedo, gerente",
  "il-bacco": "Carla Narro, gerente",
  "el-alamo": "Miguel Rosales, gerente",
  "hugos-la-juerta": "Elena Castro, gerente",
  cafeteria: "Sara Guerra, encargada",
  silveri: "Lucía Herrera, coordinadora",
};

export const gerenteDe = (u: UnidadId) => GERENTES[u] ?? "Gerencia";

function cerradas(): OrdenTrabajo[] {
  const r = aleatorio(20261220);
  const lista: OrdenTrabajo[] = [];
  const ids = Object.keys(FALLAS).filter((id) => id !== "eq-tr-camara");
  let n = 340;
  // La cámara de Terrazza Romana falla seguido: así se ve un equipo que conviene reemplazar.
  const camara: [number, number, number][] = [
    [f(4, 22), 0, 11_800],
    [f(6, 9), 1, 10_400],
    [f(7, 28), 2, 2_400],
    [f(9, 14), 0, 12_600],
    [f(10, 26), 1, 9_800],
  ];
  for (const [fecha, falla, costo] of camara) {
    lista.push(
      orden(
        n++,
        "eq-tr-camara",
        "terrazza-romana",
        "Cocina",
        FALLAS["eq-tr-camara"][falla][0],
        fecha,
        costo,
        true,
        r,
      ),
    );
  }
  for (let k = 0; k < 34; k++) {
    const creada = dias(-12 - r() * 340);
    if (r() < 0.25) {
      const [u, area, titulo, min, max] = LOCAL[Math.floor(r() * LOCAL.length)];
      lista.push(
        orden(
          n++,
          null,
          u,
          area,
          titulo,
          creada,
          Math.round((min + r() * (max - min)) / 50) * 50,
          false,
          r,
        ),
      );
    } else {
      const id = ids[Math.floor(r() * ids.length)];
      const eq = equipo(id);
      const fallas = FALLAS[id];
      const [titulo, min, max] = fallas[Math.floor(r() * fallas.length)];
      lista.push(
        orden(
          n++,
          id,
          eq.unidad,
          eq.area,
          titulo,
          creada,
          Math.round((min + r() * (max - min)) / 100) * 100,
          max > 5000,
          r,
        ),
      );
    }
  }
  return lista;
}

function orden(
  n: number,
  equipoId: string | null,
  unidad: UnidadId,
  area: string,
  titulo: string,
  creada: number,
  costo: number,
  externo: boolean,
  r: () => number,
): OrdenTrabajo {
  const prioridad: PrioridadOrden =
    r() < 0.25 ? "urgente" : r() < 0.6 ? "alta" : "normal";
  const horas =
    prioridad === "urgente"
      ? 6 + r() * 30
      : prioridad === "alta"
        ? 24 + r() * 80
        : 48 + r() * 200;
  const terminada = creada + horas * 3600_000;
  const quien = externo
    ? PROVEEDORES[Math.floor(r() * PROVEEDORES.length)].nombre
    : TECNICOS[Math.floor(r() * TECNICOS.length)];
  return {
    id: `ot-${n}`,
    folio: `OT-${String(n).padStart(4, "0")}`,
    unidad,
    equipoId,
    area,
    titulo,
    descripcion: titulo + ".",
    prioridad,
    detieneServicio: prioridad === "urgente",
    reporto: gerenteDe(unidad),
    creada,
    estado: "cerrada",
    asignado: quien,
    externo,
    cotizaciones: [],
    costo,
    terminada,
    historial: [
      { fecha: creada, texto: "Reportada" },
      { fecha: creada + 2 * 3600_000, texto: `Asignada a ${quien}` },
      { fecha: terminada, texto: "Terminada", nota: `Costo final ${costo}` },
      {
        fecha: terminada + 4 * 3600_000,
        texto: "Validada y cerrada por el gerente",
      },
    ],
  };
}

function abierta(
  datos: Omit<
    OrdenTrabajo,
    "historial" | "reporto" | "cotizaciones" | "detieneServicio"
  > &
    Partial<
      Pick<OrdenTrabajo, "cotizaciones" | "detieneServicio" | "reporto">
    > & { pasos?: [number, string, string?][] },
): OrdenTrabajo {
  const { pasos = [], ...resto } = datos;
  return {
    cotizaciones: [],
    detieneServicio: false,
    reporto: gerenteDe(datos.unidad),
    ...resto,
    historial: [
      { fecha: datos.creada, texto: "Reportada" },
      ...pasos.map(([fecha, texto, nota]) => ({ fecha, texto, nota })),
    ],
  };
}

function abiertas(): OrdenTrabajo[] {
  const base = (estado: EstadoOrden) => ({ estado });
  return [
    abierta({
      id: "ot-412",
      folio: "OT-0412",
      unidad: "terrazza-romana",
      equipoId: "eq-tr-camara",
      area: "Cocina",
      titulo: "La cámara no baja de 8 °C",
      descripcion:
        "Desde anoche la cámara marca entre 8 y 9 °C. Pasamos carnes y lácteos a los refrigeradores de la línea; no caben para el fin de semana.",
      prioridad: "urgente",
      detieneServicio: true,
      creada: f(11, 16, 8, 40),
      ...base("esperando"),
      asignado: "Raúl Medina",
      cotizaciones: [
        {
          proveedor: "Refrigeración Ártica del Norte",
          monto: 18_400,
          dias: 1,
          nota: "Cambio de compresor, garantía de 6 meses",
        },
        {
          proveedor: "Frío Comercial Arteaga",
          monto: 16_900,
          dias: 3,
          nota: "Compresor reconstruido, garantía de 3 meses",
        },
        {
          proveedor: "Refrigeración Ártica del Norte",
          monto: 161_000,
          dias: 10,
          nota: "Cámara nueva instalada, garantía de 2 años",
        },
      ],
      pasos: [
        [f(11, 16, 9, 30), "Asignada a Raúl Medina"],
        [
          f(11, 16, 12, 10),
          "Diagnóstico",
          "El compresor ya no da presión. Se necesita proveedor.",
        ],
        [f(11, 17, 10, 0), "Llegaron 3 cotizaciones de proveedores"],
      ],
    }),
    abierta({
      id: "ot-409",
      folio: "OT-0409",
      unidad: "il-conde",
      equipoId: "eq-co-aire",
      area: "Comedor",
      titulo: "El aire del comedor no enfría",
      descripcion:
        "Sale aire pero no enfría. El sábado 19 hay en el comedor una cena de fin de año de un despacho.",
      prioridad: "alta",
      creada: f(11, 11, 17, 20),
      ...base("esperando"),
      asignado: "Climas y Ductos Zertuche",
      externo: true,
      costo: 6_200,
      pasos: [
        [f(11, 12, 10, 0), "Asignada a Climas y Ductos Zertuche"],
        [
          f(11, 14, 13, 0),
          "Esperando refacción",
          "Tarjeta electrónica pedida a Monterrey; llega el viernes 18.",
        ],
      ],
    }),
    abierta({
      id: "ot-413",
      folio: "OT-0413",
      unidad: "la-cantina",
      equipoId: "eq-ca-hielo",
      area: "Barra",
      titulo: "La fábrica de hielo hace hielo a medias",
      descripcion:
        "Los cubos salen huecos y tarda el doble. Estamos comprando bolsas de hielo.",
      prioridad: "alta",
      creada: f(11, 16, 19, 5),
      ...base("asignada"),
      asignado: "Óscar Villalobos",
      pasos: [[f(11, 17, 9, 0), "Asignada a Óscar Villalobos"]],
    }),
    abierta({
      id: "ot-415",
      folio: "OT-0415",
      unidad: "terrazza-romana",
      equipoId: "eq-tr-campana",
      area: "Cocina",
      titulo: "La campana hace ruido fuerte",
      descripcion:
        "El motor de la campana suena como si rozara. Sigue jalando el humo.",
      prioridad: "alta",
      creada: f(11, 15, 13, 0),
      ...base("en-proceso"),
      asignado: "Raúl Medina",
      pasos: [
        [f(11, 15, 16, 0), "Asignada a Raúl Medina"],
        [
          f(11, 17, 8, 0),
          "En proceso",
          "Se cambia la banda y se balancea el ventilador fuera de horario.",
        ],
      ],
    }),
    abierta({
      id: "ot-410",
      folio: "OT-0410",
      unidad: "silveri",
      equipoId: "eq-si-planta",
      area: "Instalaciones",
      titulo: "Revisar la planta de luz antes de la posada del 19",
      descripcion:
        "La posada de una constructora es de 260 personas en el jardín. Que la planta arranque sola si se va la luz.",
      prioridad: "normal",
      creada: f(11, 14, 11, 0),
      ...base("asignada"),
      asignado: "Eléctrica Garza Peña",
      externo: true,
      costo: 3_800,
      pasos: [
        [
          f(11, 14, 15, 0),
          "Asignada a Eléctrica Garza Peña",
          "Visita el viernes 18 a las 9:00",
        ],
      ],
    }),
    abierta({
      id: "ot-411",
      folio: "OT-0411",
      unidad: "il-bacco",
      equipoId: "eq-ba-horno",
      area: "Cocina",
      titulo: "El horno de convección no calienta parejo",
      descripcion: "Las charolas de abajo salen crudas.",
      prioridad: "alta",
      creada: f(11, 13, 12, 0),
      ...base("terminada"),
      asignado: "Óscar Villalobos",
      costo: 1_450,
      terminada: f(11, 16, 18, 0),
      pasos: [
        [f(11, 13, 15, 0), "Asignada a Óscar Villalobos"],
        [f(11, 14, 9, 0), "En proceso"],
        [
          f(11, 16, 18, 0),
          "Terminada",
          "Se cambió la resistencia inferior. Falta que cocina lo pruebe en servicio.",
        ],
      ],
    }),
    abierta({
      id: "ot-414",
      folio: "OT-0414",
      unidad: "il-giardino",
      equipoId: null,
      area: "Baños",
      titulo: "Fuga en el lavabo del baño de mujeres",
      descripcion: "Gotea debajo del lavabo; pusimos una cubeta.",
      prioridad: "normal",
      creada: f(11, 17, 11, 20),
      ...base("nueva"),
    }),
    abierta({
      id: "ot-416",
      folio: "OT-0416",
      unidad: "terrazza-romana",
      equipoId: null,
      area: "Terraza",
      titulo: "Tres sillas flojas en la terraza",
      descripcion: "Se mueven las patas; una ya se rompió. Las apartamos.",
      prioridad: "normal",
      creada: f(11, 17, 13, 40),
      ...base("nueva"),
    }),
  ];
}

function preventivos(): Preventivo[] {
  const p = (
    id: string,
    unidad: UnidadId,
    equipoId: string | null,
    tarea: string,
    cadaDias: number,
    haceDias: number,
    quien: string,
  ): Preventivo => ({
    id,
    unidad,
    equipoId,
    tarea,
    cadaDias,
    ultimo: dias(-haceDias, AHORA),
    quien,
  });
  return [
    p(
      "pv-1",
      "terrazza-romana",
      "eq-tr-campana",
      "Limpieza profunda de la campana y ductos",
      90,
      97,
      "Equipos de Cocina Valdés",
    ),
    p(
      "pv-2",
      "terrazza-romana",
      "eq-tr-camara",
      "Servicio a la cámara de refrigeración",
      90,
      64,
      "Refrigeración Ártica del Norte",
    ),
    p(
      "pv-3",
      "terrazza-romana",
      null,
      "Fumigación",
      30,
      27,
      "Proveedor de fumigación",
    ),
    p(
      "pv-4",
      "terrazza-romana",
      null,
      "Limpieza de la trampa de grasa",
      30,
      36,
      "Raúl Medina",
    ),
    p(
      "pv-5",
      "il-giardino",
      "eq-gi-hielo",
      "Limpieza y desincrustado de la máquina de hielo",
      60,
      41,
      "Óscar Villalobos",
    ),
    p(
      "pv-6",
      "il-conde",
      "eq-co-aire",
      "Servicio a los aires acondicionados",
      180,
      190,
      "Climas y Ductos Zertuche",
    ),
    p(
      "pv-7",
      "la-cantina",
      "eq-ca-enfriador",
      "Limpieza de líneas de cerveza",
      14,
      12,
      "Óscar Villalobos",
    ),
    p(
      "pv-8",
      "silveri",
      "eq-si-planta",
      "Prueba de arranque de la planta de luz",
      30,
      44,
      "Eléctrica Garza Peña",
    ),
    p(
      "pv-9",
      "il-bacco",
      null,
      "Revisión de instalación de gas",
      180,
      120,
      "Raúl Medina",
    ),
    p(
      "pv-10",
      "el-alamo",
      "eq-al-camara",
      "Servicio a la cámara de refrigeración",
      90,
      30,
      "Frío Comercial Arteaga",
    ),
  ];
}

export function mantenimientoInicial() {
  return {
    equipos: EQUIPOS,
    ordenes: [...abiertas(), ...cerradas()],
    preventivos: preventivos(),
  };
}
