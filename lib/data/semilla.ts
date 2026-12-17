// Datos ficticios y deterministas: la misma semilla produce los mismos clientes
// en servidor y navegador. Ningún nombre ni teléfono corresponde a una persona real.

import { AHORA, dias, local, partes } from "../formato";
import { productoPorNombre } from "./almacen";
import { empresasSemilla } from "./empresas-semilla";
import { plantillasSemilla } from "./plantillas-semilla";
import { completarClientes } from "./clientes-datos";
import {
  armarConceptos,
  COORDINADORES,
  DIAS_SALDO,
  type ExtraId,
  type PaqueteId,
  LUGARES as LUGARES_TODOS,
  SIN_MENU,
  MOTIVOS_PERDIDA,
  organiza,
  PAQUETES,
  TAREAS_EVENTO,
  totales,
} from "./catalogo";
import { RESTAURANTES, UNIDAD, type UnidadId } from "./grupo";
import { mantenimientoInicial } from "./mantenimiento-semilla";
import { campanasEnviadas } from "./campanas-semilla";
// Meta (Facebook e Instagram): la demo abre sin cuenta conectada.
import { metaInicial } from "./meta-semilla";
// Cotizaciones: catálogo de menús y ejemplos de versiones, facturas y WhatsApp
import { catalogoInicial } from "./menus-semilla";
import { enriquecerCotizaciones } from "./cotizaciones-semilla";
import type {
  Cliente,
  ControlEvento,
  Cotizacion,
  Etiqueta,
  DemoState,
  EntradaEspera,
  Etapa,
  Interaccion,
  Ocasion,
  Presupuesto,
  Requisicion,
  ReservaHoy,
  Responsable,
  TareaEventoId,
  TipoEvento,
} from "./tipos";

export const VERSION_DATOS = 30;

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

const NOMBRES_F = [
  "Mariana",
  "Daniela",
  "Sofía",
  "Valeria",
  "Andrea",
  "Fernanda",
  "Lucía",
  "Gabriela",
  "Paola",
  "Regina",
  "Ximena",
  "Alejandra",
  "Claudia",
  "Verónica",
  "Patricia",
  "Ana Paula",
  "Carolina",
  "Isabel",
  "Mónica",
  "Renata",
];
const NOMBRES_M = [
  "Alejandro",
  "Rodrigo",
  "Daniel",
  "Javier",
  "Luis",
  "Fernando",
  "Carlos",
  "Eduardo",
  "Ricardo",
  "Sergio",
  "Héctor",
  "Arturo",
  "Mauricio",
  "Gerardo",
  "Óscar",
  "Raúl",
  "Andrés",
  "Jorge",
  "Roberto",
  "Emilio",
];
const APELLIDOS = [
  "Garza",
  "Treviño",
  "Flores",
  "Aguirre",
  "Cárdenas",
  "Valdés",
  "Ramos",
  "Dávila",
  "Rodríguez",
  "Martínez",
  "Villarreal",
  "Sánchez",
  "Morales",
  "De la Peña",
  "Arizpe",
  "Galindo",
  "Siller",
  "Zertuche",
  "Recio",
  "Castro",
  "Herrera",
  "Cepeda",
  "Fuentes",
  "Ríos",
  "Saucedo",
  "Elizondo",
  "Narro",
  "Guerra",
  "Aguilar",
  "Rosales",
];

const PESO_UNIDAD: [UnidadId, number][] = [
  ["terrazza-romana", 22],
  ["il-giardino", 10],
  ["il-conde", 11],
  ["il-bacco", 7],
  ["el-alamo", 8],
  ["hugos-la-juerta", 8],
  ["la-cantina", 9],
  ["cafeteria", 6],
  ["terrazza-romana-centro", 8],
  ["il-conde-centro", 6],
  ["barrica-de-fuego", 5],
];

export const TICKET_PERSONA: Record<UnidadId, number> = {
  "terrazza-romana": 690,
  "il-giardino": 540,
  "il-conde": 610,
  "il-bacco": 720,
  "el-alamo": 480,
  "hugos-la-juerta": 450,
  "la-cantina": 380,
  cafeteria: 190,
  "terrazza-romana-centro": 620,
  "il-conde-centro": 560,
  "barrica-de-fuego": 820,
  silveri: 0,
};

const f = (m: number, d: number, h = 14, mi = 0, y = 2026) =>
  local(y, m, d, h, mi);

function elegirPeso<T>(r: () => number, lista: [T, number][]) {
  const total = lista.reduce((s, [, p]) => s + p, 0);
  let x = r() * total;
  for (const [v, p] of lista) {
    x -= p;
    if (x <= 0) return v;
  }
  return lista[lista.length - 1][0];
}

const pick = <T>(r: () => number, xs: readonly T[]) =>
  xs[Math.floor(r() * xs.length)];
const redondear = (n: number, a = 10) => Math.round(n / a) * a;

// ─── Clientes con historia escrita a mano ─────────────────────────────────────

