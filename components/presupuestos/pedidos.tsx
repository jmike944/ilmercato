"use client";

import { useState } from "react";
import Link from "next/link";
import { useDemo } from "@/lib/store";
import type { Requisicion } from "@/lib/data/tipos";
import { diaCorto, dinero, hora } from "@/lib/formato";
import { montoRequisicion } from "@/lib/selectores";
import { NombreUnidad, Panel, Pildoras, Vacio } from "@/components/kit";
import { EncabezadoPresupuestos, PillPedido, resumenPedido } from "./comun";

type Filtro = "autorizar" | "surtir" | "todos";

const CUMPLE: Record<Filtro, (q: Requisicion) => boolean> = {
  autorizar: (q) => q.estado === "excede",
  surtir: (q) => q.estado === "pendiente",
  todos: () => true,
};

/** Todos los pedidos al almacén, para quien surte y autoriza. */
export function PedidosVista() {
  const { estado } = useDemo();
  const cuenta = (f: Filtro) => estado.requisiciones.filter(CUMPLE[f]).length;
  const [filtro, setFiltro] = useState<Filtro>(
    cuenta("autorizar") ? "autorizar" : "todos",
  );
  const lista = estado.requisiciones
    .filter(CUMPLE[filtro])
    .sort((a, b) => b.fecha - a.fecha);

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoPresupuestos actual="/presupuestos/pedidos" />

      <div>
        <Pildoras
          etiqueta="Qué pedidos ver"
          valor={filtro}
          onChange={setFiltro}
          opciones={[
            {
              id: "autorizar",
              nombre: "Por autorizar",
              cuenta: cuenta("autorizar"),
            },
            { id: "surtir", nombre: "Por surtir", cuenta: cuenta("surtir") },
            { id: "todos", nombre: "Todos", cuenta: cuenta("todos") },
          ]}
        />
      </div>

      <Panel className="px-0 py-2 sm:px-0 sm:py-2">
        {lista.length ? (
          <ul>
            <li
              aria-hidden
              className="hidden grid-cols-[120px_200px_minmax(0,1fr)_110px_170px] gap-x-4 border-b px-6 py-2.5 text-[12px] text-muted-foreground md:grid"
            >
              <span>Pedido</span>
              <span>Restaurante</span>
              <span>Pide</span>
              <span className="text-right">Monto</span>
              <span className="text-right">Estado</span>
            </li>
            {lista.map((q) => (
              <li key={q.id} className="border-b last:border-0">
                <Link
                  href={`/presupuestos/pedidos/${q.id}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted sm:px-6 md:grid-cols-[120px_200px_minmax(0,1fr)_110px_170px]"
                >
                  <span>
                    <span className="font-mono text-[12.5px]">{q.folio}</span>
                    <span className="block text-[12px] text-muted-foreground">
                      {diaCorto(q.fecha)}, {hora(q.fecha)}
                    </span>
                  </span>
                  <span className="min-w-0 text-[13.5px] max-md:row-start-2">
                    <NombreUnidad unidad={q.unidad} />
                    <span className="block truncate text-[12px] text-muted-foreground">
                      {q.responsable}
                    </span>
                  </span>
                  <span className="truncate text-[13.5px] text-muted-foreground max-md:hidden">
                    {resumenPedido(q)}
                  </span>
                  <span className="num text-right text-[13.5px] max-md:row-start-1 max-md:col-start-2">
                    {dinero(montoRequisicion(q))}
                  </span>
                  <span className="flex justify-end max-md:row-start-2 max-md:col-start-2">
                    <PillPedido q={q} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5 sm:p-6">
            <Vacio titulo="No hay pedidos aquí">
              {filtro === "autorizar"
                ? "Todo lo que pidieron cabe en su presupuesto."
                : "El almacén ya surtió todo lo que le pidieron."}
            </Vacio>
          </div>
        )}
      </Panel>
    </div>
  );
}
