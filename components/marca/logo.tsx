import { useId } from "react";
import { cn } from "@/lib/utils";

/*
 * Logo de Il Mercato Gentiloni en vectores. Se rehízo trazo por trazo sobre
 * el PNG original (253 x 61 px), así que las coordenadas son las de esa
 * rejilla. Las letras toman el color del texto (currentColor); las barras
 * verde y roja son fijas. Archivos sueltos en public/marca.
 */

type Clip = "cap" | "m" | "tag" | "n1" | "n2";
type Trazo = { d: string; clip?: Clip; union?: "bevel" };

/** Recortes: cortan parejo arriba y abajo las astas y diagonales */
const RECORTES: Record<Clip, [number, number, number, number]> = {
  cap: [0, 15.7, 253, 24.65],
  m: [57.44, 15.7, 22.76, 24.6],
  tag: [0, 49.5, 253, 10.25],
  n1: [99.84, 49.5, 6.89, 10.25],
  n2: [168, 49.5, 6.83, 10.25],
};

const MAYUSCULAS: Trazo[] = [
  { d: "M5.72 15V41", clip: "cap" },
  { d: "M20.45 15V39.2H32.95", clip: "cap" },
  { d: "M58.59 15V41M79.05 15V41", clip: "m" },
  { d: "M56.19 14L68.85 30.6L81.51 14", clip: "m", union: "bevel" },
  { d: "M107.46 16.85H94V39.1H108.09M94 30.8H106.25", clip: "cap" },
  {
    d: "M119.95 41V16.85H124.47A8.08 8.08 0 0 1 124.47 33.01H119.95M126.38 33L133.47 41.5",
    clip: "cap",
  },
  { d: "M164.11 20.6A11.3 11.3 0 1 0 164.95 34.32" },
  { d: "M174.35 41L183.93 16.6L193.61 41M176 34.33H192", clip: "cap" },
  { d: "M199.11 16.85H216.76M207.66 16.85V41", clip: "cap" },
  { d: "M246.7 28A11.15 11.15 0 1 1 224.4 28A11.15 11.15 0 1 1 246.7 28Z" },
];

const BARRA_O = "M247.5 16.4L223.95 39.75";

const LEYENDA: Trazo[] = [
  { d: "M77.93 51.99A4.55 4.55 0 1 0 78 57.1V55.35H74.5" },
  { d: "M91.25 50.05H86.4V59.2H91.3M86.4 54.62H90.3", clip: "tag" },
  { d: "M100.38 49V60.3M106.18 49V60.3", clip: "tag" },
  { d: "M97.51 47L108.91 62", clip: "n1" },
  { d: "M115.42 50.05H121.11M118.12 50.05V60.3", clip: "tag" },
  { d: "M129.28 49V60.3", clip: "tag" },
  { d: "M137.95 49V59.2H142.57", clip: "tag" },
  {
    d: "M159.78 54.6A4.48 4.48 0 1 1 150.82 54.6A4.48 4.48 0 1 1 159.78 54.6Z",
  },
  { d: "M168.5 49V60.3M174.29 49V60.3", clip: "tag" },
  { d: "M165.6 47L177 62", clip: "n2" },
  { d: "M183.73 49V60.3", clip: "tag" },
];

export const VERDE_MARCA = "#54835C";
export const ROJO_MARCA = "#D74F5E";

export function LogoIlMercato({
  className,
  leyenda = true,
  barras = true,
  titulo,
}: {
  className?: string;
  /** La línea «Gentiloni» debajo del nombre */
  leyenda?: boolean;
  /** Las barras verde y roja arriba del nombre */
  barras?: boolean;
  titulo?: string;
}) {
  // El recuadro se ajusta a lo que se dibuja: sin barras ni leyenda queda solo el nombre
  const arriba = barras ? 1.2 : 15.3;
  const abajo = leyenda ? 59.9 : 40.7;
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const trazo = (t: Trazo, i: number) => (
    <path
      key={i}
      d={t.d}
      clipPath={t.clip ? `url(#${id}-${t.clip})` : undefined}
      strokeLinejoin={t.union}
    />
  );
  return (
    <svg
      viewBox={`4.4 ${arriba} 244 ${+(abajo - arriba).toFixed(2)}`}
      role="img"
      aria-label={titulo ?? (leyenda ? "Il Mercato Gentiloni" : "Il Mercato")}
      className={cn("h-10 w-auto shrink-0", className)}
    >
      <defs>
        {Object.entries(RECORTES).map(([k, [x, y, w, h]]) => (
          <clipPath key={k} id={`${id}-${k}`}>
            <rect x={x} y={y} width={w} height={h} />
          </clipPath>
        ))}
      </defs>
      {barras && (
        <>
          <rect
            x={92.72}
            y={1.28}
            width={36.71}
            height={7.83}
            fill={VERDE_MARCA}
          />
          <rect
            x={129.43}
            y={1.28}
            width={36.71}
            height={7.83}
            fill={ROJO_MARCA}
          />
        </>
      )}
      <g fill="none" stroke="currentColor" strokeMiterlimit={4}>
        <g strokeWidth={2.3}>{MAYUSCULAS.map(trazo)}</g>
        <path d={BARRA_O} strokeWidth={2.4} />
        {leyenda && <g strokeWidth={1.1}>{LEYENDA.map(trazo)}</g>}
      </g>
    </svg>
  );
}

/** La «Ø» de Mercato sola: el logo del menú lateral plegado. */
export function MarcaO({
  className,
  titulo = "Il Mercato",
}: {
  className?: string;
  titulo?: string;
}) {
  return (
    <svg
      viewBox="221.6 14.6 28 28"
      role="img"
      aria-label={titulo}
      className={cn("size-7 shrink-0", className)}
    >
      <g fill="none" stroke="currentColor" strokeMiterlimit={4}>
        <path d={MAYUSCULAS[MAYUSCULAS.length - 1].d} strokeWidth={2.3} />
        <path d={BARRA_O} strokeWidth={2.4} />
      </g>
    </svg>
  );
}
