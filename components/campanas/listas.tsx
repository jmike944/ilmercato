"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { fechaCorta } from "@/lib/formato";
import { TIPOS_LISTA, aceptaCanal, type TipoLista } from "@/lib/listas";
import { Panel, Pildoras } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { EncabezadoCampanas, useListas, type ListaConMiembros } from "./comun";

type Filtro = "todas" | TipoLista;
const ORDEN: TipoLista[] = ["comensales", "eventos", "empresas", "etiqueta"];

const PASOS = [
  "Elige una lista",
  "Escribe el mensaje",
  "Envíala y mide quién vuelve o cotiza",
];

/** Las listas inteligentes, agrupadas por tipo de cliente. De aquí sale toda campaña. */
export function ListasVista({ tipoInicial }: { tipoInicial?: string }) {
  const listas = useListas();
  const [filtro, setFiltro] = useState<Filtro>(
    ORDEN.includes(tipoInicial as TipoLista)
      ? (tipoInicial as TipoLista)
      : "todas",
  );
  const elegir = (f: Filtro) => {
    setFiltro(f);
    const url = new URL(window.location.href);
    if (f === "todas") url.searchParams.delete("tipo");
    else url.searchParams.set("tipo", f);
    window.history.replaceState(null, "", url);
  };
  const tipos = ORDEN.filter(
    (t) =>
      (filtro === "todas" || filtro === t) &&
      listas.some((l) => l.lista.tipo === t),
  );

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCampanas actual="/campanas" />

      <ol
        aria-label="Cómo se arma una campaña"
        className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]"
      >
        {PASOS.map((p, i) => (
          <li key={p} className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={cn(
                "num flex size-6 items-center justify-center rounded-full border text-[12px]",
                i === 0 && "border-talavera bg-talavera text-white",
              )}
            >
              {i + 1}
            </span>
            <span className={i === 0 ? "" : "text-muted-foreground"}>{p}</span>
          </li>
        ))}
      </ol>

      <Pildoras
        etiqueta="Tipo de cliente"
        valor={filtro}
        onChange={elegir}
        opciones={[
          { id: "todas", nombre: "Todas", cuenta: listas.length },
          ...ORDEN.map((t) => ({
            id: t,
            nombre: TIPOS_LISTA[t].nombre,
            cuenta: listas.filter((l) => l.lista.tipo === t).length,
          })),
        ]}
      />

      {tipos.map((t) => (
        <Grupo
          key={t}
          tipo={t}
          listas={listas.filter((l) => l.lista.tipo === t)}
        />
      ))}
    </div>
  );
}

function Grupo({
  tipo,
  listas,
}: {
  tipo: TipoLista;
  listas: ListaConMiembros[];
}) {
  const { estado } = useDemo();
  const t = TIPOS_LISTA[tipo];
  return (
    <Panel className="px-0 sm:px-0">
      <div className="px-5 sm:px-6">
        <h2 className="text-[16px]">{t.nombre}</h2>
        <p className="mt-1 max-w-[70ch] text-[13px] text-muted-foreground">
          {t.descripcion}{" "}
          {t.mide === "visitas"
            ? "Se mide por las visitas de los 30 días siguientes."
            : "Se mide por las cotizaciones de los 30 días siguientes."}
        </p>
      </div>
      <ul className="mt-4 border-t">
        {listas.map(({ lista, miembros }) => {
          const ultima = estado.campanas
            .filter((c) => c.segmento === lista.id)
            .sort((a, b) => b.enviada - a.enviada)[0];
          const whatsapp = miembros.filter((m) =>
            aceptaCanal(m.cliente, "whatsapp"),
          ).length;
          const correo = miembros.filter((m) =>
            aceptaCanal(m.cliente, "correo"),
          ).length;
          return (
            <li
              key={lista.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 border-b px-5 py-4 last:border-0 sm:px-6 lg:grid-cols-[minmax(0,1fr)_110px_170px_auto]"
            >
              <Link
                href={`/campanas/listas/${lista.id}`}
                className="group min-w-0 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <span className="block text-[14.5px] group-hover:underline">
                  {lista.nombre}
                </span>
                <span className="mt-0.5 block max-w-[64ch] text-[12.5px] leading-snug text-muted-foreground">
                  {lista.regla}
                </span>
              </Link>
              <span className="text-right lg:text-left">
                <span className="display num block text-[26px] leading-none">
                  {miembros.length}
                </span>
                <span className="mt-1 block text-[11.5px] text-muted-foreground">
                  {whatsapp} WhatsApp, {correo} correo
                </span>
              </span>
              <span className="text-[12.5px] text-muted-foreground max-lg:hidden">
                {ultima
                  ? `Última campaña el ${fechaCorta(ultima.enviada)}`
                  : "Nunca se le ha escrito"}
              </span>
              {miembros.length ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="max-lg:col-span-2 max-lg:justify-self-start"
                  render={<Link href={`/campanas/nueva?lista=${lista.id}`} />}
                  nativeButton={false}
                >
                  Crear campaña
                </Button>
              ) : (
                <span className="text-[12.5px] text-muted-foreground max-lg:col-span-2">
                  Nadie entra hoy
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
