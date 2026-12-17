// Clientes de hoy y de ayer: qué saber de cada uno y qué hacer.
// La operación de mesas (reservar, lista de espera, sentar) vive en OpenTable;
// aquí solo se lee lo que trae su archivo y se actúa con el cliente.

import { UNIDAD, nombreUnidad, type UnidadId } from "./data/grupo";
import type { Cliente, DemoState, Interaccion, Ocasion } from "./data/tipos";
import {
  AHORA,
  dias,
  diasEntre,
  faltan,
  hace,
  hora,
  inicioDelDia,
} from "./formato";
import { primerNombre, type ResumenCliente } from "./selectores";
import { gerenteEnTurno } from "./avisos";

export const INICIO_HOY = inicioDelDia(AHORA);
export const INICIO_AYER = dias(-1, INICIO_HOY);

/** Un restaurante, o todos los del grupo */
export type Lugar = UnidadId | "todos";

const enLugar = (unidad: UnidadId, lugar: Lugar) =>
  lugar === "todos" ? unidad !== "silveri" : unidad === lugar;

export interface Invitado {
  id: string;
  clienteId: string;
  unidad: UnidadId;
  hora: number;
  personas: number;
  /** Cómo entró: OpenTable, o el call center y el QR de la mesa donde no hay OpenTable */
  fuente: string;
  /** Lo que dice OpenTable de su mesa, solo lectura; sin OpenTable, lo registrado */
  situacion: string;
  sinMesa: "no-llego" | "se-fue" | null;
  ocasion: Ocasion;
}

export type Tono = "talavera" | "ok" | "alerta" | "neutral" | "contorno";

export interface Motivo {
  clave:
    | "evento"
    | "fecha"
    | "no-llego"
    | "se-fue"
    | "regresa"
    | "nuevo"
    | "frecuente"
    | "recurrente";
  prioridad: number;
  etiqueta: string;
  tono: Tono;
  texto: string;
  /** para: quién del equipo recibe el aviso (coordinador o gerente en turno) */
  accion?: { boton: string; hecho: string; aviso: string; para?: string };
}

export function invitadosDeHoy(
  estado: Pick<DemoState, "reservas" | "espera">,
  lugar: Lugar,
): Invitado[] {
  const reservas: Invitado[] = estado.reservas
    .filter((r) => enLugar(r.unidad, lugar))
    .map((r) => ({
      id: r.id,
      clienteId: r.clienteId,
      unidad: r.unidad,
      hora: r.hora,
      personas: r.personas,
      fuente: !UNIDAD[r.unidad].openTable
        ? "Reservó por el call center, capturada en la plataforma"
        : r.origen === "Call center"
          ? "Reservó por el call center"
          : "Reservó en línea",
      situacion:
        r.estado === "llego"
          ? "Llegó"
          : r.estado === "no-llego"
            ? "No llegó"
            : "Por llegar",
      sinMesa: r.estado === "no-llego" ? "no-llego" : null,
      ocasion: r.ocasion,
    }));
  const espera: Invitado[] = estado.espera
    .filter((w) => enLugar(w.unidad, lugar))
    .map((w) => ({
      id: w.id,
      clienteId: w.clienteId,
      unidad: w.unidad,
      hora: w.llegada,
      personas: w.personas,
      fuente: UNIDAD[w.unidad].openTable
        ? "Sin reservación, lista de espera"
        : w.via === "recepcion"
          ? "Sin reservación, lo registró la hostess al recibirlo"
          : "Sin reservación, dejó sus datos con el QR de la mesa",
      situacion: !UNIDAD[w.unidad].openTable
        ? "En su mesa"
        : w.estado === "sentado"
          ? "Sentado"
          : w.estado === "se-fue"
            ? "Se fue sin mesa"
            : "Esperando mesa",
      sinMesa: w.estado === "se-fue" ? "se-fue" : null,
      ocasion: w.ocasion,
    }));
  return [...reservas, ...espera];
}

/** Visitas anteriores a hoy, de la más reciente a la más vieja. */
export function previasA(r: ResumenCliente | undefined, antes = INICIO_HOY) {
  return r ? r.visitas.filter((v) => v.fecha < antes) : [];
}

