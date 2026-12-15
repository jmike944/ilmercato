"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  CalendarHeart,
  Check,
  FileSpreadsheet,
  FileText,
  History,
  Search,
  Send,
  Sparkles,
  Store,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { SEDES, nombreUnidad, UNIDAD, type UnidadId } from "@/lib/data/grupo";
import {
  diaCorto,
  fechaCorta,
  faltan,
  hace,
  hora,
  telefono,
  telefonoOculto,
} from "@/lib/formato";
import {
  ESTADO_CLIENTE,
  llenarPlantilla,
  primerNombre,
  type ResumenCliente,
} from "@/lib/selectores";
import {
  INICIO_AYER,
  gruposAyer,
  invitadosDeHoy,
  motivo,
  previasA,
  visitasAyer,
  type GrupoAyer,
  type Invitado,
  type Motivo,
  eventoConfirmado,
} from "@/lib/hoy";
import {
  Avatar,
  BarraSegmentos,
  Cifra,
  IconoCaja,
  Nota,
  NotaDemo,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  Recomendacion,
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

type Vista = "hoy" | "ayer";

export function HoyVista() {
  const { estado, reloj, resumenes } = useDemo();
  const unidad: UnidadId =
    estado.unidad === "silveri" ? "terraza-romana" : estado.unidad;
  const sede = SEDES.find((s) => s.id === UNIDAD[unidad].sede)!;
  const [vista, setVista] = useState<Vista>("hoy");
  const [cargaOT, setCargaOT] = useState(false);

  const invitados = invitadosDeHoy(estado, unidad);
  const grupos = gruposAyer(estado.interacciones, resumenes, unidad);
  const ayer = visitasAyer(estado.interacciones, unidad);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[{ nombre: sede.nombre }, { nombre: "Clientes de hoy" }]}
        titulo={nombreUnidad(unidad)}
        insignia={
          <InsigniaTitulo>
            {vista === "hoy" ? diaCorto(reloj) : diaCorto(INICIO_AYER)}
          </InsigniaTitulo>
        }
        pestanas={
          <Pildoras
            etiqueta="Qué clientes ver"
            valor={vista}
            onChange={setVista}
            opciones={[
              { id: "hoy", nombre: "Vienen hoy", cuenta: invitados.length },
              {
                id: "ayer",
                nombre: "Vinieron ayer",
                cuenta: new Set(ayer.map((i) => i.clienteId)).size,
              },
            ]}
          />
        }
        acciones={
          <Button variant="outline" onClick={() => setCargaOT(true)}>
            <Upload />
            Actualizar desde OpenTable
          </Button>
        }
      />

      {vista === "hoy" ? (
        <Hoy unidad={unidad} invitados={invitados} />
      ) : (
        <Ayer unidad={unidad} grupos={grupos} />
      )}

      <DialogoOpenTable
        abierto={cargaOT}
        onCerrar={() => setCargaOT(false)}
        unidad={unidad}
        reservas={invitados.filter((i) => !i.fuente.startsWith("Sin")).length}
        espera={invitados.filter((i) => i.fuente.startsWith("Sin")).length}
        conHistorial={
          invitados.filter(
            (i) => previasA(resumenes.get(i.clienteId)).length > 0,
          ).length
        }
      />
    </div>
  );
}

// ─── Vienen hoy ──────────────────────────────────────────────────────────────

