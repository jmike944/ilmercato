import type { MarcaId, Rol, SedeId, UnidadId } from "./grupo";

export type Canal =
  | "opentable"
  | "espera"
  | "silveri"
  | "instagram"
  | "facebook"
  | "whatsapp"
  | "correo";
export type Ocasion =
  "aniversario" | "cumpleanos" | "negocios" | "familia" | "ninguna";

/** Día y mes (0 a 11); el año es opcional */
export interface FechaDelAnio {
  mes: number;
  dia: number;
  anio?: number;
}

export interface Cliente {
  id: string;
  nombre: string;
  /** 10 dígitos */
  telefono: string;
  correo?: string;
  /** Usuario, con @ */
  instagram?: string;
  /** Usuario de su perfil */
  facebook?: string;
  /** Usuario, con @ */
  tiktok?: string;
  origen: Canal;
  creado: number;
  consentimiento: {
    whatsapp: boolean;
    correo: boolean;
    fecha: number | null;
    lugar: string | null;
  };
  cumpleanos?: FechaDelAnio;
  /** Aniversario de bodas o de pareja */
  aniversario?: FechaDelAnio;
  colonia?: string;
  ciudad?: string;
  /** A qué se dedica o dónde trabaja */
  ocupacion?: string;
  preferencias?: {
    mesa?: string;
    bebida?: string;
    /** Alergias o dieta: se avisa a cocina */
    alergias?: string;
  };
  notas?: string;
  /** Etiquetas libres para agrupar y filtrar */
  etiquetas?: string[];
}

export type TipoInteraccion =
  | "reserva"
  | "sin-reserva"
  | "no-llego"
  | "cotizacion"
  | "mensaje"
  | "seguimiento";

export interface Interaccion {
  id: string;
  clienteId: string;
  fecha: number;
  tipo: TipoInteraccion;
  unidad: UnidadId;
  canal: Canal;
  personas?: number;
  ocasion?: Ocasion;
  monto?: number;
  detalle?: string;
  cotizacionId?: string;
  /** Visita o cotización que llegó por una campaña (usó la promoción o reservó desde el mensaje) */
  campanaId?: string;
}

export type EstadoEspera = "esperando" | "avisado" | "sentado" | "se-fue";

export interface EntradaEspera {
  id: string;
  unidad: UnidadId;
  clienteId: string;
  nombre: string;
  telefono: string;
  personas: number;
  ocasion: Ocasion;
  llegada: number;
  /** minutos estimados de espera al registrarse */
  estimado: number;
  estado: EstadoEspera;
  avisadoEn?: number;
  sentadoEn?: number;
  consentimiento: boolean;
  nota?: string;
}

export interface ReservaHoy {
  id: string;
  unidad: UnidadId;
  clienteId: string;
  hora: number;
  personas: number;
  origen: "Call center" | "OpenTable en línea";
  estado: "confirmada" | "llego" | "no-llego";
  ocasion: Ocasion;
  nota?: string;
}

export type Etapa =
  | "solicitada"
  | "enviada"
  | "aprobada"
  | "anticipo"
  | "liquidada"
  | "realizada"
  | "perdida";
export type TipoEvento =
  | "boda"
  | "rompehielos"
  | "despedida"
  | "baby-shower"
  | "bautizo"
  | "primera-comunion"
  | "xv"
  | "cumpleanos"
  | "graduacion"
  | "empresa"
  | "posada";

export interface Concepto {
  concepto: string;
  cantidad: number;
  precio: number;
}

export interface Cotizacion {
  id: string;
  folio: string;
  clienteId: string;
  tipo: TipoEvento;
  titulo: string;
  unidad: UnidadId;
  lugar: string;
  fechaEvento: number;
  invitados: number;
  paquete: string;
  conceptos: Concepto[];
  anticipoPct: number;
  etapa: Etapa;
  etapaDesde: number;
  creada: number;
  historial: { etapa: Etapa; fecha: number; nota?: string }[];
  motivoPerdida?: string;
  /** Etapa en la que estaba cuando se perdió */
  perdidaEn?: Etapa;
  notas?: string;
  /** Si el evento es de una empresa (posada, comida de fin de año, junta) */
  empresaId?: string;
}

