"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck,
  ChevronDown,
  Globe,
  LayoutGrid,
  MessagesSquare,
  Receipt,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { enAlcance, nombreAlcance, unidadesEnAlcance } from "@/lib/sedes";
import {
  UNIDAD,
  nombreUnidad,
  type Alcance,
  type UnidadId,
} from "@/lib/data/grupo";
import {
  METRICA,
  METRICAS,
  MESES_DATOS,
  acumulado,
  serie,
  serieCombinada,
  type MetricaId,
} from "@/lib/data/metricas";
import {
  dinero,
  dineroCorto,
  mesCorto,
  mesLargo,
  numero,
  pct,
} from "@/lib/formato";
import {
  IconoCaja,
  Nota,
  NotaDemo,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  PuntoUnidad,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

type Ambito = "grupo" | "propios" | UnidadId;
type Por = "mes" | "restaurante";
type Contra = "anterior" | "presupuesto" | "nada";

interface Pregunta {
  metrica: MetricaId;
  ambito: Ambito;
  por: Por;
  contra: Contra;
}

const INICIAL: Pregunta = {
  metrica: "ventas",
  ambito: "grupo",
  por: "mes",
  contra: "anterior",
};

const EJEMPLOS: { texto: string; p: Pregunta }[] = [
  {
    texto: "¿Qué restaurante creció más este año?",
    p: {
      metrica: "ventas",
      ambito: "grupo",
      por: "restaurante",
      contra: "anterior",
    },
  },
  {
    texto: "¿Vamos arriba del presupuesto de ventas?",
    p: {
      metrica: "ventas",
      ambito: "propios",
      por: "mes",
      contra: "presupuesto",
    },
  },
  {
    texto: "¿Cómo va el ticket en Terrazza Romana?",
    p: {
      metrica: "ticket",
      ambito: "terrazza-romana",
      por: "mes",
      contra: "anterior",
    },
  },
  {
    texto: "¿Dónde se nos va más personal?",
    p: {
      metrica: "rotacion",
      ambito: "grupo",
      por: "restaurante",
      contra: "anterior",
    },
  },
  {
    texto: "¿Cuántos clientes regresan?",
    p: {
      metrica: "regresaron",
      ambito: "propios",
      por: "restaurante",
      contra: "nada",
    },
  },
];

const ULTIMO = MESES_DATOS - 1; // noviembre

// «Todo el grupo» y «los propios» se limitan a la sede elegida arriba del menú.
function unidadesDe(a: Ambito, alcance: Alcance): UnidadId[] {
  const enSede = unidadesEnAlcance(alcance);
  if (a === "grupo") return enSede.map((u) => u.id);
  if (a === "propios")
    return enSede.filter((u) => u.propiedad === "propia").map((u) => u.id);
  return [a];
}

function nombreAmbito(a: Ambito, alcance: Alcance) {
  if (a === "grupo")
    return alcance === "todas"
      ? "todo el grupo"
      : `todo ${nombreAlcance(alcance).nombre}`;
  if (a === "propios") return "los restaurantes propios";
  return nombreUnidad(a);
}

function fmt(m: MetricaId, v: number, corto = false) {
  const f = METRICA[m].formato;
  if (f === "dinero") return corto ? dineroCorto(v) : dinero(Math.round(v));
  if (f === "pct") return pct(v, 1);
  return numero(Math.round(v));
}

/** Cambio contra una base, en puntos si la métrica ya es porcentaje. */
function cambio(
  m: MetricaId,
  actual: number | null,
  base: number | null,
  contra: Contra,
) {
  if (actual == null || base == null || base === 0) return null;
  const esPct = METRICA[m].formato === "pct";
  const d = esPct ? actual - base : actual / base - 1;
  const sube =
    contra === "presupuesto"
      ? "arriba del presupuesto"
      : esPct
        ? "puntos más que en 2025"
        : "más que en 2025";
  const baja =
    contra === "presupuesto"
      ? "abajo del presupuesto"
      : esPct
        ? "puntos menos que en 2025"
        : "menos que en 2025";
  const cifra = esPct ? (Math.abs(d) * 100).toFixed(1) : pct(Math.abs(d), 1);
  const corto = `${d >= 0 ? "+" : "−"}${esPct ? `${cifra} pts` : cifra}`;
  return {
    d,
    texto: `${cifra} ${d >= 0 ? sube : baja}`,
    corto,
    bueno: METRICA[m].invertida ? d < 0 : d > 0,
  };
}

function contraEfectivo(p: Pregunta): Contra {
  if (p.contra === "presupuesto" && !METRICA[p.metrica].conPresupuesto)
    return "anterior";
  if (p.contra === "anterior" && METRICA[p.metrica].sin2025) return "nada";
  return p.contra;
}

export function TablerosVista() {
  const [vista, setVista] = useState<"preguntar" | "reporte">("preguntar");
  const { estado } = useDemo();
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[{ nombre: "Dirección" }, { nombre: "Tableros" }]}
        titulo={
          estado.sede === "todas"
            ? "Tablero del grupo"
            : `Tablero de ${nombreAlcance(estado.sede).nombre}`
        }
        insignia={
          <InsigniaTitulo tono="contorno">
            Datos a noviembre 2026
          </InsigniaTitulo>
        }
        pestanas={
          <Pildoras
            etiqueta="Vista del tablero"
            valor={vista}
            onChange={setVista}
            opciones={[
              { id: "preguntar", nombre: "Pregúntale al tablero" },
              { id: "reporte", nombre: "Reporte mensual" },
            ]}
          />
        }
      />
      {vista === "preguntar" ? <Preguntar /> : <Reporte />}
    </div>
  );
}