function clientesDestacados(): {
  clientes: Cliente[];
  interacciones: Interaccion[];
} {
  const clientes: Cliente[] = [
    {
      id: "c-mariana",
      nombre: "Mariana López Garza",
      telefono: "8445550142",
      correo: "mariana.lopez@ejemplo.mx",
      instagram: "@marianalg",
      origen: "opentable",
      creado: f(11, 22, 21, 0, 2025),
      consentimiento: {
        whatsapp: true,
        correo: true,
        fecha: f(2, 3, 14, 20),
        lugar: "Recepción de Il Conde",
      },
      aniversario: { mes: 11, dia: 22, anio: 2009 },
      notas: "Prefiere la mesa de la terraza, junto al barandal.",
    },
    {
      id: "c-rodrigo",
      nombre: "Rodrigo Treviño Arizpe",
      telefono: "8445550187",
      correo: "rodrigo.trevino@ejemplo.mx",
      origen: "espera",
      creado: f(0, 16, 20, 30),
      consentimiento: {
        whatsapp: true,
        correo: false,
        fecha: f(0, 16, 20, 30),
        lugar: "Recepción de La Cantina",
      },
      cumpleanos: { mes: 11, dia: 18, anio: 1986 },
    },
    {
      id: "c-daniela",
      nombre: "Daniela Garza Treviño",
      telefono: "8445550231",
      correo: "daniela.garza@ejemplo.mx",
      instagram: "@danigarzat",
      origen: "instagram",
      creado: f(10, 18, 11, 0),
      consentimiento: {
        whatsapp: true,
        correo: true,
        fecha: f(10, 18, 11, 0),
        lugar: "Formulario de Silveri",
      },
    },
    {
      id: "c-hector",
      nombre: "Héctor Galindo Ramos",
      telefono: "8445550250",
      correo: "hector.galindo@ejemplo.mx",
      origen: "silveri",
      creado: f(9, 28, 10, 0),
      consentimiento: {
        whatsapp: true,
        correo: true,
        fecha: f(9, 28, 10, 0),
        lugar: "Cotización de Silveri",
      },
      notas:
        "Recursos humanos de una planta en Ramos Arizpe. Organiza la posada cada año.",
    },
    {
      id: "c-valeria",
      nombre: "Valeria Cepeda Dávila",
      telefono: "8445550288",
      correo: "valeria.cepeda@ejemplo.mx",
      origen: "opentable",
      creado: f(3, 2, 20, 0),
      consentimiento: {
        whatsapp: true,
        correo: true,
        fecha: f(3, 2, 20, 0),
        lugar: "OpenTable",
      },
    },
    {
      id: "c-jorge",
      nombre: "Jorge Saucedo Ríos",
      telefono: "8445550305",
      origen: "espera",
      creado: f(11, 17, 13, 44),
      consentimiento: {
        whatsapp: true,
        correo: false,
        fecha: f(11, 17, 13, 44),
        lugar: "Recepción de Terrazza Romana",
      },
    },
    {
      id: "c-anapaula",
      nombre: "Ana Paula Siller",
      telefono: "8445550263",
      correo: "anapaula.siller@ejemplo.mx",
      origen: "opentable",
      creado: f(5, 8, 14, 0),
      consentimiento: {
        whatsapp: true,
        correo: true,
        fecha: f(5, 8, 14, 0),
        lugar: "OpenTable",
      },
    },
    {
      id: "c-luis",
      nombre: "Luis Fernando Narro",
      telefono: "8445550219",
      origen: "espera",
      creado: f(7, 23, 15, 10),
      consentimiento: {
        whatsapp: false,
        correo: false,
        fecha: null,
        lugar: null,
      },
    },
    {
      id: "c-regina",
      nombre: "Regina Fuentes Aguirre",
      telefono: "8445550276",
      origen: "opentable",
      creado: f(1, 14, 20, 0),
      consentimiento: {
        whatsapp: true,
        correo: false,
        fecha: f(1, 14, 20, 0),
        lugar: "OpenTable",
      },
      aniversario: { mes: 0, dia: 9, anio: 2015 },
    },
    {
      id: "c-sofia",
      nombre: "Sofía Recio Castro",
      telefono: "8445550299",
      origen: "espera",
      creado: f(11, 10, 14, 15),
      consentimiento: {
        whatsapp: true,
        correo: false,
        fecha: f(11, 10, 14, 15),
        lugar: "Recepción de Il Giardino",
      },
    },
  ];

  let n = 0;
  const i = (x: Omit<Interaccion, "id">): Interaccion => ({
    id: `ih-${++n}`,
    ...x,
  });

  const interacciones: Interaccion[] = [
    // Mariana: siete visitas en cinco restaurantes, una cotización y un mensaje.
    i({
      clienteId: "c-mariana",
      fecha: f(11, 22, 21, 0, 2025),
      tipo: "reserva",
      unidad: "terrazza-romana",
      canal: "opentable",
      personas: 2,
      ocasion: "aniversario",
      monto: 3420,
      detalle:
        "Reservó por el call center. Pidió mesa en la terraza, junto al barandal.",
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(1, 14, 20, 30),
      tipo: "reserva",
      unidad: "il-giardino",
      canal: "opentable",
      personas: 2,
      monto: 2860,
      detalle: "Reservó en línea por OpenTable.",
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(2, 3, 14, 20),
      tipo: "sin-reserva",
      unidad: "il-conde",
      canal: "espera",
      personas: 4,
      monto: 2140,
      detalle:
        "Llegó sin reservación. Esperó 20 minutos en la lista de espera.",
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(4, 10, 14, 0),
      tipo: "reserva",
      unidad: "terrazza-romana",
      canal: "opentable",
      personas: 6,
      ocasion: "familia",
      monto: 6980,
      detalle: "Comida del Día de las Madres.",
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(6, 19, 21, 15),
      tipo: "sin-reserva",
      unidad: "la-cantina",
      canal: "espera",
      personas: 3,
      monto: 1350,
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(8, 6, 14, 30),
      tipo: "reserva",
      unidad: "hugos-la-juerta",
      canal: "opentable",
      personas: 4,
      monto: 2480,
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(9, 12, 15, 0),
      tipo: "sin-reserva",
      unidad: "il-conde",
      canal: "espera",
      personas: 2,
      monto: 1720,
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(10, 20, 11, 30),
      tipo: "cotizacion",
      unidad: "silveri",
      canal: "silveri",
      detalle: "Pidió cotización para la primera comunión de su hija.",
      cotizacionId: "q-124",
    }),
    i({
      clienteId: "c-mariana",
      fecha: f(10, 28, 18, 40),
      tipo: "mensaje",
      unidad: "silveri",
      canal: "instagram",
      detalle:
        "¿El menú de la primera comunión puede incluir una opción sin gluten?",
    }),

    // Rodrigo: cliente frecuente de La Cantina, cumple mañana.
    ...[
      f(0, 16, 20, 30),
      f(1, 6, 21, 0),
      f(1, 27, 20, 45),
      f(2, 20, 21, 30),
      f(3, 17, 20, 0),
      f(4, 15, 21, 10),
      f(5, 12, 20, 30),
      f(6, 3, 21, 0),
      f(6, 31, 20, 15),
      f(7, 28, 21, 0),
      f(8, 25, 20, 30),
      f(9, 23, 21, 15),
      f(10, 13, 20, 40),
      f(11, 4, 21, 0),
    ].map((fecha, k) =>
      i({
        clienteId: "c-rodrigo",
        fecha,
        tipo: k % 3 === 0 ? "reserva" : "sin-reserva",
        unidad: k === 6 ? "terrazza-romana" : "la-cantina",
        canal: k % 3 === 0 ? "opentable" : "espera",
        personas: 2 + (k % 3),
        monto: 900 + ((k * 137) % 600),
      }),
    ),
    i({
      clienteId: "c-rodrigo",
      fecha: f(11, 18, 20, 0, 2025),
      tipo: "reserva",
      unidad: "terrazza-romana",
      canal: "opentable",
      personas: 8,
      ocasion: "cumpleanos",
      monto: 7340,
      detalle: "Cena de cumpleaños el año pasado.",
    }),

    // Daniela: llegó por Instagram preguntando por bodas.
    i({
      clienteId: "c-daniela",
      fecha: f(10, 18, 11, 0),
      tipo: "mensaje",
      unidad: "silveri",
      canal: "instagram",
      detalle:
        "Hola, ¿tienen fechas en abril para una boda de unas 220 personas?",
    }),
    i({
      clienteId: "c-daniela",
      fecha: f(10, 22, 13, 0),
      tipo: "reserva",
      unidad: "il-giardino",
      canal: "opentable",
      personas: 2,
      monto: 1980,
      detalle: "Vino a conocer el jardín con su prometido.",
    }),
    i({
      clienteId: "c-daniela",
      fecha: f(11, 1, 12, 0),
      tipo: "cotizacion",
      unidad: "silveri",
      canal: "silveri",
      detalle: "Boda, 220 invitados.",
      cotizacionId: "q-118",
    }),

    // Héctor: posada de su empresa cada año.
    i({
      clienteId: "c-hector",
      fecha: f(11, 12, 20, 0, 2025),
      tipo: "cotizacion",
      unidad: "terrazza-romana",
      canal: "silveri",
      detalle: "Posada 2025, 120 personas. Realizada.",
    }),
    i({
      clienteId: "c-hector",
      fecha: f(9, 28, 10, 0),
      tipo: "cotizacion",
      unidad: "terrazza-romana",
      canal: "silveri",
      detalle: "Posada 2026, 140 personas.",
      cotizacionId: "q-121",
    }),
    i({
      clienteId: "c-hector",
      fecha: f(5, 20, 14, 30),
      tipo: "reserva",
      unidad: "terrazza-romana",
      canal: "opentable",
      personas: 6,
      ocasion: "negocios",
      monto: 5240,
    }),

    // Valeria
    i({
      clienteId: "c-valeria",
      fecha: f(3, 2, 20, 0),
      tipo: "reserva",
      unidad: "il-giardino",
      canal: "opentable",
      personas: 4,
      monto: 2650,
    }),
    i({
      clienteId: "c-valeria",
      fecha: f(8, 19, 14, 0),
      tipo: "reserva",
      unidad: "il-giardino",
      canal: "opentable",
      personas: 6,
      monto: 3820,
    }),
    i({
      clienteId: "c-valeria",
      fecha: f(11, 3, 17, 0),
      tipo: "cotizacion",
      unidad: "il-giardino",
      canal: "silveri",
      detalle: "Baby shower, 45 invitadas.",
      cotizacionId: "q-125",
    }),

    // Ana Paula, Luis, Regina, Sofía
    i({
      clienteId: "c-anapaula",
      fecha: f(5, 8, 14, 0),
      tipo: "reserva",
      unidad: "terrazza-romana",
      canal: "opentable",
      personas: 2,
      monto: 1640,
    }),
    i({
      clienteId: "c-anapaula",
      fecha: f(8, 30, 14, 30),
      tipo: "sin-reserva",
      unidad: "il-giardino",
      canal: "espera",
      personas: 2,
      monto: 1180,
    }),
    i({
      clienteId: "c-luis",
      fecha: f(7, 23, 15, 10),
      tipo: "sin-reserva",
      unidad: "el-alamo",
      canal: "espera",
      personas: 3,
      monto: 1420,
    }),
    i({
      clienteId: "c-regina",
      fecha: f(0, 9, 21, 0, 2026),
      tipo: "reserva",
      unidad: "il-bacco",
      canal: "opentable",
      personas: 2,
      ocasion: "aniversario",
      monto: 3280,
    }),
    i({
      clienteId: "c-regina",
      fecha: f(1, 14, 20, 0),
      tipo: "reserva",
      unidad: "terrazza-romana",
      canal: "opentable",
      personas: 2,
      monto: 2760,
    }),
    i({
      clienteId: "c-regina",
      fecha: f(6, 11, 21, 0),
      tipo: "no-llego",
      unidad: "il-conde",
      canal: "opentable",
      personas: 2,
      detalle: "No se presentó a su reservación.",
    }),
    i({
      clienteId: "c-sofia",
      fecha: f(11, 10, 14, 15),
      tipo: "sin-reserva",
      unidad: "il-giardino",
      canal: "espera",
      personas: 2,
      monto: 1090,
    }),
  ];

  return { clientes, interacciones };
}

// ─── Clientes generados ──────────────────────────────────────────────────────

function generarClientes(r: () => number, total: number) {
  const clientes: Cliente[] = [];
  const interacciones: Interaccion[] = [];
  const unidadesLista = PESO_UNIDAD;
  let n = 0;

  for (let k = 0; k < total; k++) {
    const mujer = r() < 0.55;
    const nombre = `${pick(r, mujer ? NOMBRES_F : NOMBRES_M)} ${pick(r, APELLIDOS)} ${pick(r, APELLIDOS)}`;
    const id = `c-${k + 1}`;
    const telefono = `844555${String(2000 + k)}`;
    const casa = elegirPeso(r, unidadesLista);

    const x = r();
    const perfil =
      x < 0.24
        ? "frecuente"
        : x < 0.56
          ? "ocasional"
          : x < 0.8
            ? "dejo"
            : "nuevo";

    const fechas: number[] = [];
    if (perfil === "frecuente") {
      let t = dias(-365 + r() * 90);
      const fin = dias(-1 - r() * 18);
      while (t < fin) {
        fechas.push(t);
        t = dias(12 + r() * 18, t);
      }
    } else if (perfil === "ocasional") {
      const k2 = 2 + Math.floor(r() * 3);
      for (let j = 0; j < k2; j++) fechas.push(dias(-360 + r() * 340));
    } else if (perfil === "dejo") {
      let t = dias(-380 + r() * 40);
      const fin = dias(-(62 + r() * 120));
      while (t < fin) {
        fechas.push(t);
        t = dias(14 + r() * 18, t);
      }
    } else {
      fechas.push(dias(-1 - r() * 34));
    }
    fechas.sort((a, b) => a - b);

    const tieneFecha = r() < 0.36;
    const fechaEspecial = tieneFecha
      ? {
          tipo: (r() < 0.55 ? "aniversario" : "cumpleanos") as
            "aniversario" | "cumpleanos",
          mes: Math.floor(r() * 12),
          dia: 1 + Math.floor(r() * 28),
        }
      : undefined;

    const primera = fechas[0] ?? dias(-30);
    const acepta = r() < 0.8;
    const tieneCorreo = r() < 0.6;
    const cliente: Cliente = {
      id,
      nombre,
      telefono,
      correo: tieneCorreo
        ? `${nombre
            .split(" ")[0]
            .toLowerCase()
            .normalize("NFD")
            .replace(/[^a-z]/g, "")}.${k + 1}@ejemplo.mx`
        : undefined,
      instagram:
        r() < 0.18
          ? `@${nombre
              .split(" ")[0]
              .toLowerCase()
              .normalize("NFD")
              .replace(/[^a-z]/g, "")}_${k + 1}`
          : undefined,
      origen: "opentable",
      creado: primera,
      consentimiento: acepta
        ? {
            whatsapp: true,
            correo: tieneCorreo && r() < 0.8,
            fecha: primera,
            lugar: "",
          }
        : { whatsapp: false, correo: false, fecha: null, lugar: null },
      ...(fechaEspecial
        ? {
            [fechaEspecial.tipo]: {
              mes: fechaEspecial.mes,
              dia: fechaEspecial.dia,
            },
          }
        : {}),
    };

    fechas.forEach((fecha, j) => {
      const unidad = r() < 0.66 ? casa : elegirPeso(r, unidadesLista);
      const reserva = r() < 0.58;
      const p = partes(fecha);
      const conHora = local(
        p.anio,
        p.mes,
        p.dia,
        r() < 0.5 ? 14 + Math.floor(r() * 3) : 19 + Math.floor(r() * 3),
        r() < 0.5 ? 0 : 30,
      );
      const personas =
        r() < 0.4
          ? 2
          : r() < 0.6
            ? 3 + Math.floor(r() * 2)
            : 5 + Math.floor(r() * 4);
      let ocasion: Ocasion | undefined;
      if (
        fechaEspecial &&
        p.mes === fechaEspecial.mes &&
        Math.abs(p.dia - fechaEspecial.dia) <= 4
      )
        ocasion = fechaEspecial.tipo;
      else if (r() < 0.14)
        ocasion = pick(r, ["cumpleanos", "negocios", "familia"] as const);
      const noLlego = reserva && r() < 0.06;
      if (j === 0) {
        cliente.origen = reserva ? "opentable" : "espera";
        if (acepta)
          cliente.consentimiento.lugar = reserva ? "OpenTable" : `Recepción`;
      }
      interacciones.push({
        id: `ig-${++n}`,
        clienteId: id,
        fecha: conHora,
        tipo: noLlego ? "no-llego" : reserva ? "reserva" : "sin-reserva",
        unidad,
        canal: reserva ? "opentable" : "espera",
        personas,
        ocasion,
        monto: noLlego
          ? undefined
          : redondear(personas * TICKET_PERSONA[unidad] * (0.8 + r() * 0.45)),
        detalle: noLlego
          ? "No se presentó a su reservación."
          : reserva
            ? r() < 0.7
              ? "Reservó por el call center."
              : "Reservó en línea por OpenTable."
            : undefined,
      });
    });

    if (r() < 0.07) {
      const canal = pick(r, ["instagram", "facebook", "whatsapp"] as const);
      interacciones.push({
        id: `ig-${++n}`,
        clienteId: id,
        fecha: dias(-2 - r() * 120),
        tipo: "mensaje",
        unidad: casa,
        canal,
        detalle: pick(r, [
          "¿Tienen terraza con calefacción?",
          "¿Aceptan reservaciones para 12 personas el sábado?",
          "¿Cuál es el horario del domingo?",
          "¿Tienen menú para niños?",
          "¿Se puede llevar pastel?",
        ]),
      });
    }

    clientes.push(cliente);
  }

  return { clientes, interacciones };
}

