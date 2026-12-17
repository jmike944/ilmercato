"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, ChevronDown, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  DONDE,
  ETAPAS,
  MOTIVOS_PERDIDA,
  DIAS_ALERTA,
  DIAS_SALDO,
  dondeDe,
  nombreDonde,
  organiza,
  siguienteEtapa,
  type DondeId,
} from "@/lib/data/catalogo";
import { MARCAS, colorUnidad, type Alcance } from "@/lib/data/grupo";
import { dondeEnAlcance, nombreAlcance } from "@/lib/sedes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Cotizacion, Etapa } from "@/lib/data/tipos";
import { AHORA, dias, diasEntre, dinero, fechaCorta } from "@/lib/formato";
import { controlDe, pagosDe } from "@/lib/eventos";
import { porElegir, totalesPorOpcion } from "@/lib/cotizaciones";
import { useRouter } from "next/navigation";
import { diasEnEtapa } from "@/lib/selectores";
import { Pill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const COLOR_ETAPA: Record<Etapa, string> = {
  solicitada: "#a3a7af",
  enviada: "var(--talavera)",
  aprobada: "var(--azafran)",
  anticipo: "#6fae86",
  liquidada: "var(--albahaca)",
  realizada: "#2f6b4a",
  perdida: "var(--chile)",
};

export const nombreEtapa = (e: Etapa) => ETAPAS.find((x) => x.id === e)!.nombre;

export function PillEtapa({ etapa }: { etapa: Etapa }) {
  const tono = {
    solicitada: "neutral",
    enviada: "talavera",
    aprobada: "revisar",
    anticipo: "ok",
    liquidada: "ok",
    realizada: "ok",
    perdida: "alerta",
  } as const;
  return (
    <Pill tono={tono[etapa]} punto>
      {nombreEtapa(etapa)}
    </Pill>
  );
}

/** Días que faltan para que venza el saldo de una cotización con anticipo. */
export const diasParaLiquidar = (q: Cotizacion) =>
  diasEntre(AHORA, dias(-DIAS_SALDO, q.fechaEvento));

export function esUrgente(q: Cotizacion) {
  if (q.etapa === "anticipo") return diasParaLiquidar(q) <= 3;
  const lim = DIAS_ALERTA[q.etapa];
  return lim != null && diasEnEtapa(q) >= lim;
}

/** Pasos del pipeline en orden; aquí sí es una secuencia, así que va numerada. */
export function Pasos({ q }: { q: Cotizacion }) {
  const orden: Etapa[] = [
    "solicitada",
    "enviada",
    "aprobada",
    "anticipo",
    "liquidada",
    "realizada",
  ];
  const perdida = q.etapa === "perdida";
  const hasta = perdida
    ? orden.indexOf(q.perdidaEn ?? "solicitada")
    : orden.indexOf(q.etapa);
  return (
    <ol className="flex flex-col">
      {orden.map((e, i) => {
        const paso = q.historial.find((h) => h.etapa === e);
        const hecho =
          i < hasta || (i === hasta && !perdida && q.etapa === "realizada");
        const actual = i === hasta && !perdida && q.etapa !== "realizada";
        return (
          <li key={e} className="grid grid-cols-[24px_1fr] gap-x-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full border text-[11px] num",
                  hecho && "border-albahaca bg-albahaca text-white",
                  actual &&
                    "border-talavera bg-talavera-soft text-talavera-ink",
                  !hecho && !actual && "text-muted-foreground",
                )}
              >
                {hecho ? <Check className="size-3.5" /> : i + 1}
              </span>
              {i < orden.length - 1 && (
                <span
                  className={cn(
                    "w-px flex-1",
                    hecho ? "bg-albahaca" : "bg-border",
                  )}
                  aria-hidden
                />
              )}
            </div>
            <div className="pb-3.5">
              <p
                className={cn(
                  "text-[13.5px] leading-6",
                  !hecho && !actual && "text-muted-foreground",
                )}
              >
                {nombreEtapa(e)}
              </p>
              {paso && (
                <p className="text-[12px] text-muted-foreground">
                  {fechaCorta(paso.fecha)}
                  {paso.nota
                    ? `, ${paso.nota.charAt(0).toLowerCase()}${paso.nota.slice(1)}`
                    : ""}
                </p>
              )}
            </div>
          </li>
        );
      })}
      {perdida && (
        <li className="grid grid-cols-[24px_1fr] gap-x-3">
          <span className="grid size-6 place-items-center rounded-full bg-chile text-white">
            <X className="size-3.5" />
          </span>
          <div>
            <p className="text-[13.5px] leading-6 text-chile">Perdida</p>
            <p className="text-[12px] text-muted-foreground">
              {q.motivoPerdida}
            </p>
          </div>
        </li>
      )}
    </ol>
  );
}

