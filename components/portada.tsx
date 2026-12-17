"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Portada de Talavera: el panel azul noche con azulejo que, en cada pantalla,
 * marca lo primero que hay que atender. Va una sola por pantalla y arriba;
 * si nada pide atención, no aparece.
 */

/** Fondo azul noche de Talavera; el resplandor azafrán es la luz de la tarde. */
const FONDO = [
  "radial-gradient(70% 60% at 104% 104%, rgba(246,178,92,.95) 0%, rgba(240,150,80,.55) 38%, rgba(240,150,80,0) 72%)",
  "radial-gradient(75% 80% at 100% 0%, rgba(110,148,240,.6) 0%, rgba(110,148,240,0) 62%)",
  "linear-gradient(140deg, #1b2540 0%, #1d2d62 55%, #2848a6 100%)",
].join(", ");

/** El fondo con su azulejo, para armar una portada con contenido propio. */
export function FondoPortada({
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden rounded-[28px] text-white",
        className,
      )}
      style={{ background: FONDO, ...style }}
      {...props}
    >
      <MotivoTalavera />
      {children}
    </section>
  );
}

/** Mismo tamaño que la portada, mientras se cargan los datos guardados. */
export function PortadaCargando() {
  return <FondoPortada aria-hidden className="min-h-[248px]" />;
}

export interface Diapositiva {
  id: string;
  icono: LucideIcon;
  /** Por qué está aquí, en dos o tres palabras: «Tiene evento», «Falta el anticipo» */
  etiqueta: string;
  titulo: string;
  href?: string;
  /** Una línea de datos: hora, lugar, personas */
  meta?: React.ReactNode;
  texto?: React.ReactNode;
  accion?: {
    texto: string;
    href?: string;
    onClick?: () => void;
    icono?: LucideIcon;
  };
  /** Si ya se atendió, lo que se hizo; sustituye al botón */
  hecho?: string;
}