/** Cliente empresarial: organiza posadas, comidas de equipo y juntas. */
export interface Empresa {
  id: string;
  nombre: string;
  giro: string;
  empleados: number;
  /** Quien organiza sus eventos; es un cliente con perfil propio */
  contactoId: string;
  puesto: string;
  /** Desde cuándo trabaja con el grupo */
  desde: number;
  razonSocial?: string;
  rfc?: string;
  telefono?: string;
  /** Correo para cotizaciones y facturas */
  correo?: string;
  sitioWeb?: string;
  direccion?: string;
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  /** Año en que se fundó */
  fundacion?: number;
  /** Otras personas con las que se trata: compras, dirección */
  otrosContactos?: ContactoEmpresa[];
  notas?: string;
}

export interface ContactoEmpresa {
  nombre: string;
  puesto: string;
  telefono?: string;
  correo?: string;
}

/** Pendientes antes de un evento confirmado */
export type TareaEventoId =
  "degustacion" | "menu" | "invitados" | "montaje" | "personal" | "hoja";

export interface ControlEvento {
  /** Quién coordina el evento */
  coordinador: string;
  /** Pendientes resueltos y cuándo */
  tareas: Partial<Record<TareaEventoId, number>>;
  /** Pagos después del anticipo (el anticipo sale de la etapa de la cotización) */
  pagos: { fecha: number; monto: number; nota: string }[];
  /** Mensajes al cliente por clave: recordatorios ("anticipo", "invitados"…) y seguimiento ("gracias", "resena", "proximo") */
  mensajes: Record<string, number>;
}

// ─── Mantenimiento ──────────────────────────────────────────────────────────

export type EstadoOrden =
  "nueva" | "asignada" | "en-proceso" | "esperando" | "terminada" | "cerrada";
export type PrioridadOrden = "urgente" | "alta" | "normal";

export interface CotizacionProveedor {
  proveedor: string;
  monto: number;
  /** Días para resolver */
  dias: number;
  nota?: string;
}

export interface OrdenTrabajo {
  id: string;
  folio: string;
  unidad: UnidadId;
  /** Equipo afectado; null si es del local (plomería, mobiliario…) */
  equipoId: string | null;
  area: string;
  titulo: string;
  descripcion: string;
  prioridad: PrioridadOrden;
  detieneServicio: boolean;
  reporto: string;
  creada: number;
  estado: EstadoOrden;
  asignado?: string;
  externo?: boolean;
  cotizaciones: CotizacionProveedor[];
  /** Índice de la cotización elegida */
  elegida?: number;
  /** Arriba del límite, dirección autoriza */
  autorizacion?: "pendiente" | "autorizada";
  costo?: number;
  terminada?: number;
  historial: { fecha: number; texto: string; nota?: string }[];
}

export interface Equipo {
  id: string;
  unidad: UnidadId;
  nombre: string;
  area: string;
  marca: string;
  instalado: number;
  /** Lo que costaría uno nuevo */
  reemplazo: number;
}

export interface Preventivo {
  id: string;
  unidad: UnidadId;
  equipoId: string | null;
  tarea: string;
  cadaDias: number;
  ultimo: number;
  quien: string;
}

export type EstadoRequisicion =
  | "surtida"
  | "pendiente"
  | "excede"
  | "autorizada"
  | "parcial"
  | "pospuesta"
  | "rechazada";

/**
 * Pedido de un restaurante al almacén general. "pendiente" cabe en el
 * presupuesto y espera que lo surtan; "excede" espera autorización.
 */
export interface Requisicion {
  id: string;
  folio: string;
  unidad: UnidadId;
  responsable: string;
  fecha: number;
  articulos: {
    productoId?: string;
    nombre: string;
    cantidad: number;
    medida: string;
    precio: number;
  }[];
  estado: EstadoRequisicion;
  /** Monto que sí descuenta del presupuesto cuando se autoriza parcial */
  montoAutorizado?: number;
  decision?: string;
}

/** Cada restaurante tiene su monto, por semana o por mes. */
export interface Presupuesto {
  unidad: UnidadId;
  periodo: "semana" | "mes";
  monto: number;
  /** Lo que ya gastó en el periodo antes de los pedidos listados */
  base: number;
}

