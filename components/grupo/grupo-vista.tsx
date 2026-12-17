"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { useMontado } from "@/lib/montado";
import Cargando from "@/app/(app)/loading";
import { UNIDAD } from "@/lib/data/grupo";
import { nombreAlcance, sedesEnAlcance } from "@/lib/sedes";
import {
  detalleUnidad,
  estadoUnidad,
  resumenGrupo,
  type ResumenUnidad,
} from "@/lib/resumen-grupo";
import { comoVa, nivelUso } from "@/lib/selectores";
import {
  AHORA,
  diaLargo,
  dineroCorto,
  numero,
  pct,
  plural,
} from "@/lib/formato";
import {
  Avance,
  NombreUnidad,
  Nota,
  Pildoras,
  Pill,
  Tile,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { NAV } from "@/components/shell/navegacion";
import { Portada } from "@/components/portada";
import { pendientesDeRol } from "@/lib/pendientes";
import { CircleAlert } from "lucide-react";
import { Cambio, Dato, PUNTO_AVISO } from "./comun";

type Orden = "sede" | "atencion";

/** Todas las unidades del grupo en una pantalla, sin entrar a cada una. */
export function GrupoVista() {
  const { estado, resumenes } = useDemo();
  const g = useMemo(() => resumenGrupo(estado, resumenes), [estado, resumenes]);
  const [orden, setOrden] = useState<Orden>("sede");
  const montado = useMontado();
  if (!montado) return <Cargando />;

  const porAtencion = [...g.unidades].sort(
    (a, b) =>
      peso(b) - peso(a) ||
      UNIDADES_ORDEN.indexOf(a.unidad) - UNIDADES_ORDEN.indexOf(b.unidad),
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[{ nombre: "Dirección" }, { nombre: "Resumen del grupo" }]}
        titulo={
          estado.sede === "todas"
            ? "Resumen del grupo"
            : `Resumen de ${nombreAlcance(estado.sede).nombre}`
        }
        insignia={
          <InsigniaTitulo tono="contorno">{diaLargo(AHORA)}</InsigniaTitulo>
        }
        pestanas={
          <Pildoras
            etiqueta="Orden de las unidades"
            valor={orden}
            onChange={setOrden}
            opciones={[
              { id: "sede", nombre: "Por sede" },
              {
                id: "atencion",
                nombre: "Primero lo que pide atención",
                cuenta: g.conAvisos.length,
              },
            ]}
          />
        }
      />

      <Portada
        compacta
        etiqueta="Lo primero hoy"
        diapositivas={pendientesDeRol(estado, "direccion").map((p) => {
          const seccion = NAV.find((n) => p.href.startsWith(n.href));
          return {
            id: p.clave,
            icono: seccion?.icono ?? CircleAlert,
            etiqueta: seccion?.nombre ?? "Pendiente",
            titulo: p.titulo.charAt(0).toUpperCase() + p.titulo.slice(1),
            texto: `${p.detalle}.`,
            accion: {
              texto: `Abrir ${(seccion?.nombre ?? "sección").toLowerCase()}`,
              href: p.href,
            },
          };
        })}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Tile className="flex flex-col p-4">
          <p className="text-[12.5px] text-muted-foreground">
            {g.ventas.soloCatering
              ? "Ingreso por eventos de noviembre"
              : "Ventas de noviembre"}
          </p>
          <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
            {dineroCorto(g.ventas.mes)}
          </p>
          {g.ventas.cambio != null && (
            <Cambio
              valor={g.ventas.cambio}
              contra="vs. 2025"
              className="mt-2.5 self-start"
            />
          )}
          <p className="mt-auto pt-2.5 text-[11.5px] text-muted-foreground">
            {g.ventas.soloCatering
              ? "Eventos realizados en el mes"
              : estado.sede === "todas" || estado.sede === "principal"
                ? "Restaurantes; Silveri va aparte"
                : "Restaurantes de esta sede"}
          </p>
        </Tile>
        <Tile className="flex flex-col p-4">
          <p className="text-[12.5px] text-muted-foreground">Clientes hoy</p>
          <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
            {numero(g.hoy.clientes)}
          </p>
          <p className="mt-2.5 text-[12.5px] text-muted-foreground">
            {plural(g.hoy.personas, "persona", "personas")}
          </p>
          <p className="mt-auto pt-2.5 text-[11.5px] text-muted-foreground">
            {g.hoy.porAtender
              ? `${numero(g.hoy.porAtender)} por atender en Clientes de hoy`
              : "Nadie pendiente en Clientes de hoy"}
          </p>
        </Tile>
        <Tile className="flex flex-col p-4">
          <p className="text-[12.5px] text-muted-foreground">
            Cotizaciones abiertas
          </p>
          <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
            {numero(g.cotizaciones.abiertas)}
          </p>
          <p className="mt-2.5 text-[12.5px] text-muted-foreground">
            {dineroCorto(g.cotizaciones.monto)} por cerrar
          </p>
          <p className="mt-auto pt-2.5 text-[11.5px] text-muted-foreground">
            {estado.sede === "todas"
              ? "Eventos en restaurantes y Silveri"
              : "Eventos de esta sede"}
          </p>
        </Tile>
        <Tile className="flex flex-col p-4">
          <p className="text-[12.5px] text-muted-foreground">
            Unidades con pendientes
          </p>
          <p className="display num mt-2 text-[26px] leading-none sm:text-[30px]">
            {g.conAvisos.length}
            <span className="text-[16px] text-muted-foreground">
              {" "}
              de {g.unidades.length}
            </span>
          </p>
          {g.urgentes.length > 0 ? (
            <Pill tono="alerta" punto className="mt-2.5 self-start">
              {plural(
                g.urgentes.length,
                "con algo urgente",
                "con algo urgente",
              )}
            </Pill>
          ) : (
            <Pill tono="ok" punto className="mt-2.5 self-start">
              Nada urgente
            </Pill>
          )}
          <p className="mt-auto pt-2.5 text-[11.5px] text-muted-foreground">
            Mantenimiento, eventos, compras y ventas
          </p>
        </Tile>
      </div>

      {orden === "sede" ? (
        sedesEnAlcance(estado.sede).map((sede) => {
          const lista = g.unidades.filter(
            (r) => UNIDAD[r.unidad].sede === sede.id,
          );
          return (
            <section key={sede.id} className="flex flex-col gap-3">
              <h2 className="flex items-baseline gap-2 text-[17px] leading-tight tracking-[-0.01em]">
                {sede.nombre}
                <span className="text-[13px] text-muted-foreground">
                  {sede.detalle}
                </span>
              </h2>
              <Rejilla unidades={lista} />
            </section>
          );
        })
      ) : (
        <Rejilla unidades={porAtencion} />
      )}

      <Nota>
        Ventas e ingreso por eventos: archivo semanal de OneSoft, a noviembre
        2026. Clientes de hoy: archivo de OpenTable o registro en la plataforma.
        Cotizaciones, eventos, presupuestos y mantenimiento: en vivo. Cifras de
        ejemplo para la demo.
      </Nota>
    </div>
  );
}