// ─── Pregúntale al tablero ───────────────────────────────────────────────────

function Preguntar() {
  const [p, setP] = useState<Pregunta>(INICIAL);
  const [forma, setForma] = useState<"grafica" | "tabla">("grafica");
  const { estado } = useDemo();
  const alcance = estado.sede;
  // Si la pregunta era de un restaurante de otra sede, responde por toda la sede.
  const hayPropios = unidadesEnAlcance(alcance).some(
    (u) => u.propiedad === "propia",
  );
  const ambito: Ambito =
    p.ambito === "grupo" ||
    (p.ambito === "propios" && hayPropios) ||
    (p.ambito !== "propios" && enAlcance(alcance, p.ambito))
      ? p.ambito
      : "grupo";
  const m = METRICA[p.metrica];
  const contra = contraEfectivo(p);
  const unaUnidad = ambito !== "grupo" && ambito !== "propios";
  const por: Por = unaUnidad ? "mes" : p.por;

  const datos = useMemo(() => {
    const unidades = unidadesDe(ambito, alcance).filter(
      (u) => acumulado(serie(p.metrica, u).y2026, p.metrica) != null,
    );
    if (!unidades.length) return null;
    const s = serieCombinada(p.metrica, unidades);
    const comp =
      contra === "anterior"
        ? s.y2025
        : contra === "presupuesto"
          ? (s.plan2026 ?? [])
          : [];
    const meses = Array.from({ length: 12 }, (_, i) => ({
      etiqueta: mesCorto(i),
      actual: s.y2026[i],
      comparacion: contra === "nada" ? null : (comp[i] ?? null),
    }));
    const filas = unidades
      .map((u) => {
        const su = serie(p.metrica, u);
        const c =
          contra === "anterior"
            ? su.y2025
            : contra === "presupuesto"
              ? (su.plan2026 ?? [])
              : [];
        return {
          unidad: u,
          etiqueta: nombreUnidad(u),
          actual: acumulado(su.y2026, p.metrica),
          comparacion: contra === "nada" ? null : acumulado(c, p.metrica),
        };
      })
      .sort((a, b) => (b.actual ?? 0) - (a.actual ?? 0));
    const total = acumulado(s.y2026, p.metrica);
    const base = contra === "nada" ? null : acumulado(comp, p.metrica);
    const conDato = meses.slice(0, MESES_DATOS).filter((x) => x.actual != null);
    const mejor = conDato.reduce(
      (a, b) =>
        (m.invertida ? b.actual! < a.actual! : b.actual! > a.actual!) ? b : a,
      conDato[0],
    );
    return {
      unidades,
      meses,
      filas,
      total,
      base,
      mejor,
      ultimo: s.y2026[ULTIMO],
      ultimoAntes: s.y2025[ULTIMO],
    };
  }, [ambito, alcance, p.metrica, contra, m.invertida]);

  const respuesta = useMemo(() => {
    if (!datos || datos.total == null) return null;
    const verbo = m.agregacion === "suma" ? "suman" : "promedian";
    const c = cambio(p.metrica, datos.total, datos.base, contra);
    if (por === "mes") {
      return `${capital(m.enFrase)} de ${nombreAmbito(ambito, alcance)} ${verbo} ${fmt(p.metrica, datos.total)} de enero a noviembre${c ? `, ${c.texto}` : ""}. ${m.invertida ? "El mes más bajo" : "El mejor mes"} fue ${mesLargo(MESES_IDX[datos.mejor.etiqueta])}.`;
    }
    const top = m.invertida
      ? datos.filas[datos.filas.length - 1]
      : datos.filas[0];
    const cambios = datos.filas
      .map((f) => ({
        f,
        c: cambio(p.metrica, f.actual, f.comparacion, contra),
      }))
      .filter((x) => x.c)
      .sort((a, b) => (m.invertida ? a.c!.d - b.c!.d : b.c!.d - a.c!.d));
    const primero = `${top.etiqueta} ${m.invertida ? "tiene la más baja" : "va al frente"} con ${fmt(p.metrica, top.actual!)}.`;
    if (!cambios.length) return primero;
    const peor = cambios[cambios.length - 1];
    return `${primero} ${cambios[0].f.etiqueta} es el que mejor va contra ${contra === "presupuesto" ? "su presupuesto" : "2025"} (${cambios[0].c!.corto})${peor.c!.bueno ? "" : ` y ${peor.f.etiqueta} el que más preocupa (${peor.c!.corto})`}.`;
  }, [datos, p, por, contra, m, ambito, alcance]);

  const nombreComp =
    contra === "anterior"
      ? "2025"
      : contra === "presupuesto"
        ? "Presupuesto"
        : null;
  const c = datos ? cambio(p.metrica, datos.total, datos.base, contra) : null;
  const cUltimo =
    datos && !m.sin2025
      ? cambio(p.metrica, datos.ultimo, datos.ultimoAntes, "anterior")
      : null;

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Panel className="sm:p-8">
          <p className="display text-[28px] leading-[1.35] text-balance sm:text-[38px]">
            Muéstrame{" "}
            <Hueco
              etiqueta="Qué medir"
              valor={p.metrica}
              onChange={(v) => setP({ ...p, metrica: v })}
              opciones={METRICAS.map((x) => ({ id: x.id, nombre: x.enFrase }))}
            />{" "}
            de{" "}
            <Hueco
              etiqueta="De dónde"
              valor={ambito}
              onChange={(v) => setP({ ...p, ambito: v })}
              opciones={[
                { id: "grupo", nombre: nombreAmbito("grupo", alcance) },
                ...(hayPropios
                  ? [
                      {
                        id: "propios" as const,
                        nombre: "los restaurantes propios",
                      },
                    ]
                  : []),
                ...unidadesEnAlcance(alcance).map((u) => ({
                  id: u.id,
                  nombre: nombreUnidad(u.id),
                })),
              ]}
            />{" "}
            por{" "}
            <Hueco
              etiqueta="Cómo agrupar"
              valor={por}
              onChange={(v) => setP({ ...p, por: v })}
              opciones={[
                { id: "mes", nombre: "mes" },
                {
                  id: "restaurante",
                  nombre: "restaurante",
                  deshabilitada: unaUnidad,
                },
              ]}
            />{" "}
            contra{" "}
            <Hueco
              etiqueta="Contra qué comparar"
              valor={contra}
              onChange={(v) => setP({ ...p, contra: v })}
              opciones={[
                {
                  id: "anterior",
                  nombre: "el año pasado",
                  deshabilitada: !!m.sin2025,
                },
                {
                  id: "presupuesto",
                  nombre: "el presupuesto",
                  deshabilitada: !m.conPresupuesto,
                },
                { id: "nada", nombre: "nada" },
              ]}
            />
          </p>
          {respuesta && (
            <p className="mt-5 max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">
              {respuesta}
            </p>
          )}
          {m.sin2025 && <Nota className="mt-3">{m.sin2025}</Nota>}
        </Panel>

        {!datos ? (
          ambito === "silveri" ? (
            <Vacio
              titulo={`Silveri no tiene datos de ${m.enFrase}`}
              accion={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setP({ ...p, metrica: "eventos" })}
                >
                  Ver el ingreso por eventos
                </Button>
              }
            >
              Silveri no vende en piso: su ingreso está en los eventos.
            </Vacio>
          ) : (
            <Vacio
              titulo={`${capital(nombreAmbito(ambito, alcance))} no tiene datos de ${m.enFrase}`}
              accion={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setP({ ...p, ambito: "silveri" })}
                >
                  Ver el ingreso por eventos
                </Button>
              }
            >
              El ingreso por eventos se registra aparte, en Eventos y
              Cotizaciones.
            </Vacio>
          )
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Tile className="p-4">
                <p className="text-[12.5px] text-muted-foreground">
                  {m.agregacion === "suma"
                    ? "Enero a noviembre"
                    : "Promedio de enero a noviembre"}
                </p>
                <p className="display num mt-2 text-[30px] leading-none">
                  {fmt(p.metrica, datos.total!, true)}
                </p>
              </Tile>
              <Tile className="p-4">
                <p className="text-[12.5px] text-muted-foreground">Noviembre</p>
                <p className="display num mt-2 text-[30px] leading-none">
                  {datos.ultimo != null
                    ? fmt(p.metrica, datos.ultimo, true)
                    : "Sin dato"}
                </p>
                {cUltimo && (
                  <Pill
                    tono={cUltimo.bueno ? "ok" : "alerta"}
                    className="mt-2.5"
                  >
                    {cUltimo.corto} contra nov 2025
                  </Pill>
                )}
              </Tile>
              <Tile className="p-4">
                <p className="text-[12.5px] text-muted-foreground">
                  {contra === "anterior"
                    ? "Contra 2025"
                    : contra === "presupuesto"
                      ? "Contra el presupuesto"
                      : "Sin comparar"}
                </p>
                {c ? (
                  <>
                    <p
                      className={cn(
                        "display num mt-2 text-[30px] leading-none",
                        c.bueno ? "text-albahaca" : "text-chile",
                      )}
                    >
                      {c.corto}
                    </p>
                    <p className="mt-2 text-[12px] text-muted-foreground">
                      en el mismo periodo
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-[13px] text-muted-foreground">
                    Elige con qué comparar en la frase de arriba.
                  </p>
                )}
              </Tile>
            </div>

            <Panel>
              <PanelHeader
                title={
                  por === "mes"
                    ? `${m.nombre} por mes`
                    : `${m.nombre} por restaurante`
                }
                count={por === "mes" ? "2026" : "enero a noviembre"}
                right={
                  <Pildoras
                    etiqueta="Forma de ver los datos"
                    valor={forma}
                    onChange={setForma}
                    opciones={[
                      { id: "grafica", nombre: "Gráfica" },
                      { id: "tabla", nombre: "Tabla" },
                    ]}
                  />
                }
              />
              <div className="mt-5">
                {forma === "tabla" ? (
                  <TablaDatos
                    metrica={p.metrica}
                    contra={contra}
                    filas={
                      por === "mes"
                        ? datos.meses.slice(0, MESES_DATOS)
                        : datos.filas
                    }
                    nombreComp={nombreComp}
                    primera={por === "mes" ? "Mes" : "Restaurante"}
                  />
                ) : por === "mes" ? (
                  <GraficaMeses
                    metrica={p.metrica}
                    datos={datos.meses}
                    nombreComp={nombreComp}
                  />
                ) : (
                  <GraficaRestaurantes
                    metrica={p.metrica}
                    datos={datos.filas}
                    nombreComp={nombreComp}
                  />
                )}
              </div>
              <Nota className="mt-4">
                Fuente: {m.fuente}. Cifras de ejemplo para la demo.
              </Nota>
            </Panel>
          </>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <Panel>
          <PanelHeader title="Preguntas de ejemplo" />
          <ul className="mt-4 flex flex-col gap-1.5">
            {EJEMPLOS.map((e) => {
              const activa =
                e.p.metrica === p.metrica &&
                e.p.ambito === ambito &&
                e.p.por === p.por &&
                e.p.contra === p.contra;
              return (
                <li key={e.texto}>
                  <button
                    type="button"
                    onClick={() => setP(e.p)}
                    aria-pressed={activa}
                    className={cn(
                      "w-full rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                      activa
                        ? "border-talavera bg-talavera-soft text-talavera-ink"
                        : "bg-card hover:bg-muted",
                    )}
                  >
                    {e.texto}
                  </button>
                </li>
              );
            })}
          </ul>
          <Recomendacion icono={<Sparkles />} className="mt-4 text-[13px]">
            En la etapa 5 estas preguntas se escriben con tus palabras y un
            asistente arma la gráfica.
          </Recomendacion>
        </Panel>
        <Fuentes metrica={p.metrica} />
      </div>
    </div>
  );
}

