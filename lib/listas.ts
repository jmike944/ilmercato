// Listas inteligentes: grupos de clientes que se arman solos con los datos de
// visitas, reservaciones y eventos. Toda campaña sale de una lista.

import {
  AHORA,
  diasEntre,
  dias,
  faltan,
  fechaCorta,
  hace,
  local,
  mesLargo,
  partes,
} from "./formato";
import { nombreUnidad } from "./data/grupo";
import { TIPOS_EVENTO } from "./data/catalogo";
import type { Cliente, DemoState, Empresa } from "./data/tipos";
import {
  SEGMENTOS,
  llenarPlantilla,
  primerNombre,
  type ResumenCliente,
} from "./selectores";
import { eventosDe, perdidaReciente, posadaSinRepetir } from "./empresas";

export type TipoLista = "comensales" | "eventos" | "empresas" | "etiqueta";

export const TIPOS_LISTA: Record<
  TipoLista,
  { nombre: string; descripcion: string; mide: "visitas" | "cotizaciones" }
> = {
  comensales: {
    nombre: "Comensales",
    descripcion:
      "Vienen a comer a los restaurantes. La campaña busca que vuelvan.",
    mide: "visitas",
  },
  eventos: {
    nombre: "Clientes de eventos",
    descripcion:
      "Celebraron o cotizaron un evento con Silveri o en Il Mercato. La campaña busca su siguiente evento.",
    mide: "cotizaciones",
  },
  empresas: {
    nombre: "Empresas",
    descripcion:
      "Posadas, comidas de equipo y juntas. Se le escribe a quien organiza los eventos de cada empresa.",
    mide: "cotizaciones",
  },
  etiqueta: {
    nombre: "Por etiqueta",
    descripcion:
      "Cada etiqueta de Clientes también es una lista: cambia cuando etiquetas a alguien.",
    mide: "visitas",
  },
};

export type Variable =
  | "nombre"
  | "restaurante"
  | "tiempo"
  | "fecha"
  | "ocasion"
  | "empresa"
  | "lugar"
  | "evento"
  | "mes";

/** Qué variables tiene sentido usar en cada tipo de lista */
export const VARIABLES_DE: Record<TipoLista, Variable[]> = {
  comensales: ["nombre", "restaurante", "tiempo", "fecha"],
  eventos: ["nombre", "evento", "lugar", "restaurante"],
  empresas: ["nombre", "empresa", "evento", "lugar"],
  etiqueta: ["nombre", "restaurante"],
};

const POR_DEFECTO: Record<Variable, string> = {
  nombre: "",
  restaurante: "Il Mercato",
  tiempo: "un tiempo",
  fecha: "pronto",
  ocasion: "fecha especial",
  empresa: "tu empresa",
  lugar: "Il Mercato",
  evento: "evento",
  mes: "estas fechas",
};

export interface Miembro {
  cliente: Cliente;
  /** Por qué entra, en una frase */
  motivo: string;
  empresa?: Empresa;
  datos: Partial<Record<Variable, string>>;
}

export interface Lista {
  id: string;
  tipo: TipoLista;
  nombre: string;
  regla: string;
  asunto: string;
  plantilla: string;
  miembros: (
    estado: DemoState,
    resumenes: Map<string, ResumenCliente>,
  ) => Miembro[];
}

/** Llena las variables con los datos de un miembro de la lista. */
export function llenar(plantilla: string, m: Miembro | undefined) {
  return plantilla.replace(/\{(\w+)\}/g, (todo, v: string) => {
    if (!(v in POR_DEFECTO)) return todo;
    if (v === "nombre") return m ? primerNombre(m.cliente.nombre) : "Mariana";
    return m?.datos[v as Variable] ?? POR_DEFECTO[v as Variable];
  });
}

// ─── Comensales ──────────────────────────────────────────────────────────────

const datosComensal = (r: ResumenCliente) => ({
  restaurante: llenarPlantilla("{restaurante}", r),
  tiempo: llenarPlantilla("{tiempo}", r),
  fecha: llenarPlantilla("{fecha}", r),
  ocasion: llenarPlantilla("{ocasion}", r),
});

