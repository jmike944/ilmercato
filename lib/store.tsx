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
import type { Rol, SedeId, UnidadId } from "./data/grupo";
import type {
  Borrador,
  CampanaEnviada,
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
  estado: Estado;
  listo: boolean;
  reloj: number;
  resumenes: Map<string, ResumenCliente>;
  setRol: (r: Rol) => void;
  setSede: (s: SedeId) => void;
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
  /** Registra lo que el equipo hizo hoy con un cliente que viene */
  accionar: (clienteId: string, texto: string) => void;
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
  cargarOpenTable: () => void;
  reiniciar: () => void;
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

  const porTel = useMemo(
    () => new Map(estado.clientes.map((c) => [c.telefono, c])),
    [estado.clientes],
  );

  const set = setEstado;

  const demo: Demo = {
    estado,
    listo,
    reloj,
    resumenes,
    setRol: (rol) => set((e) => ({ ...e, rol })),
    setSede: (sede) => set((e) => ({ ...e, sede })),
    setUnidad: (unidad) => {
      setVerTodos(false);
      set((e) => ({ ...e, unidad }));
    },
    verTodos,
    setVerTodos,

    crearCliente: (nombre, tel, origen = "silveri") => {
      const existente = porTel.get(soloDigitos(tel));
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

    accionar: (clienteId, texto) =>
      set((e) => ({
        ...e,
        acciones: { ...e.acciones, [clienteId]: { texto, en: ahora() } },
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
    cargarOpenTable: () => set((e) => ({ ...e, openTableCargado: true })),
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
  if (!d) throw new Error("useDemo fuera de DemoProvider");
  return d;
}
