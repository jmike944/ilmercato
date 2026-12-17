"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { useMontado } from "@/lib/montado";
import { NAV, type ItemNav } from "./navegacion";
import { useCuentasNav } from "./cuentas";

/** Las tres primeras secciones del rol van en la barra; el resto, en «Más». */
export const PESTANAS = 3;

/**
 * Barra de pestañas flotante del celular, como la de una app.
 * En pantallas grandes manda el menú lateral.
 */
export function BarraPestanas({
  onMas,
  conRuta = true,
}: {
  onMas: () => void;
  /** Falso mientras la ruta no se conoce (respaldo del Suspense) */
  conRuta?: boolean;
}) {
  return conRuta ? (
    <BarraConRuta onMas={onMas} />
  ) : (
    <Barra onMas={onMas} ruta={null} />
  );
}

function BarraConRuta({ onMas }: { onMas: () => void }) {
  const ruta = usePathname();
  return <Barra onMas={onMas} ruta={ruta} />;
}

function Barra({ onMas, ruta }: { onMas: () => void; ruta: string | null }) {
  const { estado } = useDemo();
  const cuentas = useCuentasNav();
  // Las cuentas y el rol dependen de lo guardado en el navegador. Esta barra
  // se hidrata después (va en un Suspense), cuando ya se leyó lo guardado: hasta
  // entonces dibuja lo mismo que el servidor, el rol con el que abre la demo.
  const montado = useMontado();
  const rol = montado ? estado.rol : "direccion";

  const nav = NAV.filter((n) => n.roles.includes(rol));
  const pestanas = nav.slice(0, PESTANAS);
  const resto = nav.slice(PESTANAS);
  const enResto = ruta ? resto.some((n) => ruta.startsWith(n.href)) : false;
  const cuentaResto = resto.reduce((s, n) => s + (cuentas[n.href] ?? 0), 0);

  return (
    <nav
      aria-label="Secciones"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),12px)] lg:hidden no-print"
    >
      {/* Desvanece lo que pasa por debajo para que la barra se lea limpia */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-lienzo via-lienzo/80 to-transparent"
      />
      <ul
        className="pointer-events-auto relative mx-auto grid max-w-md gap-1 rounded-full border bg-card p-1.5"
        style={{
          gridTemplateColumns: `repeat(${pestanas.length + 1}, minmax(0, 1fr))`,
        }}
      >
        {pestanas.map((item) => (
          <li key={item.href}>
            <Pestana
              item={item}
              activo={ruta ? ruta.startsWith(item.href) : false}
              cuenta={montado ? cuentas[item.href] : 0}
            />
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={onMas}
            aria-label={
              montado && cuentaResto
                ? `Más secciones, ${cuentaResto} pendientes`
                : "Más secciones"
            }
            className={cn(
              "flex h-[54px] w-full flex-col items-center justify-center gap-1 rounded-full text-[11px] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
              enResto
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="relative">
              <Ellipsis className="size-[21px]" strokeWidth={1.6} aria-hidden />
              {montado && cuentaResto > 0 && <Punto activo={enResto} />}
            </span>
            Más
          </button>
        </li>
      </ul>
    </nav>
  );
}

function Pestana({
  item,
  activo,
  cuenta,
}: {
  item: ItemNav;
  activo: boolean;
  cuenta?: number;
}) {
  const Icono = item.icono;
  return (
    <Link
      href={item.href}
      aria-current={activo ? "page" : undefined}
      aria-label={cuenta ? `${item.nombre}, ${cuenta} pendientes` : item.nombre}
      className={cn(
        "flex h-[54px] flex-col items-center justify-center gap-1 rounded-full px-1 text-[11px] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
        activo
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span className="relative">
        <Icono className="size-[21px]" strokeWidth={1.6} aria-hidden />
        {cuenta ? (
          <span
            aria-hidden
            className={cn(
              "absolute -top-1.5 -right-3 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-chile px-1 text-[10px] leading-none font-medium text-white ring-2 num",
              activo ? "ring-primary" : "ring-card",
            )}
          >
            {cuenta}
          </span>
        ) : null}
      </span>
      <span className="max-w-full truncate">{item.corto ?? item.nombre}</span>
    </Link>
  );
}

function Punto({ activo }: { activo: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -top-0.5 -right-1 size-2 rounded-full bg-chile ring-2",
        activo ? "ring-primary" : "ring-card",
      )}
    />
  );
}
