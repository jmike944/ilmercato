// Clientes empresariales de ejemplo y sus eventos de 2025 y principios de 2026.
// Los nombres de empresa son inventados.

import { dias, local, partes } from "../formato";
import {
  armarConceptos,
  lugarDe,
  PAQUETES,
  type ExtraId,
  type PaqueteId,
} from "./catalogo";
import type { Cliente, Cotizacion, Empresa, Etapa, TipoEvento } from "./tipos";

const EMPRESAS: [string, string, number, string][] = [
  [
    "Autopartes Ramos Arizpe",
    "Manufactura automotriz",
    420,
    "Recursos humanos",
  ],
  [
    "Despacho Fiscal Valdés",
    "Despacho contable y fiscal",
    24,
    "Socia directora",
  ],
  ["Constructora Zapalinamé", "Construcción", 85, "Administración"],
  ["Financiera Arteaga", "Servicios financieros", 60, "Gerencia regional"],
  ["Contadores Garza Siller", "Despacho contable", 38, "Socio"],
  ["Notaría del Centro", "Notaría", 22, "Asistente del notario"],
  ["Plásticos Industriales del Norte", "Manufactura", 310, "Recursos humanos"],
  ["Transportes Cepeda", "Logística y transporte", 140, "Recursos humanos"],
  ["Agencia Automotriz del Valle", "Venta de autos", 55, "Gerencia de ventas"],
  ["Laboratorio Clínico Alameda", "Salud", 70, "Administración"],
  ["Despacho Jurídico Ramos", "Despacho jurídico", 18, "Socio"],
  [
    "Distribuidora Ferretera del Norte",
    "Comercio mayorista",
    95,
    "Recursos humanos",
  ],
  ["Consultora TI Saltillo", "Tecnología", 45, "Operaciones"],
  ["Inmobiliaria Las Lomas", "Bienes raíces", 30, "Dirección"],
  ["Colegio Valle de Arteaga", "Educación", 80, "Dirección administrativa"],
  ["Aseguradora Coahuilense", "Seguros", 65, "Gerencia comercial"],
  ["Metalmecánica Derramadero", "Manufactura", 260, "Recursos humanos"],
  ["Agroindustrial General Cepeda", "Agroindustria", 120, "Administración"],
];

/** Las cotizaciones de ejemplo que ya eran de una empresa. */
const FIJAS: Record<string, number> = {
  "q-121": 0,
  "q-127": 1,
  "q-131": 2,
  "q-133": 3,
  "q-137": 4,
  "q-138": 5,
};

interface Pasado {
  empresa: number;
  tipo: TipoEvento;
  titulo: string;
  lugar: string;
  fecha: number;
  invitados: number;
  paqueteId: PaqueteId;
  extras: ExtraId[];
  /** Si se perdió, el motivo */
  perdida?: string;
}

