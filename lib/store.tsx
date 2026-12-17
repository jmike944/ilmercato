"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AHORA, partes } from "./formato";
import { estadoInicial, VERSION_DATOS } from "./data/semilla";
import { organiza, siguienteEtapa } from "./data/catalogo";
import { pagosDe } from "./eventos";
// Meta (Facebook e Instagram)
import { anunciosDeLaCuenta } from "./data/meta-semilla";
import { tasaMeta } from "./meta";
// Cotizaciones: catálogo, versiones, facturas y WhatsApp
import { totales } from "./data/catalogo";
import {
  conceptosConOpcion,
  opcionesDe,
  versionActual,
  versionesDe,
} from "./cotizaciones";
import type {
  DatosCotizacion,
  EnvioCotizacion,
  EstadoEnvio,
  Factura,
  MenuCatalogo,
  Platillo,
} from "./data/tipos";
import { UNIDAD, type Alcance, type Rol, type UnidadId } from "./data/grupo";
import { filtrarPorSede } from "./sedes";
import { useMontado } from "./montado";
import type {
  CanalAviso,
  FechaDelAnio,
  Ocasion,
  AnuncioMeta,
  Borrador,
  CampanaEnviada,
  CuentaMeta,
  Cliente,
  ControlEvento,
  Cotizacion,
  Empresa,
  DemoState,
  Etapa,
  OrdenTrabajo,
  Plantilla,
  Requisicion,
  TareaEventoId,
} from "./data/tipos";
// Google Calendar (simulado)
import type { ModoCalendario } from "./data/tipos";
// Recepción (hostess)
import type { Interaccion, ReservaHoy } from "./data/tipos";
import {
  indexarInteracciones,
  resumir,
  type ResumenCliente,
  gastoPeriodo,
} from "./selectores";

const CLAVE = "il-mercato-demo";
/** El reloj de la demo avanza en tiempo real desde "hoy 14:05", hasta 6 horas. */
const MAX_AVANCE = 6 * 3600_000;

type Estado = DemoState & { creadoEn: number };