// ─── Cotizaciones ─────────────────────────────────────────────────────────────

function cotizacion(
  datos: Omit<Cotizacion, "conceptos" | "historial" | "etapaDesde"> & {
    paqueteId: PaqueteId | null;
    extras: ExtraId[];
    pasos: [Etapa, number, string?][];
  },
): Cotizacion {
  const { paqueteId, extras, pasos, ...resto } = datos;
  const historial = pasos.map(([etapa, fecha, nota]) => ({
    etapa,
    fecha,
    nota,
  }));
  return {
    ...resto,
    conceptos: armarConceptos(paqueteId, extras, datos.invitados),
    historial,
    etapaDesde: historial[historial.length - 1].fecha,
  };
}

function cotizacionesDestacadas(cl: (k: number) => string): Cotizacion[] {
  return [
    cotizacion({
      id: "q-118",
      folio: "SIL-118",
      clienteId: "c-daniela",
      tipo: "boda",
      titulo: "Boda Garza Treviño",
      unidad: "silveri",
      lugar: "Jardín Il Mercato",
      fechaEvento: f(3, 17, 19, 0, 2027),
      invitados: 220,
      paquete: "Italiano, cuatro tiempos",
      paqueteId: "italiano",
      extras: ["barra", "mobiliario", "postres", "meseros"],
      anticipoPct: 0.3,
      etapa: "enviada",
      creada: f(11, 1, 12, 0),
      pasos: [
        ["solicitada", f(11, 1, 12, 0), "Llegó por Instagram"],
        ["enviada", f(11, 9, 17, 30), "Se envió por WhatsApp y correo"],
      ],
      notas: "Quieren ceremonia en el jardín y recepción bajo carpa.",
    }),
    cotizacion({
      id: "q-121",
      folio: "SIL-121",
      clienteId: "c-hector",
      tipo: "posada",
      titulo: "Posada de fin de año de la planta",
      unidad: "terrazza-romana",
      lugar: "Terrazza Romana",
      fechaEvento: f(11, 18, 20, 0),
      invitados: 140,
      paquete: "Clásico, tres tiempos",
      paqueteId: "clasico",
      extras: ["barra", "postres"],
      anticipoPct: 0.5,
      etapa: "anticipo",
      creada: f(9, 28, 10, 0),
      pasos: [
        ["solicitada", f(9, 28, 10, 0)],
        ["enviada", f(9, 30, 13, 0)],
        ["aprobada", f(10, 14, 9, 0)],
        ["anticipo", f(11, 4, 12, 0), "Anticipo del 50% por transferencia"],
      ],
    }),
    cotizacion({
      id: "q-124",
      folio: "SIL-124",
      clienteId: "c-mariana",
      tipo: "primera-comunion",
      titulo: "Primera comunión López",
      unidad: "silveri",
      lugar: "Jardín Il Mercato",
      fechaEvento: f(4, 8, 14, 0, 2027),
      invitados: 80,
      paquete: "Brunch y mesa de antojitos",
      paqueteId: "brunch",
      extras: ["pastel", "mobiliario"],
      anticipoPct: 0.3,
      etapa: "enviada",
      creada: f(10, 20, 11, 30),
      pasos: [
        ["solicitada", f(10, 20, 11, 30)],
        ["enviada", f(11, 11, 16, 0), "Incluye opción sin gluten"],
      ],
    }),
    cotizacion({
      id: "q-125",
      folio: "SIL-125",
      clienteId: "c-valeria",
      tipo: "baby-shower",
      titulo: "Baby shower Cepeda",
      unidad: "il-giardino",
      lugar: "Il Giardino",
      fechaEvento: f(0, 24, 13, 0, 2027),
      invitados: 45,
      paquete: "Brunch y mesa de antojitos",
      paqueteId: "brunch",
      extras: ["postres", "cafe"],
      anticipoPct: 0.3,
      etapa: "aprobada",
      creada: f(11, 3, 17, 0),
      pasos: [
        ["solicitada", f(11, 3, 17, 0)],
        ["enviada", f(11, 4, 12, 0)],
        [
          "aprobada",
          f(11, 10, 10, 0),
          "Aprobó por WhatsApp; falta el anticipo",
        ],
      ],
    }),
    cotizacion({
      id: "q-126",
      folio: "SIL-126",
      clienteId: cl(14),
      tipo: "despedida",
      titulo: "Despedida de soltera",
      unidad: "il-giardino",
      lugar: "Il Giardino",
      fechaEvento: f(1, 13, 20, 0, 2027),
      invitados: 30,
      paquete: "Brunch y mesa de antojitos",
      paqueteId: "brunch",
      extras: ["mixologia", "postres"],
      anticipoPct: 0.3,
      etapa: "solicitada",
      creada: f(11, 16, 18, 0),
      pasos: [["solicitada", f(11, 16, 18, 0), "Llegó por WhatsApp"]],
    }),
    cotizacion({
      id: "q-127",
      folio: "SIL-127",
      clienteId: cl(31),
      tipo: "empresa",
      titulo: "Cena de fin de año de un despacho",
      unidad: "il-conde",
      lugar: "Il Conde",
      fechaEvento: f(11, 19, 21, 0),
      invitados: 24,
      paquete: "Premium, cinco tiempos con estación de carnes",
      paqueteId: "premium",
      extras: ["barra"],
      anticipoPct: 0.5,
      etapa: "aprobada",
      creada: f(11, 8, 9, 30),
      pasos: [
        ["solicitada", f(11, 8, 9, 30)],
        ["enviada", f(11, 9, 13, 0)],
        ["aprobada", f(11, 14, 11, 0)],
      ],
    }),
    cotizacion({
      id: "q-128",
      folio: "SIL-128",
      clienteId: cl(52),
      tipo: "boda",
      titulo: "Boda civil en el viñedo",
      unidad: "barrica-de-fuego",
      lugar: "Viñedo en Parras",
      fechaEvento: f(2, 6, 18, 0, 2027),
      invitados: 90,
      paquete: "Premium, cinco tiempos con estación de carnes",
      paqueteId: "premium",
      extras: ["barra", "mobiliario", "pastel"],
      anticipoPct: 0.3,
      etapa: "solicitada",
      creada: f(11, 15, 12, 0),
      pasos: [["solicitada", f(11, 15, 12, 0)]],
    }),
    cotizacion({
      id: "q-129",
      folio: "SIL-129",
      clienteId: cl(77),
      tipo: "cumpleanos",
      titulo: "Cumpleaños 50",
      unidad: "silveri",
      lugar: "A domicilio, Silveri",
      fechaEvento: f(0, 30, 20, 0, 2027),
      invitados: 60,
      paquete: "Italiano, cuatro tiempos",
      paqueteId: "italiano",
      extras: ["barra", "meseros", "pastel"],
      anticipoPct: 0.3,
      etapa: "enviada",
      creada: f(10, 28, 10, 0),
      pasos: [
        ["solicitada", f(10, 28, 10, 0)],
        ["enviada", f(11, 3, 12, 0)],
      ],
    }),
    cotizacion({
      id: "q-130",
      folio: "SIL-130",
      clienteId: cl(93),
      tipo: "primera-comunion",
      titulo: "Primera comunión Ramos",
      unidad: "silveri",
      lugar: "Jardín Il Mercato",
      fechaEvento: f(4, 15, 14, 0, 2027),
      invitados: 120,
      paquete: "Brunch y mesa de antojitos",
      paqueteId: "brunch",
      extras: ["mobiliario", "postres"],
      anticipoPct: 0.3,
      etapa: "solicitada",
      creada: f(11, 17, 9, 15),
      pasos: [["solicitada", f(11, 17, 9, 15), "Llegó por el sitio web"]],
    }),
    cotizacion({
      id: "q-117",
      folio: "SIL-117",
      clienteId: cl(108),
      tipo: "boda",
      titulo: "Boda Villarreal Elizondo",
      unidad: "silveri",
      lugar: "Jardín Il Mercato",
      fechaEvento: f(1, 27, 19, 0, 2027),
      invitados: 180,
      paquete: "Premium, cinco tiempos con estación de carnes",
      paqueteId: "premium",
      extras: ["barra", "mobiliario", "postres", "meseros"],
      anticipoPct: 0.3,
      etapa: "anticipo",
      creada: f(9, 20, 11, 0),
      pasos: [
        ["solicitada", f(9, 20, 11, 0)],
        ["enviada", f(9, 24, 12, 0)],
        ["aprobada", f(10, 12, 18, 0)],
        ["anticipo", f(10, 26, 12, 0)],
      ],
    }),
    cotizacion({
      id: "q-131",
      folio: "SIL-131",
      clienteId: cl(161),
      tipo: "posada",
      titulo: "Posada de una constructora",
      unidad: "silveri",
      lugar: "Jardín Il Mercato",
      fechaEvento: f(11, 19, 20, 0),
      invitados: 260,
      paquete: "Italiano, cuatro tiempos",
      paqueteId: "italiano",
      extras: ["barra", "meseros", "postres"],
      anticipoPct: 0.5,
      etapa: "anticipo",
      creada: f(9, 6, 10, 0),
      pasos: [
        ["solicitada", f(9, 6, 10, 0)],
        ["enviada", f(9, 8, 12, 0)],
        ["aprobada", f(9, 20, 9, 0)],
        ["anticipo", f(9, 24, 13, 0), "Anticipo del 50% por transferencia"],
      ],
    }),
    cotizacion({
      id: "q-132",
      folio: "SIL-132",
      clienteId: cl(174),
      tipo: "posada",
      titulo: "Posada familiar Treviño",
      unidad: "il-giardino",
      lugar: "Il Giardino",
      fechaEvento: f(11, 20, 14, 0),
      invitados: 60,
      paquete: "Clásico, tres tiempos",
      paqueteId: "clasico",
      extras: ["pastel"],
      anticipoPct: 0.3,
      etapa: "anticipo",
      creada: f(10, 2, 11, 0),
      pasos: [
        ["solicitada", f(10, 2, 11, 0)],
        ["enviada", f(10, 3, 10, 0)],
        ["aprobada", f(10, 9, 18, 0)],
        ["anticipo", f(10, 12, 12, 0)],
      ],
    }),
    cotizacion({
      id: "q-133",
      folio: "SIL-133",
      clienteId: cl(188),
      tipo: "empresa",
      titulo: "Comida de fin de año de un banco",
      unidad: "silveri",
      lugar: "Salón ejecutivo 1",
      fechaEvento: f(11, 21, 14, 0),
      invitados: 35,
      paquete: "Premium, cinco tiempos con estación de carnes",
      paqueteId: "premium",
      extras: ["barra"],
      anticipoPct: 0.5,
      etapa: "anticipo",
      creada: f(10, 5, 9, 0),
      pasos: [
        ["solicitada", f(10, 5, 9, 0)],
        ["enviada", f(10, 6, 12, 0)],
        ["aprobada", f(10, 16, 10, 0)],
        ["anticipo", f(10, 19, 10, 0)],
      ],
    }),
    cotizacion({
      id: "q-134",
      folio: "SIL-134",
      clienteId: cl(199),
      tipo: "posada",
      titulo: "Posada de una agencia de publicidad",
      unidad: "la-cantina",
      lugar: "La Cantina",
      fechaEvento: f(11, 22, 21, 0),
      invitados: 70,
      paquete: "Clásico, tres tiempos",
      paqueteId: "clasico",
      extras: ["barra"],
      anticipoPct: 0.5,
      etapa: "anticipo",
      creada: f(10, 10, 16, 0),
      pasos: [
        ["solicitada", f(10, 10, 16, 0)],
        ["enviada", f(10, 11, 12, 0)],
        ["aprobada", f(10, 20, 10, 0)],
        ["anticipo", f(10, 23, 11, 0)],
      ],
    }),
    cotizacion({
      id: "q-135",
      folio: "SIL-135",
      clienteId: cl(207),
      tipo: "boda",
      titulo: "Boda Rodríguez Saucedo",
      unidad: "barrica-de-fuego",
      lugar: "Viñedo en Parras",
      fechaEvento: f(0, 16, 18, 0, 2027),
      invitados: 150,
      paquete: "Premium, cinco tiempos con estación de carnes",
      paqueteId: "premium",
      extras: ["barra", "mobiliario", "pastel", "meseros"],
      anticipoPct: 0.3,
      etapa: "anticipo",
      creada: f(7, 22, 12, 0),
      pasos: [
        ["solicitada", f(7, 22, 12, 0)],
        ["enviada", f(7, 26, 12, 0)],
        ["aprobada", f(8, 10, 18, 0)],
        ["anticipo", f(8, 15, 12, 0)],
      ],
      notas:
        "Ceremonia entre las vides al atardecer; transporte desde Saltillo por su cuenta.",
    }),
    cotizacion({
      id: "q-136",
      folio: "SIL-136",
      clienteId: cl(219),
      tipo: "cumpleanos",
      titulo: "Cumpleaños 40",
      unidad: "silveri",
      lugar: "A domicilio, Silveri",
      fechaEvento: f(0, 9, 20, 0, 2027),
      invitados: 50,
      paquete: "Italiano, cuatro tiempos",
      paqueteId: "italiano",
      extras: ["meseros", "pastel"],
      anticipoPct: 0.3,
      etapa: "anticipo",
      creada: f(10, 18, 10, 0),
      pasos: [
        ["solicitada", f(10, 18, 10, 0)],
        ["enviada", f(10, 19, 12, 0)],
        ["aprobada", f(10, 27, 10, 0)],
        ["anticipo", f(11, 2, 12, 0)],
      ],
    }),
    cotizacion({
      id: "q-137",
      folio: "SIL-137",
      clienteId: cl(228),
      tipo: "empresa",
      titulo: "Comida de fin de año de un despacho contable",
      unidad: "silveri",
      lugar: "Salón ejecutivo 2",
      fechaEvento: f(11, 13, 14, 0),
      invitados: 40,
      paquete: "Italiano, cuatro tiempos",
      paqueteId: "italiano",
      extras: ["barra"],
      anticipoPct: 0.5,
      etapa: "anticipo",
      creada: f(10, 3, 10, 0),
      pasos: [
        ["solicitada", f(10, 3, 10, 0)],
        ["enviada", f(10, 4, 12, 0)],
        ["aprobada", f(10, 12, 10, 0)],
        ["anticipo", f(10, 16, 12, 0)],
      ],
    }),
    cotizacion({
      id: "q-138",
      folio: "SIL-138",
      clienteId: cl(233),
      tipo: "posada",
      titulo: "Posada de una notaría",
      unidad: "terrazza-romana",
      lugar: "Terrazza Romana",
      fechaEvento: f(11, 18, 21, 0),
      invitados: 45,
      paquete: "Clásico, tres tiempos",
      paqueteId: "clasico",
      extras: ["barra"],
      anticipoPct: 0.5,
      etapa: "solicitada",
      creada: f(11, 16, 13, 0),
      pasos: [
        [
          "solicitada",
          f(11, 16, 13, 0),
          "Llegó por teléfono; quieren Terrazza Romana el 18",
        ],
      ],
    }),
    cotizacion({
      id: "q-119",
      folio: "SIL-119",
      clienteId: cl(122),
      tipo: "posada",
      titulo: "Posada de un colegio",
      unidad: "silveri",
      lugar: "Jardín Il Mercato",
      fechaEvento: f(11, 12, 19, 0),
      invitados: 200,
      paquete: "Clásico, tres tiempos",
      paqueteId: "clasico",
      extras: ["meseros", "cafe"],
      anticipoPct: 0.5,
      etapa: "realizada",
      creada: f(9, 15, 10, 0),
      pasos: [
        ["solicitada", f(9, 15, 10, 0)],
        ["enviada", f(9, 17, 10, 0)],
        ["aprobada", f(9, 29, 10, 0)],
        ["anticipo", f(10, 5, 10, 0)],
        ["realizada", f(11, 13, 10, 0)],
      ],
    }),
    cotizacion({
      id: "q-122",
      folio: "SIL-122",
      clienteId: cl(137),
      tipo: "despedida",
      titulo: "Despedida de soltero",
      unidad: "la-cantina",
      lugar: "La Cantina",
      fechaEvento: f(0, 16, 21, 0, 2027),
      invitados: 25,
      paquete: "Clásico, tres tiempos",
      paqueteId: "clasico",
      extras: ["barra"],
      anticipoPct: 0.3,
      etapa: "perdida",
      creada: f(10, 20, 10, 0),
      motivoPerdida: "Sin respuesta",
      perdidaEn: "enviada",
      pasos: [
        ["solicitada", f(10, 20, 10, 0)],
        ["enviada", f(10, 22, 10, 0)],
        [
          "perdida",
          f(11, 9, 10, 0),
          "Sin respuesta después de dos seguimientos",
        ],
      ],
    }),
    cotizacion({
      id: "q-123",
      folio: "SIL-123",
      clienteId: cl(150),
      tipo: "baby-shower",
      titulo: "Baby shower",
      unidad: "silveri",
      lugar: "A domicilio, Silveri",
      fechaEvento: f(0, 10, 13, 0, 2027),
      invitados: 50,
      paquete: "Italiano, cuatro tiempos",
      paqueteId: "italiano",
      extras: ["postres"],
      anticipoPct: 0.3,
      etapa: "perdida",
      creada: f(10, 24, 10, 0),
      motivoPerdida: "Precio",
      perdidaEn: "enviada",
      pasos: [
        ["solicitada", f(10, 24, 10, 0)],
        ["enviada", f(10, 26, 10, 0)],
        ["perdida", f(11, 5, 10, 0), "Le pareció alto el precio por persona"],
      ],
    }),
    cotizacion({
      id: "q-139",
      folio: "SIL-139",
      clienteId: cl(207),
      tipo: "rompehielos",
      titulo: "Rompehielos boda Rodríguez Saucedo",
      unidad: "barrica-de-fuego",
      lugar: "Barrica de Fuego, Parras",
      fechaEvento: f(0, 15, 20, 0, 2027),
      invitados: 110,
      paquete: "Cóctel con canapés y tablas",
      paqueteId: "coctel",
      extras: ["mixologia", "barra"],
      anticipoPct: 0.3,
      etapa: "enviada",
      creada: f(11, 9, 12, 0),
      pasos: [
        [
          "solicitada",
          f(11, 9, 12, 0),
          "Se lo ofrecimos al confirmar la boda en el viñedo",
        ],
        ["enviada", f(11, 11, 13, 0)],
      ],
      notas:
        "La noche anterior a la boda, para que los invitados que llegan de fuera se conozcan.",
    }),
    cotizacion({
      id: "q-140",
      folio: "SIL-140",
      clienteId: cl(45),
      tipo: "boda",
      titulo: "Barra de coctelería para boda",
      unidad: "silveri",
      lugar: "Quinta campestre en Arteaga",
      fechaEvento: f(3, 24, 19, 0, 2027),
      invitados: 180,
      paquete: SIN_MENU,
      paqueteId: null,
      extras: ["mixologia", "postres"],
      anticipoPct: 0.3,
      etapa: "solicitada",
      creada: f(11, 16, 11, 0),
      pasos: [["solicitada", f(11, 16, 11, 0), "Llegó por Instagram"]],
      notas:
        "La comida la pone la quinta; a Silveri le piden la barra de mixología y la mesa de postres.",
    }),
    cotizacion({
      id: "q-141",
      folio: "SIL-141",
      clienteId: cl(66),
      tipo: "despedida",
      titulo: "Despedida de soltera Morales",
      unidad: "terrazza-romana",
      lugar: "Terrazza Romana",
      fechaEvento: f(1, 20, 14, 0, 2027),
      invitados: 28,
      paquete: "Brunch y mesa de antojitos",
      paqueteId: "brunch",
      extras: ["mixologia", "pastel"],
      anticipoPct: 0.3,
      etapa: "enviada",
      creada: f(11, 12, 10, 0),
      pasos: [
        ["solicitada", f(11, 12, 10, 0)],
        ["enviada", f(11, 14, 12, 0)],
      ],
    }),
    cotizacion({
      id: "q-142",
      folio: "SIL-142",
      clienteId: cl(120),
      tipo: "baby-shower",
      titulo: "Baby shower",
      unidad: "il-giardino",
      lugar: "Il Giardino",
      fechaEvento: f(2, 7, 13, 0, 2027),
      invitados: 40,
      paquete: "Brunch y mesa de antojitos",
      paqueteId: "brunch",
      extras: ["postres", "cafe"],
      anticipoPct: 0.3,
      etapa: "solicitada",
      creada: f(11, 16, 17, 30),
      pasos: [
        [
          "solicitada",
          f(11, 16, 17, 30),
          "Llegó por WhatsApp; quieren la terraza",
        ],
      ],
    }),
  ];
}

