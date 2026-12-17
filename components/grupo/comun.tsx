import { cn } from "@/lib/utils";
import { pct } from "@/lib/formato";
import { Pill } from "@/components/kit";
import { TONO_TEXTO } from "@/components/presupuestos/comun";

/** "+7%" en verde o "−3%" en rojo, contra el mismo periodo de 2025. */
export function Cambio({
  valor,
  contra,
  className,
}: {
  valor: number;
  contra?: string;
  className?: string;
}) {
  const sube = valor >= 0;
  return (
    <Pill tono={sube ? "ok" : "alerta"} className={className}>
      {sube ? "+" : "−"}
      {pct(Math.abs(valor))}
      {contra && ` ${contra}`}
    </Pill>
  );
}

/** Dato chico dentro de una tarjeta: título, valor y una línea de detalle. */
export function Dato({
  titulo,
  valor,
  detalle,
  tono = "ok",
  children,
}: {
  titulo: string;
  valor: React.ReactNode;
  detalle?: React.ReactNode;
  tono?: keyof typeof TONO_TEXTO;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-xl border bg-tile px-3 py-2.5">
      <dt className="text-[11.5px] text-muted-foreground">{titulo}</dt>
      <dd className="num mt-0.5 truncate text-[14px]">{valor}</dd>
      {children}
      {detalle && (
        <dd className={cn("mt-0.5 truncate text-[12px]", TONO_TEXTO[tono])}>
          {detalle}
        </dd>
      )}
    </div>
  );
}

export const PUNTO_AVISO = {
  alerta: "bg-chile",
  revisar: "bg-azafran",
} as const;
