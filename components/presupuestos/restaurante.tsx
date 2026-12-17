"use client";

import Link from "next/link";
import { BellRing, CalendarDays, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { UNIDAD, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import { eventosDeLaSemana } from "@/lib/data/almacen";
import {
  diaCorto,
  dinero,
  dineroCorto,
  hora,
  pct,
  plural,
} from "@/lib/formato";
import {
  comoVa,
  gastoPeriodo,
  montoQueCuenta,
  montoRequisicion,
  nivelUso,
  PERIODOS,
} from "@/lib/selectores";
import {
  Avance,
  Cifra,
  IconoCaja,
  Nota,
  Panel,
  PanelHeader,
  Pill,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import {
  BarraPresupuesto,
  BotonPedido,
  PillPedido,
  resumenPedido,
  TONO_TEXTO,
} from "./comun";

/** La página de un restaurante: su presupuesto, sus pedidos y sus avisos. */
export function RestauranteVista({ unidad }: { unidad: string }) {
  const { todo: estado } = useDemo();
  const g = gastoPeriodo(estado).find((x) => x.unidad === unidad);
  if (!(unidad in UNIDAD) || !g) {
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="Este restaurante no tiene presupuesto"
          accion={
            <Link href="/presupuestos" className="text-[13px] underline">
              Ver todos los presupuestos
            </Link>
          }
        />
      </div>
    );
  }
  const u = unidad as UnidadId;
  const per = PERIODOS[g.periodo];
  const c = comoVa(g);
  const pedidos = estado.requisiciones
    .filter((q) => q.unidad === u)
    .sort((a, b) => b.fecha - a.fecha);
  const responsables = estado.responsables.filter((r) => r.unidad === u);
  const encargado = responsables[0]?.nombre ?? "el gerente";
  const eventos = eventosDeLaSemana(u, estado.cotizaciones);
  const periodo = g.periodo === "mes" ? "el mes" : "la semana";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[
          { nombre: "Operación" },
          { nombre: "Presupuestos", href: "/presupuestos" },
          { nombre: nombreUnidad(u) },
        ]}
        volver="/presupuestos"
        titulo={nombreUnidad(u)}
        insignia={<InsigniaTitulo>Presupuesto {per.adjetivo}</InsigniaTitulo>}
        acciones={<BotonPedido unidad={u} />}
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader
              title={`Cómo va ${periodo}`}
              right={<Pill tono={c.tono}>{c.texto}</Pill>}
            />
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Cifra>{dineroCorto(g.gastado)}</Cifra>
              <span className="text-[13.5px] text-muted-foreground">
                de {dineroCorto(g.monto)}, {pct(g.uso)} usado
              </span>
            </div>
            <BarraPresupuesto g={g} className="mt-5 h-3" />
            <p className="mt-2.5 text-[12px] text-muted-foreground">
              La raya marca dónde debería ir hoy: van {per.transcurridos} de{" "}
              {per.dias} días.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <Tile>
                <p className="text-[12px] text-muted-foreground">Le quedan</p>
                <p
                  className={cn(
                    "display num mt-1 text-[24px] leading-none",
                    g.restante < 0 && "text-chile",
                  )}
                >
                  {dinero(g.restante)}
                </p>
              </Tile>
              <Tile>
                <p className="text-[12px] text-muted-foreground">Faltan</p>
                <p className="display num mt-1 text-[24px] leading-none">
                  {plural(g.faltan, "día", "días")}
                </p>
              </Tile>
              <Tile>
                <p className="text-[12px] text-muted-foreground">
                  Puede pedir por día
                </p>
                <p className="display num mt-1 text-[24px] leading-none">
                  {dinero(Math.round(g.porDia))}
                </p>
              </Tile>
            </div>
          </Panel>

          <Panel className="px-0 sm:px-0">
            <PanelHeader
              className="px-5 sm:px-6"
              title={`Pedidos ${per.del}`}
              count={pedidos.length}
            />
            <ul className="mt-3">
              {pedidos.map((q) => (
                <li key={q.id} className="border-b last:border-0">
                  <Link
                    href={`/presupuestos/pedidos/${q.id}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-muted/60 sm:grid-cols-[120px_minmax(0,1fr)_110px_150px] sm:px-6"
                  >
                    <span>
                      <span className="font-mono text-[12.5px]">{q.folio}</span>
                      <span className="block text-[12px] text-muted-foreground">
                        {diaCorto(q.fecha)}, {hora(q.fecha)}
                      </span>
                    </span>
                    <span className="col-span-2 row-start-2 truncate text-[13.5px] text-muted-foreground sm:col-span-1 sm:row-start-auto">
                      {resumenPedido(q)}
                    </span>
                    <span className="num text-right text-[13.5px]">
                      {dinero(montoRequisicion(q))}
                    </span>
                    <span className="hidden justify-end sm:flex">
                      <PillPedido q={q} />
                    </span>
                  </Link>
                </li>
              ))}
              {g.base > 0 && (
                <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-3 text-[13.5px] text-muted-foreground sm:px-6">
                  <span>Pedidos anteriores {per.del}, ya surtidos</span>
                  <span className="num">{dinero(g.base)}</span>
                </li>
              )}
            </ul>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="Avisos" />
            <ul className="mt-4 flex flex-col gap-2 text-[13px]">
              <li className="flex items-start gap-3 rounded-xl border bg-tile px-3 py-2.5">
                <IconoCaja>
                  <BellRing />
                </IconoCaja>
                <span>
                  Al llegar al 80% le llega un WhatsApp a {encargado}.
                  <span
                    className={cn(
                      "block text-[12px]",
                      g.uso >= 0.8
                        ? TONO_TEXTO.revisar
                        : "text-muted-foreground",
                    )}
                  >
                    {g.uso >= 0.8 ? "Ya se le avisó" : "Todavía no llega"}
                  </span>
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-xl border bg-tile px-3 py-2.5">
                <IconoCaja>
                  <ShieldCheck />
                </IconoCaja>
                <span>
                  Un pedido que no cabe en lo que le queda llega al almacén como
                  «Por autorizar».
                  {g.porAutorizar > 0 && (
                    <span
                      className={cn("block text-[12px]", TONO_TEXTO.alerta)}
                    >
                      Tiene {dinero(g.porAutorizar)} esperando
                    </span>
                  )}
                </span>
              </li>
            </ul>
            <Nota className="mt-4">En esta demo no sale ningún mensaje.</Nota>
          </Panel>

          {eventos.length > 0 && (
            <Panel>
              <PanelHeader
                title="Eventos de los próximos 7 días"
                count={eventos.length}
              />
              <ul className="mt-4 flex flex-col gap-2 text-[13px]">
                {eventos.map((q) => (
                  <li key={q.id}>
                    <Link
                      href={`/eventos/${q.id}`}
                      className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 transition-colors hover:bg-muted"
                    >
                      <IconoCaja>
                        <CalendarDays />
                      </IconoCaja>
                      <span>
                        {q.titulo}
                        <span className="block text-[12px] text-muted-foreground">
                          {diaCorto(q.fechaEvento)}, {q.invitados} invitados
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Nota className="mt-4">
                El pedido sugerido ya suma lo de estos eventos.
              </Nota>
            </Panel>
          )}

          {responsables.length > 0 && (
            <Panel>
              <PanelHeader title="Quién pide" count="límite por persona" />
              <ul className="mt-4 flex flex-col gap-3.5">
                {responsables.map((r) => {
                  const usado =
                    r.usado +
                    estado.requisiciones
                      .filter((x) => x.responsable.startsWith(r.nombre))
                      .reduce((s, x) => s + montoQueCuenta(x), 0);
                  const uso = usado / r.limite;
                  const nivel = nivelUso(uso);
                  return (
                    <li
                      key={r.nombre}
                      className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-[13px]"
                    >
                      <span>
                        {r.nombre}
                        <span className="text-muted-foreground">
                          , {r.puesto.toLowerCase()}
                        </span>
                      </span>
                      <span className="num">
                        {pct(uso)}{" "}
                        <span className="text-muted-foreground">
                          de {dineroCorto(r.limite)}
                        </span>
                      </span>
                      <Avance
                        valor={uso}
                        tono={
                          nivel === "alerta"
                            ? "alerta"
                            : nivel === "revisar"
                              ? "revisar"
                              : "tinta"
                        }
                        className="col-span-2 h-1.5"
                      />
                    </li>
                  );
                })}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
