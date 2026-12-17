"use client";

import Link from "next/link";
import { FileText, MessageCircle, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { totales } from "@/lib/data/catalogo";
import { avisosDe, opcionesDe, versionesDe } from "@/lib/cotizaciones";
import { dinero, fechaCorta, hora, numero } from "@/lib/formato";
import {
  IconoCaja,
  Nota,
  Panel,
  PanelHeader,
  Pill,
  Vacio,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { CotizacionNoEncontrada, EncabezadoCotizacion } from "./encabezado";
import { Palomitas } from "./whatsapp";

export function HistorialCotizacionVista({ id }: { id: string }) {
  const { todo: estado } = useDemo();
  const q = estado.cotizaciones.find((x) => x.id === id);
  if (!q) return <CotizacionNoEncontrada />;
  const versiones = versionesDe(q);
  const avisos = avisosDe(q);
  const totalDe = (i: number) =>
    totales(versiones[i].datos.conceptos, versiones[i].datos.anticipoPct)
      .total;

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCotizacion q={q} actual="/historial" />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel className="min-w-0">
          <PanelHeader
            title="Versiones"
            count={versiones.length}
            right={
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/cotizaciones/${q.id}/editar`} />}
                nativeButton={false}
              >
                <Pencil />
                Editar cotización
              </Button>
            }
          />
          <ol className="mt-4 flex flex-col gap-3">
            {versiones
              .map((v, i) => ({ v, i }))
              .reverse()
              .map(({ v, i }) => {
                const actual = i === versiones.length - 1;
                const total = totalDe(i);
                const dif = i > 0 ? total - totalDe(i - 1) : 0;
                const ops = opcionesDe(v.datos);
                return (
                  <li
                    key={v.n}
                    className={cn(
                      "rounded-xl border p-4",
                      actual ? "border-talavera/50 bg-talavera-soft/40" : "bg-tile",
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[14.5px]">
                        Versión {v.n}
                        {actual && (
                          <Pill tono="talavera">La que ve el cliente</Pill>
                        )}
                      </span>
                      <span className="text-[12.5px] text-muted-foreground">
                        {fechaCorta(v.fecha)}, {hora(v.fecha)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-snug">{v.nota}</p>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12.5px] sm:grid-cols-4">
                      <div>
                        <dt className="text-muted-foreground">Evento</dt>
                        <dd>
                          {fechaCorta(v.datos.fechaEvento)},{" "}
                          {numero(v.datos.invitados)} inv.
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Lugar</dt>
                        <dd>{v.datos.lugar}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Menú</dt>
                        <dd>
                          {ops.length > 1
                            ? `${ops.length} opciones${v.datos.menuElegido != null ? ", eligió una" : ""}`
                            : (ops[0]?.nombre ?? "Sin menú")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Total</dt>
                        <dd className="num">
                          {dinero(total)}
                          {dif !== 0 && (
                            <span
                              className={cn(
                                "ml-1.5 text-[12px]",
                                dif > 0 ? "text-albahaca" : "text-chile",
                              )}
                            >
                              {dif > 0 ? "+" : "−"}
                              {dinero(Math.abs(dif))}
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </li>
                );
              })}
          </ol>
          <Nota className="mt-4">
            Cualquier cambio se guarda como versión nueva y las anteriores
            quedan aquí. El PDF y el enlace muestran siempre la más reciente.
          </Nota>
        </Panel>

        <Panel>
          <PanelHeader title="Avisos al cliente" count={avisos.length} />
          {avisos.length ? (
            <ul className="mt-4 flex flex-col gap-2">
              {avisos.map((a, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px] leading-snug"
                >
                  <IconoCaja>
                    {a.tipo === "envio" ? <FileText /> : <MessageCircle />}
                  </IconoCaja>
                  {a.tipo === "etapa" ? (
                    <span>
                      «{a.texto}»
                      <span className="block text-[12px] text-muted-foreground">
                        {fechaCorta(a.fecha)}, por WhatsApp
                      </span>
                    </span>
                  ) : (
                    <span className="min-w-0 flex-1">
                      Cotización
                      {a.envio.version > 1
                        ? `, versión ${a.envio.version},`
                        : ""}{" "}
                      {a.envio.via === "negocio"
                        ? "con el PDF adjunto"
                        : "con el enlace al PDF"}
                      <span className="block text-[12px] text-muted-foreground">
                        {fechaCorta(a.fecha)}, {hora(a.fecha)},{" "}
                        {a.envio.via === "negocio"
                          ? "desde el número de Il Mercato"
                          : "desde el WhatsApp del vendedor"}
                      </span>
                      <span className="mt-1 block">
                        {a.envio.estado ? (
                          <Palomitas estado={a.envio.estado} />
                        ) : (
                          <span className="text-[12px] text-muted-foreground">
                            Sin aviso de entrega ni de lectura
                          </span>
                        )}
                      </span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <Vacio titulo="Todavía no se le manda nada" />
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
