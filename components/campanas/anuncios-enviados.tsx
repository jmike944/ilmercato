"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { dinero, dineroCorto, fechaCorta, numero } from "@/lib/formato";
import { OBJETIVOS, resultadosAnuncio } from "@/lib/meta";
import { Panel, PanelHeader, Pill } from "@/components/kit";

const COLUMNAS = "lg:grid-cols-[minmax(0,1.8fr)_120px_90px_110px_110px]";

const ESTADO = {
  programado: { nombre: "Programado", tono: "contorno" },
  activo: { nombre: "Activo", tono: "ok" },
  terminado: { nombre: "Terminó", tono: "neutral" },
} as const;

/** Enviadas › anuncios de Facebook e Instagram, con sus resultados de Meta. */
export function AnunciosEnviados() {
  const { estado, reloj } = useDemo();
  const filas = [...estado.meta.anuncios]
    .sort((a, b) => b.inicio - a.inicio)
    .map((a) => ({ a, r: resultadosAnuncio(a, reloj) }));

  if (filas.length === 0)
    return (
      <Panel id="anuncios">
        <PanelHeader title="Anuncios en Facebook e Instagram" />
        <p className="mt-2 text-[13px] text-muted-foreground">
          {estado.meta.cuenta
            ? "Todavía no hay anuncios. "
            : "Conecta Meta para anunciarte y ver aquí sus resultados. "}
          <Link
            href={
              estado.meta.cuenta
                ? "/campanas/nueva?canal=anuncio"
                : "/campanas/meta"
            }
            className="text-talavera-ink hover:underline"
          >
            {estado.meta.cuenta ? "Crear un anuncio" : "Conectar Meta"}
          </Link>
        </p>
      </Panel>
    );

  return (
    <Panel id="anuncios" className="px-0 sm:px-0">
      <PanelHeader
        className="px-5 sm:px-6"
        title="Anuncios en Facebook e Instagram"
        count={filas.length}
      />
      <div
        className={cn(
          "mt-4 hidden gap-x-5 border-b px-6 pb-2 text-[12px] text-muted-foreground lg:grid",
          COLUMNAS,
        )}
      >
        <span>Anuncio</span>
        <span>Fechas</span>
        <span>Gasto</span>
        <span>Resultados</span>
        <span className="text-right">Costo por resultado</span>
      </div>
      <ul>
        {filas.map(({ a, r }) => {
          const e = ESTADO[r.estado.tipo];
          return (
            <li key={a.id} className="border-t first:border-t-0">
              <Link
                href={`/campanas/anuncios/${a.id}`}
                className={cn(
                  "grid gap-x-5 gap-y-1.5 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:items-center",
                  COLUMNAS,
                )}
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-[14.5px]">{a.nombre}</span>
                    <Pill tono={e.tono} punto>
                      {e.nombre}
                    </Pill>
                  </span>
                  <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">
                    {OBJETIVOS[a.objetivo].nombre}.{" "}
                    {a.uso === "lista" ? "A una lista" : "Gente nueva"}.
                  </span>
                </span>
                <span className="text-[13px] text-muted-foreground">
                  {fechaCorta(a.inicio)} al {fechaCorta(a.fin)}
                </span>
                <span className="num text-[13px]">{dineroCorto(r.gasto)}</span>
                <span className="text-[13px]">
                  <span className="num">{numero(r.resultados)}</span>{" "}
                  <span className="text-muted-foreground">
                    {OBJETIVOS[a.objetivo].resultado.toLowerCase()}
                  </span>
                </span>
                <span className="num text-[13px] lg:text-right">
                  {r.resultados ? dinero(r.costoPorResultado) : "—"}
                  <span className="text-muted-foreground lg:hidden">
                    {" "}
                    por resultado
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 border-t px-5 pt-3 text-[12.5px] leading-snug text-muted-foreground sm:px-6">
        Los resultados los manda Meta. A diferencia de los mensajes, un anuncio
        no dice quién lo vio: solo cuántos.
      </p>
    </Panel>
  );
}