// Posadas de 2025: unas empresas repitieron este año, otras todavía no.
// Comidas de arranque de año en enero de 2026. Y dos que cotizaron y no cerraron.
const PASADOS: Pasado[] = [
  {
    empresa: 0,
    tipo: "posada",
    titulo: "Posada 2025 de la planta",
    lugar: "Terrazza Romana",
    fecha: local(2025, 11, 19, 20),
    invitados: 130,
    paqueteId: "clasico",
    extras: ["barra", "postres"],
  },
  {
    empresa: 2,
    tipo: "posada",
    titulo: "Posada 2025",
    lugar: "Jardín Il Mercato",
    fecha: local(2025, 11, 12, 20),
    invitados: 90,
    paqueteId: "italiano",
    extras: ["barra"],
  },
  {
    empresa: 5,
    tipo: "posada",
    titulo: "Posada 2025",
    lugar: "Terrazza Romana",
    fecha: local(2025, 11, 18, 21),
    invitados: 40,
    paqueteId: "clasico",
    extras: ["barra"],
  },
  {
    empresa: 6,
    tipo: "posada",
    titulo: "Posada 2025 de la planta",
    lugar: "Jardín Il Mercato",
    fecha: local(2025, 11, 13, 20),
    invitados: 220,
    paqueteId: "clasico",
    extras: ["barra", "mobiliario", "meseros"],
  },
  {
    empresa: 7,
    tipo: "posada",
    titulo: "Posada 2025 en la bodega",
    lugar: "A domicilio, Silveri",
    fecha: local(2025, 11, 20, 19),
    invitados: 150,
    paqueteId: "clasico",
    extras: ["barra", "mobiliario", "meseros"],
  },
  {
    empresa: 9,
    tipo: "posada",
    titulo: "Posada 2025",
    lugar: "Il Giardino",
    fecha: local(2025, 11, 11, 20),
    invitados: 60,
    paqueteId: "italiano",
    extras: ["mixologia"],
  },
  {
    empresa: 11,
    tipo: "posada",
    titulo: "Posada 2025",
    lugar: "La Cantina",
    fecha: local(2025, 11, 6, 20),
    invitados: 70,
    paqueteId: "clasico",
    extras: ["barra"],
  },
  {
    empresa: 16,
    tipo: "posada",
    titulo: "Posada 2025 de la planta",
    lugar: "Jardín Il Mercato",
    fecha: local(2025, 11, 14, 20),
    invitados: 180,
    paqueteId: "clasico",
    extras: ["barra", "postres", "meseros"],
  },
  {
    empresa: 1,
    tipo: "empresa",
    titulo: "Comida de arranque de año",
    lugar: "Salón ejecutivo 1",
    fecha: local(2026, 0, 16, 14),
    invitados: 22,
    paqueteId: "italiano",
    extras: ["cafe"],
  },
  {
    empresa: 3,
    tipo: "empresa",
    titulo: "Junta y comida de planeación",
    lugar: "Salón ejecutivo 2",
    fecha: local(2026, 0, 23, 9),
    invitados: 30,
    paqueteId: "brunch",
    extras: ["cafe"],
  },
  {
    empresa: 12,
    tipo: "empresa",
    titulo: "Comida de arranque de año",
    lugar: "Il Giardino",
    fecha: local(2026, 0, 30, 14),
    invitados: 40,
    paqueteId: "italiano",
    extras: ["barra"],
  },
  {
    empresa: 13,
    tipo: "empresa",
    titulo: "Desayuno de arranque de año",
    lugar: "Il Conde",
    fecha: local(2026, 0, 9, 9),
    invitados: 25,
    paqueteId: "brunch",
    extras: ["cafe"],
  },
  {
    empresa: 15,
    tipo: "empresa",
    titulo: "Convención de agentes",
    lugar: "Salón ejecutivo 1",
    fecha: local(2026, 8, 25, 9),
    invitados: 45,
    paqueteId: "brunch",
    extras: ["cafe"],
    perdida: "Fecha no disponible",
  },
  {
    empresa: 14,
    tipo: "posada",
    titulo: "Posada de maestros",
    lugar: "Jardín Il Mercato",
    fecha: local(2026, 11, 12, 19),
    invitados: 75,
    paqueteId: "clasico",
    extras: ["barra"],
    perdida: "Precio",
  },
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function esCorporativa(q: Cotizacion) {
  return (
    q.tipo === "empresa" || (q.tipo === "posada" && !/famil/i.test(q.titulo))
  );
}

/**
 * Arma las empresas a partir de las cotizaciones corporativas que ya existen
 * (su cliente queda como contacto) y les agrega eventos pasados.
 * Modifica las cotizaciones y clientes que recibe.
 */
export function empresasSemilla(
  clientes: Cliente[],
  cotizaciones: Cotizacion[],
) {
  const empresas: Empresa[] = EMPRESAS.map(
    ([nombre, giro, empleados, puesto]) => ({
      id: `e-${slug(nombre)}`,
      nombre,
      giro,
      empleados,
      contactoId: "",
      puesto,
      desde: 0,
    }),
  );
  const deCliente = new Map<string, number>();
  for (const [qid, i] of Object.entries(FIJAS)) {
    const q = cotizaciones.find((x) => x.id === qid);
    if (!q) continue;
    empresas[i].contactoId = q.clienteId;
    deCliente.set(q.clienteId, i);
  }

  // Cada cliente que pidió una posada o comida de empresa es contacto de una.
  let libre = 0;
  const siguienteLibre = () => {
    while (libre < empresas.length && empresas[libre].contactoId) libre++;
    return libre < empresas.length ? libre : -1;
  };
  for (const q of [...cotizaciones].sort((a, b) => a.creada - b.creada)) {
    if (!esCorporativa(q)) continue;
    let i = deCliente.get(q.clienteId);
    if (i == null) {
      i = siguienteLibre();
      if (i < 0) continue;
      empresas[i].contactoId = q.clienteId;
      deCliente.set(q.clienteId, i);
    }
    q.empresaId = empresas[i].id;
    // Las cotizaciones de antes hablaban de otro giro («de un colegio»); se ajustan a la empresa.
    if (!(q.id in FIJAS) && q.tipo === "posada")
      q.titulo = `Posada ${partes(q.fechaEvento).anio}`;
  }

  // Las que se quedaron sin contacto lo toman de los clientes que trabajan en empresas.
  const candidatos = clientes.filter(
    (c) => c.etiquetas?.includes("Empresa") && !deCliente.has(c.id),
  );
  for (const e of empresas) {
    if (e.contactoId) continue;
    const c = candidatos.shift();
    if (c) e.contactoId = c.id;
  }

  // Eventos pasados.
  const nuevas: Cotizacion[] = PASADOS.filter(
    (p) => empresas[p.empresa].contactoId,
  ).map((p, k) => evento(80 + k, empresas[p.empresa], p));

  // Cada empresa existe desde su primer evento; su contacto también.
  const porId = new Map(clientes.map((c) => [c.id, c]));
  for (const e of empresas) {
    const suyas = [...cotizaciones, ...nuevas].filter(
      (q) => q.empresaId === e.id,
    );
    const c = porId.get(e.contactoId);
    const primera = Math.min(
      ...suyas.map((q) => q.creada),
      c?.creado ?? Infinity,
    );
    e.desde = Number.isFinite(primera) ? primera : 0;
    if (c && c.creado > e.desde) {
      c.creado = e.desde;
      if (c.consentimiento.fecha && c.consentimiento.fecha > e.desde)
        c.consentimiento = { ...c.consentimiento, fecha: e.desde };
    }
    if (c && !c.etiquetas?.includes("Empresa"))
      c.etiquetas = [...(c.etiquetas ?? []), "Empresa"];
  }

  // Quien organiza los eventos dejó sus datos al cotizar; casi todos aceptaron
  // WhatsApp y correo.
  empresas.forEach((e, i) => {
    const c = porId.get(e.contactoId);
    if (!c) return;
    c.consentimiento = {
      ...c.consentimiento,
      whatsapp: i % 6 !== 5,
      correo: i % 5 !== 4,
      fecha: c.consentimiento.fecha ?? e.desde,
      lugar: c.consentimiento.lugar ?? "Cotización de evento",
    };
  });

  // Comensales que reservan a nombre de su empresa, sin eventos con nosotros todavía.
  const contactos = new Set(empresas.map((e) => e.contactoId));
  const conCotizacion = new Set(cotizaciones.map((q) => q.clienteId));
  clientes
    .filter(
      (c) =>
        c.origen === "opentable" &&
        !contactos.has(c.id) &&
        !conCotizacion.has(c.id) &&
        !c.etiquetas?.includes("Empresa"),
    )
    .filter((_, i) => i % 9 === 4)
    .slice(0, 9)
    .forEach((c) => (c.etiquetas = [...(c.etiquetas ?? []), "Empresa"]));

  empresas.forEach((e, i) => Object.assign(e, datosEmpresa(e, i)));

  return {
    empresas: empresas.filter((e) => e.contactoId),
    cotizaciones: nuevas,
  };
}

function evento(n: number, e: Empresa, p: Pasado): Cotizacion {
  const lugar = lugarDe(p.lugar)!;
  const creada = dias(-45, p.fecha);
  const pasos: [Etapa, number, string?][] = p.perdida
    ? [
        ["solicitada", creada],
        ["enviada", dias(2, creada)],
        ["perdida", dias(14, creada), p.perdida],
      ]
    : [
        ["solicitada", creada],
        ["enviada", dias(2, creada)],
        ["aprobada", dias(9, creada)],
        ["anticipo", dias(12, creada)],
        ["realizada", p.fecha],
      ];
  const historial = pasos.map(([etapa, fecha, nota]) => ({
    etapa,
    fecha,
    nota,
  }));
  return {
    id: `q-e${n}`,
    folio: `${lugar.organiza === "silveri" ? "SIL" : "IM"}-${String(n).padStart(3, "0")}`,
    clienteId: e.contactoId,
    empresaId: e.id,
    tipo: p.tipo,
    titulo: p.titulo,
    unidad: lugar.unidad,
    lugar: lugar.nombre,
    fechaEvento: p.fecha,
    invitados: p.invitados,
    paquete: PAQUETES.find((x) => x.id === p.paqueteId)!.nombre,
    conceptos: armarConceptos(p.paqueteId, p.extras, p.invitados),
    anticipoPct: 0.5,
    etapa: p.perdida ? "perdida" : "realizada",
    etapaDesde: historial[historial.length - 1].fecha,
    creada,
    historial,
    ...(p.perdida
      ? { motivoPerdida: p.perdida, perdidaEn: "enviada" as const }
      : {}),
  };
}

// ─── Datos de contacto y facturación ─────────────────────────────────────────

const DIRECCIONES = [
  "Parque Industrial Santa María, Ramos Arizpe",
  "Blvd. Venustiano Carranza 2350, Col. República, Saltillo",
  "Blvd. Nazario Ortiz Garza 1820, Saltillo",
  "Blvd. Colosio 4100, Saltillo",
  "Calle Hidalgo 245, Centro, Saltillo",
  "Calle Victoria 310, Centro, Saltillo",
  "Parque Industrial Derramadero, Saltillo",
  "Blvd. Fundadores 7000, Saltillo",
  "Blvd. Eulalio Gutiérrez 1500, Saltillo",
];

const OTROS: [string, string][] = [
  ["Laura Méndez Ibarra", "Compras"],
  ["Jorge Aguirre Peña", "Dirección general"],
  ["Sofía Castro Villarreal", "Asistente de dirección"],
  ["Ernesto Lara Fuentes", "Tesorería"],
  ["Paola Garza Treviño", "Comunicación interna"],
  ["Arturo Saldaña Ruiz", "Gerencia de planta"],
];

const NOTAS = [
  "Piden factura a nombre de la razón social y pagan a 30 días.",
  "La posada siempre es en viernes. Necesitan opción vegetariana.",
  "Compras autoriza todo arriba de $50,000.",
  "Prefieren que el anticipo sea por transferencia.",
  "Les gusta la barra de coctelería; el año pasado la pidieron de último momento.",
  undefined,
];

/** Datos de ejemplo de cada empresa; los dominios son de ejemplo.mx. */
function datosEmpresa(e: Empresa, i: number): Partial<Empresa> {
  const palabras = slug(e.nombre).split("-");
  const dominio = `${palabras.slice(0, 2).join("")}.ejemplo.mx`;
  const iniciales = palabras
    .filter((p) => p.length > 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .padEnd(3, "X")
    .slice(0, 3);
  const fundacion = 1968 + ((i * 7) % 50);
  const sociedad = /notar|despacho|contadores|colegio/i.test(e.nombre)
    ? e.nombre.startsWith("Colegio")
      ? "A.C."
      : "S.C."
    : "S.A. de C.V.";
  const otro = i % 2 === 0 ? OTROS[(i / 2) % OTROS.length] : undefined;
  return {
    razonSocial: `${e.nombre} ${sociedad}`,
    rfc: `${iniciales}${String(fundacion).slice(2)}${String(1 + (i % 12)).padStart(2, "0")}${String(1 + ((i * 3) % 28)).padStart(2, "0")}${"ABCDEFGHJK"[i % 10]}${(i * 7) % 10}${"MNPQRSTUVW"[(i * 3) % 10]}`,
    telefono: `844555${String(300 + i * 11).padStart(4, "0")}`,
    correo: `eventos@${dominio}`,
    sitioWeb: `www.${dominio}`,
    direccion: DIRECCIONES[i % DIRECCIONES.length],
    instagram: i % 3 !== 2 ? `@${palabras.slice(0, 2).join("")}` : undefined,
    facebook: i % 2 === 0 ? palabras.slice(0, 2).join("") : undefined,
    linkedin: i % 4 !== 3 ? e.nombre : undefined,
    fundacion,
    otrosContactos: otro
      ? [
          {
            nombre: otro[0],
            puesto: otro[1],
            telefono: `844555${String(600 + i * 13).padStart(4, "0")}`,
            correo: `${slug(otro[0]).split("-")[0]}@${dominio}`,
          },
        ]
      : [],
    notas: NOTAS[i % NOTAS.length],
  };
}
