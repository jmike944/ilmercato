"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  Building2,
  ChevronsUpDown,
  Download,
  Flag,
  MoonStar,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Share,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoIlMercato, MarcaO } from "@/components/marca/logo";
import { useBarraPlegada } from "@/lib/barra";
import { useDemo } from "@/lib/store";
import { SEDES, type Alcance } from "@/lib/data/grupo";
import { TODAS, nombreAlcance, unidadesEnAlcance } from "@/lib/sedes";
import { AHORA, faltan, diaCorto, plural } from "@/lib/formato";
import { useInstalar } from "@/lib/instalar";
import { NAV } from "./navegacion";
import { useCuentasNav } from "./cuentas";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Con el menú plegado solo quedan los íconos, centrados; el nombre de cada
 * cosa sigue para lectores de pantalla y aparece al pasar el mouse.
 */
function ConNombre({
  nombre,
  activo,
  children,
}: {
  nombre: string;
  /** Solo con el menú plegado: abierto, el nombre ya se ve */
  activo: boolean;
  children: React.ReactElement;
}) {
  return (
    <Tooltip disabled={!activo}>
      <TooltipTrigger render={children} />
      <TooltipContent side="right" sideOffset={10}>
        {nombre}
      </TooltipContent>
    </Tooltip>
  );
}