interface Demo {
  /** Lo que se ve con la sede elegida arriba del menú (o todo el grupo) */
  estado: Estado;
  /** Todo el grupo, sin filtrar por sede: para abrir un registro por su id */
  todo: Estado;
  listo: boolean;
  reloj: number;
  /** Resumen de cada cliente de la sede elegida (para listas y conteos) */
  resumenes: Map<string, ResumenCliente>;
  /** Resumen de todos los clientes del grupo: para abrir uno por su id */
  resumenesTodos: Map<string, ResumenCliente>;
  setRol: (r: Rol) => void;
  setSede: (s: Alcance) => void;
  /** Elige un restaurante; Clientes de hoy deja de ver todos */
  setUnidad: (u: UnidadId) => void;
  /** Clientes de hoy muestra todos los restaurantes (así abre la app) */
  verTodos: boolean;
  setVerTodos: (v: boolean) => void;
  crearCliente: (
    nombre: string,
    telefono: string,
    origen?: Cliente["origen"],
  ) => Cliente;
  /** Registra lo que el equipo hizo hoy con un cliente que viene; con aviso, a quién y por dónde */
  accionar: (
    clienteId: string,
    texto: string,
    aviso?: { para: string; canales: CanalAviso[] },
  ) => void;
  /** Por dónde le llegan los avisos a alguien del equipo */
  setCanalesAviso: (nombre: string, canales: CanalAviso[]) => void;
  /** Envía (simulado) un seguimiento a un grupo de clientes de ayer; clave = "unidad:grupo" */
  enviarSeguimiento: (
    clave: string,
    clienteIds: string[],
    detalle: string,
  ) => void;
  moverCotizacion: (id: string, etapa?: Etapa, nota?: string) => void;
  /** Marca o desmarca un pendiente interno o del cliente */
  tareaEvento: (id: string, tarea: TareaEventoId, hecha: boolean) => void;
  /** Registra un pago después del anticipo */
  pagoEvento: (id: string, monto: number, nota: string) => void;
  /** Mensaje (simulado) al cliente del evento; con enPerfil queda en su historial */
  mensajeEvento: (
    id: string,
    clave: string,
    detalle: string,
    enPerfil?: boolean,
  ) => void;
  /** Guarda la fecha del evento como fecha especial del cliente */
  guardarFechaEspecial: (
    clienteId: string,
    tipo: "aniversario" | "cumpleanos",
    ms: number,
  ) => void;
  perderCotizacion: (id: string, motivo: string) => void;
  crearCotizacion: (
    q: Omit<
      Cotizacion,
      "id" | "folio" | "historial" | "etapaDesde" | "creada" | "etapa"
    >,
  ) => Cotizacion;
  decidirRequisicion: (
    id: string,
    decision: "surtir" | "autorizar" | "parcial" | "posponer" | "rechazar",
    restante?: number,
  ) => void;
  crearRequisicion: (
    q: Omit<Requisicion, "id" | "folio" | "fecha" | "estado">,
  ) => Requisicion;
  surtirRequisicion: (id: string) => void;
  /** Corrige o completa los datos de un cliente */
  actualizarCliente: (id: string, cambios: Partial<Cliente>) => void;
  actualizarEmpresa: (id: string, cambios: Partial<Empresa>) => void;
  /** Da de alta un cliente empresarial; su contacto queda con la etiqueta Empresa */
  crearEmpresa: (e: Omit<Empresa, "id" | "desde">) => Empresa;
  /** Guarda un borrador y devuelve su id; con reemplaza, sustituye a otro */
  guardarBorrador: (
    b: Omit<Borrador, "id" | "creado">,
    reemplaza?: string,
  ) => string;
  borrarBorrador: (id: string) => void;
  /** Crea o reemplaza una plantilla de correo o de WhatsApp */
  guardarPlantilla: (p: Plantilla) => void;
  borrarPlantilla: (id: string) => void;
  /** Respuesta (simulada) de Meta a una plantilla de WhatsApp en revisión */
  responderMeta: (id: string, aprobada: boolean, motivo?: string) => void;
  /** Pone o quita una etiqueta a varios clientes; si es nueva, la agrega al catálogo */
  etiquetar: (clienteIds: string[], etiqueta: string, poner: boolean) => void;
  crearEtiqueta: (nombre: string, descripcion: string) => void;
  /** Cambia nombre o descripción; el nombre nuevo se actualiza en cada cliente */
  editarEtiqueta: (
    anterior: string,
    nombre: string,
    descripcion: string,
  ) => void;
  /** Quita la etiqueta del catálogo y de todos los clientes */
  borrarEtiqueta: (nombre: string) => void;
  /** Manda una campaña (en la demo no sale nada) y devuelve su id */
  enviarCampana: (
    c: Omit<CampanaEnviada, "id" | "enviada">,
    borradorId?: string,
  ) => string;
  /** Reporta una falla y devuelve la orden creada */
  crearOrden: (
    o: Pick<
      OrdenTrabajo,
      | "unidad"
      | "equipoId"
      | "area"
      | "titulo"
      | "descripcion"
      | "prioridad"
      | "detieneServicio"
      | "reporto"
    >,
  ) => OrdenTrabajo;
  /** Cambia una orden y deja constancia en su historial */
  actualizarOrden: (
    id: string,
    cambios: Partial<OrdenTrabajo>,
    texto: string,
    nota?: string,
  ) => void;
  /** Registra que una tarea preventiva se hizo hoy */
  hacerPreventivo: (id: string) => void;
  // ─── Meta: anuncios en Facebook e Instagram (simulado) ───
  /** Conecta la cuenta de Meta Business y lee los anuncios que ya tenía */
  conectarMeta: (c: Omit<CuentaMeta, "conectada">) => void;
  /** Quita la conexión y los públicos; los anuncios quedan en el historial */
  desconectarMeta: () => void;
  /** Cambia quién opera los anuncios */
  actualizarCuentaMeta: (cambios: Partial<CuentaMeta>) => void;
  /** Manda una lista a Meta como público; a los 3 s queda lista */
  mandarListaAMeta: (listaId: string) => void;
  quitarListaDeMeta: (listaId: string) => void;
  /** Publica un anuncio (en la demo no sale nada) y devuelve su id */
  publicarAnuncio: (
    a: Omit<AnuncioMeta, "id" | "publicado" | "origen">,
  ) => string;
  // ─── fin Meta ───
  cargarOpenTable: () => void;
  // ── Unidades sin OpenTable ──
  /** Registra a un cliente por el call center o con el QR de la mesa */
  registrarCliente: (d: RegistroCliente) => Cliente;
  /** La hostess marca si llegó una reserva de hoy (o lo deshace) */
  llegadaReserva: (id: string, estado: ReservaHoy["estado"]) => void;
  // ─── Google Calendar (simulado) ───
  /** Conecta la cuenta de Google del grupo y sube los eventos */
  conectarCalendario: (cuenta: string) => void;
  desconectarCalendario: () => void;
  /** Un calendario por lugar o uno por coordinador; vuelve a acomodar los eventos */
  modoCalendario: (modo: ModoCalendario) => void;
  /** "Sincronizar ahora": deja todo al día */
  sincronizarCalendario: () => void;
  /** Agrega o quita un correo con permiso de solo ver */
  compartirCalendario: (
    calendario: string,
    correo: string,
    poner: boolean,
  ) => void;
  reiniciar: () => void;
  // ── Cotizaciones: catálogo de menús y platillos, versiones, facturas y WhatsApp
  /** Crea o reemplaza un platillo del catálogo */
  guardarPlatillo: (p: Platillo) => void;
  /** Lo quita del catálogo y de sus menús; las cotizaciones hechas lo conservan */
  borrarPlatillo: (id: string) => void;
  /** Crea o reemplaza un menú del catálogo */
  guardarMenu: (m: MenuCatalogo) => void;
  borrarMenu: (id: string) => void;
  /** Guarda los cambios como versión nueva; el anticipo ya pagado no cambia */
  editarCotizacion: (id: string, datos: DatosCotizacion, nota: string) => void;
  /** Marca la opción de menú que eligió el cliente; el total pasa a ser el de esa */
  elegirMenu: (id: string, opcion: number) => void;
  /** Registra la factura de un pago, o la quita con null */
  facturarPago: (id: string, clave: string, factura: Factura | null) => void;
  /** Manda (simulado) la cotización por WhatsApp y devuelve el id del envío */
  enviarCotizacion: (
    id: string,
    via: EnvioCotizacion["via"],
    mensaje: string,
  ) => string;
}

/** Lo que se captura de un cliente en una unidad sin OpenTable. */
export interface RegistroCliente {
  unidad: UnidadId;
  /** Por teléfono al call center, con el QR de la mesa o con la hostess al llegar */
  via: "llamada" | "qr" | "recepcion";
  /** Cliente que ya existe, elegido por nombre (sin teléfono no se puede buscar) */
  clienteId?: string;
  nombre: string;
  telefono: string;
  personas: number;
  /** Hora de la reserva por teléfono; con el QR es la hora en que se registra */
  hora?: number;
  ocasion: Ocasion;
  /** Aceptó el aviso de privacidad y recibir mensajes por WhatsApp */
  acepta: boolean;
  correo?: string;
  cumpleanos?: FechaDelAnio;
}

const Ctx = createContext<Demo | null>(null);