export function motivo(
  inv: Invitado,
  r: ResumenCliente | undefined,
  estado: Pick<DemoState, "cotizaciones" | "eventos">,
): Motivo {
  const nombre = primerNombre(r?.cliente.nombre ?? "");
  const previas = previasA(r);
  const permiso = r?.cliente.consentimiento.whatsapp ?? false;
  // Solo eventos confirmados: una cotización abierta es venta por cerrar y se sigue en Cotizaciones.
  const evento = eventoConfirmado(estado, inv.clienteId);

  if (evento) {
    const asignado = estado.eventos[evento.id]?.coordinador;
    const coordina =
      asignado && asignado !== "Sin asignar"
        ? asignado
        : gerenteEnTurno(inv.unidad);
    return {
      clave: "evento",
      prioridad: 1,
      etiqueta: "Tiene evento",
      tono: "talavera",
      texto: `${evento.titulo} es ${faltan(evento.fechaEvento)} en ${evento.lugar}, ${evento.invitados} invitados. Coordina ${coordina}.`,
      accion: inv.sinMesa
        ? {
            boton: "Avisar al coordinador",
            hecho: `${primerNombre(coordina)} le va a llamar`,
            aviso: `${coordina} tiene la nota: llamar a ${nombre}.`,
            para: coordina,
          }
        : {
            boton: "Avisar al coordinador",
            hecho: `${primerNombre(coordina)} ya sabe que viene`,
            aviso: `${coordina} sabe que ${nombre} llega a las ${hora(inv.hora)}.`,
            para: coordina,
          },
    };
  }

  const festeja = inv.ocasion === "cumpleanos" || inv.ocasion === "aniversario";
  const fecha = r?.proximaFecha;
  if (festeja || (fecha && fecha.dias <= 7)) {
    const tipo = festeja ? inv.ocasion : fecha!.tipo;
    const palabra = tipo === "cumpleanos" ? "cumpleaños" : "aniversario";
    return {
      clave: "fecha",
      prioridad: 2,
      etiqueta: tipo === "cumpleanos" ? "Cumpleaños" : "Aniversario",
      tono: "talavera",
      texto: festeja
        ? `Viene a festejar su ${palabra}.`
        : `Su ${palabra} es ${faltan(fecha!.ms)}.`,
      accion: {
        boton: "Preparar detalle",
        hecho: `${primerNombre(gerenteEnTurno(inv.unidad))} prepara un detalle`,
        aviso: `${gerenteEnTurno(inv.unidad)}, gerente en turno, tiene la nota: detalle de ${palabra} para ${nombre}.`,
        para: gerenteEnTurno(inv.unidad),
      },
    };
  }

  if (inv.sinMesa)
    return {
      clave: inv.sinMesa,
      prioridad: 3,
      etiqueta: inv.sinMesa === "no-llego" ? "No llegó" : "Se fue sin mesa",
      tono: "alerta",
      texto:
        (inv.sinMesa === "no-llego"
          ? `No llegó a su reservación de las ${hora(inv.hora)}.`
          : "Esperó y se fue antes de tener mesa.") +
        (permiso ? "" : " No aceptó mensajes: solo por llamada."),
      accion: permiso
        ? {
            boton:
              inv.sinMesa === "no-llego"
                ? "Invitar a reagendar"
                : "Invitar a volver",
            hecho: "Invitación enviada",
            aviso:
              "Le llega por WhatsApp. En esta demo no sale ningún mensaje.",
          }
        : undefined,
    };

  if (previas.length && diasEntre(previas[0].fecha, inv.hora) > 90) {
    const meses = Math.round(diasEntre(previas[0].fecha, inv.hora) / 30);
    return {
      clave: "regresa",
      prioridad: 4,
      etiqueta: "Regresa",
      tono: "ok",
      texto: `Vuelve después de ${meses} meses. La última vez fue a ${nombreUnidad(previas[0].unidad)}.`,
      accion: {
        boton: "Darle la bienvenida",
        hecho: `${primerNombre(gerenteEnTurno(inv.unidad))} pasará a saludar`,
        aviso: `${gerenteEnTurno(inv.unidad)}, gerente en turno, pasará a saludar a ${nombre}.`,
        para: gerenteEnTurno(inv.unidad),
      },
    };
  }

  if (!previas.length)
    return {
      clave: "nuevo",
      prioridad: 5,
      etiqueta: "Primera vez",
      tono: "contorno",
      texto: "Primera visita al grupo. Mañana le llega el mensaje de gracias.",
    };

  if (r?.estado === "frecuente")
    return {
      clave: "frecuente",
      prioridad: 6,
      etiqueta: "Frecuente",
      tono: "neutral",
      texto: `${previas.length + 1}ª visita.${r.favorita ? ` Su restaurante favorito es ${nombreUnidad(r.favorita)}.` : ""}`,
    };

  return {
    clave: "recurrente",
    prioridad: 7,
    etiqueta: "Recurrente",
    tono: "neutral",
    texto: `${previas.length + 1}ª visita, la anterior ${hace(previas[0].fecha)}.`,
  };
}

/** Clientes de hoy con algo pendiente por hacer, para la insignia del menú. */
export function pendientesHoy(
  estado: Pick<
    DemoState,
    "reservas" | "espera" | "cotizaciones" | "acciones" | "eventos"
  >,
  resumenes: Map<string, ResumenCliente>,
  lugar: Lugar,
) {
  return invitadosDeHoy(estado, lugar).filter(
    (inv) =>
      motivo(inv, resumenes.get(inv.clienteId), estado).accion &&
      !estado.acciones[inv.clienteId],
  ).length;
}