const MESES_IDX: Record<string, number> = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => [mesCorto(i), i]),
);

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Hueco de la frase: un select nativo que mide lo que dice la opción elegida. */
function Hueco<T extends string>({
  etiqueta,
  valor,
  onChange,
  opciones,
}: {
  etiqueta: string;
  valor: T;
  onChange: (v: T) => void;
  opciones: { id: T; nombre: string; deshabilitada?: boolean }[];
}) {
  const actual = opciones.find((o) => o.id === valor)?.nombre ?? "";
  return (
    <span className="relative inline-block border-b-2 border-talavera text-talavera-ink focus-within:bg-talavera-soft">
      <span aria-hidden className="invisible whitespace-nowrap pr-[0.75em]">
        {actual}
      </span>
      <select
        aria-label={etiqueta}
        value={valor}
        onChange={(e) => onChange(e.target.value as T)}
        className="absolute inset-0 w-full cursor-pointer appearance-none rounded-none border-0 bg-transparent p-0 text-inherit outline-none"
      >
        {opciones.map((o) => (
          <option key={o.id} value={o.id} disabled={o.deshabilitada}>
            {o.nombre}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-0 bottom-[0.32em] size-[0.55em] stroke-[2.5]"
      />
    </span>
  );
}

const EJE = { fill: "var(--muted-foreground)", fontSize: 12 };
const CAJA_TOOLTIP = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  fontSize: 12.5,
};

function GraficaMeses({
  metrica,
  datos,
  nombreComp,
}: {
  metrica: MetricaId;
  datos: {
    etiqueta: string;
    actual: number | null;
    comparacion: number | null;
  }[];
  nombreComp: string | null;
}) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={datos}
          margin={{ top: 12, right: 4, left: 4, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="etiqueta"
            tickLine={false}
            axisLine={false}
            tick={EJE}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={76}
            tick={EJE}
            tickFormatter={(v: number) => fmt(metrica, v, true)}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            contentStyle={CAJA_TOOLTIP}
            formatter={(v, n) => [
              v == null ? "Sin dato" : fmt(metrica, Number(v)),
              n === "actual" ? "2026" : (nombreComp ?? ""),
            ]}
          />
          {nombreComp && (
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(v) => (
                <span className="text-[12.5px] text-muted-foreground">
                  {v === "actual" ? "2026" : nombreComp}
                </span>
              )}
            />
          )}
          <Bar
            dataKey="actual"
            fill="var(--foreground)"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
          {nombreComp && (
            <Line
              dataKey="comparacion"
              type="monotone"
              stroke="var(--talavera)"
              strokeWidth={2}
              dot={{ r: 3, fill: "var(--talavera)", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function GraficaRestaurantes({
  metrica,
  datos,
  nombreComp,
}: {
  metrica: MetricaId;
  datos: {
    unidad: UnidadId;
    etiqueta: string;
    actual: number | null;
    comparacion: number | null;
  }[];
  nombreComp: string | null;
}) {
  const alto = datos.length * (nombreComp ? 40 : 32) + 48;
  return (
    <div style={{ height: alto }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={datos}
          layout="vertical"
          margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
          barGap={2}
        >
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            tick={EJE}
            tickFormatter={(v: number) => fmt(metrica, v, true)}
          />
          <YAxis
            type="category"
            dataKey="etiqueta"
            tickLine={false}
            axisLine={false}
            width={176}
            tick={{ ...EJE, fill: "var(--foreground)", fontSize: 12.5 }}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            contentStyle={CAJA_TOOLTIP}
            formatter={(v, n) => [
              v == null ? "Sin dato" : fmt(metrica, Number(v)),
              n === "actual" ? "2026" : (nombreComp ?? ""),
            ]}
          />
          {nombreComp && (
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(v) => (
                <span className="text-[12.5px] text-muted-foreground">
                  {v === "actual" ? "2026" : nombreComp}
                </span>
              )}
            />
          )}
          <Bar
            dataKey="actual"
            fill="var(--foreground)"
            radius={[0, 4, 4, 0]}
            barSize={12}
          />
          {nombreComp && (
            <Bar
              dataKey="comparacion"
              fill="var(--talavera)"
              fillOpacity={0.45}
              radius={[0, 4, 4, 0]}
              barSize={8}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function TablaDatos({
  metrica,
  contra,
  filas,
  nombreComp,
  primera,
}: {
  metrica: MetricaId;
  contra: Contra;
  filas: {
    etiqueta: string;
    actual: number | null;
    comparacion: number | null;
  }[];
  nombreComp: string | null;
  primera: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-left text-[13.5px]">
        <thead className="text-[12px] text-muted-foreground">
          <tr className="border-b">
            <th className="py-2 pr-3 font-normal">{primera}</th>
            <th className="px-3 py-2 text-right font-normal">2026</th>
            {nombreComp && (
              <th className="px-3 py-2 text-right font-normal">{nombreComp}</th>
            )}
            {nombreComp && (
              <th className="py-2 pl-3 text-right font-normal">Cambio</th>
            )}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => {
            const c = cambio(metrica, f.actual, f.comparacion, contra);
            return (
              <tr key={f.etiqueta} className="border-b last:border-0">
                <td className="py-2.5 pr-3">{f.etiqueta}</td>
                <td className="num px-3 py-2.5 text-right">
                  {f.actual != null ? fmt(metrica, f.actual) : "Sin dato"}
                </td>
                {nombreComp && (
                  <td className="num px-3 py-2.5 text-right text-muted-foreground">
                    {f.comparacion != null
                      ? fmt(metrica, f.comparacion)
                      : "Sin dato"}
                  </td>
                )}
                {nombreComp && (
                  <td
                    className={cn(
                      "num py-2.5 pl-3 text-right",
                      c && (c.bueno ? "text-albahaca" : "text-chile"),
                    )}
                  >
                    {c?.corto ?? ""}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const FUENTES: {
  id: string;
  nombre: string;
  que: string;
  estado: string;
  tono: "ok" | "revisar" | "contorno" | "neutral";
  icono: React.ReactNode;
  metricas: MetricaId[];
}[] = [
  {
    id: "plataforma",
    nombre: "Plataforma",
    que: "Clientes, cotizaciones y requisiciones",
    estado: "En vivo",
    tono: "ok",
    icono: <LayoutGrid />,
    metricas: ["regresaron", "eventos"],
  },
  {
    id: "opentable",
    nombre: "OpenTable",
    que: "Reservaciones del día",
    estado: "Archivo diario",
    tono: "ok",
    icono: <CalendarCheck />,
    metricas: [],
  },
  {
    id: "onesoft",
    nombre: "OneSoft",
    que: "Ventas y tickets",
    estado: "Por confirmar",
    tono: "revisar",
    icono: <Receipt />,
    metricas: ["ventas", "ticket"],
  },
  {
    id: "nomina",
    nombre: "Nómina",
    que: "Altas y bajas de personal",
    estado: "Archivo mensual",
    tono: "neutral",
    icono: <Users />,
    metricas: ["rotacion"],
  },
  {
    id: "web",
    nombre: "Analítica web",
    que: "Visitas a los sitios",
    estado: "Etapa 3",
    tono: "contorno",
    icono: <Globe />,
    metricas: ["web"],
  },
  {
    id: "redes",
    nombre: "Redes sociales",
    que: "Mensajes y seguidores",
    estado: "Etapa 3",
    tono: "contorno",
    icono: <MessagesSquare />,
    metricas: [],
  },
];

function Fuentes({ metrica }: { metrica?: MetricaId }) {
  return (
    <Panel>
      <PanelHeader title="De dónde salen los datos" />
      <ul className="mt-4 flex flex-col gap-2">
        {FUENTES.map((f) => {
          const usada = metrica != null && f.metricas.includes(metrica);
          return (
            <li
              key={f.id}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3 py-2.5",
                usada ? "border-talavera bg-talavera-soft" : "bg-tile",
              )}
            >
              <IconoCaja>{f.icono}</IconoCaja>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] leading-tight">{f.nombre}</p>
                <p className="text-[12px] leading-snug text-muted-foreground">
                  {usada ? "Alimenta esta gráfica" : f.que}
                </p>
              </div>
              <Pill tono={f.tono} className="h-5 px-2 text-[11px]">
                {f.estado}
              </Pill>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

// ─── Reporte mensual ─────────────────────────────────────────────────────────

function Reporte() {
  const [conBarrica, setConBarrica] = useState(false);
  const { estado } = useDemo();
  const enSede = unidadesEnAlcance(estado.sede);
  // Barrica de Fuego es operada para un tercero: se suma solo si se pide, salvo
  // cuando la sede elegida es Parras, donde es lo único que hay.
  const hayBarrica = enSede.some((u) => u.id === "barrica-de-fuego");
  const sumarBarrica = conBarrica || estado.sede === "parras";
  const unidades = enSede
    .filter(
      (u) => u.id !== "silveri" && (sumarBarrica || u.propiedad === "propia"),
    )
    .map((u) => u.id);
  const conSilveri: UnidadId[] = enSede.some((u) => u.id === "silveri")
    ? [...unidades, "silveri"]
    : unidades;

  const tarjetas = METRICAS.map((m) => {
    const s = serieCombinada(
      m.id,
      m.id === "eventos" || m.id === "web" || m.id === "rotacion"
        ? conSilveri
        : unidades,
    );
    const actual = s.y2026[ULTIMO];
    const antes = s.y2025[ULTIMO];
    return {
      m,
      actual,
      c: m.sin2025 ? null : cambio(m.id, actual, antes, "anterior"),
    };
  });

  const filas = unidades
    .map((u) => {
      const s = serie("ventas", u);
      return {
        u,
        actual: s.y2026[ULTIMO] ?? 0,
        anio: cambio(
          "ventas",
          acumulado(s.y2026, "ventas"),
          acumulado(s.y2025, "ventas"),
          "anterior",
        ),
        vsAntes: cambio("ventas", s.y2026[ULTIMO], s.y2025[ULTIMO], "anterior"),
        vsPlan: cambio(
          "ventas",
          s.y2026[ULTIMO],
          s.plan2026?.[ULTIMO] ?? null,
          "presupuesto",
        ),
      };
    })
    .sort((a, b) => b.actual - a.actual);
  const total = filas.reduce((s, f) => s + f.actual, 0);
  const abajo = filas.filter((f) => f.anio && f.anio.d < 0);

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Panel>
          <PanelHeader
            title="Reporte de noviembre 2026"
            count={
              estado.sede !== "todas"
                ? nombreAlcance(estado.sede).nombre
                : conBarrica
                  ? "con Barrica de Fuego"
                  : "solo restaurantes propios"
            }
            right={
              hayBarrica &&
              estado.sede !== "parras" && (
                <label className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
                  <Switch
                    checked={conBarrica}
                    onCheckedChange={(v) => setConBarrica(!!v)}
                  />
                  Incluir Barrica de Fuego
                </label>
              )
            }
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tarjetas.map(({ m, actual, c }) => (
              <Tile key={m.id} className="flex flex-col p-4">
                <p className="text-[12.5px] text-muted-foreground">
                  {m.nombre}
                </p>
                <p className="display num mt-2 text-[28px] leading-none">
                  {actual != null ? fmt(m.id, actual, true) : "Sin dato"}
                </p>
                <div className="mt-3 flex min-h-6 items-center">
                  {c ? (
                    <Pill tono={c.bueno ? "ok" : "alerta"}>
                      {c.corto} contra nov 2025
                    </Pill>
                  ) : (
                    <span className="text-[12px] text-muted-foreground">
                      Sin dato de 2025 para comparar
                    </span>
                  )}
                </div>
                <p className="mt-auto pt-3 text-[11.5px] text-muted-foreground">
                  {m.fuente}
                </p>
              </Tile>
            ))}
          </div>
        </Panel>

        <Panel className="px-0 sm:px-0">
          <PanelHeader
            className="px-5 sm:px-6"
            title="Ventas de noviembre por restaurante"
            count={dineroCorto(total)}
          />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13.5px]">
              <thead className="text-[12px] text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2.5 pr-3 pl-5 font-normal sm:pl-6">
                    Restaurante
                  </th>
                  <th className="px-3 py-2.5 text-right font-normal">
                    Noviembre
                  </th>
                  <th className="px-3 py-2.5 text-right font-normal">
                    Contra nov 2025
                  </th>
                  <th className="px-3 py-2.5 text-right font-normal">
                    Contra presupuesto
                  </th>
                  <th className="py-2.5 pr-5 pl-3 text-right font-normal sm:pr-6">
                    En el año
                  </th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.u} className="border-b last:border-0">
                    <td className="py-2.5 pr-3 pl-5 sm:pl-6">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <PuntoUnidad unidad={f.u} />
                        {nombreUnidad(f.u)}
                        {UNIDAD[f.u].propiedad === "operada" && (
                          <Pill
                            tono="contorno"
                            className="h-5 px-2 text-[11px]"
                          >
                            Operada
                          </Pill>
                        )}
                      </span>
                    </td>
                    <td className="num px-3 py-2.5 text-right">
                      {dinero(f.actual)}
                    </td>
                    <Celda c={f.vsAntes} />
                    <Celda c={f.vsPlan} />
                    <Celda c={f.anio} ultima />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="flex flex-col gap-4">
        <Panel>
          <PanelHeader title="Para la junta" />
          {abajo.length ? (
            <Recomendacion className="mt-4">
              {abajo.map((f) => nombreUnidad(f.u)).join(" y ")}{" "}
              {abajo.length === 1
                ? "es el único restaurante que vende"
                : "venden"}{" "}
              menos que en 2025 ({abajo.map((f) => f.anio!.corto).join(", ")} en
              el año). Vale revisar{abajo.length === 1 ? "lo" : "los"} antes de
              diciembre.
            </Recomendacion>
          ) : (
            <Recomendacion className="mt-4">
              Todos los restaurantes venden más que en 2025.
            </Recomendacion>
          )}
          <Nota className="mt-4">
            Barrica de Fuego se muestra aparte porque Il Mercato la opera, pero
            no es suya.
          </Nota>
        </Panel>
        <NotaDemo>
          Este reporte se armaría solo el primer día de cada mes y llegaría por
          correo a dirección.
        </NotaDemo>
        <Fuentes />
      </div>
    </div>
  );
}

function Celda({
  c,
  ultima,
}: {
  c: ReturnType<typeof cambio>;
  ultima?: boolean;
}) {
  return (
    <td
      className={cn(
        "num px-3 py-2.5 text-right",
        ultima && "pr-5 sm:pr-6",
        c
          ? c.bueno
            ? "text-albahaca"
            : "text-chile"
          : "text-muted-foreground",
      )}
    >
      {c?.corto ?? "Sin dato"}
    </td>
  );
}