/** Botones para avanzar o perder una cotización. */
export function AccionesEtapa({
  q,
  compacto = false,
}: {
  q: Cotizacion;
  compacto?: boolean;
}) {
  const router = useRouter();
  const { estado, moverCotizacion, perderCotizacion, pagoEvento, elegirMenu } =
    useDemo();
  const [perder, setPerder] = useState(false);
  const [liquidar, setLiquidar] = useState(false);
  const [motivo, setMotivo] = useState(MOTIVOS_PERDIDA[0]);
  // Con varias opciones de menú, al aprobar se marca cuál eligió el cliente.
  const [elegir, setElegir] = useState(false);
  const [opcion, setOpcion] = useState(0);
  const sig = siguienteEtapa(q.etapa);
  // Liquidada y realizada ya son eventos: se cierran desde Eventos.
  if (
    q.etapa === "perdida" ||
    q.etapa === "realizada" ||
    q.etapa === "liquidada"
  )
    return null;
  const aviso = sig ? ETAPAS.find((e) => e.id === sig)!.aviso : "";
  const pagos = pagosDe(q, controlDe(estado, q));
  const opciones =
    sig === "aprobada" && porElegir(q) ? totalesPorOpcion(q) : [];
  const mover = () => {
    if (!sig) return;
    moverCotizacion(q.id);
    toast.success(`${q.folio} pasó a ${nombreEtapa(sig).toLowerCase()}`, {
      description:
        (sig === "anticipo"
          ? "La fecha queda apartada y ya aparece en Eventos. "
          : "") +
        (aviso
          ? `Se avisó al cliente: «${aviso}». En esta demo no sale ningún mensaje.`
          : ""),
    });
  };
  const confirmarLiquidacion = () => {
    if (pagos.saldo > 0)
      pagoEvento(q.id, pagos.saldo, "Saldo liquidado desde Cotizaciones");
    else moverCotizacion(q.id, "liquidada", "Liquidada desde Cotizaciones");
    setLiquidar(false);
    toast.success(`${q.folio} liquidada, ya es un evento confirmado`, {
      description: `Se avisó al cliente: «${ETAPAS.find((e) => e.id === "liquidada")!.aviso}». En esta demo no sale ningún mensaje.`,
      action: {
        label: "Ver evento",
        onClick: () => router.push(`/eventos/${q.id}`),
      },
    });
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size={compacto ? "sm" : "default"}
          onClick={() => setPerder(true)}
        >
          Marcar perdida
        </Button>
        {q.etapa === "anticipo" ? (
          <Button
            variant="talavera"
            size={compacto ? "sm" : "default"}
            onClick={() => setLiquidar(true)}
          >
            Liquidar y confirmar evento
          </Button>
        ) : (
          sig && (
            <Button
              variant="talavera"
              size={compacto ? "sm" : "default"}
              onClick={() => {
                if (opciones.length) {
                  setOpcion(0);
                  setElegir(true);
                } else mover();
              }}
            >
              Mover a {nombreEtapa(sig).toLowerCase()}
            </Button>
          )
        )}
      </div>
      <Dialog open={liquidar} onOpenChange={setLiquidar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Liquidar {q.folio}</DialogTitle>
            <DialogDescription>
              Registra el pago del saldo. La venta se cierra, sale del pipeline
              y el evento queda confirmado en Eventos.
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 rounded-xl border bg-tile p-3.5 text-[13.5px]">
            <dt className="text-muted-foreground">Total del evento</dt>
            <dd className="num text-right">{dinero(pagos.total)}</dd>
            <dt className="text-muted-foreground">Ya pagó</dt>
            <dd className="num text-right">{dinero(pagos.pagado)}</dd>
            <dt>Saldo que se registra</dt>
            <dd className="num text-right">{dinero(pagos.saldo)}</dd>
          </dl>
          <p className="text-[12.5px] text-muted-foreground">
            {q.titulo}, {fechaCorta(q.fechaEvento)}. El saldo vence el{" "}
            {fechaCorta(pagos.venceSaldo)}.
          </p>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button variant="talavera" onClick={confirmarLiquidacion}>
              Registrar {dinero(pagos.saldo)} y liquidar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={elegir} onOpenChange={setElegir}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Qué opción de menú eligió?</DialogTitle>
            <DialogDescription>
              {q.folio} pasa a aprobada y el total queda con la opción que
              elija.
            </DialogDescription>
          </DialogHeader>
          <div
            className="flex flex-col gap-2"
            role="radiogroup"
            aria-label="Opción elegida"
          >
            {opciones.map((o) => (
              <button
                key={o.letra}
                type="button"
                role="radio"
                aria-checked={opcion === o.i}
                onClick={() => setOpcion(o.i)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  opcion === o.i
                    ? "border-talavera bg-talavera-soft"
                    : "bg-card hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                    opcion === o.i && "border-talavera bg-talavera",
                  )}
                >
                  {opcion === o.i && (
                    <span className="size-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span className="min-w-0 flex-1 text-[14px]">
                  <span className="flex justify-between gap-3">
                    Opción {o.letra}
                    <span className="num">{dinero(o.total)}</span>
                  </span>
                  <span className="block text-[12.5px] leading-snug text-muted-foreground">
                    {o.opcion.nombre}, {dinero(o.precio)} por persona
                  </span>
                </span>
              </button>
            ))}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="talavera"
              onClick={() => {
                elegirMenu(q.id, opcion);
                mover();
                setElegir(false);
              }}
            >
              Aprobar con la opción {opciones[opcion]?.letra}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={perder} onOpenChange={setPerder}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Por qué se perdió {q.folio}?</DialogTitle>
            <DialogDescription>
              El motivo alimenta el reporte de dónde se pierden las
              cotizaciones.
            </DialogDescription>
          </DialogHeader>
          <div
            className="flex flex-col gap-2"
            role="radiogroup"
            aria-label="Motivo"
          >
            {MOTIVOS_PERDIDA.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={motivo === m}
                onClick={() => setMotivo(m)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[14px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  motivo === m
                    ? "border-talavera bg-talavera-soft"
                    : "bg-card hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "grid size-4 place-items-center rounded-full border",
                    motivo === m && "border-talavera bg-talavera",
                  )}
                >
                  {motivo === m && (
                    <span className="size-1.5 rounded-full bg-white" />
                  )}
                </span>
                {m}
              </button>
            ))}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              onClick={() => {
                perderCotizacion(q.id, motivo);
                setPerder(false);
                toast(`${q.folio} quedó como perdida`, {
                  description: `Motivo: ${motivo.toLowerCase()}.`,
                });
              }}
            >
              Marcar perdida
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Dónde se hace el evento ─────────────────────────────────────────────────

/** Filtro del tablero: todo, solo restaurantes de Il Mercato, un lugar, o catering. */
export type FiltroDonde = "todos" | "il-mercato" | DondeId;

export function cumpleDonde(q: Cotizacion, f: FiltroDonde) {
  if (f === "todos") return true;
  if (f === "il-mercato") return organiza(q.lugar) === "il-mercato";
  return dondeDe(q.lugar) === f;
}

export function nombreFiltroDonde(f: FiltroDonde) {
  if (f === "todos") return "Todos los lugares";
  if (f === "il-mercato") return "Todo Il Mercato";
  return nombreDonde(f);
}

/** La frase que acompaña las cifras del tablero filtrado. */
export function fraseFiltroDonde(f: FiltroDonde, alcance: Alcance = "todas") {
  if (f === "todos" && alcance !== "todas")
    return `Solo ${nombreAlcance(alcance).nombre}`;
  if (f === "todos")
    return "En los restaurantes de Il Mercato y catering de Silveri";
  if (f === "il-mercato")
    return "Solo Il Mercato: restaurantes, salones y jardín";
  if (f === "salones") return "Solo salones ejecutivos";
  if (f === "catering") return "Solo catering de Silveri";
  return `Solo ${nombreDonde(f)}`;
}

export function colorDonde(d: DondeId) {
  if (d === "catering") return MARCAS.silveri.color;
  if (d === "jardin") return "var(--muted-foreground)";
  if (d === "salones") return "#b39a7c";
  return colorUnidad(d);
}

/** Dónde es el evento, en pocas palabras: el restaurante, o Silveri y su destino. */
/** Dónde es el evento, como lo diría el equipo: «Terrazza Romana», «Catering Silveri a domicilio». */
export function textoDonde(q: Cotizacion) {
  const d = dondeDe(q.lugar);
  return d === "salones"
    ? q.lugar
    : d !== "catering"
      ? nombreDonde(d)
      : q.lugar === "A domicilio, Silveri"
        ? "Catering Silveri a domicilio"
        : `Catering Silveri en ${q.lugar}`;
}

export function DondeEvento({
  q,
  className,
}: {
  q: Cotizacion;
  className?: string;
}) {
  const d = dondeDe(q.lugar);
  const texto = textoDonde(q);
  return (
    <span className={cn("flex items-center gap-1.5", className)}>
      <span
        className="size-1.5 shrink-0 rounded-full"
        style={{ background: colorDonde(d) }}
        aria-hidden
      />
      {texto}
    </span>
  );
}

const VALORES_DONDE = new Set<string>([
  "todos",
  "il-mercato",
  ...DONDE.map((d) => d.id),
]);

export function filtroDondeDe(v: string | undefined): FiltroDonde {
  return v && VALORES_DONDE.has(v) ? (v as FiltroDonde) : "todos";
}

function ItemDonde({
  f,
  cuenta,
  children,
}: {
  f: FiltroDonde;
  cuenta: (f: FiltroDonde) => number;
  children: React.ReactNode;
}) {
  return (
    <DropdownMenuRadioItem value={f} closeOnClick className="py-1.5">
      {children}
      <span className="num ml-auto pl-3 text-[12px] text-muted-foreground">
        {cuenta(f)}
      </span>
    </DropdownMenuRadioItem>
  );
}

/** Menú para filtrar el tablero por restaurante o catering. */
export function MenuDonde({
  valor,
  onChange,
  cuenta,
}: {
  valor: FiltroDonde;
  onChange: (f: FiltroDonde) => void;
  /** Cotizaciones abiertas que hay con ese filtro */
  cuenta: (f: FiltroDonde) => number;
}) {
  // Solo los lugares de la sede elegida arriba del menú.
  const { estado } = useDemo();
  const lugares = DONDE.filter(
    (d) => d.organiza === "il-mercato" && dondeEnAlcance(estado.sede, d.id),
  );
  const conCatering = dondeEnAlcance(estado.sede, "catering");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant={valor === "todos" ? "outline" : "default"} />}
      >
        <MapPin />
        {nombreFiltroDonde(valor)}
        <ChevronDown className="opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-1.5">
        <DropdownMenuRadioGroup
          value={valor}
          onValueChange={(v) => onChange(v as FiltroDonde)}
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="font-normal">
              Cotizaciones abiertas en cada lugar
            </DropdownMenuLabel>
            <ItemDonde cuenta={cuenta} f="todos">
              Todos los lugares
            </ItemDonde>
          </DropdownMenuGroup>
          {lugares.length > 0 && <DropdownMenuSeparator />}
          {lugares.length > 0 && (
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                En Il Mercato
              </DropdownMenuLabel>
              {lugares.length > 1 && (
                <ItemDonde cuenta={cuenta} f="il-mercato">
                  Todo Il Mercato
                </ItemDonde>
              )}
              {lugares.map((d) => (
                <ItemDonde cuenta={cuenta} key={d.id} f={d.id}>
                  <span
                    className="size-2 rounded-full"
                    style={{ background: colorDonde(d.id) }}
                    aria-hidden
                  />
                  {d.nombre}
                </ItemDonde>
              ))}
            </DropdownMenuGroup>
          )}
          {conCatering && <DropdownMenuSeparator />}
          {conCatering && (
            <ItemDonde cuenta={cuenta} f="catering">
              <span
                className="size-2 rounded-full"
                style={{ background: colorDonde("catering") }}
                aria-hidden
              />
              Catering Silveri
            </ItemDonde>
          )}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
