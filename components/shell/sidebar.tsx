"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ChevronsUpDown, Flag, MoonStar, RotateCcw, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  SEDES,
  nombreUnidad,
  unidadesDeSede,
  type UnidadId,
} from "@/lib/data/grupo";
import { ETAPAS_ABIERTAS } from "@/lib/data/catalogo";
import { esUrgente } from "@/components/cotizaciones/comun";
import { AHORA, faltan, diaCorto } from "@/lib/formato";
import { invitadosDeHoy, pendientesHoy } from "@/lib/hoy";
import { atrasados } from "@/lib/eventos";
import { porAtender } from "@/lib/mantenimiento";
import { NAV } from "./navegacion";
import { PuntoUnidad } from "@/components/kit";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function Marca({ className }: { className?: string }) {
  // Arcos de mercado: una "m" hecha con dos bóvedas.
  return (
    <svg viewBox="0 0 28 28" className={cn("size-7", className)} aria-hidden>
      <rect width="28" height="28" rx="8" className="fill-talavera" />
      <path
        d="M7 20v-7.5a3.5 3.5 0 0 1 7 0V20M14 20v-7.5a3.5 3.5 0 0 1 7 0V20"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sidebar({ onNavegar }: { onNavegar?: () => void }) {
  const router = useRouter();
  const { estado, resumenes, setSede, setUnidad, reiniciar } = useDemo();
  const { resolvedTheme, setTheme } = useTheme();
  const [montado, setMontado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- el tema solo se conoce en el navegador
  useEffect(() => setMontado(true), []);

  const sede = SEDES.find((s) => s.id === estado.sede)!;
  const unidades = unidadesDeSede(estado.sede);

  const deHoy = (u: UnidadId) => invitadosDeHoy(estado, u).length;

  const cuentas = useMemo(() => {
    const seguimiento = estado.cotizaciones.filter(
      (q) => ETAPAS_ABIERTAS.includes(q.etapa) && esUrgente(q),
    ).length;
    const porAutorizar = estado.requisiciones.filter(
      (q) => q.estado === "excede",
    ).length;
    return {
      "/hoy": pendientesHoy(estado, resumenes, estado.unidad),
      "/cotizaciones": seguimiento,
      "/eventos": atrasados(estado),
      "/mantenimiento": porAtender(estado),
      "/presupuestos": porAutorizar,
    } as Record<string, number>;
  }, [estado, resumenes]);

  const proximo = useMemo(
    () =>
      estado.cotizaciones
        .filter(
          (q) =>
            (q.etapa === "anticipo" || q.etapa === "liquidada") &&
            q.fechaEvento >= AHORA,
        )
        .sort((a, b) => a.fechaEvento - b.fechaEvento)[0],
    [estado.cotizaciones],
  );

  const nav = NAV.filter((n) => n.roles.includes(estado.rol));

  return (
    <div className="flex h-full flex-col gap-4 rounded-[20px] border border-sidebar-border bg-sidebar p-3 text-sidebar-foreground">
      <div className="flex items-center gap-2.5 px-2 pt-1.5">
        <Marca />
        <span className="display text-[21px] leading-none">Il Mercato</span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-xl border border-sidebar-border bg-card px-3 py-2.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px]">{sede.nombre}</span>
            <span className="block truncate text-[12px] text-muted-foreground">
              {sede.detalle}
            </span>
          </span>
          <ChevronsUpDown
            className="size-4 text-muted-foreground"
            aria-hidden
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-60 p-1.5">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Sedes del grupo</DropdownMenuLabel>
            {SEDES.filter((s) => s.id !== "catering").map((s) => (
              <DropdownMenuItem
                key={s.id}
                className="py-2"
                onClick={() => {
                  setSede(s.id);
                  const primera = unidadesDeSede(s.id)[0];
                  if (primera) setUnidad(primera.id);
                }}
              >
                <span className="flex-1">
                  <span className="block text-[13.5px]">{s.nombre}</span>
                  <span className="block text-[12px] text-muted-foreground">
                    {s.detalle}
                  </span>
                </span>
                {s.id === estado.sede && <Check className="size-4" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Suspense
        fallback={
          <NavPlataforma
            nav={nav}
            cuentas={montado ? cuentas : {}}
            onNavegar={onNavegar}
          />
        }
      >
        <NavConRuta nav={nav} cuentas={cuentas} onNavegar={onNavegar} />
      </Suspense>

      <div className="flex min-h-0 flex-1 flex-col">
        <p className="px-2.5 pt-1 pb-1.5 text-[12px] text-muted-foreground">
          Restaurantes
        </p>
        <ul className="-mx-1 flex flex-col gap-0.5 overflow-y-auto px-1">
          {unidades
            .filter((u) => u.id !== "silveri")
            .map((u) => {
              const activo = u.id === estado.unidad;
              const n = deHoy(u.id);
              return (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setUnidad(u.id);
                      onNavegar?.();
                      router.push("/hoy");
                    }}
                    className={cn(
                      "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13.5px] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
                      activo
                        ? "bg-sidebar-accent"
                        : "hover:bg-sidebar-accent/70",
                    )}
                  >
                    <PuntoUnidad unidad={u.id} />
                    <span className="flex-1 truncate">
                      {nombreUnidad(u.id)}
                    </span>
                    <span className="text-[11.5px] text-muted-foreground num">
                      {n
                        ? `${n} hoy`
                        : u.propiedad === "operada"
                          ? "operada"
                          : ""}
                    </span>
                  </button>
                </li>
              );
            })}
        </ul>
      </div>

      {proximo && (
        <Link
          href={`/eventos/${proximo.id}`}
          onClick={onNavegar}
          className="block rounded-xl border border-sidebar-border bg-card p-3 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <span className="flex items-center gap-1.5 text-[12px] text-talavera-ink">
            <Flag className="size-3.5" aria-hidden />
            Próximo evento
          </span>
          <span className="mt-1.5 block text-[13.5px] leading-snug">
            {proximo.titulo}
          </span>
          <span className="mt-0.5 block text-[12px] text-muted-foreground">
            {diaCorto(proximo.fechaEvento)}, {faltan(proximo.fechaEvento)},{" "}
            {proximo.invitados} personas
          </span>
        </Link>
      )}

      <div className="flex flex-col gap-0.5 border-t border-sidebar-border pt-2">
        <label className="flex h-9 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-[13.5px] hover:bg-sidebar-accent">
          <MoonStar className="size-[18px]" strokeWidth={1.6} aria-hidden />
          <span className="flex-1">Modo noche</span>
          <Switch
            checked={montado && resolvedTheme === "dark"}
            onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
            aria-label="Modo noche"
          />
        </label>
        <button
          type="button"
          onClick={() => setConfirmar(true)}
          className="flex h-9 items-center gap-3 rounded-lg px-2.5 text-left text-[13.5px] outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <RotateCcw className="size-[18px]" strokeWidth={1.6} aria-hidden />
          Reiniciar la demo
        </button>
        <p className="px-2.5 pt-1.5 text-[11.5px] leading-snug text-muted-foreground">
          Demo con datos ficticios. Nada se envía a clientes.
        </p>
      </div>

      <Dialog open={confirmar} onOpenChange={setConfirmar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Reiniciar la demo?</DialogTitle>
            <DialogDescription>
              Se borran los registros, cotizaciones y decisiones que hiciste en
              este navegador y vuelven los datos de ejemplo.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              onClick={() => {
                reiniciar();
                setConfirmar(false);
              }}
            >
              Reiniciar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type PropsNav = {
  nav: typeof NAV;
  cuentas: Record<string, number>;
  onNavegar?: () => void;
};

function NavConRuta(props: PropsNav) {
  const pathname = usePathname();
  // Este bloque se hidrata después de cargar lo guardado en el navegador:
  // las cuentas se muestran ya montado para que coincidan con el servidor.
  const [montado, setMontado] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- solo marca que ya se hidrató
  useEffect(() => setMontado(true), []);
  return (
    <NavPlataforma
      {...props}
      cuentas={montado ? props.cuentas : {}}
      activo={pathname}
    />
  );
}

function NavPlataforma({
  nav,
  cuentas,
  onNavegar,
  activo: ruta,
}: PropsNav & { activo?: string }) {
  return (
    <nav aria-label="Plataforma" className="flex flex-col gap-1">
      <p className="px-2.5 pt-1 pb-1.5 text-[12px] text-muted-foreground">
        Plataforma
      </p>
      {nav.map((item) => {
        const activo = ruta ? ruta.startsWith(item.href) : false;
        const cuenta = cuentas[item.href];
        const Icono = item.icono;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavegar}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "flex h-10 items-center gap-3 rounded-xl px-2.5 text-[14px] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
              activo
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "hover:bg-sidebar-accent",
            )}
          >
            <Icono
              className="size-[18px] shrink-0"
              strokeWidth={1.6}
              aria-hidden
            />
            <span className="flex-1">{item.nombre}</span>
            {cuenta ? (
              <span
                className={cn(
                  "grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-medium num",
                  activo
                    ? "bg-sidebar-primary-foreground text-sidebar-primary"
                    : "bg-foreground text-background",
                )}
              >
                {cuenta}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
