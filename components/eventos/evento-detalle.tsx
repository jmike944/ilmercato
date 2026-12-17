"use client";

import Link from "next/link";
import { toast } from "sonner";
import {
  Banknote,
  CalendarCheck,
  Check,
  CircleDot,
  MapPin,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  ETAPAS,
  SERVICIOS,
  TIPOS_EVENTO,
  lugarDe,
  serviciosDe,
} from "@/lib/data/catalogo";
import type { Cotizacion, TareaEventoId } from "@/lib/data/tipos";
import {
  dias,
  diasEntre,
  dinero,
  fechaCorta,
  fechaLarga,
  hace,
  hora,
  inicioDelDia,
  plural,
  telefono,
} from "@/lib/formato";
import { primerNombre } from "@/lib/selectores";
import {
  controlDe,
  esEvento,
  pagosDe,
  pendientesDe,
  seguimientoDe,
  situacionDe,
  type Pendiente,
} from "@/lib/eventos";
import {
  Avance,
  Avatar,
  IconoCaja,
  NotaDemo,
  Panel,
  PanelHeader,
  Pill,
  PuntoUnidad,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
// Google Calendar (simulado)
import { borradoEn } from "@/lib/google-calendar";
import { PanelGoogleEvento, textoBorrado } from "./google-calendar";

const RECORDATORIO: Record<string, (q: Cotizacion, monto: number) => string> = {
  anticipo: (q, m) =>
    `para apartar la fecha de ${q.titulo} falta el anticipo de ${dinero(m)}. ¿Te mando los datos para transferir?`,
  degustacion: () => "¿qué día les queda para la degustación del menú?",
  menu: (q) => `¿agendamos una llamada para cerrar el menú de ${q.titulo}?`,
  invitados: (q) =>
    `¿nos confirmas el número final de invitados para el ${fechaCorta(q.fechaEvento)}?`,
  saldo: (q, m) =>
    `te recuerdo que el saldo de ${dinero(m)} vence el ${fechaCorta(dias(-3, q.fechaEvento))}.`,
};

export function EventoDetalleVista({ id }: { id: string }) {
  const { todo: estado } = useDemo();
  const q = estado.cotizaciones.find((x) => x.id === id);
  if (!q || !esEvento(q)) {
    // Si ya tenía anticipo y se perdió, se canceló: se dice y, si aplica, que se borró de Google.
    const cancelado =
      q?.etapa === "perdida" &&
      (q.perdidaEn === "anticipo" || q.perdidaEn === "liquidada");
    const borrado = q ? borradoEn(q, estado.googleCalendar) : null;
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo={cancelado ? "Este evento se canceló" : "Todavía no es evento"}
          accion={
            <Link
              href={q ? `/cotizaciones/${q.id}` : "/eventos"}
              className="text-[13px] text-talavera-ink hover:underline"
            >
              {q ? `Ver la cotización ${q.folio}` : "Volver a eventos"}
            </Link>
          }
        >
          {cancelado
            ? `Se marcó como perdido${q?.motivoPerdida ? `: ${q.motivoPerdida.toLowerCase()}` : ""}.${borrado ? ` ${textoBorrado(borrado)}` : ""}`
            : "Un evento aparece aquí cuando su cotización recibe el anticipo."}
        </Vacio>
      </div>
    );
  }
  return <Evento q={q} />;
}