/** Hasta tres asuntos, del más urgente al menos, que se pasan deslizando. */
export function Portada({
  etiqueta,
  diapositivas,
  compacta = false,
  className,
}: {
  /** Qué reúne, para lectores de pantalla: «A quién atender primero» */
  etiqueta: string;
  diapositivas: Diapositiva[];
  /** Una franja delgada en vez del bloque alto de Clientes de hoy */
  compacta?: boolean;
  className?: string;
}) {
  const carril = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const total = diapositivas.length;
  const visible = Math.min(actual, Math.max(0, total - 1));

  const ir = (i: number) => {
    const el = carril.current;
    if (!el) return;
    const destino = Math.max(0, Math.min(total - 1, i));
    const quieto = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({
      left: destino * el.clientWidth,
      behavior: quieto ? "auto" : "smooth",
    });
  };

  if (total === 0) return null;

  return (
    <FondoPortada
      aria-roledescription={total > 1 ? "carrusel" : undefined}
      aria-label={etiqueta}
      className={cn(
        "flex",
        compacta ? "rounded-[22px]" : "min-h-[248px]",
        className,
      )}
    >
      <div
        ref={carril}
        tabIndex={total > 1 ? 0 : undefined}
        aria-label={total > 1 ? "Desliza para ver los siguientes" : undefined}
        onScroll={(e) => {
          const el = e.currentTarget;
          setActual(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="relative flex w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none] focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:ring-inset [&::-webkit-scrollbar]:hidden"
      >
        {diapositivas.map((d, i) => (
          <article
            key={d.id}
            aria-roledescription={total > 1 ? "diapositiva" : undefined}
            aria-label={total > 1 ? `${i + 1} de ${total}` : undefined}
            className={cn(
              "flex w-full shrink-0 snap-start flex-col",
              compacta
                ? "gap-3 px-5 py-4 md:flex-row md:items-end md:justify-between md:gap-6"
                : "p-5 sm:p-6",
            )}
          >
            <div className={cn(compacta && "min-w-0")}>
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 backdrop-blur-sm",
                  compacta ? "h-7 text-[12.5px]" : "h-8 text-[13px]",
                )}
              >
                <d.icono className="size-3.5" aria-hidden />
                {d.etiqueta}
              </span>
              <h2
                className={cn(
                  "display max-w-[24ch] text-balance",
                  compacta
                    ? "mt-2.5 text-[21px] leading-tight"
                    : "mt-4 text-[27px] leading-[1.1]",
                )}
              >
                {d.href ? (
                  <Link
                    href={d.href}
                    className="outline-none hover:underline focus-visible:underline"
                  >
                    {d.titulo}
                  </Link>
                ) : (
                  d.titulo
                )}
              </h2>
              {d.meta && (
                <p className="num mt-1 text-[13px] text-white/70">{d.meta}</p>
              )}
              {d.texto && (
                <p
                  className={cn(
                    "max-w-[46ch] leading-snug text-white/90",
                    compacta
                      ? "mt-1 line-clamp-2 text-[13.5px]"
                      : "mt-2.5 line-clamp-3 text-[14px]",
                  )}
                >
                  {d.texto}
                </p>
              )}
            </div>
            <div className={cn(compacta ? "shrink-0" : "mt-auto pt-5")}>
              {d.hecho ? (
                <span className="inline-flex h-10 items-center gap-1.5 text-[14px] text-white/85">
                  <Check className="size-4" aria-hidden />
                  {d.hecho}
                </span>
              ) : (
                d.accion && <BotonPortada {...d.accion} />
              )}
            </div>
          </article>
        ))}
      </div>
      {total > 1 && (
        <div
          className={cn(
            "num absolute flex items-center gap-1 text-[13px] text-white/75",
            compacta ? "top-3.5 right-4" : "top-5 right-5 sm:top-6 sm:right-6",
          )}
        >
          <BotonCarril
            etiqueta="Anterior"
            onClick={() => ir(visible - 1)}
            disabled={visible === 0}
          >
            <ChevronLeft className="size-4" />
          </BotonCarril>
          <span aria-live="polite">
            {visible + 1} de {total}
          </span>
          <BotonCarril
            etiqueta="Siguiente"
            onClick={() => ir(visible + 1)}
            disabled={visible === total - 1}
          >
            <ChevronRight className="size-4" />
          </BotonCarril>
        </div>
      )}
    </FondoPortada>
  );
}

const CLASE_BOTON =
  "inline-flex h-11 items-center gap-1.5 rounded-full bg-white pr-3.5 pl-4.5 text-[14.5px] text-[#15171c] outline-none transition-colors hover:bg-white/90 focus-visible:ring-3 focus-visible:ring-white/60";

/** El botón blanco de la portada: la única acción, la que resuelve el asunto. */
export function BotonPortada({
  texto,
  href,
  onClick,
  icono: Icono,
}: {
  texto: string;
  href?: string;
  onClick?: () => void;
  icono?: LucideIcon;
}) {
  const contenido = (
    <>
      {Icono && <Icono className="size-4" aria-hidden />}
      {texto}
      {!Icono && <ChevronRight className="size-4" aria-hidden />}
    </>
  );
  return href ? (
    <Link href={href} className={CLASE_BOTON}>
      {contenido}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={CLASE_BOTON}>
      {contenido}
    </button>
  );
}

function BotonCarril({
  etiqueta,
  onClick,
  disabled,
  children,
}: {
  etiqueta: string;
  onClick: () => void;
  disabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onClick={onClick}
      disabled={disabled}
      className="hidden size-8 place-items-center rounded-full outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-35 pointer-fine:grid"
    >
      {children}
    </button>
  );
}

/** Azulejo de Talavera en línea blanca: flor de ocho pétalos y cuartos de círculo en las esquinas. */
function MotivoTalavera() {
  // Cada portada lleva sus propios ids: el patrón no choca si hay dos en pantalla.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const azulejo = `azulejo-${id}`;
  const desvanece = `azulejo-desvanece-${id}`;
  const mascara = `azulejo-mascara-${id}`;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-0 -z-0 h-full w-[68%] text-white"
    >
      <defs>
        <pattern
          id={azulejo}
          width="92"
          height="92"
          patternUnits="userSpaceOnUse"
          x="0"
          y="-14"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="0.6" y="0.6" width="90.8" height="90.8" />
            <circle cx="46" cy="46" r="4.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((g) => (
              <path
                key={g}
                d="M46 39.5C51 33 51.5 26 46 19.5 40.5 26 41 33 46 39.5Z"
                transform={`rotate(${g} 46 46)`}
              />
            ))}
            <path d="M0 17A17 17 0 0 0 17 0M75 0A17 17 0 0 0 92 17M92 75A17 17 0 0 0 75 92M17 92A17 17 0 0 0 0 75" />
            <path d="M0 9A9 9 0 0 0 9 0M83 0A9 9 0 0 0 92 9M92 83A9 9 0 0 0 83 92M9 92A9 9 0 0 0 0 83" />
          </g>
          <g fill="currentColor">
            <circle cx="46" cy="3.5" r="1.6" />
            <circle cx="46" cy="88.5" r="1.6" />
            <circle cx="3.5" cy="46" r="1.6" />
            <circle cx="88.5" cy="46" r="1.6" />
          </g>
        </pattern>
        <linearGradient id={desvanece} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={mascara}>
          <rect width="100%" height="100%" fill={`url(#${desvanece})`} />
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${azulejo})`}
        mask={`url(#${mascara})`}
        opacity="0.17"
      />
    </svg>
  );
}
