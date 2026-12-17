"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { MessageCircle, PackageCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { nombreUnidad } from "@/lib/data/grupo";
import type { Requisicion } from "@/lib/data/tipos";
import { diaCorto, dinero, hora, pct, plural } from "@/lib/formato";
import {
  comoVa,
  gastoPeriodo,
  montoRequisicion,
  PERIODOS,
  type GastoPeriodo,
} from "@/lib/selectores";
import {
  NombreUnidad,
  Nota,
  Panel,
  PanelHeader,
  Tile,
  Vacio,
} from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { BarraPresupuesto, PillPedido, TONO_TEXTO } from "./comun";

export function PedidoVista({ id }: { id: string }) {
  const { todo: estado } = useDemo();
  const q = estado.requisiciones.find((x) => x.id === id);
  const g = q && gastoPeriodo(estado).find((x) => x.unidad === q.unidad);
  if (!q || !g) {
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos este pedido"
          accion={
            <Link
              href="/presupuestos/pedidos"
              className="text-[13px] underline"
            >
              Ver todos los pedidos
            </Link>
          }
        />
      </div>
    );
  }
  const monto = montoRequisicion(q);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[
          { nombre: "Operación" },
          { nombre: "Presupuestos", href: "/presupuestos" },
          { nombre: "Pedidos", href: "/presupuestos/pedidos" },
          { nombre: q.folio },
        ]}
        volver="/presupuestos/pedidos"
        titulo={`Pedido ${q.folio}`}
        insignia={<PillPedido q={q} />}
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel className="px-0 sm:px-0">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 sm:px-6">
            <div>
              <h2 className="text-[18px] leading-tight">
                <NombreUnidad unidad={q.unidad} />
              </h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Lo pidió {q.responsable} el {diaCorto(q.fecha)} a las{" "}
                {hora(q.fecha)}
              </p>
            </div>
            {q.decision && (
              <p className="text-[13px] text-muted-foreground">{q.decision}</p>
            )}
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[13.5px]">
              <thead className="text-[12px] text-muted-foreground">
                <tr className="border-y">
                  <th className="py-2.5 pr-3 pl-5 font-normal sm:pl-6">
                    Producto
                  </th>
                  <th className="px-3 py-2.5 text-right font-normal">
                    Cantidad
                  </th>
                  <th className="px-3 py-2.5 text-right font-normal">Precio</th>
                  <th className="py-2.5 pr-5 pl-3 text-right font-normal sm:pr-6">
                    Importe
                  </th>
                </tr>
              </thead>
              <tbody>
                {q.articulos.map((a) => (
                  <tr key={a.nombre} className="border-b">
                    <td className="py-3 pr-3 pl-5 sm:pl-6">{a.nombre}</td>
                    <td className="num px-3 py-3 text-right">
                      {a.cantidad} {a.medida}
                    </td>
                    <td className="num px-3 py-3 text-right text-muted-foreground">
                      {dinero(a.precio)}
                    </td>
                    <td className="num py-3 pr-5 pl-3 text-right sm:pr-6">
                      {dinero(a.cantidad * a.precio)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td
                    colSpan={3}
                    className="py-3 pr-3 pl-5 text-right text-muted-foreground sm:pl-6"
                  >
                    Total
                  </td>
                  <td className="display num py-3 pr-5 pl-3 text-right text-[22px] sm:pr-6">
                    {dinero(monto)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Panel>

        {q.estado === "excede" ? (
          <Decision key={q.id} q={q} g={g} />
        ) : q.estado === "pendiente" ? (
          <PorSurtir q={q} g={g} />
        ) : (
          <ComoQuedo g={g} />
        )}
      </div>
    </div>
  );
}

function PorSurtir({ q, g }: { q: Requisicion; g: GastoPeriodo }) {
  const { surtirRequisicion } = useDemo();
  return (
    <Panel>
      <PanelHeader title="Por surtir" />
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
        Cabe en el presupuesto {PERIODOS[g.periodo].del}, así que el almacén lo
        surte sin preguntar. Ya cuenta en lo que lleva gastado.
      </p>
      <BarraPresupuesto g={g} className="mt-4" />
      <p className={cn("mt-2 text-[12.5px]", TONO_TEXTO[comoVa(g).tono])}>
        {pct(g.uso)} usado. {comoVa(g).texto}.
      </p>
      <Button
        variant="talavera"
        className="mt-5 w-full"
        onClick={() => {
          surtirRequisicion(q.id);
          toast.success(`${q.folio} surtido`, {
            description: `Se le avisa a ${nombreUnidad(q.unidad)} que ya puede recogerlo.`,
          });
        }}
      >
        <PackageCheck />
        Marcar como surtido
      </Button>
    </Panel>
  );
}

function ComoQuedo({ g }: { g: GastoPeriodo }) {
  const c = comoVa(g);
  return (
    <Panel>
      <PanelHeader title={`Cómo va ${nombreUnidad(g.unidad)}`} />
      <BarraPresupuesto g={g} className="mt-4" />
      <p className="num mt-2.5 text-[13.5px]">
        {pct(g.uso)}{" "}
        <span className="text-muted-foreground">
          de su presupuesto {PERIODOS[g.periodo].adjetivo}
        </span>
      </p>
      <p className={cn("text-[12.5px]", TONO_TEXTO[c.tono])}>{c.texto}</p>
      <Button
        variant="outline"
        className="mt-5 w-full"
        render={<Link href={`/presupuestos/${g.unidad}`} />}
        nativeButton={false}
      >
        Ver {nombreUnidad(g.unidad)}
      </Button>
    </Panel>
  );
}

function Decision({ q, g }: { q: Requisicion; g: GastoPeriodo }) {
  const { decidirRequisicion } = useDemo();
  const monto = montoRequisicion(q);
  const queda = Math.max(0, g.restante);
  const per = PERIODOS[g.periodo];
  const opciones = [
    {
      id: "autorizar" as const,
      texto: `Autorizar el excedente de ${dinero(monto - queda)}`,
    },
    {
      id: "parcial" as const,
      texto: `Surtir solo lo que cabe (${dinero(queda)})`,
    },
    { id: "posponer" as const, texto: `Pasarlo a ${per.siguiente}` },
    { id: "rechazar" as const, texto: "Rechazarlo" },
  ];
  const [eleccion, setEleccion] = useState(opciones[0].id);
  const persona = q.responsable.split(",")[0];
  const despues = (g.gastado + monto) / g.monto;

  return (
    <Panel>
      <PanelHeader title="No cabe en su presupuesto" />
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Tile>
          <p className="text-[12px] text-muted-foreground">Pide</p>
          <p className="display num mt-1 text-[26px] leading-none">
            {dinero(monto)}
          </p>
        </Tile>
        <Tile>
          <p className="text-[12px] text-muted-foreground">Le quedan</p>
          <p className="display num mt-1 text-[26px] leading-none text-chile">
            {dinero(queda)}
          </p>
        </Tile>
      </div>
      <BarraPresupuesto g={g} extra={monto} className="mt-4" />
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
        Con este pedido {nombreUnidad(q.unidad)} llegaría a{" "}
        <span className="text-chile">{pct(despues)}</span> de su presupuesto{" "}
        {per.adjetivo} y faltan {plural(g.faltan, "día", "días")}.
      </p>

      <div
        className="mt-4 flex flex-col gap-1.5"
        role="radiogroup"
        aria-label="Decisión"
      >
        {opciones.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={eleccion === o.id}
            onClick={() => setEleccion(o.id)}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
              eleccion === o.id
                ? "border-talavera bg-talavera-soft"
                : "bg-card hover:bg-muted",
            )}
          >
            <span
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-full border",
                eleccion === o.id && "border-talavera bg-talavera",
              )}
            >
              {eleccion === o.id && (
                <span className="size-1.5 rounded-full bg-white" />
              )}
            </span>
            {o.texto}
          </button>
        ))}
      </div>
      <Nota className="mt-2.5">
        Quién autoriza los excedentes está por definir con Il Mercato.
      </Nota>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          onClick={() =>
            toast(`Se le preguntó a ${persona}`, {
              description: "En esta demo no sale ningún mensaje.",
            })
          }
        >
          <MessageCircle />
          Preguntar
        </Button>
        <Button
          variant="talavera"
          onClick={() => {
            decidirRequisicion(q.id, eleccion, g.restante);
            const texto = opciones.find((o) => o.id === eleccion)!.texto;
            toast.success(
              `${q.folio}: ${texto.charAt(0).toLowerCase()}${texto.slice(1)}`,
              {
                description: `Se le avisa a ${persona}.`,
              },
            );
          }}
        >
          Decidir
        </Button>
      </div>
    </Panel>
  );
}