function motivoComensal(id: string, r: ResumenCliente) {
  switch (id) {
    case "dejaron":
      return `Venía cada ${Math.round(r.frecuenciaDias ?? 0)} días; no viene desde ${r.ultimaVisita ? fechaCorta(r.ultimaVisita) : "hace mucho"}`;
    case "aniversario":
      return r.proximaFecha
        ? `${r.proximaFecha.tipo === "cumpleanos" ? "Cumpleaños" : "Aniversario"} el ${fechaCorta(r.proximaFecha.ms)}, ${faltan(r.proximaFecha.ms)}`
        : "";
    case "fechas":
      return `Vino en diciembre pasado; última visita ${r.ultimaVisita ? hace(r.ultimaVisita) : "sin fecha"}`;
    case "no-llegaron":
      return r.ultimoNoLlego
        ? `No llegó el ${fechaCorta(r.ultimoNoLlego)}`
        : "";
    case "silveri":
      return `${r.cotizaciones.length} ${r.cotizaciones.length === 1 ? "cotización" : "cotizaciones"}; ${r.ultimaVisita ? `última visita ${hace(r.ultimaVisita)}` : "nunca ha ido a un restaurante"}`;
    default:
      return "";
  }
}

const ASUNTOS: Record<string, string> = {
  dejaron: "Hace mucho que no te vemos",
  aniversario: "Tu fecha especial se acerca",
  fechas: "Ya abrimos reservaciones para estas fiestas",
  "no-llegaron": "Te guardamos otra mesa",
  silveri: "Una invitación de Il Mercato",
};

const deSegmento = (id: string, tipo: TipoLista): Lista => {
  const s = SEGMENTOS.find((x) => x.id === id)!;
  return {
    id,
    tipo,
    nombre: s.nombre,
    regla: s.regla,
    asunto: ASUNTOS[id] ?? s.nombre,
    plantilla: s.plantilla,
    miembros: (_e, resumenes) =>
      [...resumenes.values()].filter(s.filtro).map((r) => ({
        cliente: r.cliente,
        motivo: motivoComensal(id, r),
        datos: datosComensal(r),
      })),
  };
};

// ─── Empresas ────────────────────────────────────────────────────────────────

function deContacto(
  estado: DemoState,
  e: Empresa,
  motivo: string,
  datos: Miembro["datos"],
): Miembro | null {
  const c = estado.clientes.find((x) => x.id === e.contactoId);
  return c
    ? { cliente: c, empresa: e, motivo, datos: { empresa: e.nombre, ...datos } }
    : null;
}

const sinNulos = <T>(xs: (T | null)[]) => xs.filter((x): x is T => x != null);

// ─── Todas ───────────────────────────────────────────────────────────────────