function Hoy({
  unidad,
  invitados,
}: {
  unidad: UnidadId;
  invitados: Invitado[];
}) {
  const { estado, resumenes, accionar } = useDemo();
  const [filtro, setFiltro] = useState<"atender" | "todos">("atender");
  const [seleccion, setSeleccion] = useState<string | null>(null);

  const filas = invitados
    .map((inv) => ({
      inv,
      r: resumenes.get(inv.clienteId),
      m: motivo(inv, resumenes.get(inv.clienteId), estado),
    }))
    .sort((a, b) => a.m.prioridad - b.m.prioridad || a.inv.hora - b.inv.hora);
  const conAccion = filas.filter((f) => f.m.accion);
  const pendientes = conAccion.filter((f) => !estado.acciones[f.inv.clienteId]);
  const visibles = filtro === "atender" ? conAccion : filas;

  const recurrentes = filas.filter((f) => previasA(f.r).length > 0).length;
  const nuevos = filas.length - recurrentes;
  const sinTelefono = estado.sinDatos[unidad] ?? 0;
  const conReserva = invitados.filter(
    (i) => !i.fuente.startsWith("Sin"),
  ).length;
  const sel = filas.find((f) => f.inv.id === seleccion);

  const hacer = (inv: Invitado, m: Motivo) => {
    if (!m.accion) return;
    accionar(inv.clienteId, m.accion.hecho);
    toast.success(m.accion.hecho, { description: m.accion.aviso });
  };

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Panel>
          <PanelHeader
            title="Quiénes vienen hoy"
            right={
              <span className="text-[12.5px] text-muted-foreground">
                Del archivo de OpenTable de esta mañana
              </span>
            }
          />
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Cifra>{filas.length}</Cifra>
              <span className="text-[13.5px] text-muted-foreground">
                {recurrentes} ya son clientes, {nuevos}{" "}
                {nuevos === 1 ? "viene" : "vienen"} por primera vez
              </span>
              {pendientes.length > 0 && (
                <Pill tono="talavera">{pendientes.length} para atender</Pill>
              )}
            </div>
            <dl className="flex gap-6 text-[12.5px] sm:text-right">
              <div>
                <dt className="text-muted-foreground">Con reservación</dt>
                <dd className="num text-[15px]">{conReserva}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Sin reservación</dt>
                <dd className="num text-[15px]">{filas.length - conReserva}</dd>
              </div>
            </dl>
          </div>
          <BarraSegmentos
            className="mt-5"
            segmentos={[
              {
                valor: recurrentes,
                color: "var(--talavera)",
                etiqueta: "Ya son clientes",
              },
              {
                valor: nuevos,
                color: "var(--albahaca)",
                etiqueta: "Primera vez",
              },
              {
                valor: sinTelefono,
                color: "var(--chile)",
                etiqueta: "Sin teléfono en OpenTable",
              },
            ]}
          />
          <Nota className="mt-4">
            OpenTable sigue operando las mesas: reservaciones, lista de espera y
            quién se sienta. Aquí solo se ve quién es cada cliente y qué hacer
            con él. Para que alguien aparezca con su historial basta con que la
            hostess capture su teléfono en OpenTable.
          </Nota>
        </Panel>

        <Panel className="px-0 sm:px-0">
          <PanelHeader
            className="px-5 sm:px-6"
            title={
              filtro === "atender" ? "Para atender hoy" : "Todos los de hoy"
            }
            count={
              filtro === "atender"
                ? `${pendientes.length} de ${conAccion.length} pendientes`
                : `${filas.length} clientes`
            }
            right={
              <Pildoras
                etiqueta="Filtro de clientes"
                valor={filtro}
                onChange={setFiltro}
                opciones={[
                  {
                    id: "atender",
                    nombre: "Para atender",
                    cuenta: conAccion.length,
                  },
                  { id: "todos", nombre: "Todos", cuenta: filas.length },
                ]}
              />
            }
          />
          {visibles.length === 0 ? (
            <div className="px-5 pt-4 sm:px-6">
              <Vacio titulo="Nadie con algo pendiente">
                Hoy no viene nadie con evento confirmado, fecha especial o que
                regrese después de meses.
              </Vacio>
            </div>
          ) : (
            <>
              <ul className="mt-3 md:hidden">
                {visibles.map(({ inv, r, m }) => (
                  <li key={inv.id} className="border-t px-5 py-4">
                    <p className="flex items-baseline gap-2 text-[12.5px]">
                      <span className="num text-[15px]">{hora(inv.hora)}</span>
                      <span
                        className={
                          inv.sinMesa ? "text-chile" : "text-muted-foreground"
                        }
                      >
                        {inv.situacion}
                      </span>
                    </p>
                    <button
                      type="button"
                      className="mt-1 text-left text-[15px] outline-none hover:underline focus-visible:underline"
                      onClick={() => setSeleccion(inv.id)}
                    >
                      {r?.cliente.nombre}
                    </button>
                    <p className="text-[12px] text-muted-foreground">
                      {inv.personas} personas, {inv.fuente.toLowerCase()}
                    </p>
                    <div className="mt-2.5">
                      <Pill tono={m.tono}>{m.etiqueta}</Pill>
                      <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
                        {m.texto}
                      </p>
                    </div>
                    {m.accion && (
                      <div className="mt-3">
                        <AccionFila
                          m={m}
                          hecho={estado.acciones[inv.clienteId]?.texto}
                          onHacer={() => hacer(inv, m)}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-3 hidden overflow-x-auto md:block">
                <table className="w-full min-w-[680px] text-left text-[13.5px]">
                  <thead className="text-[12px] text-muted-foreground">
                    <tr className="border-b">
                      <th className="w-24 py-2.5 pr-3 pl-5 font-normal sm:pl-6">
                        Hora
                      </th>
                      <th className="px-3 py-2.5 font-normal">Cliente</th>
                      <th className="px-3 py-2.5 font-normal">Qué saber</th>
                      <th className="py-2.5 pr-5 pl-3 text-right font-normal sm:pr-6">
                        <span className="sr-only">Acción</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibles.map(({ inv, r, m }) => {
                      const hecho = estado.acciones[inv.clienteId];
                      return (
                        <tr
                          key={inv.id}
                          onClick={() => setSeleccion(inv.id)}
                          className={cn(
                            "cursor-pointer border-b align-top transition-colors last:border-0 hover:bg-tile",
                            seleccion === inv.id && "bg-tile",
                          )}
                        >
                          <td className="py-3.5 pr-3 pl-5 sm:pl-6">
                            <span className="num text-[15px]">
                              {hora(inv.hora)}
                            </span>
                            <span
                              className={cn(
                                "block text-[12px] whitespace-nowrap",
                                inv.sinMesa
                                  ? "text-chile"
                                  : "text-muted-foreground",
                              )}
                            >
                              {inv.situacion}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            <button
                              type="button"
                              className="text-left text-[14.5px] outline-none hover:underline focus-visible:underline"
                              onClick={() => setSeleccion(inv.id)}
                            >
                              {r?.cliente.nombre}
                            </button>
                            <span className="block text-[12px] text-muted-foreground">
                              {inv.personas} personas,{" "}
                              {inv.fuente.toLowerCase()}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            <Pill tono={m.tono}>{m.etiqueta}</Pill>
                            <p className="mt-1.5 max-w-[42ch] text-[13px] leading-snug text-muted-foreground">
                              {m.texto}
                            </p>
                          </td>
                          <td
                            className="py-3.5 pr-5 pl-3 text-right sm:pr-6"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <AccionFila
                              m={m}
                              hecho={hecho?.texto}
                              onHacer={() => hacer(inv, m)}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Panel>
      </div>

      <div className="flex flex-col gap-4">
        {sel ? (
          <Detalle
            inv={sel.inv}
            r={sel.r}
            m={sel.m}
            onCerrar={() => setSeleccion(null)}
            onHacer={() => hacer(sel.inv, sel.m)}
          />
        ) : (
          <Reconocer />
        )}
        <NotaDemo>
          Héctor Galindo come hoy a las 14:30 y su posada es mañana: avísale al
          coordinador para que pase a saludar. En «Reconocer a un cliente»
          escribe <span className="num text-foreground">844 555 0142</span> para
          ver a una clienta que ya fue a cinco restaurantes del grupo.
        </NotaDemo>
      </div>
    </div>
  );
}

function AccionFila({
  m,
  hecho,
  onHacer,
}: {
  m: Motivo;
  hecho?: string;
  onHacer: () => void;
}) {
  if (!m.accion) return null;
  if (hecho)
    return (
      <span className="inline-flex items-center gap-1.5 text-[12.5px] whitespace-nowrap text-albahaca">
        <Check className="size-3.5" aria-hidden />
        {hecho}
      </span>
    );
  return (
    <Button variant="outline" size="sm" onClick={onHacer}>
      {m.accion.boton}
    </Button>
  );
}

function Detalle({
  inv,
  r,
  m,
  onCerrar,
  onHacer,
}: {
  inv: Invitado;
  r: ResumenCliente | undefined;
  m: Motivo;
  onCerrar: () => void;
  onHacer: () => void;
}) {
  const { estado } = useDemo();
  const previas = previasA(r);
  const ultima = previas[0];
  const fecha = r?.proximaFecha;
  const evento = eventoConfirmado(estado, inv.clienteId);
  const hecho = estado.acciones[inv.clienteId];
  if (!r) return null;

  return (
    <Panel>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar nombre={r.cliente.nombre} className="size-11 text-[14px]" />
          <div>
            <h2 className="text-[17px] leading-tight">{r.cliente.nombre}</h2>
            <p className="num mt-0.5 text-[12.5px] text-muted-foreground">
              {telefonoOculto(r.cliente.telefono)}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Cerrar"
          onClick={onCerrar}
        >
          <X />
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Tile>
          <p className="text-[12px] text-muted-foreground">
            Visitas antes de hoy
          </p>
          <p className="display mt-1 text-[28px] leading-none">
            {previas.length}
          </p>
        </Tile>
        <Tile>
          <p className="text-[12px] text-muted-foreground">Hoy</p>
          <p className="mt-1.5 text-[14px] leading-tight">
            <span className="num">{hora(inv.hora)}</span>, {inv.personas}{" "}
            personas
          </p>
          <p className="text-[12px] text-muted-foreground">{inv.situacion}</p>
        </Tile>
      </div>

      <ul className="mt-4 flex flex-col gap-2">
        <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px]">
          <IconoCaja>
            <History />
          </IconoCaja>
          {previas.length
            ? `${ESTADO_CLIENTE[r.estado]}, ha ido a ${r.unidades.length} ${r.unidades.length === 1 ? "restaurante" : "restaurantes"} del grupo`
            : "Primera visita al grupo"}
        </li>
        {ultima && (
          <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px]">
            <IconoCaja>
              <Store />
            </IconoCaja>
            La vez anterior: {fechaCorta(ultima.fecha)}, en{" "}
            {nombreUnidad(ultima.unidad)} ({hace(ultima.fecha)})
          </li>
        )}
        {fecha && fecha.dias <= 30 && (
          <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px]">
            <IconoCaja>
              <CalendarHeart />
            </IconoCaja>
            {fecha.tipo === "cumpleanos" ? "Cumpleaños" : "Aniversario"} el{" "}
            {fechaCorta(fecha.ms)} ({faltan(fecha.ms)})
          </li>
        )}
        {evento && (
          <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px]">
            <IconoCaja>
              <FileText />
            </IconoCaja>
            <Link href={`/eventos/${evento.id}`} className="hover:underline">
              {evento.titulo}, {fechaCorta(evento.fechaEvento)}
            </Link>
          </li>
        )}
      </ul>

      <Recomendacion className="mt-4" icono={<Sparkles />}>
        {m.texto}
      </Recomendacion>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/clientes/${r.cliente.id}`}
          className="text-[13px] text-talavera-ink underline-offset-2 hover:underline"
        >
          Ver perfil completo
        </Link>
        {m.accion &&
          (hecho ? (
            <Pill tono="ok" icono={<Check />}>
              {hecho.texto}
            </Pill>
          ) : (
            <Button variant="talavera" onClick={onHacer}>
              {m.accion.boton}
            </Button>
          ))}
      </div>
    </Panel>
  );
}

const campo =
  "h-12 w-full rounded-xl border bg-card px-3.5 text-[18px] tracking-wide outline-none transition-shadow placeholder:text-[16px] placeholder:tracking-normal placeholder:text-muted-foreground focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

function Reconocer() {
  const { clientePorTelefono, resumenes } = useDemo();
  const [tel, setTel] = useState("");
  const digitos = tel.replace(/\D/g, "");
  const c = digitos.length === 10 ? clientePorTelefono(digitos) : undefined;
  const r = c ? resumenes.get(c.id) : undefined;

  return (
    <Panel>
      <PanelHeader title="Reconocer a un cliente" />
      <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
        Escribe su teléfono para saber quién es antes de saludarlo.
      </p>
      <label htmlFor="tel-reconocer" className="sr-only">
        Teléfono
      </label>
      <div className="relative mt-4">
        <input
          id="tel-reconocer"
          inputMode="tel"
          autoComplete="off"
          value={tel}
          onChange={(e) => setTel(e.target.value)}
          onBlur={() => digitos.length === 10 && setTel(telefono(digitos))}
          placeholder="Teléfono, 10 dígitos"
          className={cn(campo, "num pl-10")}
        />
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
      </div>

      {c && r ? (
        <div
          className="mt-3 flex gap-3 rounded-xl border border-talavera/50 bg-talavera-soft p-3.5"
          role="status"
        >
          <Avatar nombre={c.nombre} className="bg-card" />
          <div className="min-w-0 text-[13.5px] leading-snug">
            <p className="flex items-center gap-1.5 text-talavera-ink">
              <Sparkles className="size-3.5" aria-hidden />
              Ya es cliente: {ESTADO_CLIENTE[r.estado].toLowerCase()}
            </p>
            <p className="mt-1 text-[15px]">{c.nombre}</p>
            <p className="mt-0.5 text-muted-foreground">
              {r.numVisitas} {r.numVisitas === 1 ? "visita" : "visitas"} en{" "}
              {r.unidades.length}{" "}
              {r.unidades.length === 1 ? "restaurante" : "restaurantes"}
              {r.ultimaVisita
                ? `, la última ${hace(r.ultimaVisita)} en ${nombreUnidad(r.visitas[0].unidad)}`
                : ""}
              .
              {r.proximaFecha && r.proximaFecha.dias <= 30
                ? ` Su ${r.proximaFecha.tipo === "cumpleanos" ? "cumpleaños" : "aniversario"} es el ${fechaCorta(r.proximaFecha.ms)}.`
                : ""}
            </p>
            <Link
              href={`/clientes/${c.id}`}
              className="mt-1.5 inline-block text-[13px] text-talavera-ink underline underline-offset-2"
            >
              Ver perfil
            </Link>
          </div>
        </div>
      ) : digitos.length === 10 ? (
        <p
          className="mt-3 text-[13px] leading-snug text-muted-foreground"
          role="status"
        >
          No está en la base todavía. Si viene por primera vez, aparecerá en
          cuanto la hostess capture su teléfono en OpenTable.
        </p>
      ) : null}
    </Panel>
  );
}

// ─── Vinieron ayer ───────────────────────────────────────────────────────────

function Ayer({ unidad, grupos }: { unidad: UnidadId; grupos: GrupoAyer[] }) {
  const { estado, resumenes } = useDemo();
  const ayer = visitasAyer(estado.interacciones, unidad);
  const ids = [
    ...new Set(
      ayer.filter((i) => i.tipo !== "no-llego").map((i) => i.clienteId),
    ),
  ];
  const nuevos = ids.filter(
    (id) => previasA(resumenes.get(id), INICIO_AYER).length === 0,
  ).length;
  const noLlegaron = [
    ...new Set(
      ayer.filter((i) => i.tipo === "no-llego").map((i) => i.clienteId),
    ),
  ].filter((id) => !ids.includes(id)).length;
  const enviados = grupos.filter(
    (g) => estado.seguimientos[`${unidad}:${g.clave}`],
  ).length;

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-4">
        {grupos.length === 0 ? (
          <Vacio titulo="Ayer no hubo a quién darle seguimiento">
            Nadie vino por primera vez, festejó, regresó tras meses ni faltó a
            su reservación.
          </Vacio>
        ) : (
          grupos.map((g) => (
            <TarjetaGrupo key={g.clave} unidad={unidad} g={g} />
          ))
        )}
      </div>
      <div className="flex flex-col gap-4">
        <Panel>
          <PanelHeader title="Ayer en este restaurante" />
          <div className="mt-4 flex items-center gap-3">
            <Cifra>{ids.length + noLlegaron}</Cifra>
            <span className="text-[13.5px] text-muted-foreground">
              clientes en el archivo de OpenTable de ayer
            </span>
          </div>
          <BarraSegmentos
            className="mt-5"
            segmentos={[
              {
                valor: ids.length - nuevos,
                color: "var(--talavera)",
                etiqueta: "Ya eran clientes",
              },
              {
                valor: nuevos,
                color: "var(--albahaca)",
                etiqueta: "Primera vez",
              },
              {
                valor: noLlegaron,
                color: "var(--chile)",
                etiqueta: "No llegaron",
              },
            ]}
          />
          <p className="mt-5 text-[13px] text-muted-foreground">
            {enviados} de {grupos.length} seguimientos enviados hoy.
          </p>
        </Panel>
        <Nota>
          En la plataforma real estos mensajes salen solos cada mañana, ya con
          las plantillas aprobadas en WhatsApp Business. Aquí se envían a mano
          para la demo.
        </Nota>
      </div>
    </div>
  );
}

function TarjetaGrupo({ unidad, g }: { unidad: UnidadId; g: GrupoAyer }) {
  const { estado, resumenes, enviarSeguimiento } = useDemo();
  const clave = `${unidad}:${g.clave}`;
  const enviado = estado.seguimientos[clave];
  const conPermiso = g.clientes.filter((c) => c.consentimiento.whatsapp);
  const primero = conPermiso[0] ?? g.clientes[0];
  const vista = llenarPlantilla(
    g.plantilla.replace("{restaurante}", nombreUnidad(unidad)),
    resumenes.get(primero.id),
  );
  const mostrar = g.clientes.slice(0, 6);

  return (
    <Panel>
      <PanelHeader title={g.titulo} count={g.clientes.length} />
      <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
        {g.porque}
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ul className="flex flex-col gap-1.5">
          {mostrar.map((c) => (
            <li key={c.id} className="flex items-center gap-2.5 text-[13.5px]">
              <Avatar nombre={c.nombre} className="size-7 text-[10.5px]" />
              <Link
                href={`/clientes/${c.id}`}
                className="min-w-0 flex-1 truncate hover:underline"
              >
                {c.nombre}
              </Link>
              {!c.consentimiento.whatsapp && (
                <Pill tono="contorno">Sin permiso</Pill>
              )}
            </li>
          ))}
          {g.clientes.length > mostrar.length && (
            <li className="pl-9 text-[12.5px] text-muted-foreground">
              y {g.clientes.length - mostrar.length} más
            </li>
          )}
        </ul>

        <div className="rounded-2xl bg-[#e7f6e9] p-3.5 dark:bg-[#12261a]">
          <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[13.5px] leading-snug text-[#15171c] dark:bg-[#1f3a2a] dark:text-[#f2f2ef]">
            {vista}
          </div>
          <p className="mt-2 text-[11.5px] text-[#15171c]/60 dark:text-[#f2f2ef]/60">
            Vista previa para {primerNombre(primero.nombre)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-[12.5px] text-muted-foreground">
          Le llega a {conPermiso.length} de {g.clientes.length}
          {conPermiso.length < g.clientes.length
            ? "; los demás no aceptaron mensajes"
            : ""}
          .
        </p>
        {enviado ? (
          <Pill tono="ok" icono={<Check />}>
            {g.enviado} a {enviado.enviados}, a las {hora(enviado.en)}
          </Pill>
        ) : (
          <Button
            variant="talavera"
            disabled={conPermiso.length === 0}
            onClick={() => {
              enviarSeguimiento(
                clave,
                conPermiso.map((c) => c.id),
                `${g.accion} por WhatsApp.`,
              );
              toast.success(
                `${g.enviado} a ${conPermiso.length} ${conPermiso.length === 1 ? "cliente" : "clientes"}`,
                {
                  description:
                    "Queda en el perfil de cada cliente. En esta demo no sale ningún mensaje.",
                },
              );
            }}
          >
            <Send />
            {g.accion}
          </Button>
        )}
      </div>
    </Panel>
  );
}

// ─── Archivo de OpenTable ────────────────────────────────────────────────────

function DialogoOpenTable({
  abierto,
  onCerrar,
  unidad,
  reservas,
  espera,
  conHistorial,
}: {
  abierto: boolean;
  onCerrar: () => void;
  unidad: UnidadId;
  reservas: number;
  espera: number;
  conHistorial: number;
}) {
  const { estado, cargarOpenTable } = useDemo();
  const cargado = estado.openTableCargado;
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Actualizar desde OpenTable</DialogTitle>
          <DialogDescription>
            Mientras OpenTable aprueba la conexión directa, se sube el archivo
            que exporta: reservaciones y lista de espera. Cada cliente se liga a
            su perfil por su teléfono.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 rounded-xl border bg-tile p-3.5">
          <IconoCaja>
            <FileSpreadsheet />
          </IconoCaja>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[12.5px]">
              opentable-{UNIDAD[unidad].id}-17dic.csv
            </p>
            <p className="text-[12px] text-muted-foreground">
              Exportado de OpenTable hoy a las 6:00
            </p>
          </div>
          {cargado && (
            <Pill tono="ok" punto>
              Cargado
            </Pill>
          )}
        </div>
        {cargado && (
          <div className="grid grid-cols-3 gap-2.5">
            <Tile>
              <p className="text-[12px] text-muted-foreground">Reservaciones</p>
              <p className="display mt-1 text-[26px] leading-none">
                {reservas}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Lista de espera
              </p>
              <p className="display mt-1 text-[26px] leading-none">{espera}</p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Ya eran clientes
              </p>
              <p className="display mt-1 text-[26px] leading-none">
                {conHistorial}
              </p>
            </Tile>
          </div>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            {cargado ? "Cerrar" : "Cancelar"}
          </DialogClose>
          {!cargado && (
            <Button
              variant="talavera"
              onClick={() => {
                cargarOpenTable();
                toast.success("Archivo de OpenTable cargado", {
                  description: `${reservas + espera} clientes de hoy ligados a sus perfiles.`,
                });
              }}
            >
              <Upload />
              Cargar archivo
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