function Evento({ q }: { q: Cotizacion }) {
  const {
    todo: estado,
    reloj,
    resumenesTodos: resumenes,
    moverCotizacion,
    tareaEvento,
    pagoEvento,
    mensajeEvento,
    guardarFechaEspecial,
  } = useDemo();
  const c = controlDe(estado, q);
  const r = resumenes.get(q.clienteId);
  const pagos = pagosDe(q, c);
  const pend = pendientesDe(q, c, reloj);
  const listos = pend.filter((p) => p.hecho).length;
  const sit = situacionDe(q, c, reloj);
  const paso = q.fechaEvento < inicioDelDia(reloj);
  const nombre = primerNombre(r?.cliente.nombre ?? "");
  const faltan = diasEntre(reloj, q.fechaEvento);
  const destino = lugarDe(q.lugar)?.destino;

  const recordar = (p: Pendiente) => {
    const monto = p.id === "anticipo" ? pagos.anticipo : pagos.saldo;
    mensajeEvento(q.id, p.id, `Le recordamos: ${p.nombre.toLowerCase()}.`);
    toast.success(`Recordatorio enviado a ${nombre}`, {
      description: `«Hola ${nombre}, ${RECORDATORIO[p.id]?.(q, monto) ?? ""}» En esta demo no sale ningún mensaje.`,
    });
  };

  const resolver = (p: Pendiente) => {
    if (p.id === "anticipo") {
      moverCotizacion(q.id, "anticipo", "Anticipo registrado desde Eventos");
      toast.success("Anticipo registrado", {
        description: "La fecha queda apartada y el cliente recibe el aviso.",
      });
    } else if (p.id === "saldo") {
      pagoEvento(q.id, pagos.saldo, "Saldo registrado desde Eventos");
      toast.success("Saldo registrado", {
        description: `${dinero(pagos.saldo)} de ${q.titulo}.`,
      });
    } else {
      tareaEvento(q.id, p.id, true);
      toast.success(`${p.nombre}: hecho`);
    }
  };

  // Historial: etapas de la cotización, pagos y mensajes del evento.
  const historial = [
    ...q.historial.map((h) => ({
      fecha: h.fecha,
      texto: ETAPAS.find((e) => e.id === h.etapa)!.nombre,
      nota: h.nota,
      icono: <CircleDot />,
    })),
    ...c.pagos.map((p) => ({
      fecha: p.fecha,
      texto: `Pago de ${dinero(p.monto)}`,
      nota: p.nota,
      icono: <Banknote />,
    })),
    ...estado.interacciones
      .filter((i) => i.cotizacionId === q.id && i.tipo === "seguimiento")
      .map((i) => ({
        fecha: i.fecha,
        texto: "Le escribimos por WhatsApp",
        nota: i.detalle,
        icono: <MessageCircle />,
      })),
  ].sort((a, b) => b.fecha - a.fecha);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/eventos"
        migas={[{ nombre: "Eventos", href: "/eventos" }, { nombre: q.folio }]}
        titulo={q.titulo}
        insignia={
          <InsigniaTitulo tono="contorno">{sit.etiqueta}</InsigniaTitulo>
        }
        debajo={
          <p className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Pill tono={q.etapa === "anticipo" ? "revisar" : "ok"} punto>
              {q.etapa === "anticipo"
                ? "Apartado con anticipo"
                : q.etapa === "liquidada"
                  ? "Liquidado"
                  : "Realizado"}
            </Pill>
            {q.etapa === "anticipo"
              ? `Falta liquidar ${dinero(pagos.saldo)}, a más tardar el ${fechaCorta(pagos.venceSaldo)}. Al registrarlo se cierra la venta.`
              : `Pagado completo, ${dinero(pagos.total)}.`}
          </p>
        }
        acciones={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/cotizaciones/${q.id}`} />}
          >
            Ver cotización {q.folio}
          </Button>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          {paso && q.etapa !== "realizada" && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-azafran/50 bg-azafran-soft p-4 sm:p-5">
              <p className="text-[14px] leading-snug">
                {pagos.saldo > 0
                  ? `El evento fue ${hace(q.fechaEvento, reloj)} y falta cobrar ${dinero(pagos.saldo)}.`
                  : `El evento fue ${hace(q.fechaEvento, reloj)} y está pagado.`}
              </p>
              <div className="flex flex-wrap gap-2">
                {pagos.saldo > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      resolver(pend.find((p) => p.id === "saldo")!)
                    }
                  >
                    Registrar pago
                  </Button>
                )}
                <Button
                  variant="talavera"
                  size="sm"
                  onClick={() => {
                    moverCotizacion(q.id, "realizada", "Cerrado desde Eventos");
                    toast.success("Evento cerrado", {
                      description:
                        "Ya cuenta como realizado en Cotizaciones y Tableros.",
                    });
                  }}
                >
                  Marcar como realizado
                </Button>
              </div>
            </div>
          )}

          {q.etapa !== "realizada" && !paso && (
            <Panel>
              <PanelHeader
                title="Antes del evento"
                count={`${listos} de ${pend.length} listos`}
              />
              <Avance
                valor={listos / pend.length}
                tono={
                  sit.tono === "alerta"
                    ? "alerta"
                    : listos === pend.length
                      ? "ok"
                      : "tinta"
                }
                className="mt-3"
              />
              <ul className="mt-3 flex flex-col">
                {pend.map((p) => (
                  <FilaPendiente
                    key={p.id}
                    p={p}
                    ahora={reloj}
                    recordado={c.mensajes[p.id]}
                    onHecho={() => resolver(p)}
                    onDeshacer={
                      p.id !== "anticipo" && p.id !== "saldo"
                        ? () => tareaEvento(q.id, p.id as TareaEventoId, false)
                        : undefined
                    }
                    onRecordar={p.delCliente ? () => recordar(p) : undefined}
                  />
                ))}
              </ul>
            </Panel>
          )}

          {paso && (
            <Panel>
              <PanelHeader title="Después del evento" />
              <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
                Quien ya celebró con el grupo es quien más fácil regresa.
              </p>
              <ul className="mt-4 flex flex-col gap-2">
                {seguimientoDe(q).map((a) => {
                  const hecho = c.mensajes[a.clave];
                  const guarda =
                    a.clave === "proximo" &&
                    (q.tipo === "boda" || q.tipo === "cumpleanos");
                  return (
                    <li
                      key={a.clave}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3"
                    >
                      <span className="text-[14px]">
                        {hecho ? a.hecho : a.boton}
                      </span>
                      {hecho ? (
                        <span className="flex items-center gap-1.5 text-[12.5px] whitespace-nowrap text-albahaca">
                          <Check className="size-3.5" aria-hidden />
                          {fechaCorta(hecho)}
                        </span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (guarda)
                              guardarFechaEspecial(
                                q.clienteId,
                                q.tipo === "boda"
                                  ? "aniversario"
                                  : "cumpleanos",
                                q.fechaEvento,
                              );
                            mensajeEvento(q.id, a.clave, a.detalle, !guarda);
                            toast.success(a.hecho, {
                              description: guarda
                                ? "Queda en su perfil y entra a la campaña de fechas especiales."
                                : "Le llega por WhatsApp. En esta demo no sale ningún mensaje.",
                            });
                          }}
                        >
                          {guarda ? "Guardar" : "Enviar"}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {(q.tipo === "posada" || q.tipo === "empresa") && (
                <Recomendacion className="mt-4" icono={<Sparkles />}>
                  Las {q.tipo === "posada" ? "posadas" : "comidas de empresa"}{" "}
                  se repiten cada año. Ofrecer la fecha de 2027 ahora aparta el
                  espacio antes que otro lugar.
                </Recomendacion>
              )}
            </Panel>
          )}

          <Panel>
            <PanelHeader title="Historial" count={historial.length} />
            <ol className="mt-3 flex flex-col">
              {historial.map((h, i) => (
                <li
                  key={i}
                  className="flex gap-3 border-t py-3 first:border-t-0"
                >
                  <IconoCaja className="size-8">{h.icono}</IconoCaja>
                  <div className="min-w-0 flex-1 text-[13.5px] leading-snug">
                    <p>{h.texto}</p>
                    {h.nota && (
                      <p className="text-[12.5px] text-muted-foreground">
                        {h.nota}
                      </p>
                    )}
                  </div>
                  <span className="text-[12px] whitespace-nowrap text-muted-foreground">
                    {fechaCorta(h.fecha)}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="El evento" />
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Tile>
                <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                  <CalendarCheck className="size-3.5" aria-hidden />
                  {paso ? "Fue" : "Faltan"}
                </p>
                <p className="display mt-1 text-[26px] leading-none">
                  {paso
                    ? hace(q.fechaEvento, reloj)
                    : faltan === 0
                      ? "Hoy"
                      : plural(faltan, "día", "días")}
                </p>
              </Tile>
              <Tile>
                <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                  <Users className="size-3.5" aria-hidden />
                  Invitados
                </p>
                <p className="display mt-1 text-[26px] leading-none">
                  {q.invitados}
                </p>
              </Tile>
            </div>
            <dl className="mt-4 grid grid-cols-[88px_1fr] gap-x-3 gap-y-2 text-[13px]">
              <dt className="text-muted-foreground">Tipo</dt>
              <dd>{TIPOS_EVENTO[q.tipo]}</dd>
              <dt className="text-muted-foreground">Fecha</dt>
              <dd>
                {fechaLarga(q.fechaEvento)}, {hora(q.fechaEvento)}
              </dd>
              <dt className="text-muted-foreground">
                {destino ? "Destino" : "Lugar"}
              </dt>
              <dd className="flex items-center gap-1.5">
                <PuntoUnidad unidad={q.unidad} />
                {q.lugar}
              </dd>
              <dt className="text-muted-foreground">Lo da</dt>
              <dd>{destino ? "Silveri, catering" : "Il Mercato"}</dd>
              <dt className="text-muted-foreground">Menú</dt>
              <dd>{q.paquete}</dd>
              <dt className="text-muted-foreground">Incluye</dt>
              <dd>
                {serviciosDe(q.conceptos)
                  .map((x) => SERVICIOS[x])
                  .join(", ")}
              </dd>
              <dt className="text-muted-foreground">Coordina</dt>
              <dd>{c.coordinador}</dd>
            </dl>
            {q.notas && (
              <p className="mt-4 rounded-xl border bg-tile p-3 text-[13px] leading-snug">
                {q.notas}
              </p>
            )}
          </Panel>

          {destino && (
            <Panel>
              <PanelHeader
                title="El destino"
                right={
                  <MapPin
                    className="size-4 text-muted-foreground"
                    aria-hidden
                  />
                }
              />
              <dl className="mt-4 grid grid-cols-[96px_1fr] gap-x-3 gap-y-2.5 text-[13px] leading-snug">
                <dt className="text-muted-foreground">Zona</dt>
                <dd>{destino.zona}</dd>
                <dt className="text-muted-foreground">Traslado</dt>
                <dd>{destino.traslado}</dd>
                <dt className="text-muted-foreground">En el lugar</dt>
                <dd>{destino.enElLugar}</dd>
                <dt className="text-muted-foreground">Llevamos</dt>
                <dd>{destino.llevamos}</dd>
                <dt className="text-muted-foreground">Contacto</dt>
                <dd>{destino.contacto}</dd>
              </dl>
            </Panel>
          )}

          <Panel>
            <PanelHeader
              title="Pagos"
              right={
                <span className="num text-[12.5px] text-muted-foreground">
                  {dinero(pagos.total)}
                </span>
              }
            />
            <Avance
              valor={pagos.pagado / pagos.total}
              tono={pagos.saldo <= 0 ? "ok" : "tinta"}
              className="mt-4"
            />
            <p className="mt-2 text-[12.5px] text-muted-foreground">
              Cobrado{" "}
              <span className="num text-foreground">
                {dinero(pagos.pagado)}
              </span>
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
              <dt className="text-muted-foreground">
                Anticipo, {Math.round(q.anticipoPct * 100)}%
              </dt>
              <dd className="num text-right">
                {pagos.fechaAnticipo
                  ? `${dinero(pagos.anticipo)}, ${fechaCorta(pagos.fechaAnticipo)}`
                  : `${dinero(pagos.anticipo)}, pendiente`}
              </dd>
              <dt className="text-muted-foreground">Saldo</dt>
              <dd
                className={cn(
                  "num text-right",
                  pagos.saldo > 0 && pagos.venceSaldo < reloj && "text-chile",
                )}
              >
                {pagos.saldo > 0
                  ? `${dinero(pagos.saldo)}, vence ${fechaCorta(pagos.venceSaldo)}`
                  : "Pagado"}
              </dd>
            </dl>
          </Panel>

          <PanelGoogleEvento q={q} />

          {r && (
            <Panel>
              <PanelHeader title="Cliente" />
              <div className="mt-4 flex items-center gap-3">
                <Avatar nombre={r.cliente.nombre} />
                <div className="min-w-0 text-[13px] leading-snug">
                  <Link
                    href={`/clientes/${r.cliente.id}`}
                    className="block truncate text-[14.5px] hover:underline"
                  >
                    {r.cliente.nombre}
                  </Link>
                  <span className="num text-muted-foreground">
                    {telefono(r.cliente.telefono)}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                {r.numVisitas
                  ? `${plural(r.numVisitas, "visita", "visitas")} a los restaurantes del grupo.`
                  : "Todavía no visita los restaurantes del grupo."}{" "}
                {r.cliente.consentimiento.whatsapp
                  ? "Aceptó mensajes por WhatsApp."
                  : "No aceptó mensajes de promociones."}
              </p>
            </Panel>
          )}

          <NotaDemo>
            Los recordatorios y mensajes quedan en el historial y en el perfil
            del cliente. En esta demo no sale ningún mensaje.
          </NotaDemo>
        </div>
      </div>
    </div>
  );
}

function FilaPendiente({
  p,
  ahora,
  recordado,
  onHecho,
  onDeshacer,
  onRecordar,
}: {
  p: Pendiente;
  ahora: number;
  recordado?: number;
  onHecho: () => void;
  onDeshacer?: () => void;
  onRecordar?: () => void;
}) {
  const d = diasEntre(ahora, p.vence);
  const esPago = p.id === "anticipo" || p.id === "saldo";
  const cuando = p.hecho
    ? `Hecho el ${fechaCorta(p.hecho)}`
    : p.estado === "vencido"
      ? `Venció hace ${plural(-d, "día", "días")}`
      : d === 0
        ? "Vence hoy"
        : `Vence el ${fechaCorta(p.vence)}`;
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t py-3 first:border-t-0">
      <button
        type="button"
        aria-label={
          p.hecho
            ? `${p.nombre}: hecho. Desmarcar`
            : `Marcar ${p.nombre.toLowerCase()} como hecho`
        }
        aria-pressed={!!p.hecho}
        disabled={(!!p.hecho && !onDeshacer) || (!p.hecho && esPago)}
        onClick={p.hecho ? onDeshacer : onHecho}
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full border outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-default",
          p.hecho
            ? "border-albahaca bg-albahaca text-white"
            : p.estado === "vencido"
              ? "border-chile hover:bg-chile/10"
              : "hover:bg-muted",
        )}
      >
        {p.hecho && <Check className="size-3" aria-hidden />}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-[14px] leading-snug",
            p.hecho && "text-muted-foreground",
          )}
        >
          {p.nombre}
        </p>
        <p
          className={cn(
            "text-[12.5px]",
            p.estado === "vencido"
              ? "text-chile"
              : p.estado === "pronto"
                ? "text-azafran-ink"
                : "text-muted-foreground",
          )}
        >
          {cuando}
          {!p.hecho && recordado
            ? `. Se le recordó el ${fechaCorta(recordado)}`
            : ""}
        </p>
      </div>
      {!p.hecho && (esPago || onRecordar) && (
        <div className="flex flex-wrap gap-1.5 pl-8 sm:pl-0">
          {onRecordar && (
            <Button variant="ghost" size="sm" onClick={onRecordar}>
              <MessageCircle />
              Recordar al cliente
            </Button>
          )}
          {esPago && (
            <Button variant="outline" size="sm" onClick={onHecho}>
              Registrar pago
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
