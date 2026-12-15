"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { dineroCorto, fechaCorta, numero, plural } from "@/lib/formato";
import { resultadoCampana } from "@/lib/campanas";
import { Cifra, Panel, PanelHeader, Pill, Tile, Vacio } from "@/components/kit";

const COLUMNAS = "lg:grid-cols-[minmax(0,1.8fr)_90px_90px_100px_120px_100px]";

export const pct = (n: number) => `${Math.round(n * 100)}%`;

export function Enviadas() {
  const { estado, reloj } = useDemo();
  const filas = estado.campanas.map((c) => ({
    c,
    r: resultadoCampana(estado, c, reloj),
  }));
  const volvieron = filas.reduce((s, x) => s + x.r.volvieron.length, 0);
  const cotizaron = filas.reduce((s, x) => s + x.r.cotizaron.length, 0);
  const ventas = filas.reduce((s, x) => s + x.r.ventas, 0);
  const enviados = filas.reduce((s, x) => s + x.r.enviados, 0);
  const mejor = [...filas]
    .filter((x) => !x.r.midiendo)
    .sort((a, b) => b.r.tasa - a.r.tasa)[0];

  if (filas.length === 0)
    return (
      <Panel>
        <Vacio
          titulo="Todavía no se envía ninguna campaña"
          accion={
            <Link
              href="/campanas"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Elegir una lista
            </Link>
          }
        />
      </Panel>
    );

  return (
    <>
      <Panel>
        <PanelHeader title="Lo que han traído las campañas" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-end">
          <div className="flex flex-wrap items-center gap-3">
            <Cifra>{numero(volvieron)}</Cifra>
            <span className="text-[13.5px] text-muted-foreground">
              clientes volvieron por una campaña y{" "}
              {plural(cotizaron, "otro pidió", "otros pidieron")} cotización
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Lo que consumieron
              </p>
              <p className="display mt-1 text-[26px] leading-none">
                {dineroCorto(ventas)}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Mensajes enviados
              </p>
              <p className="display mt-1 text-[26px] leading-none">
                {numero(enviados)}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                La que más trajo
              </p>
              <p className="mt-1 truncate text-[15px] leading-snug">
                {mejor ? mejor.c.nombre : "Sin datos"}
              </p>
              {mejor && (
                <p className="text-[12px] text-muted-foreground">
                  {pct(mejor.r.tasa)}{" "}
                  {mejor.r.buscaCotizar ? "pidió cotización" : "volvió"}
                </p>
              )}
            </Tile>
          </div>
        </div>
      </Panel>

      <Panel className="px-0 sm:px-0">
        <PanelHeader
          className="px-5 sm:px-6"
          title="Campañas enviadas"
          count={filas.length}
        />
        <div
          className={cn(
            "mt-4 hidden gap-x-5 border-b px-6 pb-2 text-[12px] text-muted-foreground lg:grid",
            COLUMNAS,
          )}
        >
          <span>Campaña</span>
          <span>Enviada</span>
          <span>Enviados</span>
          <span>Abrieron</span>
          <span>Respondieron</span>
          <span className="text-right">Consumo</span>
        </div>
        <ul>
          {filas.map(({ c, r }) => (
            <li
              key={c.id}
              className="border-t first:border-t-0 lg:first:border-t-0"
            >
              <Link
                href={`/campanas/${c.id}`}
                className={cn(
                  "grid gap-x-5 gap-y-1.5 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:items-center",
                  COLUMNAS,
                )}
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-[14.5px]">{c.nombre}</span>
                    {r.midiendo && (
                      <Pill tono="revisar">
                        Midiendo, {plural(r.diasRestantes, "día", "días")} más
                      </Pill>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">
                    {c.publico}. Por{" "}
                    {c.canal === "whatsapp" ? "WhatsApp" : "correo"}.
                  </span>
                </span>
                <span className="text-[13px] text-muted-foreground">
                  {fechaCorta(c.enviada)}
                </span>
                <span className="num text-[13px]">{numero(r.enviados)}</span>
                <span className="num text-[13px]">
                  {pct(c.abrieron / Math.max(1, c.entregados))}
                </span>
                <span className="text-[13px]">
                  <span className="num">{r.respondieron}</span>{" "}
                  <span className="text-muted-foreground">({pct(r.tasa)})</span>
                  {r.buscaCotizar && (
                    <span className="block text-[11.5px] text-muted-foreground">
                      pidieron cotización
                    </span>
                  )}
                </span>
                <span className="num text-[13px] lg:text-right">
                  {r.buscaCotizar ? "" : dineroCorto(r.ventas)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 border-t px-5 pt-3 text-[12.5px] leading-snug text-muted-foreground sm:px-6">
          Cuenta como respuesta quien reservó desde el mensaje, usó la promoción
          o pidió cotización en los 30 días siguientes. Las visitas que iban a
          pasar de todos modos no cuentan.
        </p>
      </Panel>
    </>
  );
}