function cotizacionesHistoricas(
  r: () => number,
  clientesIds: string[],
): Cotizacion[] {
  const lista: Cotizacion[] = [];
  const tipos: [TipoEvento, number][] = [
    ["boda", 16],
    ["rompehielos", 6],
    ["baby-shower", 15],
    ["despedida", 13],
    ["bautizo", 6],
    ["primera-comunion", 10],
    ["xv", 5],
    ["empresa", 13],
    ["cumpleanos", 12],
    ["graduacion", 3],
    ["posada", 9],
  ];
  const titulos: Record<TipoEvento, string> = {
    boda: "Boda",
    rompehielos: "Rompehielos de boda",
    "baby-shower": "Baby shower",
    despedida: "Despedida de soltera",
    bautizo: "Bautizo",
    "primera-comunion": "Primera comunión",
    xv: "XV años",
    cumpleanos: "Cumpleaños",
    graduacion: "Graduación",
    empresa: "Comida de empresa",
    posada: "Posada",
  };
  const L = (nombre: string) => LUGARES_TODOS.find((l) => l.nombre === nombre)!;
  // Dónde se hace cada tipo, con su peso: baby showers y despedidas en Il Giardino y Terrazza Romana,
  // rompehielos en Barrica de Fuego, y Silveri lleva el catering a casas, quintas y viñedos.
  const dondeSeHace: Record<TipoEvento, [string, number][]> = {
    boda: [
      ["Jardín Il Mercato", 5],
      ["Viñedo en Parras", 3],
      ["Hacienda en General Cepeda", 1],
      ["Quinta campestre en Arteaga", 1],
    ],
    rompehielos: [["Barrica de Fuego, Parras", 1]],
    "baby-shower": [
      ["Il Giardino", 5],
      ["Terrazza Romana", 4],
      ["A domicilio, Silveri", 1],
    ],
    despedida: [
      ["Il Giardino", 4],
      ["Terrazza Romana", 4],
      ["La Cantina", 2],
    ],
    bautizo: [
      ["Jardín Il Mercato", 3],
      ["A domicilio, Silveri", 2],
      ["Quinta campestre en Arteaga", 1],
    ],
    "primera-comunion": [
      ["Jardín Il Mercato", 5],
      ["A domicilio, Silveri", 3],
      ["Quinta campestre en Arteaga", 2],
    ],
    xv: [
      ["Jardín Il Mercato", 3],
      ["Hacienda en General Cepeda", 2],
    ],
    cumpleanos: [
      ["A domicilio, Silveri", 4],
      ["La Cantina", 3],
      ["Terrazza Romana", 3],
    ],
    graduacion: [
      ["Jardín Il Mercato", 1],
      ["Quinta campestre en Arteaga", 1],
    ],
    empresa: [
      ["Salón ejecutivo 1", 4],
      ["Salón ejecutivo 2", 3],
      ["Il Conde", 2],
      ["A domicilio, Silveri", 3],
    ],
    posada: [
      ["Jardín Il Mercato", 4],
      ["Salón ejecutivo 2", 2],
      ["Terrazza Romana", 2],
      ["A domicilio, Silveri", 3],
    ],
  };
  for (let k = 0; k < 50; k++) {
    let tipo = elegirPeso(r, tipos);
    const creada = dias(-345 + r() * 280);
    const mes = partes(creada).mes;
    if (tipo === "posada" && mes < 9) tipo = "empresa";
    const invitados =
      tipo === "boda"
        ? 120 + Math.floor(r() * 160)
        : tipo === "despedida"
          ? 20 + Math.floor(r() * 25)
          : tipo === "rompehielos"
            ? 60 + Math.floor(r() * 80)
            : 30 + Math.floor(r() * 110);
    const lugar = L(elegirPeso(r, dondeSeHace[tipo]));
    const catering = lugar.organiza === "silveri";
    // Algunas bodas de catering solo contratan la barra de coctelería y los postres.
    const soloBarra = catering && tipo === "boda" && r() < 0.3;
    const paqueteId: PaqueteId | null = soloBarra
      ? null
      : tipo === "rompehielos"
        ? "coctel"
        : tipo === "boda" || tipo === "xv"
          ? r() < 0.5
            ? "premium"
            : "italiano"
          : tipo === "baby-shower" ||
              tipo === "primera-comunion" ||
              tipo === "bautizo" ||
              tipo === "despedida"
            ? "brunch"
            : r() < 0.5
              ? "clasico"
              : "italiano";
    const extras: ExtraId[] = soloBarra
      ? ["mixologia", "postres"]
      : (
          [
            "barra",
            "mixologia",
            "postres",
            "mobiliario",
            "meseros",
            "pastel",
            "cafe",
          ] as ExtraId[]
        ).filter((x) =>
          x === "mixologia"
            ? r() <
              (catering || tipo === "rompehielos" || tipo === "despedida"
                ? 0.55
                : 0.15)
            : x === "meseros" || x === "mobiliario"
              ? r() < (catering ? 0.7 : 0.2)
              : r() < 0.4,
        );
    // Eventos a hora redonda; los que caerían en los últimos días se reparten en las semanas anteriores.
    let fechaEvento = dias(18 + r() * 60, creada);
    if (fechaEvento > dias(-3)) fechaEvento = dias(-4 - (k % 24));
    const pe = partes(fechaEvento);
    fechaEvento = local(pe.anio, pe.mes, pe.dia, k % 2 ? 14 : 20, 0);
    const gana = r() < 0.56;
    const pasos: [Etapa, number, string?][] = [["solicitada", creada]];
    let perdidaEn: Etapa | undefined;
    let motivoPerdida: string | undefined;
    const enviada = dias(1 + r() * 3, creada);
    if (gana) {
      const aprobada = dias(4 + r() * 10, enviada);
      const anticipo = dias(2 + r() * 8, aprobada);
      pasos.push(
        ["enviada", enviada],
        ["aprobada", Math.min(aprobada, fechaEvento - 2 * 86_400_000)],
        ["anticipo", Math.min(anticipo, fechaEvento - 86_400_000)],
        ["realizada", dias(1, fechaEvento)],
      );
    } else {
      const y = r();
      perdidaEn = y < 0.18 ? "solicitada" : y < 0.8 ? "enviada" : "aprobada";
      if (perdidaEn === "solicitada")
        motivoPerdida = r() < 0.6 ? "Fecha no disponible" : "Precio";
      else if (perdidaEn === "enviada")
        motivoPerdida =
          r() < 0.56
            ? "Sin respuesta"
            : r() < 0.75
              ? "Precio"
              : "Eligió otro lugar";
      else motivoPerdida = r() < 0.5 ? "Eligió otro lugar" : MOTIVOS_PERDIDA[1];
      if (perdidaEn !== "solicitada") pasos.push(["enviada", enviada]);
      if (perdidaEn === "aprobada") pasos.push(["aprobada", dias(5, enviada)]);
      pasos.push(["perdida", dias(6 + r() * 12, pasos[pasos.length - 1][1])]);
    }
    const folioN = 67 + k;
    lista.push(
      cotizacion({
        id: `q-${folioN}`,
        folio: `SIL-${String(folioN).padStart(3, "0")}`,
        clienteId: pick(r, clientesIds),
        tipo,
        titulo: titulos[tipo],
        unidad: lugar.unidad,
        lugar: lugar.nombre,
        fechaEvento,
        invitados,
        paquete: PAQUETES.find((p) => p.id === paqueteId)?.nombre ?? SIN_MENU,
        paqueteId,
        extras,
        anticipoPct: 0.3,
        etapa: gana ? "realizada" : "perdida",
        creada,
        motivoPerdida,
        perdidaEn,
        pasos,
      }),
    );
  }
  return lista;
}

