"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  BellRing,
  Check,
  ChevronRight,
  FileSpreadsheet,
  Send,
  PhoneCall,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { SEDES, nombreUnidad, UNIDAD, type UnidadId } from "@/lib/data/grupo";
import { diaLargo, hora } from "@/lib/formato";
import { llenarPlantilla, primerNombre } from "@/lib/selectores";
import {
  INICIO_AYER,
  gruposAyer,
  invitadosDeHoy,
  motivo,
  previasA,
  visitasAyer,
  type Lugar,
  type GrupoAyer,
  type Invitado,
  type Motivo,
} from "@/lib/hoy";
import {
  Avatar,
  BarraSegmentos,
  Cifra,
  IconoCaja,
  Nota,
  NombreUnidad,
  Panel,
  PuntoUnidad,
  PanelHeader,
  Pildoras,
  Pill,
  Tile,
  Vacio,
} from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { nombreAlcance, unidadesEnAlcance } from "@/lib/sedes";
import { RegistrarCliente } from "./registrar-cliente";
import { canalesDe, listaCanales } from "@/lib/avisos";
import type { DemoState } from "@/lib/data/tipos";
import {
  Hallazgos,
  HallazgosCargando,
  SelectorRestaurante,
  TarjetaClientesHoy,
  TeNecesitan,
  type Fila,
} from "./inicio";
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

/** «Reservó por OpenTable» → «reservó por OpenTable», sin tocar siglas ni nombres. */
const minusculaInicial = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

type Vista = "hoy" | "ayer";

export function HoyVista() {
  const { estado, reloj, resumenes, verTodos, setSede } = useDemo();
  const restaurantes = unidadesEnAlcance(estado.sede).filter(
    (u) => u.id !== "silveri",
  );
  const unidad: UnidadId =
    estado.unidad === "silveri"
      ? (restaurantes[0]?.id ?? "terrazza-romana")
      : estado.unidad;
  // Abre con todos los restaurantes; tocando el título se elige uno.
  const lugar: Lugar = verTodos ? "todos" : unidad;
  const sede = SEDES.find((s) => s.id === UNIDAD[unidad].sede)!;
  const [vista, setVista] = useState<Vista>("hoy");
  const [cargaOT, setCargaOT] = useState(false);
  const [registro, setRegistro] = useState(false);

  const invitados = invitadosDeHoy(estado, lugar);
  // El archivo de OpenTable solo trae a los restaurantes que lo tienen.
  const deOpenTable = invitados.filter((i) => UNIDAD[i.unidad].openTable);
  const ayer = visitasAyer(estado.interacciones, lugar);
  const conOpenTable = restaurantes.filter((u) => u.openTable).length;
  const alcance = nombreAlcance(estado.sede);

  // Silveri es catering: no recibe comensales, así que no tiene Clientes de hoy.
  if (!restaurantes.length)
    return (
      <div className="flex flex-col gap-5">
        <PageHeader encima={diaLargo(reloj)} titulo="Clientes de hoy" />
        <Vacio
          titulo={`${alcance.nombre} no recibe comensales`}
          accion={
            <Button variant="outline" onClick={() => setSede("todas")}>
              Ver todas las sedes
            </Button>
          }
        >
          Es catering: sus clientes están en Cotizaciones y Eventos. Para ver a
          quién recibir hoy, elige otra sede.
        </Vacio>
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        encima={
          (vista === "hoy"
            ? diaLargo(reloj)
            : `Ayer, ${diaLargo(INICIO_AYER).toLowerCase()}`) +
          (lugar !== "todos"
            ? `, ${sede.nombre}`
            : estado.sede === "todas"
              ? ""
              : `, ${alcance.nombre}`)
        }
        titulo={
          <SelectorRestaurante
            lugar={lugar}
            cuentaDe={(l) => invitadosDeHoy(estado, l).length}
          />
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
          <>
            {(lugar === "todos"
              ? conOpenTable < restaurantes.length
              : !UNIDAD[lugar].openTable) && (
              <Button
                variant="outline"
                onClick={() => setRegistro(true)}
                aria-label="Registrar reserva por teléfono"
                className="max-sm:size-9 max-sm:rounded-full max-sm:px-0"
              >
                <PhoneCall />
                <span className="max-sm:hidden">Registrar reserva</span>
              </Button>
            )}
            <Button
              variant="outline"
              render={<Link href="/hoy/avisos" />}
              nativeButton={false}
              aria-label="Avisos al equipo"
              className="max-sm:size-9 max-sm:rounded-full max-sm:px-0"
            >
              <BellRing />
              <span className="max-sm:hidden">Avisos al equipo</span>
            </Button>
            {(lugar === "todos"
              ? conOpenTable > 0
              : UNIDAD[lugar].openTable) && (
              <Button
                variant="outline"
                onClick={() => setCargaOT(true)}
                aria-label="Actualizar desde OpenTable"
                className="max-sm:size-9 max-sm:rounded-full max-sm:px-0"
              >
                <Upload />
                <span className="max-sm:hidden">
                  Actualizar desde OpenTable
                </span>
              </Button>
            )}
          </>
        }
      />

      {vista === "hoy" ? (
        <Hoy
          lugar={lugar}
          invitados={invitados}
          totalAyer={new Set(ayer.map((i) => i.clienteId)).size}
        />
      ) : lugar === "todos" ? (
        <AyerTodos />
      ) : (
        <Ayer
          unidad={unidad}
          grupos={gruposAyer(estado.interacciones, resumenes, unidad)}
        />
      )}

      <RegistrarCliente
        key={lugar}
        abierto={registro}
        onCerrar={() => setRegistro(false)}
        unidadInicial={lugar === "todos" ? undefined : lugar}
      />

      <DialogoOpenTable
        abierto={cargaOT}
        onCerrar={() => setCargaOT(false)}
        lugar={lugar}
        reservas={deOpenTable.filter((i) => !i.fuente.startsWith("Sin")).length}
        espera={deOpenTable.filter((i) => i.fuente.startsWith("Sin")).length}
        conHistorial={
          deOpenTable.filter(
            (i) => previasA(resumenes.get(i.clienteId)).length > 0,
          ).length
        }
      />
    </div>
  );
}

