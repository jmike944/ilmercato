"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { enAlcance } from "@/lib/sedes";
import type { Cotizacion } from "@/lib/data/tipos";
import { organiza, type Organiza } from "@/lib/data/catalogo";
import {
  dias,
  diasEntre,
  dinero,
  dineroCorto,
  fechaCorta,
  hora,
  inicioDelDia,
  local,
  mesLargo,
  numero,
  partes,
  plural,
} from "@/lib/formato";
import {
  choques,
  controlDe,
  pagosDe,
  pendientesDe,
  proximos,
  recientes,
  seguimientoDe,
  situacionDe,
  esEvento,
} from "@/lib/eventos";
import {
  Avance,
  Cifra,
  Nota,
  NotaDemo,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  PuntoUnidad,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
// Google Calendar (simulado)
import { BotonGoogleCalendar, MarcaGoogle } from "./google-calendar";
import { Portada } from "@/components/portada";
import { textoDonde } from "@/components/cotizaciones/comun";

type Vista = "proximos" | "calendario" | "pasaron";
type Quien = "todos" | Organiza;

export function EventosVista() {
  const { estado, reloj } = useDemo();
  const [vista, setVista] = useState<Vista>("proximos");
  const [quien, setQuien] = useState<Quien>("todos");
  const de = (q: Cotizacion) =>
    quien === "todos" || organiza(q.lugar) === quien;
  const lista = proximos(estado, reloj).filter(de);
  const pasados = recientes(estado, reloj).filter(de);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[{ nombre: "Il Mercato" }, { nombre: "Eventos" }]}
        titulo="Eventos"
        insignia={
          <InsigniaTitulo>
            {plural(lista.length, "próximo", "próximos")}
          </InsigniaTitulo>
        }
        pestanas={
          <Pildoras
            etiqueta="Qué eventos ver"
            valor={vista}
            onChange={setVista}
            opciones={[
              { id: "proximos", nombre: "Próximos", cuenta: lista.length },
              { id: "calendario", nombre: "Calendario" },
              { id: "pasaron", nombre: "Ya pasaron", cuenta: pasados.length },
            ]}
          />
        }
        acciones={
          <>
            <Pildoras
              etiqueta="Quién da el evento"
              valor={quien}
              onChange={setQuien}
              opciones={[
                { id: "todos", nombre: "Todos" },
                { id: "il-mercato", nombre: "En Il Mercato" },
                { id: "silveri", nombre: "Catering Silveri" },
              ]}
            />
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/cotizaciones" />}
            >
              Ver cotizaciones
            </Button>
            <BotonGoogleCalendar />
          </>
        }
      />

      {vista === "proximos" && <Proximos lista={lista} />}
      {vista === "calendario" && <Calendario de={de} />}
      {vista === "pasaron" && <Pasaron lista={pasados} />}

      {enAlcance(estado.sede, "terraza-romana") && (
        <NotaDemo>
          Abre la Posada de fin de año de la planta: es mañana y falta cobrar el
          saldo. En «Calendario», el 18 de diciembre la notaría pidió Terraza
          Romana, que ya está apartada para esa posada.
        </NotaDemo>
      )}
    </div>
  );
}

// ─── Próximos ────────────────────────────────────────────────────────────────

function grupoDe(ms: number, ahora: number) {
  const hoy = inicioDelDia(ahora);
  const lunesSiguiente = dias(7 - ((partes(hoy).semana + 6) % 7), hoy);
  if (ms < lunesSiguiente) return "Esta semana";
  if (ms < dias(7, lunesSiguiente)) return "La próxima semana";
  const p = partes(ms);
  const nombre = mesLargo(p.mes);
  return `${nombre[0].toUpperCase()}${nombre.slice(1)}${p.anio !== partes(ahora).anio ? ` de ${p.anio}` : ""}`;
}

const COLUMNAS =
  "lg:grid-cols-[52px_minmax(0,1.6fr)_minmax(0,1fr)_140px_110px_170px]";

