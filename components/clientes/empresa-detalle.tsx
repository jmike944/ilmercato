"use client";

import Link from "next/link";
import { CalendarDays, FilePlus2, Megaphone, Pencil } from "lucide-react";
import { useDemo } from "@/lib/store";
import { TIPOS_EVENTO, totales } from "@/lib/data/catalogo";
import { dinero, dineroCorto, fechaConAnio, telefono } from "@/lib/formato";
import { resumenEmpresa } from "@/lib/empresas";
import { LISTAS } from "@/lib/listas";
import {
  Avatar,
  IconoCaja,
  Panel,
  PanelHeader,
  Pill,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { PillEtapa } from "@/components/cotizaciones/comun";
import { DatosEmpresa, OtrosContactos } from "./datos-empresa";

export function EmpresaDetalleVista({ id }: { id: string }) {
  const { todo: estado, resumenesTodos: resumenes } = useDemo();
  const e = estado.empresas.find((x) => x.id === id);
  if (!e) {
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos esta empresa"
          accion={
            <Link href="/clientes/empresas" className="text-[13px] underline">
              Ver todas las empresas
            </Link>
          }
        />
      </div>
    );
  }
  const r = resumenEmpresa(estado, e);
  const c = estado.clientes.find((x) => x.id === e.contactoId);
  const promedio = r.hechos.length
    ? Math.round(
        r.hechos.reduce((s, q) => s + q.invitados, 0) / r.hechos.length,
      )
    : null;
  // Si entra en una campaña de eventos, se le puede escribir desde ahí.
  const segmento = LISTAS.find(
    (l) =>
      l.tipo === "empresas" &&
      l.miembros(estado, resumenes).some((m) => m.empresa?.id === e.id),
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/clientes/empresas"
        migas={[
          { nombre: "Clientes", href: "/clientes" },
          { nombre: "Empresas", href: "/clientes/empresas" },
          { nombre: e.nombre },
        ]}
        titulo={e.nombre}
        insignia={<InsigniaTitulo tono="contorno">{e.giro}</InsigniaTitulo>}
        acciones={
          <>
            <Button
              variant="outline"
              render={<Link href={`/clientes/empresas/${e.id}/editar`} />}
              nativeButton={false}
            >
              <Pencil />
              Editar datos
            </Button>
            <Button
              render={
                <Link
                  href={`/cotizaciones/nueva?cliente=${e.contactoId}&tipo=empresa`}
                />
              }
              nativeButton={false}
            >
              <FilePlus2 />
              Cotizar evento
            </Button>
          </>
        }
      />

      {segmento && (
        <Recomendacion icono={<Megaphone />}>
          <span className="flex flex-wrap items-center justify-between gap-3">
            <span>
              Está en la lista «{segmento.nombre}». {r.siguiente.texto}.
            </span>
            <Button
              variant="talavera"
              size="sm"
              render={<Link href={`/campanas/nueva?lista=${segmento.id}`} />}
              nativeButton={false}
            >
              Crear campaña
            </Button>
          </span>
        </Recomendacion>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Eventos hechos
              </p>
              <p className="display num mt-1 text-[26px] leading-none">
                {r.hechos.length}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">Han gastado</p>
              <p className="display num mt-1 text-[26px] leading-none">
                {r.gasto ? dineroCorto(r.gasto) : "$0"}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Invitados en promedio
              </p>
              <p className="display num mt-1 text-[26px] leading-none">
                {promedio ?? "—"}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">Empleados</p>
              <p className="display num mt-1 text-[26px] leading-none">
                {e.empleados}
              </p>
            </Tile>
          </div>

          <Panel className="px-0 sm:px-0">
            <PanelHeader
              className="px-5 sm:px-6"
              title="Eventos con nosotros"
              count={r.eventos.length}
            />
            {r.eventos.length ? (
              <ul className="mt-3">
                {r.eventos.map((q) => (
                  <li key={q.id} className="border-b last:border-0">
                    <Link
                      href={`/cotizaciones/${q.id}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-muted/60 sm:grid-cols-[minmax(0,1fr)_120px_150px] sm:px-6"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <IconoCaja>
                          <CalendarDays />
                        </IconoCaja>
                        <span className="min-w-0">
                          <span className="block truncate text-[14px]">
                            {q.titulo}
                          </span>
                          <span className="block truncate text-[12px] text-muted-foreground">
                            {TIPOS_EVENTO[q.tipo]},{" "}
                            {fechaConAnio(q.fechaEvento)}, {q.lugar},{" "}
                            {q.invitados} invitados
                          </span>
                        </span>
                      </span>
                      <span className="num text-right text-[13.5px] max-sm:hidden">
                        {dinero(totales(q.conceptos, q.anticipoPct).total)}
                      </span>
                      <span className="flex justify-end">
                        <PillEtapa etapa={q.etapa} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 px-5 sm:px-6">
                <Vacio titulo="Todavía no hacen eventos con nosotros">
                  Cotízales una comida de equipo o su próxima junta en los
                  salones ejecutivos.
                </Vacio>
              </div>
            )}
          </Panel>

          <DatosEmpresa e={e} />
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="Quién organiza sus eventos" />
            {c ? (
              <Link
                href={`/clientes/${c.id}`}
                className="mt-4 flex items-center gap-3 rounded-xl border bg-tile p-3 transition-colors hover:bg-muted"
              >
                <Avatar nombre={c.nombre} className="size-10" />
                <span className="min-w-0">
                  <span className="block truncate text-[14px]">{c.nombre}</span>
                  <span className="block text-[12.5px] text-muted-foreground">
                    {e.puesto}, {telefono(c.telefono)}
                  </span>
                </span>
              </Link>
            ) : (
              <p className="mt-4 text-[13px] text-muted-foreground">
                Sin contacto.
              </p>
            )}
            {c && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Pill tono={c.consentimiento.whatsapp ? "ok" : "contorno"}>
                  {c.consentimiento.whatsapp
                    ? "Acepta WhatsApp"
                    : "Sin permiso de WhatsApp"}
                </Pill>
                <Pill tono={c.consentimiento.correo ? "ok" : "contorno"}>
                  {c.consentimiento.correo
                    ? "Acepta correo"
                    : "Sin permiso de correo"}
                </Pill>
              </div>
            )}
            <OtrosContactos e={e} />
          </Panel>

          <Panel>
            <PanelHeader title="Qué sigue" />
            <p className="mt-3 text-[14px]">{r.siguiente.texto}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {r.proximo
                ? `${r.proximo.titulo} en ${r.proximo.lugar}. Abre el evento para ver lo que falta.`
                : r.posada
                  ? `El año pasado hicieron su posada en ${r.posada.lugar} con ${r.posada.invitados} personas. Ofréceles una comida de arranque de año o apartar la posada 2027.`
                  : r.perdida
                    ? `La ${r.perdida.titulo.toLowerCase()} se perdió por ${(r.perdida.motivoPerdida ?? "sin respuesta").toLowerCase()}. Vale la pena ofrecerles otra fecha o los salones ejecutivos.`
                    : r.ultimo
                      ? "Buen momento para proponerles su siguiente comida de equipo."
                      : "Proponles su primer evento: comida de equipo, junta o posada."}
            </p>
            {r.proximo && (
              <Button
                variant="outline"
                className="mt-4 w-full"
                render={<Link href={`/eventos/${r.proximo.id}`} />}
                nativeButton={false}
              >
                Abrir el evento
              </Button>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