// ─── Control de eventos ──────────────────────────────────────────────────────

function controlDeEventos(
  cotizaciones: Cotizacion[],
): Record<string, ControlEvento> {
  const r = aleatorio(20261219);
  const salida: Record<string, ControlEvento> = {};
  // Excepciones para que la demo tenga de qué ocuparse.
  const sinHacer: Record<string, TareaEventoId[]> = {
    "q-131": ["invitados"],
    "q-127": ["montaje", "personal"],
  };
  const saldoPendiente = new Set(["q-121", "q-137"]);
  let k = 0;
  for (const q of cotizaciones) {
    if (
      !["aprobada", "anticipo", "realizada"].includes(q.etapa) ||
      q.fechaEvento < dias(-60)
    )
      continue;
    const c: ControlEvento = {
      coordinador: COORDINADORES[k++ % COORDINADORES.length],
      tareas: {},
      pagos: [],
      mensajes: {},
    };
    for (const t of TAREAS_EVENTO) {
      if (t.soloTipos && !t.soloTipos.includes(q.tipo)) continue;
      const vence = dias(-t.diasAntes, q.fechaEvento);
      if (vence < AHORA && !sinHacer[q.id]?.includes(t.id))
        c.tareas[t.id] = Math.min(
          vence - Math.floor(1 + r() * 3) * 86_400_000,
          AHORA - 3600_000,
        );
    }
    const { total, anticipo } = totales(q.conceptos, q.anticipoPct);
    const vSaldo = dias(-DIAS_SALDO, q.fechaEvento);
    // Uno de cada tres eventos lejanos liquida por adelantado.
    const adelantado =
      q.etapa === "anticipo" &&
      vSaldo >= AHORA &&
      !saldoPendiente.has(q.id) &&
      Number(q.id.replace(/\D/g, "")) % 3 === 0;
    const fechaAnticipo =
      q.historial.find((h) => h.etapa === "anticipo")?.fecha ?? q.creada;
    if (
      q.etapa === "realizada" ||
      (q.etapa === "anticipo" && vSaldo < AHORA && !saldoPendiente.has(q.id)) ||
      q.id === "q-132" ||
      adelantado
    )
      c.pagos.push({
        fecha: adelantado
          ? Math.min(fechaAnticipo + 5 * 86_400_000, AHORA - 86_400_000)
          : Math.min(vSaldo - 86_400_000, AHORA - 86_400_000),
        monto: total - anticipo,
        nota: adelantado ? "Liquidó por adelantado" : "Saldo por transferencia",
      });
    if (q.id === "q-131") c.mensajes.invitados = f(11, 14, 11, 0);
    if (q.etapa === "realizada" && q.fechaEvento < dias(-20))
      c.mensajes.gracias = dias(1, q.fechaEvento);
    salida[q.id] = c;
  }
  return salida;
}

