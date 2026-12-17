"use client";

// Google Calendar (simulado): la página para conectarlo, el panel en cada
// evento y la marca en la lista. Nada sale a Google: todo se deriva de la etapa
// de la cotización (lib/google-calendar.ts).

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlignLeft,
  ArrowRight,
  CalendarCheck,
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  CalendarSync,
  CalendarX,
  Check,
  Eye,
  Link2,
  LoaderCircle,
  MapPin,
  RefreshCw,
  UserPlus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import type { Cotizacion, ModoCalendario } from "@/lib/data/tipos";
import { fechaCorta, hora, plural } from "@/lib/formato";
import { controlDe } from "@/lib/eventos";
import {
  CUENTA_GOOGLE,
  MODOS,
  RUTA_GOOGLE,
  calendarioDe,
  calendarios,
  correoValido,
  cuandoSync,
  enGoogle,
  entradaGoogle,
  movimientos,
  paraTodos,
  resumenCalendarios,
  sincronizadoEn,
  type Calendario,
  type Persona,
} from "@/lib/google-calendar";
import {
  Avatar,
  IconoCaja,
  Nota,
  NotaDemo,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  Tile,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none placeholder:text-muted-foreground focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20 aria-invalid:border-chile";

const REGLAS = [
  {
    icono: <CalendarPlus />,
    titulo: "Con anticipo aparece como «Apartado»",
    detalle: "Entra como tentativo: cocina y piso ya pueden prepararse.",
  },
  {
    icono: <CalendarCheck />,
    titulo: "Al liquidarse, queda confirmado",
    detalle: "Se quita «Apartado» del título.",
  },
  {
    icono: <CalendarX />,
    titulo: "Si se pierde o se cancela, se borra",
    detalle: "Nadie se prepara para un evento que ya no va.",
  },
  {
    icono: <ArrowRight />,
    titulo: "Solo va de la plataforma a Google",
    detalle:
      "Los calendarios son de solo ver. Para mover un evento se cambia aquí y Google se actualiza solo.",
  },
];

// ─── Página: /eventos/google-calendar ────────────────────────────────────────

export function GoogleCalendarVista() {
  const { estado, reloj, modoCalendario } = useDemo();
  const g = estado.googleCalendar;
  const conectado = !!g.cuenta;
  const [conectar, setConectar] = useState(false);
  const [compartir, setCompartir] = useState<{
    id: string | null;
    abierto: boolean;
  }>({ id: null, abierto: false });
  const resumen = resumenCalendarios(estado, g.modo, reloj);
  const calCompartir = resumen.find((r) => r.cal.id === compartir.id)?.cal;

  const cambiarModo = (m: ModoCalendario) => {
    if (m === g.modo) return;
    modoCalendario(m);
    if (conectado)
      toast.success("Calendarios reacomodados", {
        description: `Ahora son ${plural(resumenCalendarios(estado, m, reloj).length, "calendario", "calendarios")}, ${m === "lugar" ? "uno por lugar" : "uno por coordinador"}. Los eventos se movieron solos.`,
      });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/eventos"
        migas={[
          { nombre: "Eventos", href: "/eventos" },
          { nombre: "Google Calendar" },
        ]}
        titulo="Google Calendar"
        insignia={
          <InsigniaTitulo tono={conectado ? "tinta" : "contorno"}>
            {conectado ? "Conectado" : "Sin conectar"}
          </InsigniaTitulo>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          {conectado ? (
            <PanelCuenta resumen={resumen} />
          ) : (
            <PanelIntro onConectar={() => setConectar(true)} />
          )}

          <Panel className="px-0 sm:px-0">
            <PanelHeader
              className="px-5 sm:px-6"
              title={
                conectado ? "Calendarios" : "Calendarios que se van a crear"
              }
              count={resumen.length}
            />
            <div className="mt-3 px-5 sm:px-6">
              <Pildoras
                etiqueta="Cómo acomodar los calendarios"
                valor={g.modo}
                onChange={cambiarModo}
                opciones={[
                  { id: "lugar", nombre: "Por lugar" },
                  { id: "coordinador", nombre: "Por coordinador" },
                ]}
              />
              <p className="mt-2.5 text-[13px] leading-snug text-muted-foreground">
                <span className="text-foreground">{MODOS[g.modo].nombre}.</span>{" "}
                {MODOS[g.modo].detalle}
              </p>
              <div className="mt-3 rounded-xl border bg-tile p-3.5 text-[12.5px] leading-snug">
                <p className="text-muted-foreground">
                  Todos se comparten también con:
                </p>
                <ul className="mt-1.5 flex flex-col gap-1">
                  {paraTodos(g.modo).map((p) => (
                    <LineaPersona key={p.correo} p={p} />
                  ))}
                </ul>
                <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
                  <Eye className="size-3.5 shrink-0" aria-hidden />
                  Todos con permiso de solo ver.
                </p>
              </div>
            </div>
            <ul className="mt-4">
              {resumen.map((r) => (
                <FilaCalendario
                  key={r.cal.id}
                  cal={r.cal}
                  extras={g.compartir[r.cal.id] ?? []}
                  eventos={r.eventos.length}
                  apartados={r.apartados}
                  confirmados={r.confirmados}
                  onCompartir={
                    conectado
                      ? () => setCompartir({ id: r.cal.id, abierto: true })
                      : undefined
                  }
                />
              ))}
            </ul>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="Cómo se sincroniza" />
            <ol className="mt-3 flex flex-col">
              {REGLAS.map((r) => (
                <li
                  key={r.titulo}
                  className="flex gap-3 border-t py-3 first:border-t-0"
                >
                  <IconoCaja>{r.icono}</IconoCaja>
                  <div className="min-w-0">
                    <p className="text-[14px] leading-snug">{r.titulo}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
                      {r.detalle}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Nota className="mt-2">
              Cada entrada lleva folio, invitados, menú, coordinador, saldo y el
              enlace al evento en la plataforma.
            </Nota>
          </Panel>
          {conectado && <PanelMovimientos />}
        </div>
      </div>

      <NotaDemo>
        No se conecta a ningún Google real: la cuenta y los correos son de
        ejemplo. Para verlo cambiar, registra el saldo de la Posada de fin de
        año de la planta (pasa a confirmado) o marca perdida una cotización con
        anticipo en Cotizaciones (se borra del calendario).
      </NotaDemo>

      <ConectarDialogo abierto={conectar} onCerrar={() => setConectar(false)} />
      <CompartirSheet
        key={compartir.id ?? "ninguno"}
        cal={calCompartir}
        abierto={compartir.abierto && !!calCompartir}
        onCerrar={() => setCompartir((c) => ({ ...c, abierto: false }))}
      />
    </div>
  );
}

function PanelIntro({ onConectar }: { onConectar: () => void }) {
  return (
    <Panel>
      <div className="flex items-start gap-3.5">
        <IconoCaja className="size-10 text-talavera-ink">
          <CalendarSync />
        </IconoCaja>
        <div className="min-w-0">
          <h2 className="text-[17px] leading-tight">
            Los eventos, solos en el calendario del equipo
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-snug text-muted-foreground">
            Cada evento apartado o confirmado aparece en Google Calendar con
            hora, lugar, invitados y coordinador. Gerentes, cocina y
            coordinadores lo ven en su celular sin entrar a la plataforma.
          </p>
        </div>
      </div>
      <ul className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {[
          {
            titulo: "Crea los calendarios",
            detalle:
              "En la cuenta del grupo, por lugar o por coordinador, y los comparte con quien los necesita.",
          },
          {
            titulo: "Se actualiza solo",
            detalle:
              "Con anticipo aparece como apartado; al liquidarse, confirmado; si se cancela, se borra.",
          },
          {
            titulo: "Solo de ida",
            detalle:
              "Nadie cambia un evento desde el calendario sin que la plataforma lo sepa.",
          },
        ].map((x) => (
          <li key={x.titulo}>
            <Tile className="h-full">
              <p className="text-[13.5px]">{x.titulo}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-muted-foreground">
                {x.detalle}
              </p>
            </Tile>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button variant="talavera" onClick={onConectar}>
          <CalendarSync />
          Conectar Google Calendar
        </Button>
        <span className="text-[12.5px] text-muted-foreground">
          Con la cuenta de Google del grupo.
        </span>
      </div>
    </Panel>
  );
}

function PanelCuenta({
  resumen,
}: {
  resumen: ReturnType<typeof resumenCalendarios>;
}) {
  const { estado, reloj, sincronizarCalendario, desconectarCalendario } =
    useDemo();
  const g = estado.googleCalendar;
  const [sincronizando, setSincronizando] = useState(false);
  const [desconectar, setDesconectar] = useState(false);
  const eventos = resumen.reduce((s, r) => s + r.eventos.length, 0);
  const ultima = Math.max(
    g.ultimaSync ?? 0,
    ...movimientos(estado).map((m) => m.fecha),
  );

  const sincronizar = () => {
    setSincronizando(true);
    setTimeout(() => {
      sincronizarCalendario();
      setSincronizando(false);
      toast.success("Todo al día", {
        description: `${plural(eventos, "evento próximo", "eventos próximos")} en ${plural(resumen.length, "calendario", "calendarios")}.`,
      });
    }, 1200);
  };

  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Avatar
          nombre="Eventos Il Mercato"
          className="size-11 bg-talavera-soft text-talavera-ink"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[15px]">Cuenta de Google del grupo</p>
          <p className="truncate font-mono text-[12.5px] text-muted-foreground">
            {g.cuenta}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={sincronizar}
            disabled={sincronizando}
          >
            {sincronizando ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <RefreshCw />
            )}
            {sincronizando ? "Sincronizando…" : "Sincronizar ahora"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDesconectar(true)}
          >
            Desconectar
          </Button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <Tile>
          <p className="text-[12px] text-muted-foreground">
            Última sincronización
          </p>
          <p className="mt-1 text-[15px] leading-snug">
            {cuandoSync(ultima, reloj)}
          </p>
        </Tile>
        <Tile>
          <p className="text-[12px] text-muted-foreground">Eventos próximos</p>
          <p className="mt-1 text-[15px] leading-snug">
            {plural(eventos, "evento", "eventos")}
          </p>
        </Tile>
        <Tile className="col-span-2 sm:col-span-1">
          <p className="text-[12px] text-muted-foreground">Conectado</p>
          <p className="mt-1 text-[15px] leading-snug">
            {g.conectadoEn ? cuandoSync(g.conectadoEn, reloj) : ""}
          </p>
        </Tile>
      </div>

      <Dialog open={desconectar} onOpenChange={setDesconectar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Desconectar Google Calendar?</DialogTitle>
            <DialogDescription>
              Los calendarios se quedan en la cuenta de Google pero dejan de
              actualizarse. Puedes volver a conectarlo cuando quieras.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              onClick={() => {
                desconectarCalendario();
                setDesconectar(false);
                toast("Google Calendar desconectado", {
                  description: "Los calendarios ya no se actualizan.",
                });
              }}
            >
              Desconectar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Panel>
  );
}

function PanelMovimientos() {
  const { estado, reloj } = useDemo();
  const lista = movimientos(estado);
  return (
    <Panel>
      <PanelHeader title="Lo último que se subió" />
      <ol className="mt-3 flex flex-col">
        {lista.slice(0, 6).map((m, i) => (
          <li
            key={`${m.fecha}-${i}`}
            className="flex gap-3 border-t py-2.5 first:border-t-0"
          >
            <span
              className={cn(
                "mt-1.5 size-2 shrink-0 rounded-full",
                {
                  ok: "bg-albahaca",
                  revisar: "bg-azafran",
                  alerta: "bg-chile",
                  neutral: "bg-muted-foreground/50",
                }[m.tono],
              )}
              aria-hidden
            />
            <div className="min-w-0 flex-1 text-[13px] leading-snug">
              {m.q && (
                <Link
                  href={`/eventos/${m.q.id}`}
                  className="block truncate hover:underline"
                >
                  {m.q.titulo}
                </Link>
              )}
              <p className={cn(m.q && "text-[12.5px] text-muted-foreground")}>
                {m.texto}
              </p>
            </div>
            <span className="text-[12px] whitespace-nowrap text-muted-foreground">
              {cuandoSync(m.fecha, reloj)}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function LineaPersona({ p }: { p: Persona }) {
  return (
    <li className="flex flex-wrap items-baseline gap-x-2">
      <span>{p.quien}</span>
      <span className="font-mono text-[11.5px] break-all text-muted-foreground">
        {p.correo}
      </span>
    </li>
  );
}

function FilaCalendario({
  cal,
  extras,
  eventos,
  apartados,
  confirmados,
  onCompartir,
}: {
  cal: Calendario;
  extras: string[];
  eventos: number;
  apartados: number;
  confirmados: number;
  onCompartir?: () => void;
}) {
  const detalle = [
    apartados ? plural(apartados, "apartado", "apartados") : "",
    confirmados ? plural(confirmados, "confirmado", "confirmados") : "",
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <li className="flex items-start gap-3 border-t px-5 py-3.5 sm:px-6">
      <span
        className="mt-1 size-3.5 shrink-0 rounded-[5px]"
        style={{ background: cal.color }}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] leading-snug">{cal.nombre}</p>
        <p className="text-[12.5px] text-muted-foreground">
          {eventos
            ? `${plural(eventos, "evento próximo", "eventos próximos")}: ${detalle}`
            : "Sin eventos próximos"}
        </p>
        <ul
          className="mt-2 flex flex-col gap-1 text-[12.5px] leading-snug"
          aria-label={`Compartido con, en ${cal.nombre}`}
        >
          {cal.propios.map((p) => (
            <LineaPersona key={p.correo} p={p} />
          ))}
          {extras.map((correo) => (
            <LineaPersona
              key={correo}
              p={{ correo, quien: "Agregado a mano" }}
            />
          ))}
        </ul>
      </div>
      {onCompartir && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onCompartir}
          aria-label={`Compartir ${cal.nombre}`}
        >
          <UserPlus />
          <span className="hidden sm:inline">Compartir</span>
        </Button>
      )}
    </li>
  );
}

function ConectarDialogo({
  abierto,
  onCerrar,
}: {
  abierto: boolean;
  onCerrar: () => void;
}) {
  const { estado, reloj, conectarCalendario } = useDemo();
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Conectar Google Calendar</DialogTitle>
          <DialogDescription>
            Entra con la cuenta de Google del grupo. La plataforma solo maneja
            los calendarios que ella crea.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 rounded-xl border bg-tile p-3.5">
          <Avatar
            nombre="Eventos Il Mercato"
            className="bg-talavera-soft text-talavera-ink"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[14px]">Eventos Il Mercato</p>
            <p className="truncate font-mono text-[12px] text-muted-foreground">
              {CUENTA_GOOGLE}
            </p>
          </div>
          <Check className="size-4 shrink-0 text-talavera-ink" aria-hidden />
        </div>
        <div>
          <p className="text-[13px]">La plataforma podrá:</p>
          <ul className="mt-2 flex flex-col gap-1.5 text-[13px] leading-snug text-muted-foreground">
            <li className="flex gap-2">
              <Check
                className="mt-0.5 size-3.5 shrink-0 text-albahaca"
                aria-hidden
              />
              Crear calendarios en esta cuenta y compartirlos
            </li>
            <li className="flex gap-2">
              <Check
                className="mt-0.5 size-3.5 shrink-0 text-albahaca"
                aria-hidden
              />
              Agregar, cambiar y borrar los eventos que ella sube
            </li>
            <li className="flex gap-2">
              <X className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              No ve ni cambia los demás calendarios de la cuenta
            </li>
          </ul>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button
            variant="talavera"
            onClick={() => {
              const r = resumenCalendarios(
                estado,
                estado.googleCalendar.modo,
                reloj,
              );
              const n = r.reduce((s, x) => s + x.eventos.length, 0);
              conectarCalendario(CUENTA_GOOGLE);
              onCerrar();
              toast.success("Google Calendar conectado", {
                description: `Se crearon ${plural(r.length, "calendario", "calendarios")} y se subieron ${plural(n, "evento", "eventos")}.`,
              });
            }}
          >
            Permitir y conectar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CompartirSheet({
  cal,
  abierto,
  onCerrar,
}: {
  cal?: Calendario;
  abierto: boolean;
  onCerrar: () => void;
}) {
  const { estado, compartirCalendario } = useDemo();
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState(false);
  const g = estado.googleCalendar;
  const extras = cal ? (g.compartir[cal.id] ?? []) : [];
  const fijos = cal ? [...cal.propios, ...paraTodos(g.modo)] : [];

  const agregar = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!cal) return;
    const limpio = correo.trim().toLowerCase();
    if (!correoValido(limpio)) {
      setError(true);
      return;
    }
    setError(false);
    setCorreo("");
    if (fijos.some((p) => p.correo === limpio) || extras.includes(limpio)) {
      toast(`${limpio} ya puede ver este calendario`);
      return;
    }
    compartirCalendario(cal.id, limpio, true);
    toast.success(`Se compartió con ${limpio}`, {
      description:
        "Google le manda un correo con el enlace al calendario. En esta demo no sale ningún correo.",
    });
  };

  return (
    <Sheet open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="text-[18px]">
            Compartir «{cal?.nombre}»
          </SheetTitle>
          <SheetDescription>
            Todos con permiso de solo ver: los eventos se cambian en la
            plataforma.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
          <form className="flex flex-col gap-2" onSubmit={agregar} noValidate>
            <label htmlFor="correo-compartir" className="text-[13px]">
              Agregar un correo
            </label>
            <div className="flex gap-2">
              <input
                id="correo-compartir"
                type="email"
                inputMode="email"
                autoComplete="off"
                value={correo}
                aria-invalid={error || undefined}
                aria-describedby={error ? "correo-error" : undefined}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  setError(false);
                }}
                placeholder="nombre@ilmercato.ejemplo.mx"
                className={cn(campo, "flex-1")}
              />
              <Button
                type="submit"
                variant="outline"
                className="h-10"
                disabled={!correo.trim()}
              >
                Compartir
              </Button>
            </div>
            {error && (
              <p id="correo-error" className="text-[12.5px] text-chile">
                Escribe un correo completo, como nombre@dominio.mx.
              </p>
            )}
          </form>

          <div>
            <p className="text-[12.5px] text-muted-foreground">Pueden verlo</p>
            <ul className="mt-2 flex flex-col">
              {fijos.map((p) => (
                <li
                  key={p.correo}
                  className="flex items-center gap-3 border-t py-2.5 first:border-t-0"
                >
                  <div className="min-w-0 flex-1 text-[13.5px] leading-snug">
                    <p>{p.quien}</p>
                    <p className="font-mono text-[11.5px] break-all text-muted-foreground">
                      {p.correo}
                    </p>
                  </div>
                  <Pill tono="neutral">Solo ver</Pill>
                </li>
              ))}
              {extras.map((x) => (
                <li
                  key={x}
                  className="flex items-center gap-3 border-t py-2.5 first:border-t-0"
                >
                  <div className="min-w-0 flex-1 text-[13.5px] leading-snug">
                    <p>Agregado a mano</p>
                    <p className="font-mono text-[11.5px] break-all text-muted-foreground">
                      {x}
                    </p>
                  </div>
                  <Pill tono="neutral">Solo ver</Pill>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Dejar de compartir con ${x}`}
                    onClick={() => {
                      if (!cal) return;
                      compartirCalendario(cal.id, x, false);
                      toast(`Ya no se comparte con ${x}`);
                    }}
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── En la lista y en el encabezado de Eventos ───────────────────────────────

/** Botón del encabezado de Eventos, con un punto verde si está conectado. */
export function BotonGoogleCalendar() {
  const { estado } = useDemo();
  const conectado = !!estado.googleCalendar.cuenta;
  return (
    <Button
      variant="outline"
      nativeButton={false}
      render={<Link href={RUTA_GOOGLE} />}
    >
      <CalendarSync />
      Google Calendar
      <span
        className={cn(
          "size-1.5 rounded-full",
          conectado ? "bg-albahaca" : "bg-muted-foreground/40",
        )}
        aria-hidden
      />
      <span className="sr-only">
        {conectado ? ", conectado" : ", sin conectar"}
      </span>
    </Button>
  );
}

/** Marca chica en la fila de un evento que ya está en Google Calendar. */
export function MarcaGoogle({ q }: { q: Cotizacion }) {
  const { estado } = useDemo();
  const en = enGoogle(q, estado.googleCalendar);
  if (!en) return null;
  const texto =
    en === "apartado"
      ? "En Google Calendar como apartado"
      : "En Google Calendar, confirmado";
  return (
    <span title={texto} className="inline-flex shrink-0 text-talavera-ink">
      <CalendarCheck2 className="size-3.5" aria-hidden />
      <span className="sr-only">{texto}</span>
    </span>
  );
}

// ─── En el detalle del evento ────────────────────────────────────────────────

export function PanelGoogleEvento({ q }: { q: Cotizacion }) {
  const { estado, reloj } = useDemo();
  const g = estado.googleCalendar;
  const c = controlDe(estado, q);
  const en = enGoogle(q, g);

  if (!g.cuenta || g.conectadoEn == null)
    return (
      <Panel>
        <PanelHeader
          title="Google Calendar"
          right={
            <CalendarSync
              className="size-4 text-muted-foreground"
              aria-hidden
            />
          }
        />
        <p className="mt-2 text-[13px] leading-snug text-muted-foreground">
          Al conectarlo, este evento aparece solo en el calendario del equipo
          {q.etapa === "anticipo" ? ", como apartado" : ", confirmado"}. Cocina,
          piso y el coordinador lo ven sin entrar a la plataforma.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          nativeButton={false}
          render={<Link href={RUTA_GOOGLE} />}
        >
          Conectar Google Calendar
        </Button>
      </Panel>
    );

  if (!en)
    return (
      <Panel>
        <PanelHeader title="Google Calendar" />
        <p className="mt-2 text-[13px] leading-snug text-muted-foreground">
          Fue antes de conectar Google Calendar y no se subió. Se suben los
          eventos del {fechaCorta(g.conectadoEn)} en adelante.
        </p>
      </Panel>
    );

  const cal = calendarios(estado, g.modo, g.conectadoEn).find(
    (x) => x.id === calendarioDe(q, c, g.modo),
  );
  const entrada = entradaGoogle(q, c, en);
  const sync = sincronizadoEn(q, c, g) ?? g.conectadoEn;
  const color = cal?.color ?? "var(--talavera)";
  const apartado = en === "apartado";

  return (
    <Panel>
      <PanelHeader
        title="Google Calendar"
        right={
          <Pill tono={apartado ? "revisar" : "ok"} punto>
            {apartado ? "Apartado" : "Confirmado"}
          </Pill>
        }
      />
      <dl className="mt-4 grid grid-cols-[96px_1fr] gap-x-3 gap-y-2 text-[13px]">
        <dt className="text-muted-foreground">Calendario</dt>
        <dd className="flex min-w-0 items-center gap-1.5">
          <span
            className="size-2.5 shrink-0 rounded-[3px]"
            style={{ background: color }}
            aria-hidden
          />
          <span className="truncate">{cal?.nombre}</span>
        </dd>
        <dt className="text-muted-foreground">Ahí aparece</dt>
        <dd>
          {apartado ? "Tentativo, con «Apartado» en el título" : "Confirmado"}
        </dd>
        <dt className="text-muted-foreground">Sincronizado</dt>
        <dd>{cuandoSync(sync, reloj)}</dd>
      </dl>

      <p className="mt-4 text-[12px] text-muted-foreground">
        Así se ve en Google Calendar
      </p>
      <div className="mt-2 rounded-xl border bg-card p-4 shadow-xs">
        <div className="flex gap-3">
          <span
            className="mt-1.5 size-3.5 shrink-0 rounded-[4px] border-2"
            style={
              apartado
                ? {
                    borderColor: color,
                    background: `repeating-linear-gradient(135deg, color-mix(in oklab, ${color} 35%, transparent) 0 2px, transparent 2px 5px)`,
                  }
                : { borderColor: color, background: color }
            }
            aria-hidden
          />
          <div className="min-w-0">
            <p className="text-[15px] leading-snug break-words">
              {entrada.titulo}
            </p>
            <p className="mt-0.5 text-[12.5px] text-muted-foreground">
              {entrada.cuando}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-2.5 text-[12.5px] leading-snug">
          <LineaVista icono={<MapPin />}>{entrada.lugar}</LineaVista>
          <LineaVista icono={<CalendarDays />}>
            {cal?.nombre}, {entrada.estado.toLowerCase()}
          </LineaVista>
          <LineaVista icono={<AlignLeft />}>
            {entrada.descripcion.map(([k, v]) => (
              <span key={k} className="block">
                <span className="text-muted-foreground">{k}:</span> {v}
              </span>
            ))}
          </LineaVista>
          <LineaVista icono={<Link2 />}>
            <span className="font-mono text-[11.5px] break-all text-talavera-ink">
              {entrada.enlace}
            </span>
          </LineaVista>
        </div>
      </div>

      <Nota className="mt-3">
        {q.etapa === "realizada"
          ? "Ya pasó: se queda en el calendario como registro."
          : apartado
            ? "Al liquidarse pasa a confirmado solo. Si se pierde, se borra del calendario."
            : "Cada cambio en la plataforma se refleja solo. Si se cancela, se borra."}
      </Nota>
      <Link
        href={RUTA_GOOGLE}
        className="mt-3 inline-block text-[13px] text-talavera-ink hover:underline"
      >
        Ver calendarios y con quién se comparten
      </Link>
    </Panel>
  );
}

function LineaVista({
  icono,
  children,
}: {
  icono: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-2.5">
      <span className="mt-px shrink-0 text-muted-foreground [&_svg]:size-3.5">
        {icono}
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Para el detalle de una cotización perdida que ya era evento. */
export function textoBorrado(ms: number) {
  return `Se borró de Google Calendar el ${fechaCorta(ms)} a las ${hora(ms)}.`;
}
