"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarRange, Download, Ellipsis, Pencil } from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Cotizacion } from "@/lib/data/tipos";
import { esEvento, controlDe } from "@/lib/eventos";
import { pagosFacturables, versionesDe } from "@/lib/cotizaciones";
import { PildorasEnlace, Vacio } from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AccionesEtapa, nombreEtapa } from "./comun";
import { EnviarWhatsApp } from "./whatsapp";

export type SeccionCotizacion = "" | "/historial" | "/pagos";

/** Encabezado de una cotización con sus pestañas y acciones. */
export function EncabezadoCotizacion({
  q,
  actual,
}: {
  q: Cotizacion;
  actual: SeccionCotizacion;
}) {
  const router = useRouter();
  const { estado } = useDemo();
  const base = `/cotizaciones/${q.id}`;
  const versiones = versionesDe(q).length;
  const pagos = pagosFacturables(q, controlDe(estado, q)).length;
  return (
    <PageHeader
      volver="/cotizaciones"
      migas={[
        { nombre: "Cotizaciones", href: "/cotizaciones" },
        { nombre: q.folio },
      ]}
      titulo={q.titulo}
      insignia={
        <InsigniaTitulo tono="contorno">{nombreEtapa(q.etapa)}</InsigniaTitulo>
      }
      pestanas={
        <PildorasEnlace
          etiqueta="Secciones de la cotización"
          actual={`${base}${actual}`}
          opciones={[
            { href: base, nombre: "Cotización" },
            {
              href: `${base}/historial`,
              nombre: "Versiones y avisos",
              cuenta: versiones > 1 ? versiones : undefined,
            },
            {
              href: `${base}/pagos`,
              nombre: "Pagos y facturas",
              cuenta: pagos || undefined,
            },
          ]}
        />
      }
      acciones={
        <>
          <Button
            variant="outline"
            render={<Link href={`${base}/editar`} />}
            nativeButton={false}
          >
            <Pencil />
            Editar
          </Button>
          <EnviarWhatsApp q={q} />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Más acciones"
                />
              }
            >
              <Ellipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-1.5">
              <DropdownMenuItem
                className="gap-2.5 py-2"
                onClick={() => window.open(`${base}/pdf`, "_blank", "noopener")}
              >
                <Download className="size-4" />
                Descargar PDF
              </DropdownMenuItem>
              {esEvento(q) && (
                <DropdownMenuItem
                  className="gap-2.5 py-2"
                  onClick={() => router.push(`/eventos/${q.id}`)}
                >
                  <CalendarRange className="size-4" />
                  Ver en Eventos
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <AccionesEtapa q={q} />
        </>
      }
    />
  );
}

export function CotizacionNoEncontrada() {
  return (
    <div className="mx-auto mt-24 max-w-md">
      <Vacio
        titulo="No encontramos esta cotización"
        accion={
          <Link
            href="/cotizaciones"
            className="text-[13px] text-talavera-ink hover:underline"
          >
            Volver a cotizaciones
          </Link>
        }
      >
        Si la creaste en otro navegador, no está aquí: la demo guarda los datos
        en el navegador donde se capturaron.
      </Vacio>
    </div>
  );
}
