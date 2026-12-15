"use client";

import Link from "next/link";
import { PackagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import type { Requisicion } from "@/lib/data/tipos";
import { AHORA, diaCorto } from "@/lib/formato";
import { comoVa, type GastoPeriodo } from "@/lib/selectores";
import { PildorasEnlace, Pill } from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";

export const ESTADO_PEDIDO: Record<
  Requisicion["estado"],
  { texto: string; tono: "ok" | "revisar" | "alerta" | "neutral" | "talavera" }
> = {
  pendiente: { texto: "Por surtir", tono: "revisar" },
  excede: { texto: "Por autorizar", tono: "alerta" },
  surtida: { texto: "Surtido", tono: "ok" },
  autorizada: { texto: "Excedente autorizado", tono: "talavera" },
  parcial: { texto: "Surtido en parte", tono: "talavera" },
  pospuesta: { texto: "Al siguiente periodo", tono: "neutral" },
  rechazada: { texto: "Rechazado", tono: "alerta" },
};

export function PillPedido({ q }: { q: Requisicion }) {
  const e = ESTADO_PEDIDO[q.estado];
  return (
    <Pill tono={e.tono} punto>
      {e.texto}
    </Pill>
  );
}

export const TONO_TEXTO = {
  ok: "text-muted-foreground",
  revisar: "text-azafran-ink",
  alerta: "text-chile",
} as const;

export function resumenPedido(q: Requisicion) {
  return q.articulos.map((a) => a.nombre).join(", ");
}

export type SeccionPresupuestos =
  "/presupuestos" | "/presupuestos/pedidos" | "/presupuestos/anual";

/** Encabezado común: cada parte de Presupuestos es su propia página. */
export function EncabezadoPresupuestos({
  actual,
}: {
  actual: SeccionPresupuestos;
}) {
  const { estado } = useDemo();
  const abiertos = estado.requisiciones.filter(
    (q) => q.estado === "excede" || q.estado === "pendiente",
  ).length;
  return (
    <PageHeader
      migas={[{ nombre: "Operación" }, { nombre: "Presupuestos" }]}
      titulo="Presupuestos"
      insignia={<InsigniaTitulo>Al {diaCorto(AHORA)}</InsigniaTitulo>}
      pestanas={
        <PildorasEnlace
          etiqueta="Secciones de presupuestos"
          actual={actual}
          opciones={[
            { href: "/presupuestos", nombre: "Cómo van" },
            {
              href: "/presupuestos/pedidos",
              nombre: "Pedidos",
              cuenta: abiertos,
            },
            { href: "/presupuestos/anual", nombre: "Año" },
          ]}
        />
      }
      acciones={<BotonPedido />}
    />
  );
}

export function BotonPedido({ unidad }: { unidad?: string }) {
  return (
    <Button
      render={
        <Link
          href={
            unidad
              ? `/presupuestos/pedidos/nuevo?unidad=${unidad}`
              : "/presupuestos/pedidos/nuevo"
          }
        />
      }
      nativeButton={false}
    >
      <PackagePlus />
      Hacer pedido
    </Button>
  );
}

/**
 * Barra del presupuesto: lo gastado, lo que agregaría un pedido nuevo y una
 * raya donde debería ir hoy según los días que van del periodo.
 */
export function BarraPresupuesto({
  g,
  extra = 0,
  className,
}: {
  g: GastoPeriodo;
  extra?: number;
  className?: string;
}) {
  const tono = comoVa(g).tono;
  const a = Math.min(1, g.gastado / g.monto);
  const b = Math.min(1 - a, extra / g.monto);
  const pasa = g.gastado + extra > g.monto;
  return (
    <div className={cn("relative h-2.5 rounded-full bg-muted", className)}>
      <div className="flex h-full overflow-hidden rounded-full">
        <div
          className={cn(
            "h-full",
            tono === "alerta"
              ? "bg-chile"
              : tono === "revisar"
                ? "bg-azafran"
                : "bg-foreground",
          )}
          style={{ width: `${a * 100}%` }}
        />
        {b > 0 && (
          <div
            className={cn(
              "h-full border-l-2 border-card",
              pasa ? "bg-chile/60" : "bg-talavera",
            )}
            style={{ width: `${b * 100}%` }}
          />
        )}
      </div>
      <span
        className="absolute -top-1 h-[18px] w-px bg-foreground/60"
        style={{ left: `${g.ritmo * 100}%` }}
        aria-hidden
      />
    </div>
  );
}