// ─── Vienen hoy ──────────────────────────────────────────────────────────────

function Hoy({
  lugar,
  invitados,
  totalAyer,
}: {
  lugar: Lugar;
  invitados: Invitado[];
  totalAyer: number;
}) {
  const { estado, resumenes, accionar, reloj, listo } = useDemo();
  const [filtro, setFiltro] = useState<"atender" | "todos">("atender");

  const filas: Fila[] = invitados
    .map((inv) => ({
      inv,
      r: resumenes.get(inv.clienteId),
      m: motivo(inv, resumenes.get(inv.clienteId), estado),
    }))
    .sort((a, b) => a.m.prioridad - b.m.prioridad || a.inv.hora - b.inv.hora);
  const conAccion = filas.filter((f) => f.m.accion);
  const pendientes = conAccion.filter((f) => !estado.acciones[f.inv.clienteId]);
  const visibles = filtro === "atender" ? conAccion : filas;

  const hacer = (inv: Invitado, m: Motivo) => {
    if (!m.accion) return;
    const para = m.accion.para;
    if (!para) {
      accionar(inv.clienteId, m.accion.hecho);
      toast.success(m.accion.hecho, { description: m.accion.aviso });
      return;
    }
    // Le llega a esa persona por los canales que eligió en Avisos al equipo.
    const canales = canalesDe(estado, para);
    accionar(inv.clienteId, m.accion.hecho, { para, canales });
    toast.success(m.accion.hecho, {
      description: `${m.accion.aviso} Le llegó por ${listaCanales(canales)}.`,
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <TarjetaClientesHoy filas={filas} totalAyer={totalAyer} reloj={reloj} />
        {listo ? (
          <Hallazgos
            key={lugar}
            filas={filas}
            conRestaurante={lugar === "todos"}
            hechos={estado.acciones}
            onHacer={(f) => hacer(f.inv, f.m)}
          />
        ) : (
          <HallazgosCargando />
        )}
      </div>

      <TeNecesitan />

      <Panel id="para-atender" className="scroll-mt-4 px-0 sm:px-0">
        <PanelHeader
          className="px-5 sm:px-6"
          title={filtro === "atender" ? "Para atender hoy" : "Todos los de hoy"}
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
                  <Link
                    href={`/clientes/${inv.clienteId}`}
                    className="mt-1 block text-[15px] outline-none hover:underline focus-visible:underline"
                  >
                    {r?.cliente.nombre}
                  </Link>
                  <p className="text-[12px] text-muted-foreground">
                    {lugar === "todos" && (
                      <>
                        <NombreUnidad unidad={inv.unidad} />,{" "}
                      </>
                    )}
                    {inv.personas} personas, {minusculaInicial(inv.fuente)}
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
                        hecho={estado.acciones[inv.clienteId]}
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
                        className="border-b align-top last:border-0"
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
                          <Link
                            href={`/clientes/${inv.clienteId}`}
                            className="text-[14.5px] outline-none hover:underline focus-visible:underline"
                          >
                            {r?.cliente.nombre}
                          </Link>
                          <span className="block text-[12px] text-muted-foreground">
                            {lugar === "todos" && (
                              <>
                                <NombreUnidad unidad={inv.unidad} />,{" "}
                              </>
                            )}
                            {inv.personas} personas,{" "}
                            {minusculaInicial(inv.fuente)}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <Pill tono={m.tono}>{m.etiqueta}</Pill>
                          <p className="mt-1.5 max-w-[60ch] text-[13px] leading-snug text-muted-foreground">
                            {m.texto}
                          </p>
                        </td>
                        <td className="py-3.5 pr-5 pl-3 text-right sm:pr-6">
                          <AccionFila
                            m={m}
                            hecho={hecho}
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

      <Nota className="px-1">
        OpenTable sigue operando las mesas: reservaciones, lista de espera y
        quién se sienta. Aquí solo se ve quién es cada cliente y qué hacer con
        él. En los restaurantes sin OpenTable, el call center registra las
        reservas aquí y quien llega sin reservar deja sus datos con el QR de la
        mesa. Los avisos al equipo salen por{" "}
        <Link href="/hoy/avisos" className="underline">
          los canales que cada quien elige
        </Link>
        .
      </Nota>
    </div>
  );
}

function AccionFila({
  m,
  hecho,
  onHacer,
}: {
  m: Motivo;
  hecho?: DemoState["acciones"][string];
  onHacer: () => void;
}) {
  if (!m.accion) return null;
  if (hecho)
    return (
      <span className="inline-flex flex-col items-start gap-0.5 md:items-end">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] whitespace-nowrap text-albahaca">
          <Check className="size-3.5" aria-hidden />
          {hecho.texto}
        </span>
        {hecho.canales && (
          <span className="text-[11.5px] whitespace-nowrap text-muted-foreground">
            Avisado por {listaCanales(hecho.canales)}
          </span>
        )}
      </span>
    );
  return (
    <Button variant="outline" size="sm" onClick={onHacer}>
      {m.accion.boton}
    </Button>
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

/** Ayer con todos los restaurantes: los seguimientos se mandan por restaurante, así que se elige uno. */
function AyerTodos() {
  const { estado, resumenes, setUnidad } = useDemo();
  const filas = unidadesEnAlcance(estado.sede)
    .filter((u) => u.id !== "silveri")
    .map((u) => {
      const clientes = new Set(
        visitasAyer(estado.interacciones, u.id).map((i) => i.clienteId),
      ).size;
      const grupos = gruposAyer(estado.interacciones, resumenes, u.id);
      const pendientes = grupos.filter(
        (g) => !estado.seguimientos[`${u.id}:${g.clave}`],
      ).length;
      return { u, clientes, grupos: grupos.length, pendientes };
    })
    .filter((f) => f.clientes > 0);

  return (
    <Panel className="px-0 sm:px-0">
      <PanelHeader
        className="px-5 sm:px-6"
        title="Elige un restaurante para dar seguimiento"
        count={`${filas.length} con clientes ayer`}
      />
      <p className="mt-1.5 px-5 text-[13px] leading-snug text-muted-foreground sm:px-6">
        Cada mensaje lleva el nombre del restaurante donde comieron, así que los
        seguimientos se mandan de uno en uno.
      </p>
      <ul className="mt-3 border-t">
        {filas.map((f) => (
          <li key={f.u.id} className="border-b last:border-0">
            <button
              type="button"
              onClick={() => setUnidad(f.u.id)}
              className="flex w-full items-center gap-3 px-5 py-3.5 text-left outline-none transition-colors hover:bg-tile focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:ring-inset sm:px-6"
            >
              <PuntoUnidad unidad={f.u.id} />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px]">
                  {nombreUnidad(f.u.id)}
                </span>
                <span className="block text-[12.5px] text-muted-foreground num">
                  {f.clientes} {f.clientes === 1 ? "cliente" : "clientes"} ayer
                </span>
              </span>
              {f.pendientes > 0 ? (
                <Pill tono="talavera">
                  {f.pendientes}{" "}
                  {f.pendientes === 1
                    ? "seguimiento por enviar"
                    : "seguimientos por enviar"}
                </Pill>
              ) : (
                <span className="text-[12.5px] text-muted-foreground">
                  {f.grupos ? "Todo enviado" : "Nada por enviar"}
                </span>
              )}
              <ChevronRight
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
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
  lugar,
  reservas,
  espera,
  conHistorial,
}: {
  abierto: boolean;
  onCerrar: () => void;
  lugar: Lugar;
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
              {lugar === "todos"
                ? `${unidadesEnAlcance(estado.sede).filter((u) => u.openTable).length} archivos, uno por restaurante con OpenTable`
                : `opentable-${UNIDAD[lugar].id}-17dic.csv`}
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