export interface Responsable {
  nombre: string;
  puesto: string;
  unidad: UnidadId;
  limite: number;
  usado: number;
}

/** Etiqueta que el equipo pone a los clientes para agruparlos */
export interface Etiqueta {
  nombre: string;
  /** Para qué sirve, para que todo el equipo la use igual */
  descripcion: string;
}

export interface Borrador {
  id: string;
  /** La lista de la que sale */
  segmento: string;
  /** Si se armó desde una selección de clientes */
  nombre?: string;
  clienteIds?: string[];
  canal: "whatsapp" | "correo";
  asunto?: string;
  /** El texto con variables, como {nombre}; se llena al enviar */
  mensaje: string;
  /** Plantilla de correo o de WhatsApp en la que se basa */
  plantillaId?: string;
  alcance: number;
  creado: number;
}

// ─── Plantillas de campaña ──────────────────────────────────────────────────

/** Para qué tipo de cliente se escribió la plantilla */
export type ParaPlantilla = "comensales" | "eventos" | "empresas" | "todos";

interface PlantillaBase {
  id: string;
  nombre: string;
  para: ParaPlantilla;
  actualizada: number;
}

export interface PlantillaCorreo extends PlantillaBase {
  canal: "correo";
  asunto: string;
  /** Texto corto que se ve junto al asunto en la bandeja de entrada */
  preencabezado: string;
  /** Con qué marca firma el encabezado: el grupo o un restaurante */
  marca: MarcaId | "grupo";
  titulo: string;
  cuerpo: string;
  boton?: { texto: string; enlace: string };
  firma: string;
}

export type BotonWhatsApp = {
  tipo: "respuesta" | "enlace" | "llamar";
  texto: string;
};

export interface PlantillaWhatsApp extends PlantillaBase {
  canal: "whatsapp";
  /** Meta cobra y revisa distinto una promoción que un aviso de servicio */
  categoria: "marketing" | "utilidad";
  encabezado?: string;
  cuerpo: string;
  pie?: string;
  botones: BotonWhatsApp[];
  /** Revisión de Meta: sin aprobar no se puede mandar */
  estado: "aprobada" | "revision" | "rechazada";
  motivoRechazo?: string;
}

export type Plantilla = PlantillaCorreo | PlantillaWhatsApp;

export interface CampanaEnviada {
  id: string;
  nombre: string;
  /** Id del grupo de clientes, o "favorita" para los de un restaurante */
  segmento: string;
  /** A quién se mandó, en palabras */
  publico: string;
  canal: "whatsapp" | "correo";
  asunto?: string;
  mensaje: string;
  plantillaId?: string;
  enviada: number;
  clienteIds: string[];
  entregados: number;
  abrieron: number;
  bajas: number;
}

export interface DemoState {
  version: number;
  rol: Rol;
  sede: SedeId;
  unidad: UnidadId;
  clientes: Cliente[];
  interacciones: Interaccion[];
  espera: EntradaEspera[];
  reservas: ReservaHoy[];
  /** Clientes que se sentaron hoy sin quedar registrados, por unidad */
  sinDatos: Partial<Record<UnidadId, number>>;
  cotizaciones: Cotizacion[];
  requisiciones: Requisicion[];
  presupuestos: Presupuesto[];
  empresas: Empresa[];
  responsables: Responsable[];
  borradores: Borrador[];
  plantillas: Plantilla[];
  /** Catálogo de etiquetas del grupo */
  etiquetas: Etiqueta[];
  campanas: CampanaEnviada[];
  openTableCargado: boolean;
  /** Lo que el equipo ya hizo hoy con cada cliente que viene, por id de cliente */
  acciones: Record<string, { texto: string; en: number }>;
  /** Seguimientos de ayer ya enviados, por "unidad:grupo" */
  seguimientos: Record<string, { en: number; enviados: number }>;
  /** Control de eventos confirmados, por id de cotización */
  eventos: Record<string, ControlEvento>;
  ordenes: OrdenTrabajo[];
  equipos: Equipo[];
  preventivos: Preventivo[];
}