// ─── Ayer ───────────────────────────────────────────────────────────────────

export interface GrupoAyer {
  clave: "gracias" | "resena" | "volvieron" | "reagendar";
  titulo: string;
  porque: string;
  accion: string;
  /** Texto del aviso cuando ya se envió */
  enviado: string;
  plantilla: string;
  clientes: Cliente[];
}

export function visitasAyer(interacciones: Interaccion[], lugar: Lugar) {
  return interacciones.filter(
    (i) =>
      enLugar(i.unidad, lugar) &&
      i.fecha >= INICIO_AYER &&
      i.fecha < INICIO_HOY &&
      (i.tipo === "reserva" ||
        i.tipo === "sin-reserva" ||
        i.tipo === "no-llego"),
  );
}

export function gruposAyer(
  interacciones: Interaccion[],
  resumenes: Map<string, ResumenCliente>,
  unidad: UnidadId,
): GrupoAyer[] {
  const ayer = visitasAyer(interacciones, unidad);
  const cliente = (id: string) => resumenes.get(id)?.cliente;
  const unicos = (ids: string[]) =>
    [...new Set(ids)].map(cliente).filter((c): c is Cliente => !!c);
  const vinieron = ayer.filter((i) => i.tipo !== "no-llego");

  const nuevos = vinieron.filter(
    (i) => previasA(resumenes.get(i.clienteId), INICIO_AYER).length === 0,
  );
  const festejaron = vinieron.filter(
    (i) => i.ocasion === "cumpleanos" || i.ocasion === "aniversario",
  );
  const volvieron = vinieron.filter((i) => {
    const p = previasA(resumenes.get(i.clienteId), INICIO_AYER);
    return p.length > 0 && diasEntre(p[0].fecha, i.fecha) > 90;
  });
  const noLlegaron = ayer.filter((i) => i.tipo === "no-llego");

  const grupos: GrupoAyer[] = [
    {
      clave: "gracias",
      titulo: "Vinieron por primera vez",
      porque: "Un mensaje al día siguiente es lo que más ayuda a que regresen.",
      accion: "Mandar mensaje de gracias",
      enviado: "Mensaje de gracias enviado",
      plantilla:
        "Hola {nombre}, gracias por visitarnos ayer en {restaurante}. Nos dio gusto conocerte; te esperamos pronto.",
      clientes: unicos(nuevos.map((i) => i.clienteId)),
    },
    {
      clave: "resena",
      titulo: "Festejaron algo",
      porque:
        "Salieron contentos: es el mejor momento para pedir una reseña en Google.",
      accion: "Pedir reseña en Google",
      enviado: "Reseña pedida",
      plantilla:
        "Hola {nombre}, gracias por festejar con nosotros en {restaurante}. Si te gustó, una reseña en Google nos ayuda muchísimo.",
      clientes: unicos(festejaron.map((i) => i.clienteId)),
    },
    {
      clave: "volvieron",
      titulo: "Regresaron después de meses",
      porque:
        "Volvieron tras más de tres meses; conviene que no se vuelvan a perder.",
      accion: "Mandar mensaje de bienvenida",
      enviado: "Bienvenida enviada",
      plantilla:
        "Hola {nombre}, qué gusto volver a verte ayer en {restaurante}. Aquí estamos cuando quieras regresar.",
      clientes: unicos(volvieron.map((i) => i.clienteId)),
    },
    {
      clave: "reagendar",
      titulo: "No llegaron a su reservación",
      porque:
        "Algo les pasó. Invitarlos a reagendar recupera parte de esas mesas.",
      accion: "Invitar a reagendar",
      enviado: "Invitación a reagendar enviada",
      plantilla:
        "Hola {nombre}, te extrañamos ayer en {restaurante}. ¿Te apartamos mesa otro día? Responde este mensaje y lo agendamos.",
      clientes: unicos(noLlegaron.map((i) => i.clienteId)),
    },
  ];
  // Cada cliente recibe un solo mensaje: se queda en el primer grupo que le toca.
  const vistos = new Set<string>();
  for (const g of grupos) {
    g.clientes = g.clientes.filter((c) => !vistos.has(c.id));
    for (const c of g.clientes) vistos.add(c.id);
  }
  return grupos.filter((g) => g.clientes.length > 0);
}

/** Evento apartado con anticipo o liquidado que todavía no pasa. */
export function eventoConfirmado(
  estado: Pick<DemoState, "cotizaciones">,
  clienteId: string,
) {
  return estado.cotizaciones
    .filter(
      (q) =>
        q.clienteId === clienteId &&
        (q.etapa === "anticipo" || q.etapa === "liquidada") &&
        q.fechaEvento >= INICIO_HOY,
    )
    .sort((a, b) => a.fechaEvento - b.fechaEvento)[0];
}
