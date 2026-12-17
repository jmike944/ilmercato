"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarHeart,
  Cake,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Repeat,
  Sparkles,
  Star,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { nombreUnidad, unidadesDeSede } from "@/lib/data/grupo";
import { sedesEnAlcance } from "@/lib/sedes";
import { hora, partes } from "@/lib/formato";
import { previasA, type Invitado, type Lugar, type Motivo } from "@/lib/hoy";
import type { ResumenCliente } from "@/lib/selectores";
import { pendientesDeRol, type Pendiente } from "@/lib/pendientes";
import { NAV } from "@/components/shell/navegacion";
import { PuntoUnidad } from "@/components/kit";
import { Portada, PortadaCargando } from "@/components/portada";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Fila {
  inv: Invitado;
  r: ResumenCliente | undefined;
  m: Motivo;
}

// ─── Título: el restaurante, y se cambia tocándolo ──────────────────────────

export function SelectorRestaurante({
  lugar,
  cuentaDe,
}: {
  lugar: Lugar;
  cuentaDe: (l: Lugar) => number;
}) {
  const { estado, setUnidad, setVerTodos } = useDemo();
  const sedes = sedesEnAlcance(estado.sede).filter((s) => s.id !== "catering");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="-mx-1 rounded-xl px-1 text-left text-balance outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/40">
        {lugar === "todos" ? "Todos los restaurantes" : nombreUnidad(lugar)}
        <ChevronDown
          className="ml-1.5 inline size-5 align-[-0.05em] text-muted-foreground"
          strokeWidth={1.75}
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="max-h-[min(70dvh,560px)] w-72 p-1.5"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem
            className="gap-2.5 py-2"
            onClick={() => setVerTodos(true)}
          >
            <span className="flex-1 text-[13.5px]">Todos los restaurantes</span>
            <span className="text-[12px] text-muted-foreground num">
              {cuentaDe("todos")} hoy
            </span>
            {lugar === "todos" && <Check className="size-4" />}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {sedes.map((sede) => (
          <DropdownMenuGroup key={sede.id}>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{sede.nombre}</DropdownMenuLabel>
            {unidadesDeSede(sede.id).map((u) => (
              <DropdownMenuItem
                key={u.id}
                className="gap-2.5 py-2"
                onClick={() => setUnidad(u.id)}
              >
                <PuntoUnidad unidad={u.id} />
                <span className="flex-1 text-[13.5px]">
                  {nombreUnidad(u.id)}
                </span>
                <span className="text-[12px] text-muted-foreground num">
                  {cuentaDe(u.id)} hoy
                </span>
                {u.id === lugar && <Check className="size-4" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ─── Cuántos vienen hoy ─────────────────────────────────────────────────────

export function TarjetaClientesHoy({
  filas,
  totalAyer,
  reloj,
}: {
  filas: Fila[];
  totalAyer: number;
  reloj: number;
}) {
  const total = filas.length;
  const recurrentes = filas.filter((f) => previasA(f.r).length > 0).length;
  const nuevos = total - recurrentes;
  const diferencia = total - totalAyer;

  return (
    <section
      aria-labelledby="clientes-hoy"
      className="flex flex-col rounded-[28px] border bg-card p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="clientes-hoy" className="text-[14px] text-muted-foreground">
          Clientes de hoy
        </h2>
        <span className="text-[13px] num">Ayer {totalAyer}</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-2">
        <span className="display text-[68px] leading-[0.95] tracking-[-0.03em] num">
          {total}
        </span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-card px-3 text-[13px] num">
          {diferencia === 0 ? (
            "Igual que ayer"
          ) : (
            <>
              <Triangulo arriba={diferencia > 0} />
              {Math.abs(diferencia)} {diferencia > 0 ? "más" : "menos"} que ayer
            </>
          )}
        </span>
      </div>
      <p className="mt-2.5 text-[13.5px] leading-snug text-muted-foreground">
        {recurrentes} ya son clientes, {nuevos}{" "}
        {nuevos === 1 ? "viene" : "vienen"} por primera vez
      </p>
      <BarrasPorHora invitados={filas.map((f) => f.inv)} reloj={reloj} />
    </section>
  );
}

function Triangulo({ arriba }: { arriba: boolean }) {
  return (
    <svg
      viewBox="0 0 10 10"
      className={cn("size-2.5", arriba ? "text-albahaca" : "text-chile")}
      aria-hidden
    >
      <path
        d={arriba ? "M5 1.5 9 8.5H1z" : "M5 8.5 1 1.5h8z"}
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Llegadas por hora, del archivo de OpenTable.
 * La hora en curso va sólida; las que ya pasaron, en gris; las que vienen, rayadas.
 */
function BarrasPorHora({
  invitados,
  reloj,
}: {
  invitados: Invitado[];
  reloj: number;
}) {
  const ahora = partes(reloj).hora;
  const horas = invitados.map((i) => partes(i.hora).hora);
  if (horas.length === 0) return null;
  const desde = Math.min(...horas, ahora);
  const hasta = Math.max(...horas, ahora);
  const barras = Array.from({ length: hasta - desde + 1 }, (_, k) => {
    const h = desde + k;
    return { h, n: horas.filter((x) => x === h).length };
  });
  const max = Math.max(...barras.map((b) => b.n), 1);
  const etiqueta = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const resumen = barras
    .filter((b) => b.n > 0)
    .map((b) => `${etiqueta(b.h)}, ${b.n}`)
    .join("; ");

  return (
    <figure className="mt-auto pt-6">
      <div
        role="img"
        aria-label={`Llegadas por hora: ${resumen}. Ahora son las ${etiqueta(ahora)}.`}
        className="flex h-16 items-end gap-1.5"
      >
        {barras.map((b) => {
          const estado =
            b.h === ahora ? "ahora" : b.h < ahora ? "paso" : "viene";
          return (
            <div
              key={b.h}
              title={`${etiqueta(b.h)}, ${b.n} ${b.n === 1 ? "cliente" : "clientes"}`}
              className={cn(
                "min-w-0 flex-1 rounded-[5px]",
                estado === "ahora" && "bg-talavera",
                estado === "paso" && "rayado-paso",
                estado === "viene" && "rayado-viene",
              )}
              style={{
                height: b.n ? `${Math.max(14, (b.n / max) * 100)}%` : "3px",
              }}
            />
          );
        })}
      </div>
      <figcaption className="mt-2 flex justify-between text-[11.5px] text-muted-foreground num">
        <span>{etiqueta(desde)}</span>
        <span className="text-talavera-ink">
          Ahora, {barras.find((b) => b.h === ahora)?.n ?? 0} a las{" "}
          {etiqueta(ahora)}
        </span>
        <span>{etiqueta(hasta)}</span>
      </figcaption>
    </figure>
  );
}

// ─── A quién atender primero ────────────────────────────────────────────────

export const ICONO_MOTIVO: Record<Motivo["clave"], LucideIcon> = {
  evento: CalendarHeart,
  fecha: Cake,
  "no-llego": CircleAlert,
  "se-fue": CircleAlert,
  regresa: Undo2,
  nuevo: Sparkles,
  frecuente: Star,
  recurrente: Repeat,
};

/** Mismo tamaño que el carrusel, mientras se cargan los datos guardados. */
export const HallazgosCargando = PortadaCargando;

export function Hallazgos({
  filas,
  conRestaurante = false,
  hechos,
  onHacer,
}: {
  filas: Fila[];
  /** Con todos los restaurantes, cada tarjeta dice a cuál viene */
  conRestaurante?: boolean;
  hechos: Record<string, { texto: string } | undefined>;
  onHacer: (f: Fila) => void;
}) {
  const pendientes = filas.filter(
    (f) => f.m.accion && !hechos[f.inv.clienteId],
  );
  // Los tres primeros por prioridad; si ya se atendieron, siguen visibles con su palomita.
  const [lista] = useState(() =>
    (pendientes.length ? pendientes : filas.filter((f) => f.m.accion)).slice(
      0,
      3,
    ),
  );

  return (
    <Portada
      etiqueta="A quién atender primero"
      diapositivas={lista.map((f) => ({
        id: f.inv.id,
        icono: ICONO_MOTIVO[f.m.clave],
        etiqueta: f.m.etiqueta,
        titulo: f.r?.cliente.nombre ?? "",
        href: `/clientes/${f.inv.clienteId}`,
        meta: `${conRestaurante ? `${nombreUnidad(f.inv.unidad)}, ` : ""}${hora(f.inv.hora)}, ${f.inv.situacion.toLowerCase()}, ${f.inv.personas} personas`,
        texto: f.m.texto,
        accion: f.m.accion && {
          texto: f.m.accion.boton,
          onClick: () => onHacer(f),
        },
        hecho: hechos[f.inv.clienteId]?.texto,
      }))}
    />
  );
}

// ─── Lo que espera en otras secciones ───────────────────────────────────────

const TONO_PENDIENTE: Record<Pendiente["tono"], string> = {
  revisar: "bg-azafran-soft text-azafran-ink",
  alerta: "bg-chile-soft text-chile",
  talavera: "bg-talavera-soft text-talavera-ink",
};

export function TeNecesitan() {
  const { estado } = useDemo();
  const lista = pendientesDeRol(estado, estado.rol);
  if (lista.length === 0) return null;
  return (
    <section aria-labelledby="te-necesitan" className="flex flex-col gap-3">
      <h2 id="te-necesitan" className="px-1 text-[17px] tracking-[-0.01em]">
        Te necesitan
      </h2>
      <ul className="divide-y rounded-[24px] border bg-card px-4 sm:px-5">
        {lista.map((p) => {
          const Icono =
            NAV.find((n) => p.href.startsWith(n.href))?.icono ?? CircleAlert;
          return (
            <li key={p.clave}>
              <Link
                href={p.href}
                className="group flex items-center gap-3.5 py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <span
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-full",
                    TONO_PENDIENTE[p.tono],
                  )}
                >
                  <Icono className="size-5" strokeWidth={1.6} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-snug">
                    {p.titulo}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
                    {p.detalle}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
