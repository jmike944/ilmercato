// Plantillas de campaña: reglas de cada canal, variables y revisión de Meta.

import { MARCAS } from "./data/grupo";
import type {
  DemoState,
  ParaPlantilla,
  Plantilla,
  PlantillaCorreo,
  PlantillaWhatsApp,
} from "./data/tipos";
import { VARIABLES_DE, type TipoLista, type Variable } from "./listas";

export const PARA: Record<ParaPlantilla, string> = {
  comensales: "Comensales",
  eventos: "Clientes de eventos",
  empresas: "Empresas",
  todos: "Cualquier cliente",
};

/** Las variables que tienen dato para cada tipo de cliente */
export const VARIABLES_PARA: Record<ParaPlantilla, Variable[]> = {
  comensales: VARIABLES_DE.comensales,
  eventos: VARIABLES_DE.eventos,
  empresas: VARIABLES_DE.empresas,
  todos: ["nombre", "restaurante"],
};

/** De qué listas sale el cliente de ejemplo de una plantilla */
export const tipoDeLista = (para: ParaPlantilla): TipoLista =>
  para === "todos" ? "comensales" : para;

/** Si una plantilla sirve para una lista de ese tipo */
export function sirvePara(p: Plantilla, tipo?: TipoLista) {
  if (!tipo || p.para === "todos") return true;
  return p.para === (tipo === "etiqueta" ? "comensales" : tipo);
}

export const colorMarca = (m: PlantillaCorreo["marca"]) =>
  m === "grupo" ? "#1f2a44" : MARCAS[m].color;
export const nombreMarca = (m: PlantillaCorreo["marca"]) =>
  m === "grupo" ? "Il Mercato" : MARCAS[m].nombre;

/** Límites de WhatsApp Business para plantillas */
export const LIMITE = {
  encabezado: 60,
  cuerpo: 1024,
  pie: 60,
  boton: 25,
  botones: 3,
} as const;

export const ESTADO_META = {
  aprobada: { nombre: "Aprobada por Meta", tono: "ok" },
  revision: { nombre: "En revisión", tono: "revisar" },
  rechazada: { nombre: "Rechazada", tono: "alerta" },
} as const;

/** Cómo la registra Meta: cada variable distinta se vuelve {{1}}, {{2}}… */
export function formatoMeta(texto: string) {
  const vistas: string[] = [];
  return texto.replace(/\{(\w+)\}/g, (_, v: string) => {
    if (!vistas.includes(v)) vistas.push(v);
    return `{{${vistas.indexOf(v) + 1}}}`;
  });
}

const variablesDe = (texto: string) =>
  [...texto.matchAll(/\{(\w+)\}/g)].map((x) => x[1]);

/** Variables escritas que no tienen dato para ese tipo de cliente */
function sinDato(textos: (string | undefined)[], para: ParaPlantilla) {
  const validas = new Set<string>(VARIABLES_PARA[para]);
  return [...new Set(textos.flatMap((t) => variablesDe(t ?? "")))].filter(
    (v) => !validas.has(v),
  );
}

export interface Revision {
  /** Impiden guardar o mandar */
  errores: string[];
  /** Conviene corregirlos, pero no impiden */
  consejos: string[];
}

export function revisarCorreo(p: PlantillaCorreo): Revision {
  const errores: string[] = [];
  const consejos: string[] = [];
  if (!p.nombre.trim()) errores.push("Ponle nombre a la plantilla.");
  if (!p.asunto.trim()) errores.push("Escribe el asunto.");
  if (p.cuerpo.trim().length < 20) errores.push("Escribe el texto del correo.");
  if (p.boton && (!p.boton.texto.trim() || !p.boton.enlace.trim()))
    errores.push("El botón necesita texto y enlace.");
  if (p.asunto.length > 60)
    consejos.push(
      "Los asuntos de más de 60 caracteres se cortan en el teléfono.",
    );
  if (!p.preencabezado.trim())
    consejos.push(
      "Sin texto de vista previa, la bandeja muestra el inicio del correo.",
    );
  const raras = sinDato(
    [p.asunto, p.preencabezado, p.titulo, p.cuerpo, p.firma],
    p.para,
  );
  if (raras.length)
    consejos.push(
      `${raras.map((v) => `{${v}}`).join(", ")} no tiene dato para ${PARA[p.para].toLowerCase()}; se llenará con un texto genérico.`,
    );
  return { errores, consejos };
}