function Proximos({ lista }: { lista: Cotizacion[] }) {
  const { estado, reloj } = useDemo();
  const en30 = lista.filter(
    (q) => q.fechaEvento < dias(30, inicioDelDia(reloj)),
  );
  const invitados = en30.reduce((s, q) => s + q.invitados, 0);
  const porCobrar = en30.reduce(
    (s, q) => s + pagosDe(q, controlDe(estado, q)).saldo,
    0,
  );
  const porLiquidar = lista.filter((q) => q.etapa === "anticipo").length;
  const conAtraso = lista
    .map((q) => ({
      q,
      pend: pendientesDe(q, controlDe(estado, q), reloj).filter(
        (p) => p.estado === "vencido",
      ),
    }))
    .filter((x) => x.pend.length);
  const cuando = (ms: number) => {
    const d = diasEntre(reloj, ms);
    return d === 0 ? "hoy" : d === 1 ? "mañana" : `el ${fechaCorta(ms)}`;
  };

  const grupos: { nombre: string; eventos: Cotizacion[] }[] = [];
  for (const q of lista) {
    const nombre = grupoDe(q.fechaEvento, reloj);
    const g = grupos.find((x) => x.nombre === nombre);
    if (g) g.eventos.push(q);
    else grupos.push({ nombre, eventos: [q] });
  }

  const coordina = (q: Cotizacion) => {
    const c = estado.eventos[q.id]?.coordinador;
    return c && c !== "Sin asignar"
      ? `Coordina ${c}.`
      : "Todavía no tiene coordinador.";
  };

  return (
    <>
      <Portada
        etiqueta="Eventos con pendientes atrasados"
        diapositivas={conAtraso.slice(0, 3).map(({ q, pend }) => {
          const dia = cuando(q.fechaEvento);
          return {
            id: q.id,
            icono: AlertTriangle,
            etiqueta:
              pend.length === 1 ? "Pendiente atrasado" : "Pendientes atrasados",
            titulo: q.titulo,
            href: `/eventos/${q.id}`,
            meta: `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${textoDonde(q)}, ${q.invitados} invitados`,
            texto: `Sigue pendiente: ${pend.map((p) => p.nombre.toLowerCase()).join(", ")}. ${coordina(q)}`,
            accion: { texto: "Abrir evento", href: `/eventos/${q.id}` },
          };
        })}
      />

      <Panel>
        <PanelHeader title="Los próximos 30 días" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-end">
          <div className="flex flex-wrap items-center gap-3">
            <Cifra>{en30.length}</Cifra>
            <span className="text-[13.5px] text-muted-foreground">
              eventos con {numero(invitados)} invitados
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Falta cobrar antes del evento
              </p>
              <p className="display mt-1 text-[26px] leading-none">
                {dineroCorto(porCobrar)}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Apartados, falta liquidar
              </p>
              <p className="display mt-1 text-[26px] leading-none">
                {porLiquidar}
              </p>
            </Tile>
            <Tile className={cn(conAtraso.length > 0 && "border-chile/40")}>
              <p className="text-[12px] text-muted-foreground">
                Con pendientes atrasados
              </p>
              <p
                className={cn(
                  "display mt-1 text-[26px] leading-none",
                  conAtraso.length > 0 && "text-chile",
                )}
              >
                {conAtraso.length}
              </p>
            </Tile>
          </div>
        </div>
      </Panel>

      <Panel className="px-0 sm:px-0">
        <PanelHeader
          className="px-5 sm:px-6"
          title="Próximos eventos"
          count={lista.length}
        />
        {lista.length === 0 ? (
          <div className="px-5 pt-4 sm:px-6">
            <Vacio titulo="No hay eventos próximos">
              Cuando una cotización recibe el anticipo, el evento aparece aquí
              como apartado con sus pendientes; al liquidarse queda confirmado.
            </Vacio>
          </div>
        ) : (
          <>
            <div
              className={cn(
                "mt-4 hidden gap-x-5 border-b px-6 pb-2 text-[12px] text-muted-foreground lg:grid",
                COLUMNAS,
              )}
            >
              <span>Fecha</span>
              <span>Evento</span>
              <span>Cliente</span>
              <span>Cobrado</span>
              <span>Pendientes</span>
              <span className="text-right">Cómo va</span>
            </div>
            {grupos.map((g) => (
              <div key={g.nombre}>
                <h3 className="px-5 pt-4 pb-1.5 text-[12.5px] text-muted-foreground sm:px-6">
                  {g.nombre}
                </h3>
                <ul>
                  {g.eventos.map((q) => (
                    <FilaEvento key={q.id} q={q} />
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}
      </Panel>
    </>
  );
}

function FilaEvento({ q }: { q: Cotizacion }) {
  const { estado, reloj, resumenes } = useDemo();
  const c = controlDe(estado, q);
  const pend = pendientesDe(q, c, reloj);
  const listos = pend.filter((p) => p.hecho).length;
  const sit = situacionDe(q, c, reloj);
  const pagos = pagosDe(q, c);
  return (
    <li className="border-t">
      <Link
        href={`/eventos/${q.id}`}
        className={cn(
          "grid grid-cols-[52px_minmax(0,1fr)] gap-x-4 gap-y-2 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:items-center lg:gap-x-5",
          COLUMNAS,
        )}
      >
        <Fecha ms={q.fechaEvento} />
        <span className="min-w-0">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[14.5px]">{q.titulo}</span>
            <MarcaGoogle q={q} />
            {organiza(q.lugar) === "silveri" && (
              <Pill tono="contorno" className="h-5 shrink-0 px-2 text-[11px]">
                Catering Silveri
              </Pill>
            )}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
            <PuntoUnidad unidad={q.unidad} />
            <span className="truncate">
              {q.lugar}, {hora(q.fechaEvento)}
            </span>
          </span>
        </span>
        <span className="col-start-2 min-w-0 text-[12.5px] text-muted-foreground lg:col-start-auto">
          <span className="block truncate text-[13.5px] text-foreground">
            {resumenes.get(q.clienteId)?.cliente.nombre}
          </span>
          {q.invitados} invitados
        </span>
        <span className="hidden text-[12px] text-muted-foreground lg:block">
          <Avance
            valor={pagos.pagado / pagos.total}
            tono={pagos.saldo <= 0 ? "ok" : "tinta"}
            className="h-1.5"
          />
          <span className="num mt-1.5 block">
            {dineroCorto(pagos.pagado)} de {dineroCorto(pagos.total)}
          </span>
        </span>
        <span className="hidden items-center gap-2 text-[12px] text-muted-foreground lg:flex">
          <Avance
            valor={listos / pend.length}
            tono={
              sit.tono === "alerta"
                ? "alerta"
                : listos === pend.length
                  ? "ok"
                  : "tinta"
            }
            className="h-1.5 flex-1"
          />
          <span className="num">
            {listos}/{pend.length}
          </span>
        </span>
        <span className="col-start-2 lg:col-start-auto lg:text-right">
          <Pill tono={sit.tono} punto>
            {sit.etiqueta}
          </Pill>
        </span>
      </Link>
    </li>
  );
}

export function Fecha({ ms }: { ms: number }) {
  const p = partes(ms);
  const dia = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][p.semana];
  const mes = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ][p.mes];
  return (
    <span className="row-span-2 flex flex-col items-center self-start rounded-xl border bg-card py-1.5 leading-none lg:row-span-1 lg:self-center">
      <span className="text-[11px] text-muted-foreground">{dia}</span>
      <span className="display mt-1 text-[22px]">{p.dia}</span>
      <span className="mt-1 text-[11px] text-muted-foreground">{mes}</span>
    </span>
  );
}

// ─── Calendario ──────────────────────────────────────────────────────────────

function Calendario({ de }: { de: (q: Cotizacion) => boolean }) {
  const { estado, reloj } = useDemo();
  const hoy = partes(reloj);
  const [mes, setMes] = useState({ anio: hoy.anio, mes: hoy.mes });
  const primero = local(mes.anio, mes.mes, 1, 12);
  const inicio = dias(
    -((partes(primero).semana + 6) % 7),
    inicioDelDia(primero),
  );
  const siguiente =
    mes.mes === 11
      ? local(mes.anio + 1, 0, 1, 12)
      : local(mes.anio, mes.mes + 1, 1, 12);
  const semanas = Math.ceil(diasEntre(inicio, siguiente) / 7);
  const celdas = Array.from({ length: semanas * 7 }, (_, i) => dias(i, inicio));

  const vivos = estado.cotizaciones.filter(
    (q) => q.etapa !== "perdida" && de(q),
  );
  const choca = choques(estado.cotizaciones, reloj);
  const delDia = (d: number) =>
    vivos
      .filter((q) => inicioDelDia(q.fechaEvento) === inicioDelDia(d))
      .sort((a, b) => a.fechaEvento - b.fechaEvento);
  const delMes = vivos.filter(
    (q) =>
      partes(q.fechaEvento).mes === mes.mes &&
      partes(q.fechaEvento).anio === mes.anio,
  );
  const choquesMes = delMes.filter(
    (q) =>
      choca.has(q.id) && (q.etapa === "solicitada" || q.etapa === "enviada"),
  );

  const mover = (n: number) =>
    setMes((m) => ({
      anio: m.anio + Math.floor((m.mes + n) / 12),
      mes: (m.mes + n + 12) % 12,
    }));
  const titulo = `${mesLargo(mes.mes)[0].toUpperCase()}${mesLargo(mes.mes).slice(1)} de ${mes.anio}`;

  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px]">{titulo}</h2>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Mes anterior"
            onClick={() => mover(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMes({ anio: hoy.anio, mes: hoy.mes })}
          >
            Este mes
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Mes siguiente"
            onClick={() => mover(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="grid min-w-[720px] grid-cols-7 gap-px overflow-hidden rounded-xl border bg-border">
          {["lun", "mar", "mié", "jue", "vie", "sáb", "dom"].map((d) => (
            <div
              key={d}
              className="bg-tile px-2 py-1.5 text-[12px] text-muted-foreground"
            >
              {d}
            </div>
          ))}
          {celdas.map((d) => {
            const p = partes(d);
            const fuera = p.mes !== mes.mes;
            const esHoy = inicioDelDia(d) === inicioDelDia(reloj);
            const eventos = delDia(d);
            return (
              <div
                key={d}
                className={cn(
                  "min-h-[112px] bg-card p-1.5",
                  fuera && "bg-tile/60",
                )}
              >
                <span
                  className={cn(
                    "num inline-grid size-6 place-items-center rounded-full text-[12px]",
                    fuera
                      ? "text-muted-foreground/60"
                      : "text-muted-foreground",
                    esHoy && "bg-foreground text-background",
                  )}
                >
                  {p.dia}
                </span>
                <ul className="mt-1 flex flex-col gap-1">
                  {eventos.slice(0, 3).map((q) => (
                    <li key={q.id}>
                      <Chip q={q} choca={choca.has(q.id)} />
                    </li>
                  ))}
                  {eventos.length > 3 && (
                    <li className="px-1 text-[11px] text-muted-foreground">
                      y {eventos.length - 3} más
                    </li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
        <li className="flex items-center gap-2">
          <span className="h-3 w-5 rounded border bg-tile" aria-hidden />
          Apartado, con anticipo
        </li>
        <li className="flex items-center gap-2">
          <span
            className="h-3 w-5 rounded border border-azafran bg-card"
            aria-hidden
          />
          Aprobado, sin anticipo
        </li>
        <li className="flex items-center gap-2">
          <span
            className="h-3 w-5 rounded border border-dashed border-muted-foreground/60 bg-card"
            aria-hidden
          />
          Cotizado, sin confirmar
        </li>
        <li className="flex items-center gap-2">
          <AlertTriangle className="size-3.5 text-chile" aria-hidden />
          Mismo espacio dos veces
        </li>
      </ul>

      {choquesMes.map((q) => {
        const otro = vivos.find(
          (x) =>
            x.id !== q.id &&
            x.lugar === q.lugar &&
            inicioDelDia(x.fechaEvento) === inicioDelDia(q.fechaEvento),
        );
        return (
          <Nota key={q.id} className="mt-4">
            {q.titulo} pidió {q.lugar} el {fechaCorta(q.fechaEvento)}, que ya
            está {otro?.etapa === "anticipo" ? "apartado" : "ocupado"} para{" "}
            {otro?.titulo}. Antes de enviar la cotización conviene ofrecer otro
            espacio u otra fecha.{" "}
            <Link
              href={`/cotizaciones/${q.id}`}
              className="text-talavera-ink underline underline-offset-2"
            >
              Ver {q.folio}
            </Link>
          </Nota>
        );
      })}
    </Panel>
  );
}

function Chip({ q, choca }: { q: Cotizacion; choca: boolean }) {
  const cotizado = q.etapa === "solicitada" || q.etapa === "enviada";
  return (
    <Link
      href={esEvento(q) ? `/eventos/${q.id}` : `/cotizaciones/${q.id}`}
      title={`${q.titulo}, ${q.lugar}`}
      className={cn(
        "flex w-full flex-col gap-0.5 rounded-md border px-1.5 py-1 text-left text-[11.5px] leading-tight outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40",
        esEvento(q) && "bg-tile hover:bg-muted",
        q.etapa === "aprobada" && "border-azafran bg-card hover:bg-muted",
        cotizado &&
          "border-dashed border-muted-foreground/50 bg-card text-muted-foreground hover:bg-muted",
        choca && "border-chile",
      )}
    >
      <span className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
        {choca ? (
          <AlertTriangle
            className="size-3 shrink-0 text-chile"
            aria-label="Mismo espacio dos veces"
          />
        ) : (
          <PuntoUnidad unidad={q.unidad} className="shrink-0" />
        )}
        <span className="num">{hora(q.fechaEvento)}</span>
      </span>
      <span className="line-clamp-2 break-words">{q.titulo}</span>
    </Link>
  );
}

// ─── Ya pasaron ──────────────────────────────────────────────────────────────

function Pasaron({ lista }: { lista: Cotizacion[] }) {
  const { estado, reloj, resumenes } = useDemo();
  const porCerrar = lista.filter((q) => q.etapa !== "realizada").length;
  const sinSeguimiento = lista.filter((q) => {
    const c = controlDe(estado, q);
    return seguimientoDe(q).some((a) => !c.mensajes[a.clave]);
  }).length;
  return (
    <Panel className="px-0 sm:px-0">
      <PanelHeader
        className="px-5 sm:px-6"
        title="Los últimos 30 días"
        count={lista.length}
      />
      <p className="mt-1.5 px-5 text-[13px] text-muted-foreground sm:px-6">
        {porCerrar
          ? `${plural(porCerrar, "evento falta", "eventos faltan")} por cerrar. `
          : ""}
        {sinSeguimiento
          ? `${plural(sinSeguimiento, "cliente espera", "clientes esperan")} seguimiento.`
          : "Todos tienen su seguimiento."}
      </p>
      {lista.length === 0 ? (
        <div className="px-5 pt-4 sm:px-6">
          <Vacio titulo="No hubo eventos en los últimos 30 días" />
        </div>
      ) : (
        <ul className="mt-3">
          {lista.map((q) => {
            const c = controlDe(estado, q);
            const sit = situacionDe(q, c, reloj);
            const { saldo } = pagosDe(q, c);
            const acciones = seguimientoDe(q);
            const hechas = acciones.filter((a) => c.mensajes[a.clave]).length;
            return (
              <li key={q.id} className="border-t">
                <Link
                  href={`/eventos/${q.id}`}
                  className="grid grid-cols-[52px_minmax(0,1fr)] gap-x-4 gap-y-2 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:grid-cols-[52px_minmax(0,1fr)_minmax(0,1fr)_190px] sm:items-center sm:px-6"
                >
                  <Fecha ms={q.fechaEvento} />
                  <span className="min-w-0">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-[14.5px]">{q.titulo}</span>
                      <MarcaGoogle q={q} />
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                      <PuntoUnidad unidad={q.unidad} />
                      <span className="truncate">{q.lugar}</span>
                    </span>
                  </span>
                  <span className="col-start-2 truncate text-[13px] text-muted-foreground sm:col-start-auto">
                    {resumenes.get(q.clienteId)?.cliente.nombre}
                  </span>
                  <span className="col-start-2 flex flex-col gap-1.5 sm:col-start-auto sm:items-end">
                    <Pill tono={sit.tono} punto>
                      {sit.etiqueta}
                    </Pill>
                    <span
                      className={cn(
                        "text-[12px]",
                        saldo > 0 ? "text-chile" : "text-muted-foreground",
                      )}
                    >
                      {saldo > 0
                        ? `Falta cobrar ${dinero(saldo)}`
                        : `Seguimiento ${hechas} de ${acciones.length}`}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