export const LISTAS: Lista[] = [
  deSegmento("dejaron", "comensales"),
  deSegmento("aniversario", "comensales"),
  deSegmento("fechas", "comensales"),
  {
    id: "sin-cumpleanos",
    tipo: "comensales",
    nombre: "No tenemos su cumpleaños",
    regla:
      "Vienen seguido, por lo menos 3 visitas, y no sabemos cuándo es su cumpleaños.",
    asunto: "¿Cuándo es tu cumpleaños?",
    plantilla:
      "Hola {nombre}, en {restaurante} nos gusta consentir a nuestros clientes en su cumpleaños. ¿Nos compartes tu fecha? Ese día el postre va por nuestra cuenta.",
    miembros: (_e, resumenes) =>
      [...resumenes.values()]
        .filter((r) => !r.cliente.cumpleanos && r.numVisitas >= 3)
        .map((r) => ({
          cliente: r.cliente,
          motivo: `${r.numVisitas} visitas, sin cumpleaños registrado`,
          datos: datosComensal(r),
        })),
  },
  deSegmento("no-llegaron", "comensales"),

  deSegmento("silveri", "eventos"),
  {
    id: "bautizo",
    tipo: "eventos",
    nombre: "Hicieron su baby shower con nosotros",
    regla:
      "Su baby shower fue hace 3 a 10 meses y todavía no cotizan el bautizo.",
    asunto: "Para cuando llegue el bautizo",
    plantilla:
      "Hola {nombre}, hace unos meses celebramos tu baby shower en {lugar}. Cuando estén pensando en el bautizo, aquí estamos: jardín, menú y pastel. ¿Te mando una cotización?",
    miembros: (estado) => {
      const vistos = new Set<string>();
      return sinNulos(
        estado.cotizaciones
          .filter(
            (q) =>
              q.tipo === "baby-shower" &&
              q.etapa === "realizada" &&
              q.fechaEvento <= dias(-90) &&
              q.fechaEvento >= dias(-300) &&
              !estado.cotizaciones.some(
                (x) =>
                  x.clienteId === q.clienteId &&
                  x.tipo === "bautizo" &&
                  x.creada > q.fechaEvento,
              ),
          )
          .map((q) => {
            const c = estado.clientes.find((x) => x.id === q.clienteId);
            if (!c || vistos.has(c.id)) return null;
            vistos.add(c.id);
            return {
              cliente: c,
              motivo: `Baby shower en ${q.lugar}, ${fechaCorta(q.fechaEvento)}`,
              datos: { lugar: q.lugar, evento: "baby shower" },
            };
          }),
      );
    },
  },
  {
    id: "festejo",
    tipo: "eventos",
    nombre: "Su cumpleaños es en uno o dos meses",
    regla:
      "Tienen su cumpleaños registrado entre 20 y 60 días a partir de hoy: a tiempo de organizar un festejo.",
    asunto: "¿Ya sabes cómo vas a festejar?",
    plantilla:
      "Hola {nombre}, se acerca tu cumpleaños. Si lo quieres festejar con tu familia o tus amigos, te armamos el evento en {restaurante}: menú, pastel y barra. ¿Te mando opciones?",
    miembros: (_e, resumenes) =>
      [...resumenes.values()]
        .filter(
          (r) =>
            r.proximaFecha?.tipo === "cumpleanos" &&
            r.proximaFecha.dias >= 20 &&
            r.proximaFecha.dias <= 60,
        )
        .map((r) => ({
          cliente: r.cliente,
          motivo: `Cumpleaños el ${fechaCorta(r.proximaFecha!.ms)}`,
          datos: { restaurante: llenarPlantilla("{restaurante}", r) },
        })),
  },
  {
    id: "evento-perdido",
    tipo: "eventos",
    nombre: "Cotizaron su evento y no cerraron",
    regla:
      "Su última cotización, de los últimos 6 meses, se perdió y no han pedido otra. Sin contar empresas.",
    asunto: "Todavía podemos ayudarte con tu evento",
    plantilla:
      "Hola {nombre}, hace unos meses cotizamos tu {evento}. Si todavía no tienes lugar, tenemos otras fechas y paquetes. ¿Te mando opciones?",
    miembros: (estado) => {
      const ultima = new Map<string, (typeof estado.cotizaciones)[number]>();
      for (const q of estado.cotizaciones) {
        const p = ultima.get(q.clienteId);
        if (!p || q.creada > p.creada) ultima.set(q.clienteId, q);
      }
      return sinNulos(
        [...ultima.values()]
          .filter(
            (q) =>
              q.etapa === "perdida" &&
              !q.empresaId &&
              diasEntre(q.creada, AHORA) <= 180,
          )
          .map((q) => {
            const c = estado.clientes.find((x) => x.id === q.clienteId);
            return c
              ? {
                  cliente: c,
                  motivo: `${TIPOS_EVENTO[q.tipo]}: se perdió por ${(q.motivoPerdida ?? "sin respuesta").toLowerCase()}`,
                  datos: {
                    lugar: q.lugar,
                    evento: TIPOS_EVENTO[q.tipo].toLowerCase(),
                  },
                }
              : null;
          }),
      );
    },
  },

  {
    id: "posada",
    tipo: "empresas",
    nombre: "Hicieron su posada con nosotros el año pasado",
    regla:
      "Hicieron su posada en la temporada de 2025 y no han apartado nada para esta.",
    asunto: "¿Su comida de arranque de año?",
    plantilla:
      "Hola {nombre}, el año pasado {empresa} hizo su posada con nosotros en {lugar}. Si este año no alcanzaron fecha, les proponemos una comida de arranque de año en enero, o apartar desde ya la posada 2027 con precios de 2026. ¿Le mando opciones?",
    miembros: (estado) =>
      sinNulos(
        estado.empresas.map((e) => {
          const q = posadaSinRepetir(eventosDe(estado.cotizaciones, e.id));
          return q
            ? deContacto(
                estado,
                e,
                `Posada de ${q.invitados} personas en ${q.lugar}, ${fechaCorta(q.fechaEvento)} de 2025`,
                { lugar: q.lugar, evento: "posada" },
              )
            : null;
        }),
      ),
  },
  {
    id: "repetir",
    tipo: "empresas",
    nombre: "Hicieron un evento de empresa hace un año",
    regla:
      "Tuvieron una comida, junta o desayuno entre diciembre y febrero pasados y no tienen nada apartado para estas fechas.",
    asunto: "¿Lo repetimos este año?",
    plantilla:
      "Hola {nombre}, a principios de año {empresa} hizo su {evento} con nosotros en {lugar}. ¿Lo repetimos? Tenemos fechas en los salones ejecutivos y en los restaurantes.",
    miembros: (estado) =>
      sinNulos(
        estado.empresas.map((e) => {
          const eventos = eventosDe(estado.cotizaciones, e.id);
          const hace1 = eventos.find(
            (q) =>
              q.etapa === "realizada" &&
              q.tipo === "empresa" &&
              q.fechaEvento >= local(2025, 11, 15, 0) &&
              q.fechaEvento <= local(2026, 1, 28, 23),
          );
          const yaTiene = eventos.some(
            (q) =>
              q.etapa !== "perdida" &&
              q.fechaEvento >= AHORA &&
              q.fechaEvento <= dias(75),
          );
          return hace1 && !yaTiene
            ? deContacto(
                estado,
                e,
                `${hace1.titulo} en ${hace1.lugar}, ${fechaCorta(hace1.fechaEvento)}`,
                {
                  lugar: hace1.lugar,
                  evento: hace1.titulo.toLowerCase(),
                  mes: mesLargo(partes(hace1.fechaEvento).mes),
                },
              )
            : null;
        }),
      ),
  },
  {
    id: "empresa-perdida",
    tipo: "empresas",
    nombre: "Cotizaron y no cerraron",
    regla: "Su última cotización, de los últimos 12 meses, se perdió.",
    asunto: "Para su próxima comida de equipo",
    plantilla:
      "Hola {nombre}, hace unos meses cotizamos la {evento} de {empresa}. Para su próxima comida de equipo o junta tenemos los salones ejecutivos, con menú para grupos. ¿Le mando una propuesta?",
    miembros: (estado) =>
      sinNulos(
        estado.empresas.map((e) => {
          const q = perdidaReciente(eventosDe(estado.cotizaciones, e.id));
          return q
            ? deContacto(
                estado,
                e,
                `${q.titulo}: se perdió por ${(q.motivoPerdida ?? "sin respuesta").toLowerCase()}`,
                { lugar: q.lugar, evento: q.titulo.toLowerCase() },
              )
            : null;
        }),
      ),
  },
  {
    id: "trabajan-en-empresas",
    tipo: "empresas",
    nombre: "Comensales que trabajan en una empresa",
    regla:
      "Tienen la etiqueta Empresa, vienen a comer y su empresa todavía no ha hecho un evento con nosotros.",
    asunto: "Para la próxima comida de tu equipo",
    plantilla:
      "Hola {nombre}, gracias por visitarnos en {restaurante}. Si en tu empresa buscan lugar para su próxima comida de equipo, posada o junta, tenemos salones ejecutivos y menús para grupos. ¿Te mando opciones?",
    miembros: (estado, resumenes) => {
      const contactos = new Set(estado.empresas.map((e) => e.contactoId));
      return [...resumenes.values()]
        .filter(
          (r) =>
            r.cliente.etiquetas?.includes("Empresa") &&
            !contactos.has(r.cliente.id) &&
            r.cotizaciones.length === 0 &&
            r.numVisitas > 0,
        )
        .map((r) => ({
          cliente: r.cliente,
          motivo: `${r.numVisitas} ${r.numVisitas === 1 ? "visita" : "visitas"}${r.favorita ? `, va más a ${nombreUnidad(r.favorita)}` : ""}`,
          datos: { restaurante: llenarPlantilla("{restaurante}", r) },
        }));
    },
  },
];

