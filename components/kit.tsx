import { cn } from "@/lib/utils";
import { colorUnidad, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import { InfoIcon } from "lucide-react";
import Link from "next/link";

/** Contenedor principal: radio grande, solo borde. */
export function Panel({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-[20px] border bg-card p-5 sm:p-6", className)}
      {...props}
    />
  );
}

export function PanelHeader({
  title,
  count,
  right,
  className,
  as: Tag = "h2",
}: {
  title: React.ReactNode;
  count?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        className,
      )}
    >
      <Tag className="flex items-baseline gap-2 text-[17px] leading-tight font-normal tracking-[-0.01em]">
        {title}
        {count != null && (
          <span className="text-[13px] text-muted-foreground num">{count}</span>
        )}
      </Tag>
      {right}
    </div>
  );
}

/** Cuadro interior: radio medio, fondo apenas distinto. */
export function Tile({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-xl border bg-tile p-3.5", className)}
      {...props}
    />
  );
}

type Tono =
  "neutral" | "tinta" | "talavera" | "ok" | "revisar" | "alerta" | "contorno";

const TONOS: Record<Tono, string> = {
  neutral: "bg-muted text-foreground",
  tinta: "bg-primary text-primary-foreground",
  talavera: "bg-talavera-soft text-talavera-ink",
  ok: "bg-albahaca-soft text-albahaca",
  revisar: "bg-azafran-soft text-azafran-ink",
  alerta: "bg-chile-soft text-chile",
  contorno: "border bg-card text-foreground",
};

const PUNTO: Record<Tono, string> = {
  neutral: "bg-muted-foreground",
  tinta: "bg-primary-foreground",
  talavera: "bg-talavera",
  ok: "bg-albahaca",
  revisar: "bg-azafran",
  alerta: "bg-chile",
  contorno: "bg-muted-foreground",
};

export function Pill({
  tono = "neutral",
  punto,
  icono,
  className,
  children,
}: {
  tono?: Tono;
  punto?: boolean;
  icono?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] leading-none font-medium whitespace-nowrap [&_svg]:size-3.5",
        TONOS[tono],
        className,
      )}
    >
      {punto && (
        <span
          className={cn("size-1.5 rounded-full", PUNTO[tono])}
          aria-hidden
        />
      )}
      {icono}
      {children}
    </span>
  );
}

export function PuntoUnidad({
  unidad,
  className,
}: {
  unidad: UnidadId;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-block size-2 shrink-0 rounded-full", className)}
      style={{ background: colorUnidad(unidad) }}
      aria-hidden
    />
  );
}

export function NombreUnidad({
  unidad,
  className,
}: {
  unidad: UnidadId;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap",
        className,
      )}
    >
      <PuntoUnidad unidad={unidad} />
      {nombreUnidad(unidad)}
    </span>
  );
}

/** Cifra grande en la letra de títulos. */
export function Cifra({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("display text-[44px] leading-none", className)}>
      {children}
    </span>
  );
}

export function IconoCaja({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg border bg-card text-muted-foreground [&_svg]:size-4",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Nota({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 text-[12px] leading-snug text-muted-foreground",
        className,
      )}
    >
      <InfoIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Recomendación: el único lugar donde el azul talavera llena un área. */
export function Recomendacion({
  icono,
  children,
  className,
}: {
  icono?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border border-talavera/50 bg-talavera-soft p-3.5 text-[14px] leading-snug",
        className,
      )}
    >
      {icono && (
        <span className="mt-0.5 text-talavera-ink [&_svg]:size-4">{icono}</span>
      )}
      <div>{children}</div>
    </div>
  );
}

/** Indicación solo para quien presenta la demo. */
export function NotaDemo({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed px-3.5 py-2.5 text-[12px] leading-snug text-muted-foreground no-print",
        className,
      )}
    >
      <span className="font-medium text-foreground">Para la demo: </span>
      {children}
    </div>
  );
}

export function Avatar({
  nombre,
  className,
  color,
}: {
  nombre: string;
  className?: string;
  color?: string;
}) {
  const ini = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-muted text-[12px] font-medium text-foreground",
        className,
      )}
      style={
        color
          ? {
              background: `color-mix(in oklab, ${color} 18%, transparent)`,
              color,
            }
          : undefined
      }
      aria-hidden
    >
      {ini}
    </span>
  );
}