export function Sidebar({
  onNavegar,
  variante = "lateral",
}: {
  onNavegar?: () => void;
  /** "hoja": dentro de la hoja «Más» del celular, sin logo y con asa */
  variante?: "lateral" | "hoja";
}) {
  const { estado, setSede, reiniciar } = useDemo();
  const { resolvedTheme, setTheme } = useTheme();
  const { plegada: plegadaGuardada, alternar } = useBarraPlegada();
  // Solo el menú de escritorio se pliega; la hoja «Más» del celular siempre va completa.
  const plegada = variante === "lateral" && plegadaGuardada;
  const [montado, setMontado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- el tema solo se conoce en el navegador
  useEffect(() => setMontado(true), []);

  const sede = nombreAlcance(estado.sede);

  const cuentas = useCuentasNav();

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
    <div
      className={cn(
        "flex flex-col gap-4 border border-sidebar-border bg-sidebar p-3 text-sidebar-foreground",
        variante === "lateral"
          ? "h-full overflow-x-hidden overflow-y-auto rounded-[20px] [scrollbar-width:none] plegada:items-center plegada:px-2"
          : "rounded-[24px]",
      )}
    >
      {variante === "lateral" ? (
        <div className="flex items-center justify-between gap-2 pt-2 pl-2 plegada:flex-col plegada:gap-3 plegada:pl-0">
          <LogoIlMercato
            leyenda={false}
            barras={false}
            className="h-[15px] plegada:hidden"
          />
          <MarcaO className="hidden plegada:block" />
          <ConNombre nombre="Abrir el menú" activo={plegada}>
            <button
              type="button"
              onClick={alternar}
              aria-label={plegada ? "Abrir el menú" : "Plegar el menú"}
              aria-expanded={!plegada}
              className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              {plegada ? (
                <PanelLeftOpen className="size-[18px]" strokeWidth={1.6} />
              ) : (
                <PanelLeftClose className="size-[18px]" strokeWidth={1.6} />
              )}
            </button>
          </ConNombre>
        </div>
      ) : (
        <div
          aria-hidden
          className="mx-auto mt-0.5 h-1 w-10 rounded-full bg-foreground/15"
        />
      )}

      <DropdownMenu>
        <ConNombre nombre={`Sede: ${sede.nombre}`} activo={plegada}>
          <DropdownMenuTrigger
            aria-label={`Sede: ${sede.nombre}. Cambiar de sede`}
            className="flex w-full items-center gap-3 rounded-xl border border-sidebar-border bg-card px-3 py-2.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 plegada:relative plegada:size-11 plegada:justify-center plegada:p-0"
          >
            <Building2
              className="hidden size-[18px] plegada:block"
              strokeWidth={1.6}
              aria-hidden
            />
            {estado.sede !== "todas" && (
              <span
                aria-hidden
                className="absolute top-1.5 right-1.5 hidden size-2 rounded-full bg-talavera plegada:block"
              />
            )}
            <span className="min-w-0 flex-1 plegada:sr-only">
              <span className="block truncate text-[14px]">{sede.nombre}</span>
              <span className="block truncate text-[12px] text-muted-foreground">
                {sede.detalle}
              </span>
            </span>
            <ChevronsUpDown
              className="size-4 text-muted-foreground plegada:hidden"
              aria-hidden
            />
          </DropdownMenuTrigger>
        </ConNombre>
        <DropdownMenuContent
          side={plegada ? "right" : "bottom"}
          align="start"
          className="w-64 p-1.5"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>Qué ver en toda la plataforma</DropdownMenuLabel>
            {(
              [
                { id: "todas", ...TODAS },
                ...SEDES.map((s) => ({
                  id: s.id,
                  nombre: s.nombre,
                  detalle: s.detalle,
                })),
              ] as { id: Alcance; nombre: string; detalle: string }[]
            ).map((s) => (
              <DropdownMenuItem
                key={s.id}
                className="py-2"
                onClick={() => setSede(s.id)}
              >
                <span className="flex-1">
                  <span className="block text-[13.5px]">{s.nombre}</span>
                  <span className="block text-[12px] text-muted-foreground">
                    {s.id === "todas"
                      ? s.detalle
                      : `${s.detalle} · ${plural(
                          unidadesEnAlcance(s.id).length,
                          "unidad",
                          "unidades",
                        )}`}
                  </span>
                </span>
                {s.id === estado.sede && <Check className="size-4" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Plegado, los íconos quedan al centro del alto del menú */}
      <div className="hidden flex-1 plegada:block" aria-hidden />

      <Suspense
        fallback={
          <NavPlataforma
            nav={nav}
            cuentas={montado ? cuentas : {}}
            onNavegar={onNavegar}
            plegada={plegada}
          />
        }
      >
        <NavConRuta
          nav={nav}
          cuentas={cuentas}
          onNavegar={onNavegar}
          plegada={plegada}
        />
      </Suspense>

      {/* Empuja lo de abajo al fondo del menú lateral */}
      <div className="flex-1" aria-hidden />

      {proximo && (
        <ConNombre
          nombre={`Próximo evento: ${proximo.titulo}, ${faltan(proximo.fechaEvento)}`}
          activo={plegada}
        >
          <Link
            href={`/eventos/${proximo.id}`}
            onClick={onNavegar}
            className="block rounded-xl border border-sidebar-border bg-card p-3 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 plegada:grid plegada:size-11 plegada:place-items-center plegada:p-0"
          >
            <span className="flex items-center gap-1.5 text-[12px] text-talavera-ink">
              <Flag className="size-3.5 plegada:size-[18px]" aria-hidden />
              <span className="plegada:sr-only">Próximo evento</span>
            </span>
            <span className="mt-1.5 block text-[13.5px] leading-snug plegada:sr-only">
              {proximo.titulo}
            </span>
            <span className="mt-0.5 block text-[12px] text-muted-foreground plegada:sr-only">
              {diaCorto(proximo.fechaEvento)}, {faltan(proximo.fechaEvento)},{" "}
              {proximo.invitados} personas
            </span>
          </Link>
        </ConNombre>
      )}

      <div className="flex flex-col gap-0.5 border-t border-sidebar-border pt-2 plegada:items-center plegada:self-stretch">
        <ConNombre nombre="Modo noche" activo={plegada}>
          <label className="flex h-9 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-[13.5px] hover:bg-sidebar-accent plegada:size-11 plegada:justify-center plegada:px-0">
            <MoonStar className="size-[18px]" strokeWidth={1.6} aria-hidden />
            <span className="flex-1 plegada:sr-only">Modo noche</span>
            <Switch
              checked={montado && resolvedTheme === "dark"}
              onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
              aria-label="Modo noche"
              className="plegada:sr-only"
            />
          </label>
        </ConNombre>
        <Instalar plegada={plegada} />
        <ConNombre nombre="Reiniciar la demo" activo={plegada}>
          <button
            type="button"
            onClick={() => setConfirmar(true)}
            className="flex h-9 items-center gap-3 rounded-lg px-2.5 text-left text-[13.5px] outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/40 plegada:size-11 plegada:justify-center plegada:px-0"
          >
            <RotateCcw className="size-[18px]" strokeWidth={1.6} aria-hidden />
            <span className="plegada:sr-only">Reiniciar la demo</span>
          </button>
        </ConNombre>
        <p className="px-2.5 pt-1.5 text-[11.5px] leading-snug text-muted-foreground plegada:hidden">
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
  plegada: boolean;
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
  plegada,
  activo: ruta,
}: PropsNav & { activo?: string }) {
  return (
    <nav
      aria-label="Plataforma"
      className="flex flex-col gap-1 plegada:items-center plegada:self-stretch"
    >
      <p className="px-2.5 pt-1 pb-1.5 text-[12px] text-muted-foreground plegada:sr-only">
        Plataforma
      </p>
      {nav.map((item) => {
        const activo = ruta ? ruta.startsWith(item.href) : false;
        const cuenta = cuentas[item.href];
        const Icono = item.icono;
        return (
          <ConNombre
            key={item.href}
            nombre={cuenta ? `${item.nombre}, ${cuenta}` : item.nombre}
            activo={plegada}
          >
            <Link
              href={item.href}
              onClick={onNavegar}
              aria-current={activo ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-xl px-2.5 text-[14px] whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 plegada:relative plegada:size-11 plegada:justify-center plegada:px-0",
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
              <span className="flex-1 plegada:sr-only">{item.nombre}</span>
              {cuenta ? (
                <span
                  className={cn(
                    "grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-medium num",
                    "plegada:absolute plegada:-top-0.5 plegada:-right-0.5 plegada:h-4 plegada:min-w-4 plegada:px-1 plegada:text-[10px]",
                    activo
                      ? "bg-sidebar-primary-foreground text-sidebar-primary"
                      : "bg-foreground text-background",
                  )}
                >
                  {cuenta}
                </span>
              ) : null}
            </Link>
          </ConNombre>
        );
      })}
    </nav>
  );
}

/** Instalar la app: botón en Chrome y Android; en iPhone, cómo hacerlo desde Safari. */
function Instalar({ plegada }: { plegada: boolean }) {
  const { estado, instalar } = useInstalar();
  if (estado === "lista")
    return (
      <ConNombre nombre="Instalar la app" activo={plegada}>
        <button
          type="button"
          onClick={instalar}
          className="flex h-9 items-center gap-3 rounded-lg px-2.5 text-left text-[13.5px] outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/40 plegada:size-11 plegada:justify-center plegada:px-0"
        >
          <Download className="size-[18px]" strokeWidth={1.6} aria-hidden />
          <span className="plegada:sr-only">Instalar la app</span>
        </button>
      </ConNombre>
    );
  if (estado === "ios")
    return (
      <p className="flex items-start gap-3 px-2.5 py-2 text-[13px] leading-snug plegada:hidden">
        <Share
          className="mt-px size-[18px] shrink-0"
          strokeWidth={1.6}
          aria-hidden
        />
        <span>
          Para instalarla en el iPhone, toca Compartir en Safari y luego Agregar
          a inicio.
        </span>
      </p>
    );
  return null;
}