const soloDigitos = (s: string) => s.replace(/\D/g, "");
const vacio = (): ControlEvento => ({
  coordinador: "Sin asignar",
  tareas: {},
  pagos: [],
  mensajes: {},
});

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>(() => ({
    ...estadoInicial(),
    creadoEn: 0,
  }));
  const [listo, setListo] = useState(false);
  // No se guarda: la app siempre abre con todos los restaurantes.
  const [verTodos, setVerTodos] = useState(true);
  const [ahoraReal, setAhoraReal] = useState<number | null>(null);
  const relojRef = useRef(AHORA);

  // Cargar lo guardado en este navegador.
  useEffect(() => {
    let guardado: Estado | null = null;
    try {
      const raw = localStorage.getItem(CLAVE);
      if (raw) {
        const x = JSON.parse(raw) as Estado;
        // Solo se usa si es de esta versión y trae todas las partes de los datos actuales.
        const completo = Object.keys(estadoInicial()).every((k) => k in x);
        if (x.version === VERSION_DATOS && completo) guardado = x;
      }
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hidratar desde localStorage solo puede pasar en el navegador
    setEstado((e) => guardado ?? { ...e, creadoEn: Date.now() });
    setAhoraReal(Date.now());
    setListo(true);
    const t = setInterval(() => setAhoraReal(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!listo) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {}
  }, [estado, listo]);

  const reloj =
    ahoraReal == null || !estado.creadoEn
      ? AHORA
      : AHORA + Math.min(Math.max(0, ahoraReal - estado.creadoEn), MAX_AVANCE);
  useEffect(() => {
    relojRef.current = reloj;
  }, [reloj]);

  // ─── Meta: una lista mandada como público termina de sincronizar a los 3 s (simulado) ───
  const metaPendientes = estado.meta.publicos
    .filter((p) => !p.listo)
    .map((p) => p.lista)
    .join("|");
  useEffect(() => {
    if (!metaPendientes) return;
    const t = setTimeout(
      () =>
        setEstado((e) => ({
          ...e,
          meta: {
            ...e.meta,
            publicos: e.meta.publicos.map((p) =>
              p.listo
                ? p
                : { ...p, listo: true, actualizado: relojRef.current },
            ),
          },
        })),
      3000,
    );
    return () => clearTimeout(t);
  }, [metaPendientes]);
  const ahora = () => {
    // Al actuar, usar la hora exacta para que los minutos de espera sean precisos.
    if (!estado.creadoEn) return relojRef.current;
    return (
      AHORA + Math.min(Math.max(0, Date.now() - estado.creadoEn), MAX_AVANCE)
    );
  };

  const resumenes = useMemo(() => {
    const idx = indexarInteracciones(estado.interacciones);
    return new Map(
      estado.clientes.map((c) => [c.id, resumir(c, idx.get(c.id) ?? [])]),
    );
  }, [estado.clientes, estado.interacciones]);

  // Solo quien tiene teléfono: hay clientes dados de alta nada más con su nombre.
  const porTel = useMemo(
    () =>
      new Map(
        estado.clientes.filter((c) => c.telefono).map((c) => [c.telefono, c]),
      ),
    [estado.clientes],
  );

  const set = setEstado;

  const vista = useMemo(() => filtrarPorSede(estado) as Estado, [estado]);
  const resumenesVista = useMemo(
    () =>
      vista === estado
        ? resumenes
        : new Map(
            vista.clientes.flatMap((c) => {
              const r = resumenes.get(c.id);
              return r ? [[c.id, r] as const] : [];
            }),
          ),
    [vista, estado, resumenes],
  );

  const demo: Demo = {
    estado: vista,
    todo: estado,
    listo,
    reloj,
    resumenes: resumenesVista,
    resumenesTodos: resumenes,
    setRol: (rol) => set((e) => ({ ...e, rol })),
    setSede: (sede) => set((e) => ({ ...e, sede })),
    setUnidad: (unidad) => {
      setVerTodos(false);
      set((e) => ({ ...e, unidad }));
    },
    verTodos,
    setVerTodos,

    crearCliente: (nombre, tel, origen = "silveri") => {
      const digitos = soloDigitos(tel);
      const existente = digitos ? porTel.get(digitos) : undefined;
      if (existente) return existente;
      const t = ahora();
      const c: Cliente = {
        id: `c-n${Date.now().toString(36)}`,
        nombre: nombre.trim(),
        telefono: soloDigitos(tel),
        origen,
        creado: t,
        consentimiento: {
          whatsapp: false,
          correo: false,
          fecha: null,
          lugar: null,
        },
      };
      set((e) => ({ ...e, clientes: [c, ...e.clientes] }));
      return c;
    },

    accionar: (clienteId, texto, aviso) =>
      set((e) => ({
        ...e,
        acciones: {
          ...e.acciones,
          [clienteId]: { texto, en: ahora(), ...aviso },
        },
      })),
    setCanalesAviso: (nombre, canales) =>
      set((e) => ({
        ...e,
        avisosEquipo: { ...e.avisosEquipo, [nombre]: canales },
      })),
    enviarSeguimiento: (clave, clienteIds, detalle) =>
      set((e) => {
        const t = ahora();
        const unidad = clave.split(":")[0] as UnidadId;
        return {
          ...e,
          seguimientos: {
            ...e.seguimientos,
            [clave]: { en: t, enviados: clienteIds.length },
          },
          interacciones: [
            ...clienteIds.map((clienteId) => ({
              id: `is-${clave}-${clienteId}`,
              clienteId,
              fecha: t,
              tipo: "seguimiento" as const,
              unidad,
              canal: "whatsapp" as const,
              detalle,
            })),
            ...e.interacciones,
          ],
        };
      }),

    moverCotizacion: (id, etapa, nota) =>
      set((e) => ({
        ...e,
        cotizaciones: e.cotizaciones.map((q) => {
          if (q.id !== id) return q;
          const destino = etapa ?? siguienteEtapa(q.etapa);
          if (!destino) return q;
          const t = ahora();
          return {
            ...q,
            etapa: destino,
            etapaDesde: t,
            historial: [...q.historial, { etapa: destino, fecha: t, nota }],
          };
        }),
      })),
    tareaEvento: (id, tarea, hecha) =>
      set((e) => {
        const c = e.eventos[id] ?? vacio();
        const tareas = { ...c.tareas };
        if (hecha) tareas[tarea] = ahora();
        else delete tareas[tarea];
        return { ...e, eventos: { ...e.eventos, [id]: { ...c, tareas } } };
      }),
    pagoEvento: (id, monto, nota) =>
      set((e) => {
        const c = e.eventos[id] ?? vacio();
        const t = ahora();
        const nuevo = { ...c, pagos: [...c.pagos, { fecha: t, monto, nota }] };
        // Con el saldo cubierto la venta se cierra: la cotización queda liquidada.
        const cotizaciones = e.cotizaciones.map((q) =>
          q.id !== id || q.etapa !== "anticipo" || pagosDe(q, nuevo).saldo > 0
            ? q
            : {
                ...q,
                etapa: "liquidada" as const,
                etapaDesde: t,
                historial: [
                  ...q.historial,
                  { etapa: "liquidada" as const, fecha: t, nota },
                ],
              },
        );
        return {
          ...e,
          cotizaciones,
          eventos: { ...e.eventos, [id]: nuevo },
        };
      }),
    mensajeEvento: (id, clave, detalle, enPerfil = true) =>
      set((e) => {
        const q = e.cotizaciones.find((x) => x.id === id);
        if (!q) return e;
        const c = e.eventos[id] ?? vacio();
        const t = ahora();
        return {
          ...e,
          eventos: {
            ...e.eventos,
            [id]: { ...c, mensajes: { ...c.mensajes, [clave]: t } },
          },
          interacciones: enPerfil
            ? [
                {
                  id: `ie-${id}-${clave}-${t}`,
                  clienteId: q.clienteId,
                  fecha: t,
                  tipo: "seguimiento",
                  unidad: q.unidad,
                  canal: "whatsapp",
                  detalle,
                  cotizacionId: q.id,
                },
                ...e.interacciones,
              ]
            : e.interacciones,
        };
      }),
    guardarFechaEspecial: (clienteId, tipo, ms) =>
      set((e) => {
        const p = partes(ms);
        return {
          ...e,
          clientes: e.clientes.map((c) =>
            c.id === clienteId
              ? {
                  ...c,
                  [tipo]: {
                    mes: p.mes,
                    dia: p.dia,
                    ...(tipo === "aniversario" ? { anio: p.anio } : {}),
                  },
                }
              : c,
          ),
        };
      }),
    perderCotizacion: (id, motivo) =>
      set((e) => ({
        ...e,
        cotizaciones: e.cotizaciones.map((q) => {
          if (q.id !== id) return q;
          const t = ahora();
          return {
            ...q,
            etapa: "perdida",
            perdidaEn: q.etapa,
            motivoPerdida: motivo,
            etapaDesde: t,
            historial: [
              ...q.historial,
              { etapa: "perdida", fecha: t, nota: motivo },
            ],
          };
        }),
      })),
    crearCotizacion: (datos) => {
      const t = ahora();
      const max = estado.cotizaciones.reduce(
        (m, q) => Math.max(m, Number(q.folio.split("-")[1]) || 0),
        0,
      );
      const folio = `${organiza(datos.lugar) === "silveri" ? "SIL" : "IM"}-${String(max + 1).padStart(3, "0")}`;
      // Una posada o comida de empresa pedida por su contacto queda ligada a la empresa.
      const empresa =
        datos.tipo === "empresa" || datos.tipo === "posada"
          ? estado.empresas.find((x) => x.contactoId === datos.clienteId)
          : undefined;
      const q: Cotizacion = {
        ...datos,
        ...(empresa ? { empresaId: empresa.id } : {}),
        id: `q-${max + 1}`,
        folio,
        etapa: "solicitada",
        etapaDesde: t,
        creada: t,
        historial: [
          { etapa: "solicitada", fecha: t, nota: "Creada desde la plataforma" },
        ],
      };
      set((e) => ({
        ...e,
        cotizaciones: [q, ...e.cotizaciones],
        interacciones: [
          {
            id: `iq-${q.id}`,
            clienteId: q.clienteId,
            fecha: t,
            tipo: "cotizacion",
            unidad: q.unidad,
            canal: "silveri",
            detalle: `${q.titulo}, ${q.invitados} invitados.`,
            cotizacionId: q.id,
          },
          ...e.interacciones,
        ],
      }));
      return q;
    },

    decidirRequisicion: (id, decision, restante = 0) =>
      set((e) => ({
        ...e,
        requisiciones: e.requisiciones.map((q) => {
          if (q.id !== id) return q;
          switch (decision) {
            case "surtir":
              return {
                ...q,
                estado: "surtida",
                decision: "Cabía en el presupuesto",
              };
            case "autorizar":
              return {
                ...q,
                estado: "autorizada",
                decision: "Se autorizó el excedente",
              };
            case "parcial":
              return {
                ...q,
                estado: "parcial",
                montoAutorizado: Math.max(0, restante),
                decision: "Se surte solo lo que cabe",
              };
            case "posponer":
              return {
                ...q,
                estado: "pospuesta",
                decision: "Pasa al siguiente periodo",
              };
            case "rechazar":
              return { ...q, estado: "rechazada", decision: "Rechazada" };
          }
        }),
      })),

    crearRequisicion: (datos) => {
      const max = estado.requisiciones.reduce(
        (m, q) => Math.max(m, Number(q.folio.split("-")[1]) || 0),
        0,
      );
      const folio = `PED-${String(max + 1).padStart(4, "0")}`;
      // Si cabe en lo que le queda, el almacén lo surte; si no, pide autorización.
      const g = gastoPeriodo(estado).find((x) => x.unidad === datos.unidad);
      const monto = datos.articulos.reduce(
        (s, a) => s + a.cantidad * a.precio,
        0,
      );
      const q: Requisicion = {
        ...datos,
        id: folio.toLowerCase(),
        folio,
        fecha: ahora(),
        estado: g && monto > g.restante ? "excede" : "pendiente",
      };
      set((e) => ({ ...e, requisiciones: [q, ...e.requisiciones] }));
      return q;
    },
    actualizarCliente: (id, cambios) =>
      set((e) => ({
        ...e,
        clientes: e.clientes.map((c) =>
          c.id === id ? { ...c, ...cambios, id } : c,
        ),
      })),
    actualizarEmpresa: (id, cambios) =>
      set((e) => ({
        ...e,
        empresas: e.empresas.map((x) =>
          x.id === id ? { ...x, ...cambios, id } : x,
        ),
      })),
    crearEmpresa: (datos) => {
      const id = `e-${Date.now().toString(36)}`;
      const empresa: Empresa = { ...datos, id, desde: ahora() };
      set((e) => ({
        ...e,
        empresas: [empresa, ...e.empresas],
        clientes: e.clientes.map((c) =>
          c.id === datos.contactoId && !c.etiquetas?.includes("Empresa")
            ? { ...c, etiquetas: [...(c.etiquetas ?? []), "Empresa"] }
            : c,
        ),
      }));
      return empresa;
    },
    surtirRequisicion: (id) =>
      set((e) => ({
        ...e,
        requisiciones: e.requisiciones.map((q) =>
          q.id === id && q.estado === "pendiente"
            ? { ...q, estado: "surtida", decision: "Surtido por el almacén" }
            : q,
        ),
      })),
    crearOrden: (o) => {
      const t = ahora();
      const max = estado.ordenes.reduce(
        (m, x) => Math.max(m, Number(x.folio.split("-")[1]) || 0),
        0,
      );
      const orden: OrdenTrabajo = {
        ...o,
        id: `ot-${max + 1}`,
        folio: `OT-${String(max + 1).padStart(4, "0")}`,
        creada: t,
        estado: "nueva",
        cotizaciones: [],
        historial: [{ fecha: t, texto: "Creada desde la plataforma" }],
      };
      set((e) => ({ ...e, ordenes: [orden, ...e.ordenes] }));
      return orden;
    },
    actualizarOrden: (id, cambios, texto, nota) =>
      set((e) => {
        const t = ahora();
        return {
          ...e,
          ordenes: e.ordenes.map((x) =>
            x.id === id
              ? {
                  ...x,
                  ...cambios,
                  historial: [...x.historial, { fecha: t, texto, nota }],
                }
              : x,
          ),
        };
      }),
    hacerPreventivo: (id) =>
      set((e) => ({
        ...e,
        preventivos: e.preventivos.map((p) =>
          p.id === id ? { ...p, ultimo: ahora() } : p,
        ),
      })),
    enviarCampana: (c, borradorId) => {
      const t = ahora();
      const id = `cmp-${Date.now().toString(36)}`;
      set((e) => ({
        ...e,
        campanas: [{ ...c, id, enviada: t }, ...e.campanas],
        borradores: e.borradores.filter((b) => b.id !== borradorId),
        interacciones: [
          ...c.clienteIds.map((clienteId) => ({
            id: `im-${id}-${clienteId}`,
            clienteId,
            fecha: t,
            tipo: "seguimiento" as const,
            unidad: e.unidad,
            canal: c.canal,
            detalle: `Campaña «${c.nombre}».`,
          })),
          ...e.interacciones,
        ],
      }));
      return id;
    },
    etiquetar: (clienteIds, etiqueta, poner) =>
      set((e) => {
        const ids = new Set(clienteIds);
        const nombre = etiqueta.trim();
        return {
          ...e,
          etiquetas:
            poner && !e.etiquetas.some((x) => x.nombre === nombre)
              ? [...e.etiquetas, { nombre, descripcion: "" }]
              : e.etiquetas,
          clientes: e.clientes.map((c) => {
            if (!ids.has(c.id)) return c;
            const actuales = c.etiquetas ?? [];
            const nuevas = poner
              ? actuales.includes(nombre)
                ? actuales
                : [...actuales, nombre]
              : actuales.filter((x) => x !== nombre);
            return { ...c, etiquetas: nuevas };
          }),
        };
      }),
    crearEtiqueta: (nombre, descripcion) =>
      set((e) =>
        e.etiquetas.some((x) => x.nombre === nombre.trim())
          ? e
          : {
              ...e,
              etiquetas: [
                ...e.etiquetas,
                { nombre: nombre.trim(), descripcion: descripcion.trim() },
              ],
            },
      ),
    editarEtiqueta: (anterior, nombre, descripcion) =>
      set((e) => ({
        ...e,
        etiquetas: e.etiquetas.map((x) =>
          x.nombre === anterior
            ? { nombre: nombre.trim(), descripcion: descripcion.trim() }
            : x,
        ),
        clientes:
          anterior === nombre.trim()
            ? e.clientes
            : e.clientes.map((c) =>
                c.etiquetas?.includes(anterior)
                  ? {
                      ...c,
                      etiquetas: c.etiquetas.map((x) =>
                        x === anterior ? nombre.trim() : x,
                      ),
                    }
                  : c,
              ),
      })),
    borrarEtiqueta: (nombre) =>
      set((e) => ({
        ...e,
        etiquetas: e.etiquetas.filter((x) => x.nombre !== nombre),
        clientes: e.clientes.map((c) =>
          c.etiquetas?.includes(nombre)
            ? { ...c, etiquetas: c.etiquetas.filter((x) => x !== nombre) }
            : c,
        ),
      })),
    guardarBorrador: (b, reemplaza) => {
      const id = `b-${Date.now().toString(36)}`;
      set((e) => ({
        ...e,
        borradores: [
          { ...b, id, creado: ahora() },
          ...e.borradores.filter((x) => x.id !== reemplaza),
        ],
      }));
      return id;
    },
    guardarPlantilla: (p) =>
      set((e) => ({
        ...e,
        plantillas: [
          { ...p, actualizada: ahora() },
          ...e.plantillas.filter((x) => x.id !== p.id),
        ],
      })),
    borrarPlantilla: (id) =>
      set((e) => ({
        ...e,
        plantillas: e.plantillas.filter((x) => x.id !== id),
      })),
    responderMeta: (id, aprobada, motivo) =>
      set((e) => ({
        ...e,
        plantillas: e.plantillas.map((p) =>
          p.id !== id || p.canal !== "whatsapp"
            ? p
            : {
                ...p,
                estado: aprobada ? "aprobada" : "rechazada",
                motivoRechazo: aprobada ? undefined : motivo,
              },
        ),
      })),
    borrarBorrador: (id) =>
      set((e) => ({
        ...e,
        borradores: e.borradores.filter((x) => x.id !== id),
      })),
    // ─── Meta: anuncios en Facebook e Instagram (simulado) ───
    conectarMeta: (c) =>
      set((e) => {
        const ya = new Set(e.meta.anuncios.map((a) => a.id));
        return {
          ...e,
          meta: {
            ...e.meta,
            cuenta: { ...c, conectada: ahora() },
            anuncios: [
              ...e.meta.anuncios,
              ...anunciosDeLaCuenta().filter((a) => !ya.has(a.id)),
            ],
          },
        };
      }),
    desconectarMeta: () =>
      set((e) => ({ ...e, meta: { ...e.meta, cuenta: null, publicos: [] } })),
    actualizarCuentaMeta: (cambios) =>
      set((e) =>
        e.meta.cuenta
          ? {
              ...e,
              meta: { ...e.meta, cuenta: { ...e.meta.cuenta, ...cambios } },
            }
          : e,
      ),
    mandarListaAMeta: (listaId) =>
      set((e) => {
        if (e.meta.publicos.some((p) => p.lista === listaId)) return e;
        const t = ahora();
        const nuevo = {
          lista: listaId,
          tasa: tasaMeta(listaId),
          creado: t,
          listo: false,
          actualizado: t,
        };
        return {
          ...e,
          meta: { ...e.meta, publicos: [nuevo, ...e.meta.publicos] },
        };
      }),
    quitarListaDeMeta: (listaId) =>
      set((e) => ({
        ...e,
        meta: {
          ...e.meta,
          publicos: e.meta.publicos.filter((p) => p.lista !== listaId),
        },
      })),
    publicarAnuncio: (a) => {
      const id = `ad-${Date.now().toString(36)}`;
      const t = ahora();
      set((e) => ({
        ...e,
        meta: {
          ...e.meta,
          anuncios: [
            { ...a, id, publicado: t, origen: "plataforma" },
            ...e.meta.anuncios,
          ],
        },
      }));
      return id;
    },
    // ─── fin Meta ───
    cargarOpenTable: () => set((e) => ({ ...e, openTableCargado: true })),

    // ── Unidades sin OpenTable ──
    registrarCliente: (d) => {
      const t = ahora();
      const tel = soloDigitos(d.telefono);
      // Un cliente elegido por nombre, o el que tiene ese teléfono.
      const existente = d.clienteId
        ? estado.clientes.find((c) => c.id === d.clienteId)
        : tel
          ? estado.clientes.find((c) => c.telefono === tel)
          : undefined;
      // Sin teléfono no se le pueden mandar mensajes por WhatsApp.
      const acepta = d.acepta && !!(tel || existente?.telefono);
      const lugar =
        d.via === "llamada"
          ? "Call center"
          : d.via === "recepcion"
            ? "Recepción"
            : "QR de la mesa";
      const cliente: Cliente = existente
        ? {
            ...existente,
            telefono: existente.telefono || tel,
            correo: existente.correo ?? d.correo,
            cumpleanos: existente.cumpleanos ?? d.cumpleanos,
            consentimiento: acepta
              ? { ...existente.consentimiento, whatsapp: true, fecha: t, lugar }
              : existente.consentimiento,
          }
        : {
            id: `c-n${Date.now().toString(36)}`,
            nombre: d.nombre.trim() || "Sin nombre",
            telefono: tel,
            correo: d.correo || undefined,
            cumpleanos: d.cumpleanos,
            origen: d.via,
            creado: t,
            consentimiento: acepta
              ? { whatsapp: true, correo: !!d.correo, fecha: t, lugar }
              : { whatsapp: false, correo: false, fecha: null, lugar: null },
          };
      const hora = d.hora ?? t;
      set((e) => ({
        ...e,
        clientes: existente
          ? e.clientes.map((c) => (c.id === cliente.id ? cliente : c))
          : [cliente, ...e.clientes],
        reservas:
          d.via === "llamada"
            ? [
                ...e.reservas,
                {
                  id: `r-n${t.toString(36)}`,
                  unidad: d.unidad,
                  clienteId: cliente.id,
                  hora,
                  personas: d.personas,
                  origen: "Call center" as const,
                  estado:
                    hora <= t ? ("llego" as const) : ("confirmada" as const),
                  ocasion: d.ocasion,
                },
              ].sort((a, b) => a.hora - b.hora)
            : e.reservas,
        espera:
          d.via !== "llamada"
            ? [
                ...e.espera,
                {
                  id: `w-n${t.toString(36)}`,
                  unidad: d.unidad,
                  clienteId: cliente.id,
                  nombre: cliente.nombre,
                  telefono: cliente.telefono,
                  personas: d.personas,
                  ocasion: d.ocasion,
                  llegada: t,
                  estimado: 0,
                  estado: "sentado" as const,
                  sentadoEn: t,
                  consentimiento: cliente.consentimiento.whatsapp,
                  via: d.via === "recepcion" ? "recepcion" : "qr",
                },
              ]
            : e.espera,
        interacciones: [
          {
            id: `in-${t.toString(36)}`,
            clienteId: cliente.id,
            fecha: hora,
            tipo:
              d.via === "llamada"
                ? ("reserva" as const)
                : ("sin-reserva" as const),
            unidad: d.unidad,
            canal: d.via,
            personas: d.personas,
            ocasion: d.ocasion === "ninguna" ? undefined : d.ocasion,
            detalle:
              d.via === "llamada"
                ? "Reservó por el call center; quedó en la plataforma."
                : d.via === "recepcion"
                  ? "Llegó sin reservar; la hostess lo registró al recibirlo."
                  : "Llegó sin reservar y dejó sus datos con el QR de la mesa.",
          },
          ...e.interacciones,
        ],
      }));
      return cliente;
    },
    llegadaReserva: (id, nuevo) =>
      set((e) => {
        const rv = e.reservas.find((x) => x.id === id);
        if (!rv) return e;
        // La visita (o la falta) queda en el perfil; «confirmada» la quita.
        const clave = `ir-${id}`;
        const sinOpenTable = !UNIDAD[rv.unidad].openTable;
        const visita: Interaccion | null =
          nuevo === "confirmada"
            ? null
            : {
                id: clave,
                clienteId: rv.clienteId,
                fecha: rv.hora,
                tipo: nuevo === "llego" ? "reserva" : "no-llego",
                unidad: rv.unidad,
                canal: sinOpenTable ? "llamada" : "opentable",
                personas: rv.personas,
                ocasion: rv.ocasion === "ninguna" ? undefined : rv.ocasion,
                detalle:
                  nuevo === "llego"
                    ? "Llegó a su reservación; la hostess lo recibió."
                    : "No se presentó a su reservación.",
              };
        const resto = e.interacciones.filter((i) => i.id !== clave);
        return {
          ...e,
          reservas: e.reservas.map((x) =>
            x.id === id ? { ...x, estado: nuevo } : x,
          ),
          interacciones: visita ? [visita, ...resto] : resto,
        };
      }),
    // ─── Google Calendar (simulado) ───
    conectarCalendario: (cuenta) =>
      set((e) => {
        const t = ahora();
        return {
          ...e,
          googleCalendar: {
            ...e.googleCalendar,
            cuenta,
            conectadoEn: t,
            ultimaSync: t,
          },
        };
      }),
    desconectarCalendario: () =>
      set((e) => ({
        ...e,
        googleCalendar: {
          ...e.googleCalendar,
          cuenta: null,
          conectadoEn: null,
          ultimaSync: null,
        },
      })),
    modoCalendario: (modo) =>
      set((e) => ({
        ...e,
        googleCalendar: {
          ...e.googleCalendar,
          modo,
          ultimaSync: e.googleCalendar.cuenta
            ? ahora()
            : e.googleCalendar.ultimaSync,
        },
      })),
    sincronizarCalendario: () =>
      set((e) => ({
        ...e,
        googleCalendar: { ...e.googleCalendar, ultimaSync: ahora() },
      })),
    compartirCalendario: (calendario, correo, poner) =>
      set((e) => {
        const g = e.googleCalendar;
        const limpio = correo.trim().toLowerCase();
        const lista = (g.compartir[calendario] ?? []).filter(
          (x) => x !== limpio,
        );
        return {
          ...e,
          googleCalendar: {
            ...g,
            compartir: {
              ...g.compartir,
              [calendario]: poner ? [...lista, limpio] : lista,
            },
          },
        };
      }),
    // ── Cotizaciones: catálogo de menús y platillos, versiones, facturas y WhatsApp
    guardarPlatillo: (p) =>
      set((e) => ({
        ...e,
        catalogo: {
          ...e.catalogo,
          platillos: e.catalogo.platillos.some((x) => x.id === p.id)
            ? e.catalogo.platillos.map((x) => (x.id === p.id ? p : x))
            : [...e.catalogo.platillos, p],
        },
      })),
    borrarPlatillo: (id) =>
      set((e) => ({
        ...e,
        catalogo: {
          platillos: e.catalogo.platillos.filter((x) => x.id !== id),
          menus: e.catalogo.menus.map((m) => ({
            ...m,
            tiempos: m.tiempos.map((t) => ({
              ...t,
              platilloIds: t.platilloIds.filter((x) => x !== id),
            })),
          })),
        },
      })),
    guardarMenu: (m) =>
      set((e) => ({
        ...e,
        catalogo: {
          ...e.catalogo,
          menus: e.catalogo.menus.some((x) => x.id === m.id)
            ? e.catalogo.menus.map((x) => (x.id === m.id ? m : x))
            : [...e.catalogo.menus, m],
        },
      })),
    borrarMenu: (id) =>
      set((e) => ({
        ...e,
        catalogo: {
          ...e.catalogo,
          menus: e.catalogo.menus.filter((x) => x.id !== id),
        },
      })),
    editarCotizacion: (id, datos, nota) =>
      set((e) => ({
        ...e,
        cotizaciones: e.cotizaciones.map((q) => {
          if (q.id !== id) return q;
          const t = ahora();
          const previas = versionesDe(q);
          const n = previas[previas.length - 1].n + 1;
          const conAnticipo = q.historial.some((h) => h.etapa === "anticipo");
          let nueva: Cotizacion = {
            ...q,
            ...datos,
            versiones: [...previas, { n, fecha: t, nota, datos }],
            anticipoPagado: conAnticipo
              ? (q.anticipoPagado ??
                totales(q.conceptos, q.anticipoPct).anticipo)
              : undefined,
          };
          // Si estaba liquidada y el total subió, vuelve a quedar con saldo;
          // si bajó y ya cubrió todo, queda liquidada.
          const saldo = pagosDe(nueva, e.eventos[id] ?? vacio()).saldo;
          if (q.etapa === "anticipo" && saldo <= 0)
            nueva = {
              ...nueva,
              etapa: "liquidada",
              etapaDesde: t,
              historial: [
                ...nueva.historial,
                {
                  etapa: "liquidada",
                  fecha: t,
                  nota: `Con la versión ${n} ya quedó pagada`,
                },
              ],
            };
          if (q.etapa === "liquidada" && saldo > 0)
            nueva = {
              ...nueva,
              etapa: "anticipo",
              etapaDesde: t,
              historial: [
                ...nueva.historial,
                {
                  etapa: "anticipo",
                  fecha: t,
                  nota: `La versión ${n} dejó saldo por pagar`,
                },
              ],
            };
          return nueva;
        }),
      })),
    elegirMenu: (id, opcion) =>
      set((e) => ({
        ...e,
        cotizaciones: e.cotizaciones.map((q) => {
          const ops = q.id === id ? opcionesDe(q) : [];
          if (!ops[opcion]) return q;
          const conAnticipo = q.historial.some((h) => h.etapa === "anticipo");
          return {
            ...q,
            menus: ops,
            menuElegido: opcion,
            paquete: ops[opcion].nombre,
            conceptos: conceptosConOpcion(q, ops[opcion]),
            anticipoPagado: conAnticipo
              ? (q.anticipoPagado ??
                totales(q.conceptos, q.anticipoPct).anticipo)
              : undefined,
          };
        }),
      })),
    facturarPago: (id, clave, factura) =>
      set((e) => ({
        ...e,
        cotizaciones: e.cotizaciones.map((q) => {
          if (q.id !== id) return q;
          const facturas = { ...q.facturas };
          if (factura) facturas[clave] = factura;
          else delete facturas[clave];
          return { ...q, facturas };
        }),
      })),
    enviarCotizacion: (id, via, mensaje) => {
      const t = ahora();
      const envioId = `w-${Date.now().toString(36)}`;
      set((e) => {
        const q = e.cotizaciones.find((x) => x.id === id);
        if (!q) return e;
        const version = versionActual(q).n;
        const nuevo: EnvioCotizacion = {
          id: envioId,
          fecha: t,
          via,
          version,
          mensaje,
          ...(via === "negocio" ? { estado: "enviado" as const } : {}),
        };
        const actualizada: Cotizacion = {
          ...q,
          envios: [...(q.envios ?? []), nuevo],
        };
        // Una cotización solicitada que ya se mandó pasa a enviada.
        if (q.etapa === "solicitada") {
          actualizada.etapa = "enviada";
          actualizada.etapaDesde = t;
          actualizada.historial = [
            ...q.historial,
            {
              etapa: "enviada",
              fecha: t,
              nota:
                via === "negocio"
                  ? "Se envió por WhatsApp desde el número de Il Mercato"
                  : "Se envió por el WhatsApp del vendedor",
            },
          ];
        }
        return {
          ...e,
          cotizaciones: e.cotizaciones.map((x) =>
            x.id === id ? actualizada : x,
          ),
          interacciones: [
            {
              id: `iqw-${id}-${t}`,
              clienteId: q.clienteId,
              fecha: t,
              tipo: "seguimiento",
              unidad: q.unidad,
              canal: "whatsapp",
              detalle: `Se le envió la cotización ${q.folio}${version > 1 ? `, versión ${version}` : ""}, por WhatsApp.`,
              cotizacionId: q.id,
            },
            ...e.interacciones,
          ],
        };
      });
      // Avisos de WhatsApp simulados: entregado y luego leído.
      if (via === "negocio") {
        const avanzar = (estado: EstadoEnvio) =>
          set((e) => ({
            ...e,
            cotizaciones: e.cotizaciones.map((x) =>
              x.id !== id
                ? x
                : {
                    ...x,
                    envios: x.envios?.map((w) =>
                      w.id === envioId ? { ...w, estado } : w,
                    ),
                  },
            ),
          }));
        setTimeout(() => avanzar("entregado"), 2500);
        setTimeout(() => avanzar("leido"), 7000);
      }
      return envioId;
    },
    reiniciar: () => {
      try {
        localStorage.removeItem(CLAVE);
      } catch {}
      setEstado({ ...estadoInicial(), creadoEn: Date.now() });
    },
  };

  return <Ctx.Provider value={demo}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const d = useContext(Ctx);
  // Una página puede hidratarse después de que se cargó lo guardado: mientras
  // React hidrata, `listo` sigue en falso como en el HTML del servidor.
  const montado = useMontado();
  if (!d) throw new Error("useDemo fuera de DemoProvider");
  return montado || !d.listo ? d : { ...d, listo: false };
}