export interface Segmento {
  valor: number;
  color: string;
  etiqueta: string;
}

/** Barra partida en segmentos con leyenda, como la de "matched / check / no match". */
export function BarraSegmentos({
  segmentos,
  className,
  alto = "h-2.5",
}: {
  segmentos: Segmento[];
  className?: string;
  alto?: string;
}) {
  const total = segmentos.reduce((s, x) => s + x.valor, 0) || 1;
  return (
    <div className={className}>
      <div
        className={cn("flex gap-1", alto)}
        role="img"
        aria-label={segmentos
          .map((s) => `${s.etiqueta}: ${s.valor}`)
          .join(", ")}
      >
        {segmentos
          .filter((s) => s.valor > 0)
          .map((s) => (
            <span
              key={s.etiqueta}
              className="h-full rounded-full first:rounded-l-full"
              style={{
                width: `${(s.valor / total) * 100}%`,
                background: s.color,
              }}
            />
          ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-muted-foreground">
        {segmentos.map((s) => (
          <li key={s.etiqueta} className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ background: s.color }}
              aria-hidden
            />
            {s.etiqueta} <span className="num text-foreground">{s.valor}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Barra de avance simple con marca opcional. */
export function Avance({
  valor,
  tono = "tinta",
  marca,
  className,
}: {
  valor: number;
  tono?: "tinta" | "ok" | "revisar" | "alerta" | "talavera";
  marca?: number;
  className?: string;
}) {
  const color = {
    tinta: "bg-foreground",
    ok: "bg-albahaca",
    revisar: "bg-azafran",
    alerta: "bg-chile",
    talavera: "bg-talavera",
  }[tono];
  return (
    <div className={cn("relative h-2 rounded-full bg-muted", className)}>
      <div
        className={cn("h-full rounded-full", color)}
        style={{ width: `${Math.min(100, Math.max(0, valor * 100))}%` }}
      />
      {marca != null && (
        <span
          className="absolute -top-1 h-4 w-px bg-foreground/50"
          style={{ left: `${marca * 100}%` }}
          aria-hidden
        />
      )}
    </div>
  );
}

/** Grupo de píldoras para alternar vistas dentro de una tarjeta o encabezado. */
export function Pildoras<T extends string>({
  opciones,
  valor,
  onChange,
  className,
  etiqueta,
}: {
  opciones: { id: T; nombre: React.ReactNode; cuenta?: number }[];
  valor: T;
  onChange: (v: T) => void;
  className?: string;
  etiqueta: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={etiqueta}
      className={cn(
        "inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border bg-card p-1",
        className,
      )}
    >
      {opciones.map((o) => {
        const activo = o.id === valor;
        return (
          <button
            key={o.id}
            role="tab"
            type="button"
            aria-selected={activo}
            onClick={() => onChange(o.id)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
              activo
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.nombre}
            {o.cuenta != null && (
              <span
                className={cn(
                  "num text-[11.5px]",
                  activo ? "opacity-70" : "opacity-60",
                )}
              >
                {o.cuenta}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Como Pildoras, pero cada opción es una página. */
export function PildorasEnlace({
  opciones,
  actual,
  etiqueta,
  className,
}: {
  opciones: { href: string; nombre: React.ReactNode; cuenta?: number }[];
  actual: string;
  etiqueta: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={etiqueta}
      className={cn(
        "inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border bg-card p-1",
        className,
      )}
    >
      {opciones.map((o) => {
        const activo = o.href === actual;
        return (
          <Link
            key={o.href}
            href={o.href}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
              activo
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.nombre}
            {o.cuenta != null && (
              <span
                className={cn(
                  "num text-[11.5px]",
                  activo ? "opacity-70" : "opacity-60",
                )}
              >
                {o.cuenta}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function EnlaceCirculo({
  href,
  etiqueta,
  children,
}: {
  href: string;
  etiqueta: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={etiqueta}
      className="grid size-9 place-items-center rounded-full border bg-card text-foreground transition-colors hover:bg-muted [&_svg]:size-4"
    >
      {children}
    </Link>
  );
}

export function Vacio({
  titulo,
  children,
  accion,
}: {
  titulo: string;
  children?: React.ReactNode;
  accion?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed p-5">
      <p className="text-[15px]">{titulo}</p>
      {children && (
        <p className="text-[13px] text-muted-foreground">{children}</p>
      )}
      {accion}
    </div>
  );
}
