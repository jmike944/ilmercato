"use client";

import { useMemo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { dinero, dineroCorto, pct } from "@/lib/formato";
import {
  comoVa,
  gastoPeriodo,
  montoRequisicion,
  PERIODOS,
} from "@/lib/selectores";
import {
  NombreUnidad,
  Nota,
  Panel,
  PanelHeader,
  Vacio,
} from "@/components/kit";
import { BarraPresupuesto, EncabezadoPresupuestos, TONO_TEXTO } from "./comun";

/** Cómo va cada restaurante con su presupuesto, sea semanal o mensual. */
export function ComoVanVista() {
  const { estado } = useDemo();
  const gasto = useMemo(() => gastoPeriodo(estado), [estado]);
  // Primero los que van más rápido contra su presupuesto.
  const orden = [...gasto].sort(
    (a, b) => b.proyeccion / b.monto - a.proyeccion / a.monto,
  );
  const enRiesgo = orden.filter((g) => g.seAcaba != null);
  const porAutorizar = estado.requisiciones.filter(
    (q) => q.estado === "excede",
  );

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoPresupuestos actual="/presupuestos" />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel className="px-0 sm:px-0">
          <PanelHeader
            className="px-5 sm:px-6"
            title="Cómo va cada restaurante"
            right={
              <span className="text-[12.5px] text-muted-foreground">
                La raya marca dónde debería ir hoy
              </span>
            }
          />
          <ul className="mt-3">
            {orden.map((g) => {
              const c = comoVa(g);
              return (
                <li key={g.unidad} className="border-b last:border-0">
                  <Link
                    href={`/presupuestos/${g.unidad}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3.5 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted sm:grid-cols-[minmax(0,210px)_minmax(0,1fr)_220px] sm:px-6"
                  >
                    <span className="flex min-w-0 flex-col text-[14px]">
                      <NombreUnidad unidad={g.unidad} />
                      <span className="text-[12px] text-muted-foreground">
                        Presupuesto {PERIODOS[g.periodo].adjetivo}
                      </span>
                    </span>
                    <BarraPresupuesto
                      g={g}
                      className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
                    />
                    <span className="text-right">
                      <span className="num block text-[13.5px]">
                        {pct(g.uso)}{" "}
                        <span className="text-muted-foreground">
                          de {dineroCorto(g.monto)}
                        </span>
                      </span>
                      <span
                        className={cn("block text-[12px]", TONO_TEXTO[c.tono])}
                      >
                        {c.texto}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="Se van a pasar" count={enRiesgo.length} />
            {enRiesgo.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {enRiesgo.map((g) => (
                  <li key={g.unidad}>
                    <Link
                      href={`/presupuestos/${g.unidad}`}
                      className="flex flex-col gap-1 rounded-xl border bg-tile px-3.5 py-3 text-[13px] transition-colors hover:bg-muted"
                    >
                      <NombreUnidad unidad={g.unidad} className="text-[14px]" />
                      <span className="text-muted-foreground">
                        Lleva {pct(g.uso)} y van{" "}
                        {PERIODOS[g.periodo].transcurridos} de{" "}
                        {PERIODOS[g.periodo].dias} días.{" "}
                        <span className={TONO_TEXTO[comoVa(g).tono]}>
                          {comoVa(g).texto}.
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Todos van a su ritmo">
                  Ningún restaurante va camino de pasarse.
                </Vacio>
              </div>
            )}
            <Nota className="mt-4">
              Hoy se enteran cuando alguien del almacén les dice. Aquí cada
              encargado ve su saldo al pedir y le llega un aviso al 80%.
            </Nota>
          </Panel>

          <Panel>
            <PanelHeader
              title="Pedidos por autorizar"
              count={porAutorizar.length}
            />
            {porAutorizar.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {porAutorizar.map((q) => (
                  <li key={q.id}>
                    <Link
                      href={`/presupuestos/pedidos/${q.id}`}
                      className="grid grid-cols-[1fr_auto] items-center gap-x-3 rounded-xl border bg-tile px-3.5 py-3 text-[13px] transition-colors hover:bg-muted"
                    >
                      <NombreUnidad unidad={q.unidad} className="text-[14px]" />
                      <span className="num">{dinero(montoRequisicion(q))}</span>
                      <span className="col-span-2 text-muted-foreground">
                        {q.folio}, no cabe en lo que le queda
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Nada por autorizar">
                  Todo lo que piden cabe en su presupuesto.
                </Vacio>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