const UNIDADES_ORDEN = Object.keys(UNIDAD);

/** Para ordenar: lo urgente pesa más que lo que solo hay que revisar. */
function peso(r: ResumenUnidad) {
  return r.avisos.reduce((s, a) => s + (a.tono === "alerta" ? 10 : 1), 0);
}

function Rejilla({ unidades }: { unidades: ResumenUnidad[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {unidades.map((r) => (
        <li key={r.unidad} className="min-w-0">
          <TarjetaUnidad r={r} />
        </li>
      ))}
    </ul>
  );
}

function TarjetaUnidad({ r }: { r: ResumenUnidad }) {
  const e = estadoUnidad(r);
  const mes = r.principal.mes;
  const p = r.presupuesto;
  const aviso = r.avisos[0];

  return (
    <Link
      href={`/grupo/${r.unidad}`}
      className="flex h-full flex-col rounded-[20px] border bg-card p-5 transition-colors outline-none hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <NombreUnidad unidad={r.unidad} className="text-[15px]" />
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
            {detalleUnidad(r.unidad)}
          </p>
        </div>
        <Pill tono={e.tono} punto>
          {e.texto}
        </Pill>
      </div>

      <div className="mt-5">
        <p className="text-[12px] text-muted-foreground">
          {r.principal.etiqueta} de noviembre
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span className="display num text-[30px] leading-none">
            {mes ? dineroCorto(mes.actual) : "Sin dato"}
          </span>
          {mes?.cambio != null && (
            <Cambio valor={mes.cambio} contra="vs. 2025" />
          )}
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-2">
        {r.hoy ? (
          <Dato
            titulo="Hoy"
            valor={plural(r.hoy.clientes, "cliente", "clientes")}
            detalle={
              r.hoy.porAtender
                ? `${numero(r.hoy.porAtender)} por atender`
                : `${numero(r.hoy.porLlegar)} por llegar`
            }
            tono={r.hoy.porAtender ? "revisar" : "ok"}
          />
        ) : (
          <Dato
            titulo="Eventos"
            valor={plural(r.eventos.proximos.length, "próximo", "próximos")}
            detalle={
              r.eventos.atrasados
                ? `${numero(r.eventos.atrasados)} con atrasos`
                : "Todo en tiempo"
            }
            tono={r.eventos.atrasados ? "alerta" : "ok"}
          />
        )}
        <Dato
          titulo="Cotizaciones"
          valor={
            r.cotizaciones.abiertas.length
              ? plural(r.cotizaciones.abiertas.length, "abierta", "abiertas")
              : "Ninguna"
          }
          detalle={
            r.cotizaciones.abiertas.length
              ? `${dineroCorto(r.cotizaciones.monto)} por cerrar`
              : "Sin eventos por cerrar"
          }
          tono={r.cotizaciones.urgentes ? "revisar" : "ok"}
        />
        {p ? (
          <Dato
            titulo={`Presupuesto ${p.periodo === "mes" ? "del mes" : "semanal"}`}
            valor={`${pct(p.uso)} usado`}
            detalle={comoVa(p).tono === "ok" ? "A su ritmo" : "Va rápido"}
            tono={comoVa(p).tono}
          >
            <Avance
              valor={p.uso}
              marca={p.ritmo}
              tono={nivelUso(p.uso) === "ok" ? "tinta" : nivelUso(p.uso)}
              className="mt-1.5 h-1.5"
            />
          </Dato>
        ) : (
          <Dato titulo="Presupuesto" valor="Sin presupuesto" />
        )}
        <Dato
          titulo="Mantenimiento"
          valor={
            r.mantenimiento.abiertas.length
              ? plural(r.mantenimiento.abiertas.length, "orden", "órdenes")
              : "Sin órdenes"
          }
          detalle={
            r.mantenimiento.detienen
              ? "Detiene el servicio"
              : r.mantenimiento.fueraDeTiempo
                ? `${numero(r.mantenimiento.fueraDeTiempo)} fuera de tiempo`
                : "Al día"
          }
          tono={
            r.mantenimiento.detienen || r.mantenimiento.fueraDeTiempo
              ? "alerta"
              : "ok"
          }
        />
      </dl>

      <div className="mt-auto pt-4">
        <p className="flex items-start gap-2 border-t pt-3 text-[12.5px] leading-snug">
          {aviso ? (
            <>
              <span
                className={cn(
                  "mt-1.5 size-1.5 shrink-0 rounded-full",
                  PUNTO_AVISO[aviso.tono],
                )}
                aria-hidden
              />
              <span className="min-w-0">
                {aviso.texto}
                {r.avisos.length > 1 && (
                  <span className="text-muted-foreground">
                    {" "}
                    y {numero(r.avisos.length - 1)} más
                  </span>
                )}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">Nada pendiente</span>
          )}
        </p>
      </div>
    </Link>
  );
}