export function revisarWhatsApp(p: PlantillaWhatsApp): Revision {
  const errores: string[] = [];
  const consejos: string[] = [];
  const cuerpo = p.cuerpo.trim();
  if (!p.nombre.trim()) errores.push("Ponle nombre a la plantilla.");
  if (cuerpo.length < 10) errores.push("Escribe el mensaje.");
  if (cuerpo.length > LIMITE.cuerpo)
    errores.push(`El mensaje pasa de ${LIMITE.cuerpo} caracteres.`);
  if (/^\{\w+\}|\{\w+\}[.!?¿¡]?$/.test(cuerpo))
    errores.push(
      "El mensaje no puede empezar ni terminar con una variable: Meta lo rechaza.",
    );
  if ((p.encabezado ?? "").length > LIMITE.encabezado)
    errores.push(`El encabezado pasa de ${LIMITE.encabezado} caracteres.`);
  if ((p.pie ?? "").length > LIMITE.pie)
    errores.push(`El pie pasa de ${LIMITE.pie} caracteres.`);
  if (/\{\w+\}/.test(`${p.encabezado ?? ""}${p.pie ?? ""}`))
    errores.push(
      "Las variables solo van en el mensaje, no en encabezado ni pie.",
    );
  if (p.botones.some((b) => !b.texto.trim()))
    errores.push("A un botón le falta el texto.");
  if (p.botones.some((b) => b.texto.length > LIMITE.boton))
    errores.push(`El texto de un botón pasa de ${LIMITE.boton} caracteres.`);
  if (p.categoria === "marketing" && !/baja/i.test(p.pie ?? ""))
    consejos.push(
      "En promociones conviene decir en el pie cómo dejar de recibirlas, por ejemplo «Responde BAJA para no recibir promociones».",
    );
  if (
    p.categoria === "utilidad" &&
    /promo|descuento|2x1|gratis|cortes[ií]a/i.test(cuerpo)
  )
    consejos.push(
      "Parece promoción: Meta rechaza promociones registradas como utilidad.",
    );
  const raras = sinDato([cuerpo], p.para);
  if (raras.length)
    consejos.push(
      `${raras.map((v) => `{${v}}`).join(", ")} no tiene dato para ${PARA[p.para].toLowerCase()}; se llenará con un texto genérico.`,
    );
  return { errores, consejos };
}

export const revisar = (p: Plantilla) =>
  p.canal === "correo" ? revisarCorreo(p) : revisarWhatsApp(p);

/** Lo que Meta revisa: si cambia, la plantilla vuelve a revisión */
export const contenidoMeta = (p: PlantillaWhatsApp) =>
  JSON.stringify([p.categoria, p.encabezado, p.cuerpo, p.pie, p.botones]);

/** Lo editable, sin fechas ni estado */
export function contenido(p: Plantilla) {
  const { actualizada: _a, ...resto } = p;
  void _a;
  if (resto.canal === "whatsapp") {
    const { estado: _e, motivoRechazo: _m, ...wa } = resto;
    void _e;
    void _m;
    return JSON.stringify(wa);
  }
  return JSON.stringify(resto);
}

/** En cuántas campañas y borradores se usó */
export function usosDe(
  estado: Pick<DemoState, "campanas" | "borradores">,
  id: string,
) {
  return {
    enviadas: estado.campanas.filter((c) => c.plantillaId === id).length,
    borradores: estado.borradores.filter((b) => b.plantillaId === id).length,
  };
}

/** Plantilla vacía para empezar una nueva */
export function plantillaNueva(canal: Plantilla["canal"]): Plantilla {
  return canal === "correo"
    ? {
        id: "",
        canal,
        nombre: "",
        para: "comensales",
        actualizada: 0,
        asunto: "",
        preencabezado: "",
        marca: "grupo",
        titulo: "",
        cuerpo: "",
        boton: {
          texto: "Reservar mesa",
          enlace: "ilmercato.ejemplo.mx/reservar",
        },
        firma: "El equipo de {restaurante}",
      }
    : {
        id: "",
        canal,
        nombre: "",
        para: "comensales",
        actualizada: 0,
        categoria: "marketing",
        cuerpo: "",
        pie: "Responde BAJA para no recibir promociones",
        botones: [],
        estado: "revision",
      };
}
