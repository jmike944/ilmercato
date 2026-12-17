"use client";

import Link from "next/link";
import { useMemo } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { enAlcance } from "@/lib/sedes";
import { useMontado } from "@/lib/montado";
import Cargando from "@/app/(app)/loading";
import {
  CANALES_AVISO,
  canalesDe,
  equipo,
  listaCanales,
  type CanalAviso,
} from "@/lib/avisos";
import { hora } from "@/lib/formato";
import {
  NombreUnidad,
  Nota,
  NotaDemo,
  Panel,
  PanelHeader,
  Vacio,
} from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";

/** Por dónde le llega a cada quien del equipo un aviso de Clientes de hoy. */
export function AvisosVista() {
  const { estado, setCanalesAviso } = useDemo();
  const personas = useMemo(() => equipo(), []);
  const montado = useMontado();
  if (!montado) return <Cargando />;
  // Gerentes de la sede elegida arriba del menú; coordinación es de todo el grupo.
  const gerentes = personas.filter(
    (p) => p.unidad && enAlcance(estado.sede, p.unidad),
  );
  const coordinadores = personas.filter((p) => !p.unidad);

  const enviados = Object.entries(estado.acciones)
    .filter(([, a]) => a.para)
    .sort(([, a], [, b]) => b.en - a.en);

  const cambiar = (nombre: string, canal: CanalAviso) => {
    const actuales = canalesDe(estado, nombre);
    const nuevos = actuales.includes(canal)
      ? actuales.filter((c) => c !== canal)
      : [...actuales, canal];
    if (!nuevos.length) {
      toast.error("Deja al menos un canal", {
        description: `Si no, a ${nombre.split(" ")[0]} no le llegaría ningún aviso.`,
      });
      return;
    }
    setCanalesAviso(nombre, nuevos);
  };

  const fila = (p: (typeof personas)[number]) => {
    const canales = canalesDe(estado, p.nombre);
    return (
      <li
        key={p.nombre}
        className="flex flex-col gap-3 border-b px-5 py-4 last:border-0 sm:px-6 @3xl:flex-row @3xl:items-center @3xl:justify-between">
        <div className="min-w-0">
          <p className="text-[14.5px]">{p.nombre}</p>
          <p className="text-[12.5px] text-muted-foreground">
            {p.unidad ? (
              <>
                {p.puesto}, <NombreUnidad unidad={p.unidad} />
              </>
            ) : (
              p.puesto
            )}
          </p>
          <p className="num text-[12px] text-muted-foreground">
            {p.telefono} · {p.correo}
          </p>
        </div>
        <div
          role="group"
          aria-label={`Canales de ${p.nombre}`}
          className="flex flex-wrap gap-1.5"
        >
          {CANALES_AVISO.map((c) => {
            const activo = canales.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={activo}
                title={c.detalle}
                onClick={() => cambiar(p.nombre, c.id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  activo
                    ? "border-talavera bg-talavera-soft text-talavera-ink"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {activo && <Check className="size-3.5" aria-hidden />}
                {c.nombre}
              </button>
            );
          })}
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/hoy"
        migas={[
          { nombre: "Clientes de hoy", href: "/hoy" },
          { nombre: "Avisos al equipo" },
        ]}
        titulo="Avisos al equipo"
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel className="px-0 sm:px-0">
            <PanelHeader
              className="px-5 sm:px-6"
              title="Gerentes en turno"
              count={gerentes.length}
              right={
                <span className="text-[12.5px] text-muted-foreground">
                  Cumpleaños, aniversarios y clientes que regresan
                </span>
              }
            />
            <ul className="@container mt-2">
              {gerentes.map(fila)}
            </ul>
          </Panel>
          <Panel className="px-0 sm:px-0">
            <PanelHeader
              className="px-5 sm:px-6"
              title="Coordinación de eventos"
              count={coordinadores.length}
              right={
                <span className="text-[12.5px] text-muted-foreground">
                  Clientes con un evento apartado que vienen hoy
                </span>
              }
            />
            <ul className="@container mt-2">
              {coordinadores.map(fila)}
            </ul>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="Cómo llega" />
            <ul className="mt-4 flex flex-col gap-3">
              {CANALES_AVISO.map((c) => (
                <li key={c.id} className="text-[13px] leading-snug">
                  <span className="block text-[14px]">{c.nombre}</span>
                  <span className="text-muted-foreground">{c.detalle}.</span>
                </li>
              ))}
            </ul>
            <Nota className="mt-4">
              Cada quien elige uno o varios canales; el aviso le llega por
              todos los que tenga marcados.
            </Nota>
          </Panel>

          <Panel>
            <PanelHeader
              title="Avisos de hoy"
              count={enviados.length || null}
            />
            {enviados.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {enviados.map(([clienteId, a]) => {
                  const c = estado.clientes.find((x) => x.id === clienteId);
                  return (
                    <li
                      key={clienteId}
                      className="rounded-xl border bg-tile px-3.5 py-3 text-[13px] leading-snug"
                    >
                      <span className="flex justify-between gap-3">
                        <span>
                          A {a.para}
                          <span className="text-muted-foreground">
                            , {hora(a.en)}
                          </span>
                        </span>
                        <span className="text-[12px] text-albahaca">
                          {a.canales?.includes("app") ? "Visto" : "Entregado"}
                        </span>
                      </span>
                      <span className="block text-muted-foreground">
                        {a.texto}.{" "}
                        {c && (
                          <Link
                            href={`/clientes/${c.id}`}
                            className="underline-offset-2 hover:underline"
                          >
                            {c.nombre}
                          </Link>
                        )}
                      </span>
                      {a.canales && (
                        <span className="block text-[12px] text-muted-foreground">
                          Por {listaCanales(a.canales)}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4">
                <Vacio titulo="Sin avisos todavía">
                  Cuando alguien toque «Avisar al coordinador» o «Preparar
                  detalle» en Clientes de hoy, aparece aquí.
                </Vacio>
              </div>
            )}
          </Panel>

          <NotaDemo>
            En la demo no sale ningún aviso. En la plataforma, la notificación
            llega al celular con la app instalada, y el WhatsApp sale del número
            que el grupo contrate para la plataforma.
          </NotaDemo>
        </div>
      </div>
    </div>
  );
}
