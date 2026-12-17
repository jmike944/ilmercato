import type { Alcance, MarcaId, Rol, UnidadId } from "./grupo";

export type Canal =
  | "opentable"
  | "espera"
  /** Unidades sin OpenTable: el call center captura la reserva en la plataforma */
  | "llamada"
  /** Unidades sin OpenTable: el cliente deja sus datos con el QR de la mesa */
  | "qr"
  /** Unidades sin OpenTable: la hostess lo registra al recibirlo */
  | "recepcion"
  | "silveri"
  | "instagram"
  | "facebook"
  | "whatsapp"
  | "correo";
/** Por dónde le llega un aviso a alguien del equipo */
export type CanalAviso = "app" | "whatsapp" | "sms" | "correo";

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
  /** Sin OpenTable: dejó sus datos con el QR de la mesa o lo registró la hostess */
  via?: "qr" | "recepcion";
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
  // ── Cotizaciones: menús, versiones, facturas y WhatsApp (opcional: las semillas viejas no lo traen)
  /** Opciones de menú (A, B, C) armadas desde el catálogo; con una sola es el menú del evento */
  menus?: OpcionMenu[];
  /** Índice de la opción que eligió el cliente; sin elegir, el total usa la primera */
  menuElegido?: number;
  /** Platillos fuera del menú */
  sueltos?: PlatilloSuelto[];
  /** Todas las versiones; la última es la que ve el cliente. Sin esto, es la versión 1 */
  versiones?: VersionCotizacion[];
  /** Anticipo que ya pagó, fijo aunque después cambie el total */
  anticipoPagado?: number;
  /** Factura de cada pago: "anticipo" o "pago-<fecha del pago>" */
  facturas?: Record<string, Factura>;
  /** Envíos de la cotización por WhatsApp */
  envios?: EnvioCotizacion[];
}

// ─── Cotizaciones: catálogo de menús y platillos, versiones, facturas, WhatsApp ─

export type CategoriaPlatillo =
  "entrada" | "sopa" | "pasta" | "fuerte" | "postre" | "bebida";

export interface Platillo {
  id: string;
  nombre: string;
  categoria: CategoriaPlatillo;
  descripcion: string;
  precio: number;
  /** Por persona se multiplica por los invitados; por pieza, por las que se pidan */
  cobro: "persona" | "pieza";
}

/** Un tiempo del menú (entrada, pasta, plato fuerte…) con uno o más platillos */
export interface TiempoMenu {
  nombre: string;
  platilloIds: string[];
}

export interface MenuCatalogo {
  id: string;
  nombre: string;
  descripcion: string;
  tiempos: TiempoMenu[];
  /** Por persona */
  precio: number;
}

export interface CatalogoEventos {
  platillos: Platillo[];
  menus: MenuCatalogo[];
}

/** El platillo como quedó en la cotización: si cambia el catálogo, la cotización no cambia */
export interface PlatilloCotizado {
  id: string;
  nombre: string;
  descripcion?: string;
  precio: number;
}

export interface OpcionMenu {
  menuId: string | null;
  nombre: string;
  /** Lo que cuesta por persona aparte de los platillos; precio = base + platillos */
  base: number;
  tiempos: { nombre: string; platillos: PlatilloCotizado[] }[];
}

export interface PlatilloSuelto extends PlatilloCotizado {
  categoria: CategoriaPlatillo;
  cobro: "persona" | "pieza";
  /** Solo cuenta si se cobra por pieza; por persona son los invitados */
  cantidad: number;
}

/** Lo que cambia de una versión a otra */
export type DatosCotizacion = Pick<
  Cotizacion,
  | "tipo"
  | "titulo"
  | "unidad"
  | "lugar"
  | "fechaEvento"
  | "invitados"
  | "paquete"
  | "conceptos"
  | "anticipoPct"
  | "menus"
  | "menuElegido"
  | "sueltos"
>;

export interface VersionCotizacion {
  n: number;
  fecha: number;
  /** Qué cambió, en pocas palabras */
  nota: string;
  datos: DatosCotizacion;
}

export interface Factura {
  folioFiscal: string;
  fecha: number;
}

export type EstadoEnvio = "enviado" | "entregado" | "leido";

