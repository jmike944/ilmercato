"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { useMontado } from "@/lib/montado";
import Cargando from "@/app/(app)/loading";
import { UNIDAD, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import { TIPOS_EVENTO } from "@/lib/data/catalogo";
import { detalleUnidad, resumenUnidad } from "@/lib/resumen-grupo";
import { comoVa, totalCotizacion } from "@/lib/selectores";
import { controlDe, situacionDe } from "@/lib/eventos";
import { fueraDeTiempo } from "@/lib/mantenimiento";
import {
  dinero,
  dineroCorto,
  faltan,
  fechaCorta,
  numero,
  pct,
  plural,
} from "@/lib/formato";
import {
  Cifra,
  Nota,
  Panel,
  PanelHeader,
  Pill,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { PillEtapa } from "@/components/cotizaciones/comun";
import { PillEstadoOrden } from "@/components/mantenimiento/comun";
import {
  BarraPresupuesto,
  TONO_TEXTO,
} from "@/components/presupuestos/comun";
import { Cambio, PUNTO_AVISO } from "./comun";

/** Lo principal de una unidad, con ligas a cada módulo para actuar. */
export function UnidadVista({ unidad }: { unidad: string }) {
  const { todo: estado, resumenesTodos: resumenes, setUnidad } = useDemo();
  const router = useRouter();
  const valida = unidad in UNIDAD;
  const r = useMemo(
    () =>
      valida ? resumenUnidad(estado, resumenes, unidad as UnidadId) : null,
    [estado, resumenes, unidad, valida],
  );
  const montado = useMontado();
  if (!montado) return <Cargando />;

  if (!r)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="Esta unidad no existe"
          accion={
            <Link href="/grupo" className="text-[13px] underline">
              Volver al resumen del grupo
            </Link>
          }
        />
      </div>
    );

  const u = r.unidad;
  const esCatering = !r.hoy;
  const abrirHoy = () => {
    setUnidad(u);
    router.push("/hoy");
  };
  const mes = r.principal.mes;
  const anio = r.principal.anio;
  const p = r.presupuesto;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/grupo"
        migas={[
          { nombre: "Resumen del grupo", href: "/grupo" },
          { nombre: nombreUnidad(u) },
        ]}
        titulo={nombreUnidad(u)}
        insignia={
          <InsigniaTitulo tono="contorno">{detalleUnidad(u)}</InsigniaTitulo>
        }
        acciones={
          !esCatering && (
            <Button onClick={abrirHoy}>Abrir Clientes de hoy</Button>
          )
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Tile className="flex flex-col p-4">
          <p className="text-[12.5px] text-muted-foreground">
            {r.principal.etiqueta} de noviembre
          </p>
          <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
            {mes ? dineroCorto(mes.actual) : "Sin dato"}
          </p>
          {mes?.cambio != null && (
            <Cambio
              valor={mes.cambio}
              contra="vs. nov 2025"
              className="mt-2.5 self-start"
            />
          )}
        </Tile>
        <Tile className="flex flex-col p-4">
          <p className="text-[12.5px] text-muted-foreground">
            Enero a noviembre
          </p>
          <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
            {anio ? dineroCorto(anio.actual) : "Sin dato"}
          </p>
          {anio?.cambio != null && (
            <Cambio
              valor={anio.cambio}
              contra="vs. 2025"
              className="mt-2.5 self-start"
            />
          )}
        </Tile>
        {esCatering ? (
          <>
            <Tile className="flex flex-col p-4">
              <p className="text-[12.5px] text-muted-foreground">
                Eventos por venir
              </p>
              <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
                {numero(r.eventos.proximos.length)}
              </p>
              <p className="mt-2.5 text-[12.5px] text-muted-foreground">
                Con anticipo o liquidados
              </p>
            </Tile>
            <Tile className="flex flex-col p-4">
              <p className="text-[12.5px] text-muted-foreground">
                Cotizaciones abiertas
              </p>
              <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
                {dineroCorto(r.cotizaciones.monto)}
              </p>
              <p className="mt-2.5 text-[12.5px] text-muted-foreground">
                {plural(
                  r.cotizaciones.abiertas.length,
                  "cotización",
                  "cotizaciones",
                )}
              </p>
            </Tile>
          </>
        ) : (
          <>
            <Tile className="flex flex-col p-4">
              <p className="text-[12.5px] text-muted-foreground">
                Ticket por persona
              </p>
              <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
                {r.ticket != null ? dinero(r.ticket) : "Sin dato"}
              </p>
              <p className="mt-2.5 text-[12.5px] text-muted-foreground">
                Promedio de noviembre
              </p>
            </Tile>
            <Tile className="flex flex-col p-4">
              <p className="text-[12.5px] text-muted-foreground">
                Clientes que regresaron
              </p>
              <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
                {r.regresaron != null ? pct(r.regresaron) : "Sin dato"}
              </p>
              <p className="mt-2.5 text-[12.5px] text-muted-foreground">
                De los que vinieron en noviembre
              </p>
            </Tile>
          </>
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader title="Pide atención" count={r.avisos.length || null} />
            {r.avisos.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {r.avisos.map((a) => (
                  <li key={a.clave}>
                    <Link
                      href={a.href}
                      className="flex items-center gap-3 rounded-xl border bg-tile px-3.5 py-3 text-[13.5px] leading-snug transition-colors hover:bg-muted"
                    >
                      <span
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          PUNTO_AVISO[a.tono],
                        )}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">{a.texto}</span>
                      <ChevronRight
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Todo en orden">
                  Nada urgente en mantenimiento, eventos, compras ni ventas.
                </Vacio>
              </div>
            )}
          </Panel>

          <Panel>
            <PanelHeader
              title="Cotizaciones abiertas"
              count={r.cotizaciones.abiertas.length}
              right={
                <Link
                  href="/cotizaciones"
                  className="text-[13px] text-muted-foreground hover:text-foreground"
                >
                  Ver todas
                </Link>
              }
            />
            {r.cotizaciones.abiertas.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {r.cotizaciones.abiertas.slice(0, 5).map((q) => (
                  <li key={q.id}>
                    <Link
                      href={`/cotizaciones/${q.id}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-xl border bg-tile px-3.5 py-3 text-[13px] transition-colors hover:bg-muted"
                    >
                      <span className="truncate text-[14px]">{q.titulo}</span>
                      <span className="num">
                        {dineroCorto(totalCotizacion(q).total)}
                      </span>
                      <span className="truncate text-muted-foreground">
                        {q.folio}, {TIPOS_EVENTO[q.tipo].toLowerCase()} el{" "}
                        {fechaCorta(q.fechaEvento)}
                      </span>
                      <PillEtapa etapa={q.etapa} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Sin cotizaciones abiertas" />
              </div>
            )}
          </Panel>

          <Panel>
            <PanelHeader
              title="Próximos eventos"
              count={r.eventos.proximos.length}
              right={
                <Link
                  href="/eventos"
                  className="text-[13px] text-muted-foreground hover:text-foreground"
                >
                  Ver todos
                </Link>
              }
            />
            {r.eventos.proximos.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {r.eventos.proximos.slice(0, 4).map((q) => {
                  const s = situacionDe(q, controlDe(estado, q));
                  return (
                    <li key={q.id}>
                      <Link
                        href={`/eventos/${q.id}`}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-xl border bg-tile px-3.5 py-3 text-[13px] transition-colors hover:bg-muted"
                      >
                        <span className="truncate text-[14px]">
                          {q.titulo}
                        </span>
                        <Pill tono={s.tono} punto>
                          {s.etiqueta}
                        </Pill>
                        <span className="col-span-2 truncate text-muted-foreground">
                          {fechaCorta(q.fechaEvento)}, {faltan(q.fechaEvento)}.{" "}
                          {numero(q.invitados)} invitados en {q.lugar}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Sin eventos apartados" />
              </div>
            )}
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {r.hoy && (
            <Panel>
              <PanelHeader
                title="Clientes de hoy"
                right={
                  <span className="text-[12.5px] text-muted-foreground">
                    {UNIDAD[u].openTable
                      ? "Del archivo de OpenTable"
                      : "Registrados en la plataforma"}
                  </span>
                }
              />
              <div className="mt-4 flex items-end gap-3">
                <Cifra className="num">{numero(r.hoy.clientes)}</Cifra>
                <span className="pb-1 text-[13px] text-muted-foreground">
                  {plural(r.hoy.personas, "persona", "personas")}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Tile>
                  <p className="text-[12px] text-muted-foreground">
                    Por llegar
                  </p>
                  <p className="num mt-0.5 text-[15px]">
                    {numero(r.hoy.porLlegar)}
                  </p>
                </Tile>
                <Tile>
                  <p className="text-[12px] text-muted-foreground">
                    Por atender
                  </p>
                  <p
                    className={cn(
                      "num mt-0.5 text-[15px]",
                      r.hoy.porAtender > 0 && "text-azafran-ink",
                    )}
                  >
                    {numero(r.hoy.porAtender)}
                  </p>
                </Tile>
              </div>
              <Button variant="outline" className="mt-4" onClick={abrirHoy}>
                Ver quién viene
              </Button>
            </Panel>
          )}

          <Panel>
            <PanelHeader
              title={`Presupuesto ${p?.periodo === "mes" ? "del mes" : "de la semana"}`}
              right={
                p && (
                  <Link
                    href={`/presupuestos/${u}`}
                    className="text-[13px] text-muted-foreground hover:text-foreground"
                  >
                    Ver pedidos
                  </Link>
                )
              }
            />
            {p ? (
              <>
                <p className="num mt-4 text-[14px]">
                  {pct(p.uso)}{" "}
                  <span className="text-muted-foreground">
                    de {dinero(p.monto)}
                  </span>
                </p>
                <BarraPresupuesto g={p} className="mt-2.5" />
                <p
                  className={cn(
                    "mt-2.5 text-[13px]",
                    TONO_TEXTO[comoVa(p).tono],
                  )}
                >
                  {comoVa(p).texto}.
                  {r.compras.porAutorizar > 0 &&
                    ` ${plural(r.compras.porAutorizar, "compra espera", "compras esperan")} autorización.`}
                </p>
              </>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Sin presupuesto asignado" />
              </div>
            )}
          </Panel>

          <Panel>
            <PanelHeader
              title="Mantenimiento"
              count={r.mantenimiento.abiertas.length}
              right={
                <Link
                  href="/mantenimiento"
                  className="text-[13px] text-muted-foreground hover:text-foreground"
                >
                  Ver órdenes
                </Link>
              }
            />
            {r.mantenimiento.abiertas.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {r.mantenimiento.abiertas.slice(0, 4).map((o) => (
                  <li key={o.id}>
                    <Link
                      href={`/mantenimiento/${o.id}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-xl border bg-tile px-3.5 py-3 text-[13px] transition-colors hover:bg-muted"
                    >
                      <span className="truncate text-[14px]">{o.titulo}</span>
                      <PillEstadoOrden o={o} />
                      <span className="col-span-2 truncate text-muted-foreground">
                        {o.folio}, {o.area}
                        {fueraDeTiempo(o) && (
                          <span className="text-chile">, fuera de tiempo</span>
                        )}
                        {o.detieneServicio && (
                          <span className="text-chile">
                            , detiene el servicio
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Sin órdenes abiertas" />
              </div>
            )}
          </Panel>

          <Nota>
            Ventas, ticket y regreso de clientes vienen del archivo semanal de
            OneSoft y de la plataforma. Para comparar contra otros meses, abre{" "}
            <Link href="/tableros" className="underline">
              Tableros
            </Link>
            .
          </Nota>
        </div>
      </div>
    </div>
  );
}