/** Las que ya cubrieron el total quedan liquidadas; las realizadas pasaron por ahí. */
function marcarLiquidadas(
  cotizaciones: Cotizacion[],
  eventos: Record<string, ControlEvento>,
) {
  for (const q of cotizaciones) {
    if (q.etapa !== "anticipo" && q.etapa !== "realizada") continue;
    if (q.historial.some((h) => h.etapa === "liquidada")) continue;
    const pagos = eventos[q.id]?.pagos ?? [];
    const ultimo = pagos.reduce((m, p) => Math.max(m, p.fecha), 0);
    if (q.etapa === "realizada") {
      const i = q.historial.findIndex((h) => h.etapa === "realizada");
      q.historial.splice(i < 0 ? q.historial.length : i, 0, {
        etapa: "liquidada",
        fecha: ultimo || dias(-DIAS_SALDO, q.fechaEvento),
      });
      continue;
    }
    const { total, anticipo } = totales(q.conceptos, q.anticipoPct);
    const pagado = anticipo + pagos.reduce((s, p) => s + p.monto, 0);
    if (pagos.length && pagado >= total) {
      q.etapa = "liquidada";
      q.etapaDesde = ultimo;
      q.historial.push({ etapa: "liquidada", fecha: ultimo });
    }
  }
}

// ─── Recepción de hoy ────────────────────────────────────────────────────────

const HOY = (h: number, m: number) => f(11, 17, h, m);

function esperaDeHoy(r: () => number, clientes: Cliente[]): EntradaEspera[] {
  const porId = new Map(clientes.map((c) => [c.id, c]));
  const e = (
    x: Omit<EntradaEspera, "nombre" | "telefono" | "consentimiento"> & {
      consentimiento?: boolean;
    },
  ): EntradaEspera => {
    const c = porId.get(x.clienteId)!;
    return {
      nombre: c.nombre,
      telefono: c.telefono,
      consentimiento: x.consentimiento ?? c.consentimiento.whatsapp,
      ...x,
    };
  };
  const lista: EntradaEspera[] = [
    e({
      id: "w-1",
      unidad: "terrazza-romana",
      clienteId: "c-rodrigo",
      personas: 4,
      ocasion: "cumpleanos",
      llegada: HOY(13, 36),
      estimado: 25,
      estado: "avisado",
      avisadoEn: HOY(14, 1),
      nota: "Cumple mañana",
    }),
    e({
      id: "w-2",
      unidad: "terrazza-romana",
      clienteId: "c-jorge",
      personas: 6,
      ocasion: "familia",
      llegada: HOY(13, 44),
      estimado: 35,
      estado: "esperando",
      nota: "Pidió terraza con calentador",
    }),
    e({
      id: "w-3",
      unidad: "terrazza-romana",
      clienteId: "c-anapaula",
      personas: 2,
      ocasion: "ninguna",
      llegada: HOY(13, 52),
      estimado: 15,
      estado: "esperando",
    }),
    e({
      id: "w-4",
      unidad: "terrazza-romana",
      clienteId: "c-luis",
      personas: 3,
      ocasion: "negocios",
      llegada: HOY(13, 58),
      estimado: 20,
      estado: "esperando",
    }),
    e({
      id: "w-5",
      unidad: "terrazza-romana",
      clienteId: "c-regina",
      personas: 2,
      ocasion: "ninguna",
      llegada: HOY(14, 2),
      estimado: 20,
      estado: "esperando",
    }),
    e({
      id: "w-6",
      unidad: "terrazza-romana",
      clienteId: "c-sofia",
      personas: 2,
      ocasion: "ninguna",
      llegada: HOY(13, 10),
      estimado: 10,
      estado: "sentado",
      sentadoEn: HOY(13, 22),
    }),
    e({
      id: "w-7",
      unidad: "terrazza-romana",
      clienteId: "c-41",
      personas: 5,
      ocasion: "familia",
      llegada: HOY(13, 5),
      estimado: 20,
      estado: "sentado",
      sentadoEn: HOY(13, 27),
    }),
    e({
      id: "w-8",
      unidad: "terrazza-romana",
      clienteId: "c-58",
      personas: 2,
      ocasion: "ninguna",
      llegada: HOY(13, 15),
      estimado: 15,
      estado: "se-fue",
    }),
  ];
  const otras: UnidadId[] = RESTAURANTES.map((u) => u.id).filter(
    (u) => u !== "terrazza-romana",
  );
  let n = 100;
  for (const unidad of otras) {
    const cuantos = Math.floor(r() * 4);
    for (let j = 0; j < cuantos; j++) {
      const c = clientes[10 + Math.floor(r() * (clientes.length - 10))];
      lista.push(
        e({
          id: `w-${++n}`,
          unidad,
          clienteId: c.id,
          personas: 2 + Math.floor(r() * 4),
          ocasion: "ninguna",
          llegada: HOY(13, 20 + Math.floor(r() * 40)),
          estimado: 10 + Math.floor(r() * 4) * 5,
          estado: j === 0 && r() < 0.5 ? "sentado" : "esperando",
          sentadoEn: HOY(14, 0),
        }),
      );
    }
  }
  return lista;
}

function reservasDeHoy(r: () => number, clientes: Cliente[]): ReservaHoy[] {
  const lista: ReservaHoy[] = [];
  const horarios: [number, number][] = [
    [13, 0],
    [13, 15],
    [13, 30],
    [13, 30],
    [13, 45],
    [14, 0],
    [14, 15],
    [14, 30],
    [15, 0],
    [15, 30],
    [19, 30],
    [20, 0],
    [20, 0],
    [20, 30],
    [21, 0],
    [21, 30],
  ];
  let n = 0;
  for (const u of RESTAURANTES) {
    const cuantas =
      u.id === "terrazza-romana" ? horarios.length : 3 + Math.floor(r() * 6);
    const usados =
      u.id === "terrazza-romana"
        ? horarios
        : horarios.filter(() => r() < cuantas / horarios.length);
    usados.forEach(([h, m], j) => {
      const c = clientes[10 + Math.floor(r() * (clientes.length - 10))];
      const ms = HOY(h, m);
      const paso = ms < HOY(14, 5);
      let estado: ReservaHoy["estado"] = paso ? "llego" : "confirmada";
      if (u.id === "terrazza-romana" && j === 1) estado = "no-llego";
      else if (paso && r() < 0.08) estado = "no-llego";
      lista.push({
        id: `r-${++n}`,
        unidad: u.id,
        clienteId: c.id,
        hora: ms,
        personas: r() < 0.45 ? 2 : 3 + Math.floor(r() * 5),
        origen: r() < 0.68 ? "Call center" : "OpenTable en línea",
        estado,
        ocasion:
          r() < 0.12 ? "aniversario" : r() < 0.1 ? "cumpleanos" : "ninguna",
      });
    });
  }
  // Daniela viene a cenar hoy: buen momento para hablar de su boda.
  lista.push({
    id: "r-dani",
    unidad: "terrazza-romana",
    clienteId: "c-daniela",
    hora: HOY(20, 30),
    personas: 4,
    origen: "Call center",
    estado: "confirmada",
    ocasion: "ninguna",
    nota: "Mesa tranquila, van a platicar",
  });
  lista.push({
    id: "r-hector",
    unidad: "terrazza-romana",
    clienteId: "c-hector",
    hora: HOY(14, 30),
    personas: 3,
    origen: "Call center",
    estado: "confirmada",
    ocasion: "negocios",
  });
  return lista.sort((a, b) => a.hora - b.hora);
}

// ─── Clientes nuevos de hoy (primera visita al grupo) ────────────────────────

function nuevosDeHoy(): {
  clientes: Cliente[];
  reservas: ReservaHoy[];
  espera: EntradaEspera[];
} {
  const r = aleatorio(20261218);
  const clientes: Cliente[] = [];
  const reservas: ReservaHoy[] = [];
  const espera: EntradaEspera[] = [];
  const horarios: [number, number][] = [
    [13, 30],
    [14, 30],
    [15, 0],
    [19, 30],
    [20, 0],
    [21, 0],
  ];
  let k = 0;
  for (const u of RESTAURANTES) {
    const grande = u.id === "terrazza-romana";
    const cuantasReservas = grande ? 3 : Math.floor(r() * 2);
    const cuantosSinReserva = grande ? 2 : Math.floor(r() * 2);
    for (let j = 0; j < cuantasReservas + cuantosSinReserva; j++) {
      const mujer = r() < 0.55;
      const nombre = `${pick(r, mujer ? NOMBRES_F : NOMBRES_M)} ${pick(r, APELLIDOS)} ${pick(r, APELLIDOS)}`;
      const id = `c-h${++k}`;
      const telefono = `844555${String(4000 + k)}`;
      const acepta = r() < 0.85;
      const personas = r() < 0.5 ? 2 : 3 + Math.floor(r() * 4);
      const reserva = j < cuantasReservas;
      const [h, m] = reserva
        ? pick(r, horarios)
        : [13, 10 + Math.floor(r() * 45)];
      const t = HOY(h, m);
      clientes.push({
        id,
        nombre,
        telefono,
        origen: reserva ? "opentable" : "espera",
        creado: t,
        consentimiento: acepta
          ? {
              whatsapp: true,
              correo: false,
              fecha: t,
              lugar: reserva ? "OpenTable" : "Lista de espera de OpenTable",
            }
          : { whatsapp: false, correo: false, fecha: null, lugar: null },
      });
      if (reserva)
        reservas.push({
          id: `r-h${k}`,
          unidad: u.id,
          clienteId: id,
          hora: t,
          personas,
          origen: r() < 0.5 ? "Call center" : "OpenTable en línea",
          estado: t < HOY(14, 5) ? "llego" : "confirmada",
          ocasion: "ninguna",
        });
      else
        espera.push({
          id: `w-h${k}`,
          unidad: u.id,
          clienteId: id,
          nombre,
          telefono,
          personas,
          ocasion: "ninguna",
          llegada: t,
          estimado: 15,
          estado: r() < 0.6 ? "sentado" : "esperando",
          sentadoEn: t + 15 * 60_000,
          consentimiento: acepta,
        });
    }
  }
  return { clientes, reservas, espera };
}

// ─── Ayer (16 de diciembre), según el archivo de OpenTable ────────────────────
// Usa su propia semilla para no mover el resto de los datos.

const AYER = (h: number, m: number) => f(11, 16, h, m);

