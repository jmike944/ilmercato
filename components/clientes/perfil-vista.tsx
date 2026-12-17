"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  CalendarHeart,
  FileText,
  Megaphone,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  Store,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { colorUnidad, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import type { Interaccion } from "@/lib/data/tipos";
import {
  AHORA,
  dinero,
  fechaConAnio,
  fechaCorta,
  faltan,
  hace,
  mesCorto,
  partes,
} from "@/lib/formato";
import {
  SEGMENTOS,
  llenarPlantilla,
  primerNombre,
  type ResumenCliente,
} from "@/lib/selectores";
import { ETAPAS } from "@/lib/data/catalogo";
import {
  IconoCaja,
  NombreUnidad,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  PuntoUnidad,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CANAL, ICONO_TIPO, PillEstado, TEXTO_TIPO } from "./comun";
import { EtiquetasEnLinea } from "./etiquetas";
import { ContactoBreve, DatosCompletos } from "./datos-cliente";
import { BotonPortada, FondoPortada } from "@/components/portada";

type Vista = "resumen" | "historial" | "datos";

export function PerfilVista({ id }: { id: string }) {
  const { todo: estado, resumenesTodos: resumenes } = useDemo();
  const r = resumenes.get(id);
  const [vista, setVista] = useState<Vista>("resumen");
  const [mensaje, setMensaje] = useState<string | null>(null);

  if (!r) {
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos este cliente"
          accion={
            <Link
              href="/clientes"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Volver a clientes
            </Link>
          }
        >
          Puede que se haya creado en otro navegador. Los datos de esta demo se
          guardan solo en el navegador donde se capturaron.
        </Vacio>
      </div>
    );
  }

  const c = r.cliente;
  const todas = estado.interacciones
    .filter((i) => i.clienteId === id)
    .sort((a, b) => b.fecha - a.fecha);
  const sugerencia = sugerir(
    r,
    estado.cotizaciones.filter((q) => q.clienteId === id),
  );
  // Si organiza los eventos de una empresa, se liga a su página.
  const empresa = estado.empresas.find((e) => e.contactoId === id);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/clientes"
        migas={[
          { nombre: "Clientes", href: "/clientes" },
          { nombre: c.nombre },
        ]}
        titulo={c.nombre}
        debajo={
          <div className="flex flex-col gap-2">
            {empresa && (
              <Link
                href={`/clientes/empresas/${empresa.id}`}
                className="w-fit text-[13px] text-muted-foreground hover:text-foreground hover:underline"
              >
                Organiza los eventos de {empresa.nombre}
              </Link>
            )}
            <EtiquetasEnLinea clienteId={c.id} etiquetas={c.etiquetas ?? []} />
          </div>
        }
        insignia={
          <InsigniaTitulo tono="contorno">
            {r.numVisitas === 1 ? "1 visita" : `${r.numVisitas} visitas`}
          </InsigniaTitulo>
        }
        pestanas={
          <Pildoras
            etiqueta="Vista del perfil"
            valor={vista}
            onChange={setVista}
            opciones={[
              { id: "resumen", nombre: "Resumen" },
              {
                id: "historial",
                nombre: "Historial completo",
                cuenta: todas.length,
              },
              { id: "datos", nombre: "Datos" },
            ]}
          />
        }
        acciones={
          <>
            <Button
              variant="outline"
              render={
                <Link
                  href={`/campanas/listas/${sugerencia.segmento ?? "dejaron"}`}
                />
              }
              nativeButton={false}
            >
              <Megaphone />
              Agregar a campaña
            </Button>
            {c.telefono ? (
              <Button
                onClick={() =>
                  setMensaje(
                    sugerencia.mensaje ?? `Hola ${primerNombre(c.nombre)}, `,
                  )
                }
              >
                <MessageCircle />
                Escribir por WhatsApp
              </Button>
            ) : (
              <Button
                render={<Link href={`/clientes/${c.id}/editar`} />}
                nativeButton={false}
              >
                <Phone />
                Agregar teléfono
              </Button>
            )}
          </>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          {vista === "datos" && <DatosCompletos r={r} />}
          {vista === "resumen" && <VisitasPorMes r={r} />}
          {vista !== "datos" && (
            <Panel>
              <PanelHeader
                title={
                  vista === "resumen"
                    ? "Lo más reciente"
                    : "Todo lo que ha pasado con este cliente"
                }
                count={
                  vista === "resumen"
                    ? `${Math.min(6, todas.length)} de ${todas.length}`
                    : `${todas.length} momentos`
                }
                right={
                  vista === "resumen" && todas.length > 6 ? (
                    <button
                      type="button"
                      className="text-[13px] text-talavera-ink hover:underline"
                      onClick={() => setVista("historial")}
                    >
                      Ver todo
                    </button>
                  ) : undefined
                }
              />
              <ol className="mt-4 flex flex-col">
                {(vista === "resumen" ? todas.slice(0, 6) : todas).map(
                  (i, k, arr) => (
                    <Momento key={i.id} i={i} ultimo={k === arr.length - 1} />
                  ),
                )}
              </ol>
            </Panel>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {/* Lo que hay que hacer con este cliente: la portada de su perfil. */}
          <FondoPortada aria-labelledby="siguiente-paso" className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="siguiente-paso"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 text-[13px] backdrop-blur-sm"
              >
                <Sparkles className="size-3.5" aria-hidden />
                Siguiente paso
              </h2>
              {sugerencia.pill}
            </div>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-snug text-white/90 [&_*]:text-white">
              {sugerencia.texto}
            </p>
            {sugerencia.pruebas.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2">
                {sugerencia.pruebas.map((p, k) => (
                  <li
                    key={k}
                    className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 text-[13px] leading-snug text-white/90 backdrop-blur-sm [&_*]:text-white"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/15 [&_svg]:size-3.5">
                      {p.icono}
                    </span>
                    {p.texto}
                  </li>
                ))}
              </ul>
            )}
            {sugerencia.recomendacion && (
              <p className="mt-4 flex gap-2 rounded-xl border border-white/20 p-3 text-[13px] leading-snug text-white/90 [&_*]:text-white">
                <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {sugerencia.recomendacion}
              </p>
            )}
            {(sugerencia.enlace || sugerencia.mensaje) && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                {sugerencia.mensaje && (
                  <BotonPortada
                    texto="Preparar mensaje"
                    icono={Send}
                    onClick={() => setMensaje(sugerencia.mensaje!)}
                  />
                )}
                {sugerencia.enlace && (
                  <Link
                    href={sugerencia.enlace.href}
                    className="text-[13px] text-white/85 underline underline-offset-2 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    {sugerencia.enlace.texto}
                  </Link>
                )}
              </div>
            )}
          </FondoPortada>

          {vista !== "datos" && (
            <ContactoBreve r={r} onVerTodo={() => setVista("datos")} />
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <Tile className="bg-card">
              <p className="text-[12px] text-muted-foreground">
                Gasto en 12 meses
              </p>
              <p className="display num mt-1.5 text-[26px] leading-none">
                {dinero(r.gasto12m)}
              </p>
            </Tile>
            <Tile className="bg-card">
              <p className="text-[12px] text-muted-foreground">
                Ticket por visita
              </p>
              <p className="display num mt-1.5 text-[26px] leading-none">
                {r.ticketPromedio ? dinero(r.ticketPromedio) : "Sin dato"}
              </p>
            </Tile>
          </div>
        </div>
      </div>

      <DialogoMensaje
        nombre={c.nombre}
        acepta={c.consentimiento.whatsapp}
        texto={mensaje}
        onCerrar={() => setMensaje(null)}
      />
    </div>
  );
}

function VisitasPorMes({ r }: { r: ResumenCliente }) {
  // Últimos 12 meses, cerrando en el mes actual.
  const hoy = partes(AHORA);
  const meses = Array.from({ length: 12 }, (_, k) => {
    const m = (hoy.mes - 11 + k + 12) % 12;
    const anio = hoy.mes - 11 + k < 0 ? hoy.anio - 1 : hoy.anio;
    return { m, anio };
  });
  const porMes = meses.map(({ m, anio }) =>
    r.visitas
      .filter((v) => partes(v.fecha).mes === m && partes(v.fecha).anio === anio)
      .sort((a, b) => a.fecha - b.fecha),
  );
  const alto = Math.max(3, ...porMes.map((x) => x.length));
  const unidades = [...new Set(porMes.flat().map((v) => v.unidad))];
  const total = porMes.flat().length;

  return (
    <Panel>
      <PanelHeader
        title="Visitas en los últimos 12 meses"
        right={
          <div className="flex flex-wrap items-center gap-2">
            {r.favorita && (
              <Pill tono="contorno">Va más a {nombreUnidad(r.favorita)}</Pill>
            )}
            <PillEstado estado={r.estado} />
          </div>
        }
      />
      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="display num text-[44px] leading-none">{total}</span>
        <span className="text-[13.5px] text-muted-foreground">
          {total === 1 ? "visita" : "visitas"} en {unidades.length}{" "}
          {unidades.length === 1 ? "restaurante" : "restaurantes"}
          {r.frecuenciaDias
            ? `, una cada ${Math.round(r.frecuenciaDias)} días en promedio`
            : ""}
        </span>
      </div>

      <div
        className="mt-6 grid grid-cols-12 gap-1.5 sm:gap-2.5"
        role="img"
        aria-label={`Visitas por mes: ${porMes.map((x, k) => `${mesCorto(meses[k].m)} ${x.length}`).join(", ")}`}
      >
        {porMes.map((vs, k) => (
          <div key={k} className="flex flex-col items-center gap-2">
            <div
              className="hatch flex w-full flex-col-reverse gap-1 rounded-xl border p-1"
              style={{ height: `${alto * 26 + 10}px` }}
            >
              {vs.map((v) => (
                <span
                  key={v.id}
                  className="h-[22px] w-full shrink-0 rounded-md"
                  style={{ background: colorUnidad(v.unidad) }}
                  title={`${fechaCorta(v.fecha)}, ${nombreUnidad(v.unidad)}`}
                />
              ))}
            </div>
            <span
              className={cn(
                "text-[11.5px] text-muted-foreground",
                k === 11 && "font-medium text-foreground",
              )}
            >
              {mesCorto(meses[k].m)}
            </span>
          </div>
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-muted-foreground">
        {unidades.map((u) => (
          <li key={u} className="flex items-center gap-1.5">
            <PuntoUnidad unidad={u} />
            {nombreUnidad(u)}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Momento({ i, ultimo }: { i: Interaccion; ultimo: boolean }) {
  const Icono = ICONO_TIPO[i.tipo];
  const titulo =
    i.tipo === "mensaje"
      ? `Escribió por ${CANAL[i.canal]}`
      : i.tipo === "cotizacion"
        ? "Pidió una cotización de evento"
        : TEXTO_TIPO[i.tipo];
  return (
    <li className="grid grid-cols-[72px_32px_1fr] gap-x-3">
      <div className="pt-1.5 text-right">
        <p className="num text-[13px]">{fechaCorta(i.fecha)}</p>
        <p className="text-[11.5px] text-muted-foreground">
          {partes(i.fecha).anio}
        </p>
      </div>
      <div className="flex flex-col items-center">
        <IconoCaja
          className={cn(
            i.tipo === "no-llego" && "text-chile",
            i.tipo === "cotizacion" && "text-talavera-ink",
          )}
        >
          <Icono />
        </IconoCaja>
        {!ultimo && <span className="w-px flex-1 bg-border" aria-hidden />}
      </div>
      <div className={cn("min-w-0 pt-1", !ultimo && "pb-5")}>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
          {titulo}
          <span className="text-[12.5px] text-muted-foreground">
            <NombreUnidad unidad={i.unidad} />
          </span>
        </p>
        {i.detalle && (
          <p
            className={cn(
              "mt-1 text-[13px] leading-snug text-muted-foreground",
              i.tipo === "mensaje" && "italic",
            )}
          >
            {i.tipo === "mensaje" ? `«${i.detalle}»` : i.detalle}
          </p>
        )}
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          {i.personas && <Pill tono="contorno">{i.personas} personas</Pill>}
          {i.ocasion && i.ocasion !== "ninguna" && (
            <Pill tono="talavera">
              {
                {
                  aniversario: "Aniversario",
                  cumpleanos: "Cumpleaños",
                  negocios: "Negocios",
                  familia: "Familia",
                }[i.ocasion]
              }
            </Pill>
          )}
          {i.monto != null && <Pill tono="contorno">{dinero(i.monto)}</Pill>}
          {i.cotizacionId && (
            <Link
              href={`/cotizaciones/${i.cotizacionId}`}
              className="inline-flex h-6 items-center rounded-full bg-talavera-soft px-2.5 text-[12px] text-talavera-ink hover:underline"
            >
              Abrir cotización
            </Link>
          )}
        </p>
      </div>
    </li>
  );
}

function DialogoMensaje({
  nombre,
  acepta,
  texto,
  onCerrar,
}: {
  nombre: string;
  acepta: boolean;
  texto: string | null;
  onCerrar: () => void;
}) {
  const [borrador, setBorrador] = useState("");
  const [ultimo, setUltimo] = useState<string | null>(null);
  if (texto !== ultimo) {
    setUltimo(texto);
    if (texto != null) setBorrador(texto);
  }
  return (
    <Dialog open={texto != null} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Mensaje para {primerNombre(nombre)}</DialogTitle>
          <DialogDescription>
            {acepta
              ? "Se envía por WhatsApp desde la cuenta del grupo."
              : "Este cliente no ha aceptado mensajes por WhatsApp. Guárdalo para cuando acepte."}
          </DialogDescription>
        </DialogHeader>
        <textarea
          value={borrador}
          onChange={(e) => setBorrador(e.target.value)}
          rows={4}
          className="w-full resize-none rounded-xl border bg-card p-3 text-[14px] leading-relaxed outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
          aria-label="Texto del mensaje"
        />
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button
            variant="talavera"
            disabled={!acepta || !borrador.trim()}
            onClick={() => {
              onCerrar();
              toast.success(`Mensaje enviado a ${primerNombre(nombre)}`, {
                description: "En esta demo no sale ningún mensaje.",
              });
            }}
          >
            <Send />
            Enviar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Qué conviene hacer con este cliente ─────────────────────────────────────

interface Sugerencia {
  pill: React.ReactNode;
  texto: React.ReactNode;
  pruebas: { icono: React.ReactNode; texto: React.ReactNode }[];
  recomendacion?: React.ReactNode;
  mensaje?: string;
  segmento?: string;
  enlace?: { href: string; texto: string };
}

function sugerir(
  r: ResumenCliente,
  cotizaciones: import("@/lib/data/tipos").Cotizacion[],
): Sugerencia {
  const nombre = primerNombre(r.cliente.nombre);
  const abierta = cotizaciones.find((q) =>
    ["solicitada", "enviada"].includes(q.etapa),
  );
  // Aprobada o con anticipo: ya es un evento, no una venta por cerrar.
  const evento = cotizaciones
    .filter(
      (q) =>
        ["anticipo", "liquidada"].includes(q.etapa) && q.fechaEvento >= AHORA,
    )
    .sort((a, b) => a.fechaEvento - b.fechaEvento)[0];
  const fecha = r.proximaFecha;

  if (fecha && fecha.dias <= 30) {
    const tipo = fecha.tipo === "cumpleanos" ? "cumpleaños" : "aniversario";
    const pasada = r.visitas.find((v) => v.ocasion === fecha.tipo);
    const seg = SEGMENTOS.find((s) => s.id === "aniversario")!;
    return {
      pill: (
        <Pill tono="talavera">
          {tipo[0].toUpperCase() + tipo.slice(1)} {faltan(fecha.ms)}
        </Pill>
      ),
      texto: (
        <>
          Su {tipo} es el{" "}
          <span className="text-foreground">{fechaCorta(fecha.ms)}</span>.
          {pasada ? (
            <>
              {" "}
              El año pasado lo celebró en{" "}
              <span className="text-foreground">
                {nombreUnidad(pasada.unidad)}
              </span>{" "}
              con {pasada.personas} personas.
            </>
          ) : null}
        </>
      ),
      pruebas: [
        pasada && {
          icono: <CalendarHeart />,
          texto: `${fechaConAnio(pasada.fecha)}: ${pasada.detalle ?? `reservó en ${nombreUnidad(pasada.unidad)}`}`,
        },
        {
          icono: <History />,
          texto: `${r.numVisitas} visitas en ${r.unidades.length} restaurantes del grupo`,
        },
        abierta && {
          icono: <FileText />,
          texto: `Cotización ${abierta.folio} abierta: ${abierta.titulo.toLowerCase()}`,
        },
      ].filter(Boolean) as Sugerencia["pruebas"],
      recomendacion: pasada
        ? `Ofrecerle la misma mesa en ${nombreUnidad(pasada.unidad)} con una semana de anticipación.`
        : `Invitarle a celebrar en ${nombreUnidad(r.favorita ?? "terraza-romana")}.`,
      mensaje: llenarPlantilla(seg.plantilla, r),
      segmento: "aniversario",
      enlace: {
        href: "/campanas/listas/aniversario",
        texto: "Ver a todos con fecha cercana",
      },
    };
  }

  if (r.estado === "dejo") {
    const seg = SEGMENTOS.find((s) => s.id === "dejaron")!;
    return {
      pill: <Pill tono="alerta">{r.diasSinVenir} días sin venir</Pill>,
      texto: (
        <>
          Venía cada{" "}
          <span className="text-foreground">
            {Math.round(r.frecuenciaDias ?? 0)} días
          </span>{" "}
          y no ha vuelto desde el {fechaCorta(r.ultimaVisita!)}.
        </>
      ),
      pruebas: [
        {
          icono: <Store />,
          texto: `Iba sobre todo a ${nombreUnidad(r.favorita as UnidadId)}`,
        },
        {
          icono: <History />,
          texto: `${r.numVisitas} visitas antes de dejar de venir`,
        },
      ],
      recomendacion:
        "Invitarle a volver con un detalle en su restaurante de siempre.",
      mensaje: llenarPlantilla(seg.plantilla, r),
      segmento: "dejaron",
      enlace: {
        href: "/campanas/listas/dejaron",
        texto: "Ver campaña para que vuelvan",
      },
    };
  }

  if (evento) {
    return {
      pill: <Pill tono="ok">Tiene evento</Pill>,
      texto: (
        <>
          Su evento <span className="text-foreground">{evento.titulo}</span> es{" "}
          {faltan(evento.fechaEvento)} en {evento.lugar}.
        </>
      ),
      pruebas: [
        {
          icono: <FileText />,
          texto: `${evento.invitados} invitados, ${fechaConAnio(evento.fechaEvento)}`,
        },
      ],
      recomendacion:
        "Si viene antes del evento, que quien le atienda sepa que ya es cliente de eventos.",
      mensaje: `Hola ${nombre}, te escribimos para confirmar los últimos detalles de tu evento. ¿Hay algún cambio en el número de invitados?`,
      enlace: {
        href: `/eventos/${evento.id}`,
        texto: "Ver el evento",
      },
    };
  }

  if (abierta) {
    const etapa = ETAPAS.find((e) => e.id === abierta.etapa)!;
    return {
      pill: <Pill tono="revisar">Cotización abierta</Pill>,
      texto: (
        <>
          Tiene la cotización{" "}
          <span className="text-foreground">{abierta.folio}</span> en etapa{" "}
          {etapa.nombre.toLowerCase()} desde {hace(abierta.etapaDesde)}.
        </>
      ),
      pruebas: [
        {
          icono: <FileText />,
          texto: `${abierta.titulo}, ${abierta.invitados} invitados, ${fechaConAnio(abierta.fechaEvento)}`,
        },
        ...r.mensajes.slice(0, 1).map((m) => ({
          icono: <MessageCircle />,
          texto: `Preguntó por ${CANAL[m.canal]}: «${m.detalle}»`,
        })),
      ],
      recomendacion:
        "Dar seguimiento hoy; después de cinco días sin respuesta es cuando más se pierden.",
      mensaje: `Hola ${nombre}, ¿pudiste revisar la cotización de tu evento? Si quieres ajustamos el menú o el número de invitados.`,
      segmento: "silveri",
      enlace: {
        href: `/cotizaciones/${abierta.id}`,
        texto: "Abrir cotización",
      },
    };
  }

  if (r.estado === "nuevo") {
    return {
      pill: <Pill tono="talavera">Cliente nuevo</Pill>,
      texto: (
        <>
          Vino por primera vez{" "}
          {r.ultimaVisita ? hace(r.ultimaVisita) : "hace poco"}. Un mensaje de
          agradecimiento en la primera semana ayuda a que regrese.
        </>
      ),
      pruebas: r.ultimaVisita
        ? [
            {
              icono: <Store />,
              texto: `Primera visita en ${nombreUnidad(r.visitas[0].unidad)}`,
            },
          ]
        : [],
      mensaje: `Hola ${nombre}, gracias por visitarnos en ${r.favorita ? nombreUnidad(r.favorita) : "Il Mercato"}. Te esperamos pronto.`,
    };
  }

  return {
    pill: <Pill tono="ok">Al día</Pill>,
    texto: (
      <>
        No hay nada pendiente con {nombre}. Su próxima visita se suma sola a
        este perfil.
      </>
    ),
    pruebas: [
      {
        icono: <History />,
        texto: `${r.numVisitas} visitas, la última ${r.ultimaVisita ? hace(r.ultimaVisita) : "sin fecha"}`,
      },
    ],
  };
}
