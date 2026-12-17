"use client";

import { toast } from "sonner";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { letra, totalesPorOpcion } from "@/lib/cotizaciones";
import type { Cotizacion } from "@/lib/data/tipos";
import { dinero } from "@/lib/formato";
import { Nota, Panel, PanelHeader, Pill } from "@/components/kit";
import { Button } from "@/components/ui/button";

/** Opciones de menú de la cotización y cuál eligió el cliente. */
export function OpcionesMenu({ q }: { q: Cotizacion }) {
  const { elegirMenu } = useDemo();
  const ops = totalesPorOpcion(q);
  if (ops.length < 2) return null;
  const elegida = q.menuElegido;
  const puede = q.etapa !== "perdida" && q.etapa !== "realizada";
  return (
    <Panel>
      <PanelHeader
        title="Opciones de menú"
        right={
          elegida == null ? (
            <Pill tono="revisar">Por elegir</Pill>
          ) : (
            <Pill tono="ok">Eligió la {letra(elegida)}</Pill>
          )
        }
      />
      <ul className="mt-4 flex flex-col gap-2">
        {ops.map((o) => {
          const sel = elegida === o.i;
          return (
            <li
              key={o.letra}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-[13px]",
                sel ? "border-talavera bg-talavera-soft" : "bg-tile",
              )}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  Opción {o.letra}
                  {sel && <Check className="size-3.5" aria-label="elegida" />}
                </span>
                <span className="num">{dinero(o.total)}</span>
              </div>
              <p className="text-[12.5px] leading-snug text-muted-foreground">
                {o.opcion.nombre}, {dinero(o.precio)} por persona
              </p>
              {puede && !sel && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => {
                    elegirMenu(q.id, o.i);
                    toast.success(`Eligió la opción ${o.letra}`, {
                      description: `El total de ${q.folio} queda en ${dinero(o.total)}.`,
                    });
                  }}
                >
                  Eligió esta
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {elegida == null && (
        <Nota className="mt-3">
          El cliente ve las opciones con su total. Al moverla a aprobada se
          marca cuál eligió y el total queda con esa.
        </Nota>
      )}
    </Panel>
  );
}