const PREFIJO_ETIQUETA = "etiqueta-";

function deEtiqueta(nombre: string): Lista {
  return {
    id: `${PREFIJO_ETIQUETA}${encodeURIComponent(nombre)}`,
    tipo: "etiqueta",
    nombre,
    regla: `Clientes con la etiqueta ${nombre}.`,
    asunto: "Una invitación de Il Mercato",
    plantilla:
      "Hola {nombre}, te escribimos de {restaurante}. Esta semana tenemos algo especial para ti: contesta este mensaje y te apartamos lugar.",
    miembros: (_e, resumenes) =>
      [...resumenes.values()]
        .filter((r) => r.cliente.etiquetas?.includes(nombre))
        .map((r) => ({
          cliente: r.cliente,
          motivo: r.ultimaVisita
            ? `Última visita ${hace(r.ultimaVisita)}`
            : "Sin visitas registradas",
          datos: datosComensal(r),
        })),
  };
}

export function todasLasListas(estado: Pick<DemoState, "etiquetas">) {
  return [...LISTAS, ...estado.etiquetas.map((e) => deEtiqueta(e.nombre))];
}

export function listaPorId(id: string, estado: Pick<DemoState, "etiquetas">) {
  const limpio = (() => {
    try {
      return decodeURIComponent(id);
    } catch {
      return id;
    }
  })();
  if (limpio.startsWith(PREFIJO_ETIQUETA)) {
    const nombre = limpio.slice(PREFIJO_ETIQUETA.length);
    return estado.etiquetas.some((e) => e.nombre === nombre)
      ? deEtiqueta(nombre)
      : null;
  }
  return LISTAS.find((l) => l.id === limpio) ?? null;
}