function visitasDeAyer(clientes: Cliente[]): {
  clientes: Cliente[];
  interacciones: Interaccion[];
} {
  const r = aleatorio(20261216);
  const nuevos: Cliente[] = [];
  const interacciones: Interaccion[] = [];
  let n = 0;
  let k = 0;
  const hora = () =>
    r() < 0.5
      ? AYER(13 + Math.floor(r() * 3), r() < 0.5 ? 0 : 30)
      : AYER(19 + Math.floor(r() * 3), r() < 0.5 ? 0 : 30);

  for (const u of RESTAURANTES) {
    const grande = u.id === "terrazza-romana";
    const cuantosNuevos = grande ? 7 : 1 + Math.floor(r() * 3);
    const cuantosRecurrentes = grande ? 16 : 4 + Math.floor(r() * 7);
    const cuantosNoLlegaron = grande ? 2 : r() < 0.4 ? 1 : 0;

    for (let j = 0; j < cuantosNuevos; j++) {
      const mujer = r() < 0.55;
      const nombre = `${pick(r, mujer ? NOMBRES_F : NOMBRES_M)} ${pick(r, APELLIDOS)} ${pick(r, APELLIDOS)}`;
      const id = `c-a${++k}`;
      const reserva = r() < 0.5;
      const acepta = r() < 0.85;
      const t = hora();
      nuevos.push({
        id,
        nombre,
        telefono: `844555${String(3000 + k)}`,
        origen: reserva ? "opentable" : "espera",
        creado: t,
        consentimiento: acepta
          ? {
              whatsapp: true,
              correo: false,
              fecha: t,
              lugar: reserva ? "OpenTable" : "Lista de espera de OpenTable",
            }
          : { whatsapp: false, correo: false, fecha: null, lugar: null },
      });
      const personas = r() < 0.5 ? 2 : 3 + Math.floor(r() * 4);
      interacciones.push({
        id: `ia-${++n}`,
        clienteId: id,
        fecha: t,
        tipo: reserva ? "reserva" : "sin-reserva",
        unidad: u.id,
        canal: reserva ? "opentable" : "espera",
        personas,
        ocasion: grande && j === 0 ? "cumpleanos" : undefined,
        monto: redondear(personas * TICKET_PERSONA[u.id] * (0.85 + r() * 0.35)),
        detalle: reserva
          ? "Reservó por OpenTable."
          : "Llegó sin reservación; quedó en la lista de espera de OpenTable.",
      });
    }

    for (let j = 0; j < cuantosRecurrentes + cuantosNoLlegaron; j++) {
      const c = clientes[10 + Math.floor(r() * (clientes.length - 10))];
      const noLlego = j >= cuantosRecurrentes;
      const reserva = noLlego || r() < 0.6;
      const personas = r() < 0.45 ? 2 : 3 + Math.floor(r() * 5);
      const festejo = !noLlego && r() < (grande ? 0.16 : 0.1);
      interacciones.push({
        id: `ia-${++n}`,
        clienteId: c.id,
        fecha: hora(),
        tipo: noLlego ? "no-llego" : reserva ? "reserva" : "sin-reserva",
        unidad: u.id,
        canal: reserva ? "opentable" : "espera",
        personas,
        ocasion: festejo
          ? r() < 0.5
            ? "aniversario"
            : "cumpleanos"
          : undefined,
        monto: noLlego
          ? undefined
          : redondear(personas * TICKET_PERSONA[u.id] * (0.85 + r() * 0.35)),
        detalle: noLlego
          ? "No se presentó a su reservación."
          : reserva
            ? "Reservó por el call center."
            : undefined,
      });
    }
  }
  return { clientes: nuevos, interacciones };
}

// ─── Presupuestos y requisiciones (semana del 14 al 20 de diciembre) ─────────

function requisiciones(): Requisicion[] {
  const q = (
    folio: string,
    unidad: UnidadId,
    responsable: string,
    fecha: number,
    articulos: [string, number, string, number][],
    estado: Requisicion["estado"] = "surtida",
  ): Requisicion => ({
    id: folio.toLowerCase(),
    folio,
    unidad,
    responsable,
    fecha,
    articulos: articulos.map(([nombre, cantidad, medida, precio]) => ({
      productoId: productoPorNombre(nombre)?.id,
      nombre,
      cantidad,
      medida,
      precio,
    })),
    estado,
  });
  return [
    q(
      "PED-0414",
      "terrazza-romana",
      "Luis Ramos, chef",
      f(11, 17, 11, 40),
      [
        ["Camarón U15", 10, "kg", 340],
        ["Pulpo", 6, "kg", 390],
      ],
      "pendiente",
    ),
    q(
      "PED-0413",
      "la-cantina",
      "Paty Cárdenas, gerente",
      f(11, 17, 10, 15),
      [["Mezcal espadín", 12, "botellas", 420]],
      "excede",
    ),
    q(
      "PED-0412",
      "il-bacco",
      "Andrés Morales, chef",
      f(11, 17, 9, 30),
      [["Parmigiano reggiano", 8, "kg", 780]],
      "excede",
    ),
    q("PED-0411", "barrica-de-fuego", "Emilio Narro, chef", f(11, 14, 9, 0), [
      ["Cordero", 10, "kg", 560],
      ["Leña de encino", 10, "cargas", 170],
    ]),
    q(
      "PED-0410",
      "il-conde-centro",
      "Carolina Zertuche, gerente",
      f(11, 15, 10, 0),
      [
        ["Arrachera", 10, "kg", 410],
        ["Queso Chihuahua", 10, "kg", 85],
      ],
    ),
    q(
      "PED-0409",
      "terrazza-romana-centro",
      "Óscar Guerra, chef",
      f(11, 15, 9, 30),
      [
        ["Rib eye", 6, "kg", 580],
        ["Pasta fresca", 20, "kg", 150],
      ],
    ),
    q("PED-0408", "cafeteria", "Isabel Ramos, encargada", f(11, 14, 8, 30), [
      ["Café de especialidad", 8, "kg", 490],
    ]),
    q("PED-0407", "terrazza-romana", "Luis Ramos, chef", f(11, 16, 12, 0), [
      ["Vino tinto del Valle de Parras", 36, "botellas", 350],
    ]),
    q("PED-0406", "la-cantina", "Paty Cárdenas, gerente", f(11, 14, 11, 0), [
      ["Tequila reposado", 15, "botellas", 430],
      ["Cerveza artesanal", 10, "cajas", 340],
    ]),
    q("PED-0405", "il-bacco", "Andrés Morales, chef", f(11, 15, 9, 45), [
      ["Prosciutto", 6, "kg", 870],
      ["Burrata", 20, "piezas", 110],
    ]),
    q(
      "PED-0404",
      "hugos-la-juerta",
      "Fernanda Ríos, gerente",
      f(11, 15, 9, 0),
      [
        ["Verdura de temporada", 70, "kg", 75],
        ["Huevo orgánico", 20, "kg", 120],
      ],
    ),
    q("PED-0403", "el-alamo", "Gerardo Siller, chef", f(11, 14, 10, 30), [
      ["Cabrito", 3, "piezas", 1900],
      ["Frijol", 40, "kg", 60],
    ]),
    q("PED-0402", "terrazza-romana", "Luis Ramos, chef", f(11, 15, 8, 45), [
      ["Jitomate", 40, "kg", 38],
      ["Lechuga orgánica", 60, "piezas", 28],
      ["Hierbas finas", 30, "manojos", 100],
    ]),
    q("PED-0401", "il-conde", "Raúl Valdés, gerente", f(11, 14, 9, 15), [
      ["Arrachera", 30, "kg", 410],
      ["Tortilla de harina", 50, "paquetes", 40],
    ]),
    q("PED-0400", "il-bacco", "Andrés Morales, chef", f(11, 14, 9, 0), [
      ["Aceite de trufa", 6, "botellas", 650],
      ["Pasta seca artesanal", 40, "kg", 120],
      ["Aceite de oliva", 16, "litros", 200],
    ]),
    q("PED-0399", "il-giardino", "Mónica Elizondo, chef", f(11, 14, 8, 50), [
      ["Harina 00", 50, "kg", 46],
      ["Mozzarella fresca", 25, "kg", 300],
    ]),
    q("PED-0398", "terrazza-romana", "Luis Ramos, chef", f(11, 14, 8, 30), [
      ["Rib eye", 24, "kg", 580],
      ["Pollo", 32, "kg", 140],
    ]),
    q("PED-0397", "silveri", "Claudia Herrera, compras", f(11, 14, 8, 0), [
      ["Lomo de res", 40, "kg", 420],
      ["Salmón", 20, "kg", 520],
      ["Verdura de temporada", 55, "kg", 75],
    ]),
  ];
}

// Semanal o mensual según el restaurante (por confirmar con Il Mercato).
// "base" es lo surtido en el periodo antes de los pedidos de esta semana.
const PRESUPUESTOS: Presupuesto[] = [
  { unidad: "terrazza-romana", periodo: "semana", monto: 120_000, base: 56_400 },
  { unidad: "il-giardino", periodo: "semana", monto: 62_000, base: 29_880 },
  { unidad: "il-conde", periodo: "semana", monto: 70_000, base: 30_000 },
  { unidad: "il-bacco", periodo: "semana", monto: 48_000, base: 26_500 },
  { unidad: "el-alamo", periodo: "semana", monto: 52_000, base: 22_060 },
  { unidad: "hugos-la-juerta", periodo: "semana", monto: 50_000, base: 22_000 },
  { unidad: "la-cantina", periodo: "semana", monto: 38_000, base: 23_590 },
  { unidad: "cafeteria", periodo: "mes", monto: 90_000, base: 46_200 },
  {
    unidad: "terrazza-romana-centro",
    periodo: "semana",
    monto: 45_000,
    base: 18_820,
  },
  { unidad: "il-conde-centro", periodo: "semana", monto: 36_000, base: 17_010 },
  { unidad: "barrica-de-fuego", periodo: "mes", monto: 170_000, base: 88_400 },
  { unidad: "silveri", periodo: "mes", monto: 360_000, base: 214_000 },
];

const RESPONSABLES: Responsable[] = [
  {
    nombre: "Andrés Morales",
    puesto: "Chef",
    unidad: "il-bacco",
    limite: 30_000,
    usado: 8_900,
  },
  {
    nombre: "Paty Cárdenas",
    puesto: "Gerente",
    unidad: "la-cantina",
    limite: 25_000,
    usado: 12_300,
  },
  {
    nombre: "Luis Ramos",
    puesto: "Chef",
    unidad: "terrazza-romana",
    limite: 75_000,
    usado: 21_000,
  },
  {
    nombre: "Claudia Herrera",
    puesto: "Compras",
    unidad: "silveri",
    limite: 60_000,
    usado: 15_200,
  },
  {
    nombre: "Raúl Valdés",
    puesto: "Gerente",
    unidad: "il-conde",
    limite: 40_000,
    usado: 12_600,
  },
  {
    nombre: "Mónica Elizondo",
    puesto: "Chef",
    unidad: "il-giardino",
    limite: 35_000,
    usado: 11_400,
  },
];

/** Presupuesto anual de compras 2026, en pesos. Diciembre real va al día 17. */
export const PRESUPUESTO_ANUAL = {
  plan: [1.85, 1.8, 1.95, 2.0, 2.15, 1.9, 1.85, 1.85, 1.9, 2.0, 2.15, 2.6].map(
    (m) => m * 1_000_000,
  ),
  real: [
    1.79, 1.83, 1.92, 2.06, 2.21, 1.88, 1.8, 1.9, 1.87, 2.04, 2.24, 1.46,
  ].map((m) => m * 1_000_000),
};

