"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FilePlus2,
  FileText,
  HandCoins,
  MessageCircle,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { dondeEnAlcance } from "@/lib/sedes";
import { ETAPAS, ETAPAS_ABIERTAS, TIPOS_EVENTO } from "@/lib/data/catalogo";
import type { Cotizacion, Etapa, TipoEvento } from "@/lib/data/tipos";
import {
  AHORA,
  diasEntre,
  dinero,
  dineroCorto,
  fechaCorta,
  mesCorto,
  numero,
  partes,
  pct,
  plural,
} from "@/lib/formato";
import { diasEnEtapa, totalCotizacion } from "@/lib/selectores";
import {
  BarraSegmentos,
  Cifra,
  Nota,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  Avance,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Portada, type Diapositiva } from "@/components/portada";
import { Button } from "@/components/ui/button";
import {
  COLOR_ETAPA,
  DondeEvento,
  MenuDonde,
  diasParaLiquidar,
  textoDonde,
  cumpleDonde,
  esUrgente,
  filtroDondeDe,
  nombreEtapa,
  fraseFiltroDonde,
  type FiltroDonde,
} from "./comun";

type Vista = "pipeline" | "reporte";

export function CotizacionesVista({ dondeInicial }: { dondeInicial?: string }) {
  const { estado } = useDemo();
  const [vista, setVista] = useState<Vista>("pipeline");
  const [eleccion, setDonde] = useState<FiltroDonde>(
    filtroDondeDe(dondeInicial),
  );
  // Si el lugar elegido no es de la sede de arriba del menú, se ven todos los de esa sede.
  const donde: FiltroDonde =
    eleccion === "todos" ||
    eleccion === "il-mercato" ||
    dondeEnAlcance(estado.sede, eleccion)
      ? eleccion
      : "todos";

  // El filtro queda en la URL para compartir el tablero de un solo restaurante.
  useEffect(() => {
    window.history.replaceState(
      null,
      "",
      donde === "todos" ? "/cotizaciones" : `/cotizaciones?donde=${donde}`,
    );
  }, [donde]);

  const abiertasEn = (f: FiltroDonde) =>
    estado.cotizaciones.filter(
      (q) => ETAPAS_ABIERTAS.includes(q.etapa) && cumpleDonde(q, f),
    ).length;
  const todas = estado.cotizaciones.filter((q) => cumpleDonde(q, donde));
  const anio = todas.filter(
    (q) =>
      partes(q.creada).anio === partes(AHORA).anio ||
      ETAPAS_ABIERTAS.includes(q.etapa),
  );
  const abiertas = todas.filter((q) => ETAPAS_ABIERTAS.includes(q.etapa));
  const urgentes = abiertas
    .filter(esUrgente)
    .sort((a, b) => diasEnEtapa(b) - diasEnEtapa(a));

  const ganadas = anio.filter(
    (q) =>
      q.etapa === "realizada" ||
      q.etapa === "liquidada" ||
      q.etapa === "anticipo",
  );
  const cerradas = anio.filter(
    (q) => q.etapa === "realizada" || q.etapa === "perdida",
  );
  const conversion = cerradas.length
    ? cerradas.filter((q) => q.etapa === "realizada").length / cerradas.length
    : 0;
  const ingreso = ganadas.reduce((s, q) => s + totalCotizacion(q).total, 0);
  const enJuego = abiertas
    .filter((q) => q.etapa !== "anticipo")
    .reduce((s, q) => s + totalCotizacion(q).total, 0);
  const cuenta = (e: Etapa) => anio.filter((q) => q.etapa === e).length;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[{ nombre: "Eventos" }, { nombre: "Cotizaciones" }]}
        titulo="Cotizaciones de eventos"
        insignia={<InsigniaTitulo>{partes(AHORA).anio}</InsigniaTitulo>}
        pestanas={
          <Pildoras
            etiqueta="Vista de cotizaciones"
            valor={vista}
            onChange={setVista}
            opciones={[
              { id: "pipeline", nombre: "Pipeline", cuenta: abiertas.length },
              { id: "reporte", nombre: "Conversión e ingreso" },
            ]}
          />
        }
        acciones={
          <>
            <MenuDonde valor={donde} onChange={setDonde} cuenta={abiertasEn} />
            <Button
              variant="outline"
              render={<Link href="/cotizaciones/catalogo" />}
              nativeButton={false}
            >
              <UtensilsCrossed />
              Menús y platillos
            </Button>
            <Button
              render={<Link href="/cotizaciones/nueva" />}
              nativeButton={false}
            >
              <FilePlus2 />
              Nueva cotización
            </Button>
          </>
        }
      />

      {vista === "pipeline" && (
        <Portada
          etiqueta="Cotizaciones que piden seguimiento"
          diapositivas={urgentes.slice(0, 3).map((q) => portadaDe(q, estado))}
        />
      )}

      <Panel>
        <PanelHeader
          title="Cotizaciones del año"
          right={
            <span className="text-[12.5px] text-muted-foreground">
              {fraseFiltroDonde(donde, estado.sede)}
            </span>
          }
        />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Cifra>{dineroCorto(ingreso)}</Cifra>
            <span className="text-[13.5px] text-muted-foreground">
              ganados en {ganadas.length} eventos
            </span>
            <Pill tono="ok">{pct(conversion)} de las cerradas se ganan</Pill>
          </div>
          <dl className="flex gap-6 text-right text-[12.5px]">
            <div>
              <dt className="text-muted-foreground">En juego ahora</dt>
              <dd className="num text-[15px]">{dineroCorto(enJuego)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Piden seguimiento</dt>
              <dd
                className={cn(
                  "num text-[15px]",
                  urgentes.length && "text-chile",
                )}
              >
                {urgentes.length}
              </dd>
            </div>
          </dl>
        </div>
        <BarraSegmentos
          className="mt-5"
          segmentos={ETAPAS.map((e) => ({
            valor: cuenta(e.id),
            color: COLOR_ETAPA[e.id],
            etiqueta: e.nombre,
          }))}
        />
      </Panel>

      {vista === "pipeline" ? (
        <Panel className="min-w-0">
          <PanelHeader
            title="Pipeline"
            count={`${abiertas.length} abiertas`}
            right={
              <span className="text-[12.5px] text-muted-foreground">
                Abre una para ver el detalle, el PDF y los avisos
              </span>
            }
          />
          <div className="-mx-5 mt-4 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6">
            <div className="grid min-w-[880px] grid-cols-4 gap-3">
              {ETAPAS_ABIERTAS.map((e) => {
                const lista = abiertas
                  .filter((q) => q.etapa === e)
                  .sort((a, b) => diasEnEtapa(b) - diasEnEtapa(a));
                const suma = lista.reduce(
                  (s, q) => s + totalCotizacion(q).total,
                  0,
                );
                return (
                  <section
                    key={e}
                    aria-label={nombreEtapa(e)}
                    className="flex flex-col gap-2.5 rounded-2xl border bg-tile p-2.5"
                  >
                    <header className="flex items-baseline justify-between px-1.5 pt-1">
                      <h3 className="flex items-center gap-2 text-[13.5px]">
                        <span
                          className="size-2 rounded-full"
                          style={{ background: COLOR_ETAPA[e] }}
                          aria-hidden
                        />
                        {nombreEtapa(e)}
                        <span className="num text-muted-foreground">
                          {lista.length}
                        </span>
                      </h3>
                      <span className="num text-[12px] text-muted-foreground">
                        {dineroCorto(suma)}
                      </span>
                    </header>
                    {lista.map((q) => (
                      <Tarjeta key={q.id} q={q} />
                    ))}
                    {lista.length === 0 && (
                      <p className="px-1.5 py-3 text-[12.5px] text-muted-foreground">
                        Nada en esta etapa.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
          <Nota className="mt-4">
            Al mover una cotización de etapa, el cliente recibe el aviso que
            corresponde: lista, aprobada o anticipo recibido. Con el anticipo el
            evento ya aparece en Eventos como apartado; al liquidarlo sale de
            aquí y queda confirmado.
          </Nota>
        </Panel>
      ) : (
        <>
          <Reporte cotizaciones={anio} />
          <DondeSePierden cotizaciones={anio} />
        </>
      )}
    </div>
  );
}

/** Qué pide cada cotización atorada, según la etapa en que se quedó. */
function portadaDe(
  q: Cotizacion,
  estado: { clientes: { id: string; nombre: string }[] },
): Diapositiva {
  const c = estado.clientes.find((x) => x.id === q.clienteId);
  const n = diasEnEtapa(q);
  const hace = n === 0 ? "hoy" : `hace ${plural(n, "día", "días")}`;
  const porEtapa: Partial<
    Record<Etapa, Pick<Diapositiva, "icono" | "etiqueta" | "texto">>
  > = {
    solicitada: {
      icono: FileText,
      etiqueta: "Falta mandarla",
      texto: `La pidió ${hace} y todavía no se le manda la cotización.`,
    },
    enviada: {
      icono: MessageCircle,
      etiqueta: "Sin respuesta",
      texto: `Se le mandó ${hace} y no ha contestado. Escríbele hoy para no perderla.`,
    },
    aprobada: {
      icono: HandCoins,
      etiqueta: "Falta el anticipo",
      texto: `La aprobó ${hace}; falta el anticipo para apartar la fecha.`,
    },
    anticipo: {
      icono: Wallet,
      etiqueta: "Falta liquidar",
      texto:
        diasParaLiquidar(q) > 0
          ? `El saldo vence en ${plural(diasParaLiquidar(q), "día", "días")}.`
          : "El saldo ya venció.",
    },
  };
  const e = porEtapa[q.etapa] ?? {
    icono: FileText,
    etiqueta: nombreEtapa(q.etapa),
  };
  return {
    id: q.id,
    ...e,
    titulo: q.titulo,
    href: `/cotizaciones/${q.id}`,
    meta: `${c ? `${c.nombre}, ` : ""}${textoDonde(q)}, ${fechaCorta(q.fechaEvento)}, ${q.invitados} invitados`,
    accion: { texto: "Abrir cotización", href: `/cotizaciones/${q.id}` },
  };
}

function Tarjeta({ q }: { q: Cotizacion }) {
  const { estado } = useDemo();
  const c = estado.clientes.find((x) => x.id === q.clienteId);
  const dias = diasEnEtapa(q);
  const urgente = esUrgente(q);
  return (
    <Link
      href={`/cotizaciones/${q.id}`}
      className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-left outline-none transition-colors hover:border-foreground/20 focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11.5px] text-muted-foreground">
          {q.folio}
        </span>
        <Pill
          tono={urgente ? "alerta" : "contorno"}
          className="h-5 px-2 text-[11px]"
        >
          {dias === 0 ? "hoy" : `${dias} ${dias === 1 ? "día" : "días"}`}
        </Pill>
      </span>
      <span className="text-[14px] leading-snug">{q.titulo}</span>
      <span className="text-[12px] text-muted-foreground">{c?.nombre}</span>
      <DondeEvento q={q} className="text-[12px] text-muted-foreground" />
      <span className="flex items-center justify-between gap-2 border-t pt-2 text-[12px] text-muted-foreground">
        <span>
          {fechaCorta(q.fechaEvento)}, {q.invitados} inv.
        </span>
        <span className="num text-foreground">
          {dineroCorto(totalCotizacion(q).total)}
        </span>
      </span>
    </Link>
  );
}

function DondeSePierden({ cotizaciones }: { cotizaciones: Cotizacion[] }) {
  const perdidas = cotizaciones.filter((q) => q.etapa === "perdida");
  const porMotivo = new Map<string, number>();
  for (const q of perdidas)
    porMotivo.set(
      q.motivoPerdida ?? "Sin motivo",
      (porMotivo.get(q.motivoPerdida ?? "Sin motivo") ?? 0) + 1,
    );
  const lista = [...porMotivo.entries()].sort((a, b) => b[1] - a[1]);
  const max = lista[0]?.[1] ?? 1;
  const enEnviada = perdidas.filter((q) => q.perdidaEn === "enviada").length;
  return (
    <Panel>
      <PanelHeader
        title="Dónde se pierden"
        right={<Pill tono="alerta">{perdidas.length} perdidas</Pill>}
      />
      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
        {perdidas.length ? (
          <>
            <span className="text-foreground">
              {pct(enEnviada / perdidas.length)}
            </span>{" "}
            se pierde después de enviar la cotización, esperando respuesta.
          </>
        ) : (
          "Todavía no hay cotizaciones perdidas este año."
        )}
      </p>
      <ul className="mt-4 flex flex-col gap-3">
        {lista.map(([m, n]) => (
          <li
            key={m}
            className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 text-[13px]"
          >
            <span>{m}</span>
            <span className="num text-muted-foreground">{n}</span>
            <Avance
              valor={n / max}
              tono="alerta"
              className="col-span-2 h-1.5"
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Reporte({ cotizaciones }: { cotizaciones: Cotizacion[] }) {
  const anioActual = partes(AHORA).anio;
  const porMes = Array.from({ length: 12 }, (_, m) => {
    const delMes = cotizaciones.filter(
      (q) => partes(q.creada).anio === anioActual && partes(q.creada).mes === m,
    );
    const ganado = cotizaciones
      .filter(
        (q) =>
          q.etapa === "realizada" &&
          partes(q.fechaEvento).anio === anioActual &&
          partes(q.fechaEvento).mes === m,
      )
      .reduce((s, q) => s + totalCotizacion(q).total, 0);
    return { mes: mesCorto(m), ganado, cotizadas: delMes.length };
  });

  const tipos = Object.keys(TIPOS_EVENTO) as TipoEvento[];
  const porTipo = tipos
    .map((t) => {
      const xs = cotizaciones.filter((q) => q.tipo === t);
      const cerr = xs.filter(
        (q) => q.etapa === "realizada" || q.etapa === "perdida",
      );
      const gan = xs.filter((q) => q.etapa === "realizada");
      return {
        t,
        n: xs.length,
        conv: cerr.length ? gan.length / cerr.length : null,
        ingreso: gan.reduce((s, q) => s + totalCotizacion(q).total, 0),
      };
    })
    .filter((x) => x.n > 0)
    .sort((a, b) => b.ingreso - a.ingreso);

  const tiempos = (["enviada", "aprobada", "anticipo"] as Etapa[]).map(
    (e, i) => {
      const prev: Etapa = (["solicitada", "enviada", "aprobada"] as Etapa[])[i];
      const xs = cotizaciones
        .map((q) => {
          const a = q.historial.find((h) => h.etapa === prev);
          const b = q.historial.find((h) => h.etapa === e);
          return a && b ? diasEntre(a.fecha, b.fecha) : null;
        })
        .filter((x): x is number => x != null);
      return {
        de: nombreEtapa(prev),
        a: nombreEtapa(e),
        dias: xs.length
          ? Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10
          : null,
      };
    },
  );

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Panel>
          <PanelHeader
            title="Ingreso por eventos realizados"
            count={`${anioActual}, por mes del evento`}
          />
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={porMes}
                margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="mes"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={76}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  tickFormatter={(v: number) => dineroCorto(v)}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)" }}
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12.5,
                  }}
                  formatter={(v) => [dinero(Number(v)), "Ganado"]}
                />
                <Bar
                  dataKey="ganado"
                  fill="var(--foreground)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="px-0 sm:px-0">
          <PanelHeader
            className="px-5 sm:px-6"
            title="Conversión por tipo de evento"
          />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[13.5px]">
              <thead className="text-[12px] text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2.5 pr-3 pl-5 font-normal sm:pl-6">Tipo</th>
                  <th className="px-3 py-2.5 text-right font-normal">
                    Cotizadas
                  </th>
                  <th className="px-3 py-2.5 font-normal">Se ganan</th>
                  <th className="py-2.5 pr-5 pl-3 text-right font-normal sm:pr-6">
                    Ingreso
                  </th>
                </tr>
              </thead>
              <tbody>
                {porTipo.map((x) => (
                  <tr key={x.t} className="border-b last:border-0">
                    <td className="py-3 pr-3 pl-5 sm:pl-6">
                      {TIPOS_EVENTO[x.t]}
                    </td>
                    <td className="num px-3 py-3 text-right">{x.n}</td>
                    <td className="px-3 py-3">
                      {x.conv == null ? (
                        <span className="text-muted-foreground">
                          Sin cerrar
                        </span>
                      ) : (
                        <span className="flex items-center gap-2.5">
                          <Avance
                            valor={x.conv}
                            tono="ok"
                            className="h-1.5 w-24"
                          />
                          <span className="num">{pct(x.conv)}</span>
                        </span>
                      )}
                    </td>
                    <td className="num py-3 pr-5 pl-3 text-right sm:pr-6">
                      {dinero(x.ingreso)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="flex flex-col gap-4">
        <Panel>
          <PanelHeader title="Tiempo entre etapas" count="promedio en días" />
          <ol className="mt-4 flex flex-col gap-2.5">
            {tiempos.map((x) => (
              <li
                key={x.a}
                className="flex items-center justify-between rounded-xl border bg-tile px-3.5 py-3 text-[13px]"
              >
                <span>
                  {x.de} a {x.a.toLowerCase()}
                </span>
                <span className="display num text-[22px] leading-none">
                  {x.dias ?? "–"}
                </span>
              </li>
            ))}
          </ol>
          <Nota className="mt-4">
            Hoy estos tiempos no se miden. Con el pipeline se sabe en qué etapa
            se atoran.
          </Nota>
        </Panel>
        <DondeSePierden cotizaciones={cotizaciones} />
        <Panel>
          <PanelHeader title="Cotizadas por mes" />
          <ul className="mt-4 grid grid-cols-6 gap-2 text-center text-[12px]">
            {porMes.map((m) => (
              <li key={m.mes} className="rounded-lg border bg-tile py-2">
                <span className="block text-muted-foreground">{m.mes}</span>
                <span className="num text-[15px]">{numero(m.cotizadas)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