/** Una selección hecha a mano en Clientes, o los que no respondieron una campaña. */
export function listaDeSeleccion(
  nombre: string,
  clienteIds: string[],
  base: Lista | null,
  estado: DemoState,
  resumenes: Map<string, ResumenCliente>,
): Lista {
  const deBase = new Map(
    (base?.miembros(estado, resumenes) ?? []).map((m) => [m.cliente.id, m]),
  );
  return {
    id: base?.id ?? "seleccion",
    tipo: base?.tipo ?? "comensales",
    nombre,
    regla: base
      ? `${plural(clienteIds.length)} de la lista «${base.nombre}».`
      : `${plural(clienteIds.length)} elegidos a mano en Clientes.`,
    asunto: base?.asunto ?? "Una invitación de Il Mercato",
    plantilla: base?.plantilla ?? "",
    miembros: () =>
      sinNulos(
        clienteIds.map((id) => {
          const m = deBase.get(id);
          if (m) return m;
          const r = resumenes.get(id);
          return r
            ? {
                cliente: r.cliente,
                motivo: base
                  ? "No respondió la campaña anterior"
                  : "Elegido en Clientes",
                datos: datosComensal(r),
              }
            : null;
        }),
      ),
  };
}

const plural = (n: number) => (n === 1 ? "1 cliente" : `${n} clientes`);

/** Si los resultados de una campaña se miden por cotizaciones en vez de visitas. */
export function mideCotizaciones(segmento: string) {
  const l = LISTAS.find((x) => x.id === segmento);
  return l ? TIPOS_LISTA[l.tipo].mide === "cotizaciones" : false;
}

export function aceptaCanal(c: Cliente, canal: "whatsapp" | "correo") {
  return canal === "whatsapp"
    ? c.consentimiento.whatsapp
    : c.consentimiento.correo;
}