export interface EnvioCotizacion {
  id: string;
  fecha: number;
  /** negocio: desde el número de WhatsApp del grupo, con el PDF; personal: desde el WhatsApp del vendedor */
  via: "negocio" | "personal";
  version: number;
  mensaje: string;
  /** Solo los del número del negocio reportan estado */
  estado?: EstadoEnvio;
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

// ─── Google Calendar (simulado) ─────────────────────────────────────────────
// Solo se guarda la conexión. Qué evento está en qué calendario y si aparece
// como apartado o confirmado sale de la etapa de su cotización (lib/google-calendar.ts).

/** Un calendario por lugar o uno por coordinador */
export type ModoCalendario = "lugar" | "coordinador";

export interface GoogleCalendar {
  /** Cuenta de Google del grupo; null si no está conectado */
  cuenta: string | null;
  conectadoEn: number | null;
  modo: ModoCalendario;
  /** Última vez que se pidió sincronizar todo a mano o se cambió el modo */
  ultimaSync: number | null;
  /** Correos que el equipo agregó a mano, por id de calendario */
  compartir: Record<string, string[]>;
}

// ─── Meta: anuncios en Facebook e Instagram (Campañas › Meta) ───────────────

/** Cuenta de Meta Business conectada (simulada) */
export interface CuentaMeta {
  negocio: string;
  cuentaAnuncios: string;
  pagina: string;
  /** Usuario, con @ */
  instagram: string;
  /** Quién crea y opera los anuncios */
  opera: "grupo" | "agencia";
  agencia?: string;
  conectada: number;
}

/** Una lista inteligente mandada a Meta como público personalizado */
export interface PublicoMeta {
  /** Id de la lista */
  lista: string;
  /** Parte de las personas que Meta encuentra (0.55 a 0.70) */
  tasa: number;
  creado: number;
  /** false mientras Meta compara los datos */
  listo: boolean;
  actualizado: number;
}

export type ObjetivoAnuncio = "mensajes" | "reservaciones" | "sitio";

export interface AnuncioMeta {
  id: string;
  nombre: string;
  /** Lista usada como público; las que vienen de Ads Manager pueden no tener */
  lista?: string;
  /** "lista": se le muestra a la lista; "nuevos": gente nueva, sin la lista */
  uso: "lista" | "nuevos";
  /** A quién, en palabras */
  publico: string;
  /** Personas en el público al publicar */
  personas: number;
  objetivo: ObjetivoAnuncio;
  presupuestoDiario: number;
  inicio: number;
  fin: number;
  texto: string;
  titulo: string;
  /** Id de la foto de ejemplo */
  imagen: string;
  publicado: number;
  /** "plataforma": se publicó desde aquí; "ads-manager": se leyó de la cuenta */
  origen: "plataforma" | "ads-manager";
}

export interface EstadoMeta {
  cuenta: CuentaMeta | null;
  publicos: PublicoMeta[];
  anuncios: AnuncioMeta[];
}

export interface DemoState {
  version: number;
  rol: Rol;
  /** Sede elegida arriba del menú; filtra toda la plataforma */
  sede: Alcance;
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
  /** Meta: cuenta conectada, listas mandadas como públicos y anuncios */
  meta: EstadoMeta;
  openTableCargado: boolean;
  /** Lo que el equipo ya hizo hoy con cada cliente que viene, por id de cliente */
  acciones: Record<
    string,
    {
      texto: string;
      en: number;
      /** A quién del equipo se le avisó y por dónde */
      para?: string;
      canales?: CanalAviso[];
    }
  >;
  /** Por dónde le llegan los avisos a cada persona del equipo, por nombre */
  avisosEquipo: Record<string, CanalAviso[]>;
  /** Seguimientos de ayer ya enviados, por "unidad:grupo" */
  seguimientos: Record<string, { en: number; enviados: number }>;
  /** Control de eventos confirmados, por id de cotización */
  eventos: Record<string, ControlEvento>;
  ordenes: OrdenTrabajo[];
  equipos: Equipo[];
  preventivos: Preventivo[];
  /** Google Calendar (simulado): conexión y calendarios compartidos */
  googleCalendar: GoogleCalendar;
  /** Cotizaciones: menús y platillos que el grupo ofrece en eventos */
  catalogo: CatalogoEventos;
}