// ─── Estado inicial ──────────────────────────────────────────────────────────

// ─── Etiquetas ───────────────────────────────────────────────────────────────

const ETIQUETAS: Etiqueta[] = [
  {
    nombre: "VIP",
    descripcion: "Quienes más gastan en el grupo. Atención de gerencia.",
  },
  {
    nombre: "Empresa",
    descripcion: "Cotizan o reservan a nombre de una empresa.",
  },
  {
    nombre: "Organiza eventos",
    descripcion: "Ya hicieron un evento con nosotros.",
  },
  {
    nombre: "Alergia o dieta",
    descripcion: "Avisar a cocina antes de servir.",
  },
  {
    nombre: "Viene con niños",
    descripcion: "Preparar silla alta y menú infantil.",
  },
  { nombre: "Prefiere terraza", descripcion: "Ofrecer terraza al reservar." },
  {
    nombre: "Amigo de la casa",
    descripcion: "Trato de confianza con gerencia.",
  },
];

/** Etiquetas de ejemplo, puestas con lo que dicen los datos de cada cliente. */
function etiquetarClientes(
  clientes: Cliente[],
  interacciones: Interaccion[],
  cotizaciones: Cotizacion[],
) {
  const visitas = new Map<string, number>();
  const gasto = new Map<string, number>();
  for (const i of interacciones) {
    if (i.tipo !== "reserva" && i.tipo !== "sin-reserva") continue;
    visitas.set(i.clienteId, (visitas.get(i.clienteId) ?? 0) + 1);
    gasto.set(i.clienteId, (gasto.get(i.clienteId) ?? 0) + (i.monto ?? 0));
  }
  const vip = new Set(
    [...gasto.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([id]) => id),
  );
  const eventos = new Set(
    cotizaciones
      .filter(
        (q) =>
          q.etapa === "realizada" ||
          q.etapa === "anticipo" ||
          q.etapa === "aprobada",
      )
      .map((q) => q.clienteId),
  );
  const empresa = new Set(
    cotizaciones
      .filter((q) => q.tipo === "empresa" || q.tipo === "posada")
      .map((q) => q.clienteId),
  );
  clientes.forEach((c, k) => {
    const e: string[] = [];
    if (vip.has(c.id)) e.push("VIP");
    if (empresa.has(c.id)) e.push("Empresa");
    if (eventos.has(c.id)) e.push("Organiza eventos");
    if (k % 23 === 5) e.push("Alergia o dieta");
    if (k % 17 === 3 && (visitas.get(c.id) ?? 0) > 1) e.push("Viene con niños");
    if (k % 19 === 7) e.push("Prefiere terraza");
    if (k % 41 === 11 && vip.has(c.id)) e.push("Amigo de la casa");
    if (e.length) c.etiquetas = e;
  });
}

export function estadoInicial(): DemoState {
  const r = aleatorio(20261217);
  const destacados = clientesDestacados();
  const generados = generarClientes(r, 236);
  const base = [...destacados.clientes, ...generados.clientes];
  const ayer = visitasDeAyer(generados.clientes);
  const clientes = [...base, ...ayer.clientes];
  const cl = (k: number) => `c-${k}`;

  const cotizaciones = [
    ...cotizacionesDestacadas(cl),
    ...cotizacionesHistoricas(
      r,
      generados.clientes.map((c) => c.id),
    ),
  ].sort((a, b) => b.creada - a.creada);

  const interacciones = [
    ...destacados.interacciones,
    ...generados.interacciones,
    ...ayer.interacciones,
  ];
  // Cada cotización generada también queda en el historial del cliente.
  const yaLigadas = new Set(
    interacciones.filter((i) => i.cotizacionId).map((i) => i.cotizacionId),
  );
  for (const q of cotizaciones) {
    if (yaLigadas.has(q.id)) continue;
    interacciones.push({
      id: `iq-${q.id}`,
      clienteId: q.clienteId,
      fecha: q.creada,
      tipo: "cotizacion",
      unidad: q.unidad,
      canal: "silveri",
      detalle: `${q.titulo}, ${q.invitados} invitados.`,
      cotizacionId: q.id,
    });
  }

  const hoyNuevos = nuevosDeHoy();
  clientes.push(...hoyNuevos.clientes);
  const espera = [...esperaDeHoy(r, base), ...hoyNuevos.espera];
  const reservas = [...reservasDeHoy(r, base), ...hoyNuevos.reservas].sort(
    (a, b) => a.hora - b.hora,
  );

  // Lo que ya pasó hoy también es una visita en el perfil.
  for (const w of espera.filter((x) => x.estado === "sentado")) {
    interacciones.push({
      id: `iw-${w.id}`,
      clienteId: w.clienteId,
      fecha: w.sentadoEn ?? w.llegada,
      tipo: "sin-reserva",
      unidad: w.unidad,
      canal: "espera",
      personas: w.personas,
      ocasion: w.ocasion,
      detalle: "Llegó sin reservación y se registró en la lista de espera.",
    });
  }
  for (const rv of reservas.filter((x) => x.estado !== "confirmada")) {
    interacciones.push({
      id: `ir-${rv.id}`,
      clienteId: rv.clienteId,
      fecha: rv.hora,
      tipo: rv.estado === "llego" ? "reserva" : "no-llego",
      unidad: rv.unidad,
      canal: "opentable",
      personas: rv.personas,
      detalle:
        rv.estado === "llego"
          ? `Reservó por ${rv.origen === "Call center" ? "el call center" : "OpenTable en línea"}.`
          : "No se presentó a su reservación.",
    });
  }

  // Los eventos en los restaurantes llevan folio de Il Mercato; el catering, de Silveri.
  for (const q of cotizaciones)
    if (organiza(q.lugar) === "il-mercato")
      q.folio = q.folio.replace("SIL-", "IM-");

  etiquetarClientes(clientes, interacciones, cotizaciones);

  // Clientes empresariales: sus posadas y comidas de equipo, también las de 2025.
  const corporativo = empresasSemilla(clientes, cotizaciones);
  completarClientes(clientes);
  // Quien organiza los eventos de una empresa trabaja ahí.
  for (const e of corporativo.empresas) {
    const c = clientes.find((x) => x.id === e.contactoId);
    if (c) c.ocupacion = `${e.puesto} en ${e.nombre}`;
  }
  cotizaciones.push(...corporativo.cotizaciones);
  cotizaciones.sort((a, b) => b.creada - a.creada);
  for (const q of corporativo.cotizaciones)
    interacciones.push({
      id: `iq-${q.id}`,
      clienteId: q.clienteId,
      fecha: q.creada,
      tipo: "cotizacion",
      unidad: q.unidad,
      canal: "silveri",
      detalle: `${q.titulo}, ${q.invitados} invitados.`,
      cotizacionId: q.id,
    });

  const eventos = controlDeEventos(cotizaciones);
  marcarLiquidadas(cotizaciones, eventos);
  // Cotizaciones: opciones de menú, versiones, facturas y envíos de ejemplo
  enriquecerCotizaciones(cotizaciones, eventos);

  const enviadas = campanasEnviadas(clientes, interacciones, cotizaciones);
  interacciones.push(...enviadas.interacciones);

  sinOpenTable(clientes, interacciones, reservas, espera);
  interacciones.sort((a, b) => b.fecha - a.fecha);

  return {
    version: VERSION_DATOS,
    rol: "direccion",
    sede: "todas",
    unidad: "terrazza-romana",
    clientes,
    interacciones,
    espera,
    reservas,
    sinDatos: {
      "terrazza-romana": 3,
      "il-giardino": 2,
      "il-conde": 1,
      "il-bacco": 1,
      "el-alamo": 2,
      "hugos-la-juerta": 2,
      "la-cantina": 4,
      cafeteria: 5,
      "terrazza-romana-centro": 2,
      "il-conde-centro": 1,
      "barrica-de-fuego": 2,
    },
    cotizaciones,
    requisiciones: requisiciones(),
    presupuestos: PRESUPUESTOS,
    empresas: corporativo.empresas,
    responsables: RESPONSABLES,
    borradores: [],
    plantillas: plantillasSemilla(),
    etiquetas: ETIQUETAS,
    campanas: enviadas.campanas,
    // Meta: cuenta, listas mandadas como públicos y anuncios
    meta: metaInicial(),
    acciones: {},
    avisosEquipo: {},
    seguimientos: {},
    eventos,
    ...mantenimientoInicial(),
    openTableCargado: false,
    // ─── Google Calendar (simulado): la demo abre sin conectar ───
    googleCalendar: {
      cuenta: null,
      conectadoEn: null,
      modo: "lugar",
      ultimaSync: null,
      compartir: {},
    },
    // Cotizaciones: menús y platillos
    catalogo: catalogoInicial(),
  };
}

// ─── Unidades sin OpenTable ──────────────────────────────────────────────────
// Solo Terrazza Romana, Il Giardino, El Álamo y La Cantina tienen OpenTable. En
// las demás, el call center captura la reserva en la plataforma y quien llega
// sin reservar deja sus datos con el QR de la mesa. No hay lista de espera.

function sinOpenTable(
  clientes: Cliente[],
  interacciones: Interaccion[],
  reservas: ReservaHoy[],
  espera: EntradaEspera[],
) {
  const sinOT = (u?: UnidadId) => !!u && !UNIDAD[u].openTable;
  const primera = new Map<string, Interaccion>();
  for (const i of interacciones) {
    if (sinOT(i.unidad)) {
      if (i.canal === "opentable") {
        i.canal = "llamada";
        if (i.tipo !== "no-llego")
          i.detalle = "Reservó por el call center; quedó en la plataforma.";
      } else if (i.canal === "espera") {
        i.canal = "qr";
        i.detalle = "Llegó sin reservar y dejó sus datos con el QR de la mesa.";
      }
    }
    if (i.tipo === "reserva" || i.tipo === "sin-reserva" || i.tipo === "no-llego") {
      const p = primera.get(i.clienteId);
      if (!p || i.fecha < p.fecha) primera.set(i.clienteId, i);
    }
  }
  for (const c of clientes) {
    const p = primera.get(c.id);
    if (!p || !sinOT(p.unidad)) continue;
    if (c.origen !== "opentable" && c.origen !== "espera") continue;
    c.origen = c.origen === "opentable" ? "llamada" : "qr";
    if (c.consentimiento.lugar)
      c.consentimiento.lugar =
        c.origen === "llamada" ? "Call center" : "QR de la mesa";
  }
  for (const r of reservas) if (sinOT(r.unidad)) r.origen = "Call center";
  for (const w of espera)
    if (sinOT(w.unidad)) {
      w.estado = "sentado";
      w.estimado = 0;
      w.sentadoEn = w.llegada;
    }
}

export { AHORA };
