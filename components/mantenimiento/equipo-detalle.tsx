"use client";

import Link from "next/link";
import { toast } from "sonner";
import { AlertTriangle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { nombreUnidad } from "@/lib/data/grupo";
import { dinero, dineroCorto, fechaCorta, partes, plural } from "@/lib/formato";
import {
  duracion,
  expediente,
  horasAbierta,
  proximoPreventivo,
} from "@/lib/mantenimiento";
import {
  Avance,
  NotaDemo,
  Panel,
  PanelHeader,
  PuntoUnidad,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { PillEstadoOrden } from "./comun";

export function EquipoDetalleVista({ id }: { id: string }) {
  const { todo: estado, reloj, hacerPreventivo } = useDemo();
  const x = expediente(estado, id, reloj);
  const e = x.equipo;
  if (!e)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos este equipo"
          accion={
            <Link
              href="/mantenimiento"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Volver a mantenimiento
            </Link>
          }
        />
      </div>
    );

  const anios = partes(reloj).anio - partes(e.instalado).anio;
  const preventivos = estado.preventivos.filter((p) => p.equipoId === e.id);
  const gastoTotal = x.ordenes.reduce(
    (s, o) =>
      s +
      (o.estado === "cerrada" || o.estado === "terminada" ? (o.costo ?? 0) : 0),
    0,
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/mantenimiento"
        migas={[
          { nombre: "Mantenimiento", href: "/mantenimiento" },
          { nombre: "Equipos" },
          { nombre: e.nombre },
        ]}
        titulo={e.nombre}
        insignia={
          <InsigniaTitulo tono="contorno">
            {nombreUnidad(e.unidad, false)}
          </InsigniaTitulo>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader title="Los últimos 12 meses" />
            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              <Tile className={cn(x.revisarReemplazo && "border-chile/40")}>
                <p className="text-[12px] text-muted-foreground">Fallas</p>
                <p
                  className={cn(
                    "display mt-1 text-[26px] leading-none",
                    x.revisarReemplazo && "text-chile",
                  )}
                >
                  {x.fallas12}
                </p>
              </Tile>
              <Tile>
                <p className="text-[12px] text-muted-foreground">
                  En reparaciones
                </p>
                <p className="display mt-1 text-[26px] leading-none">
                  {dineroCorto(x.gasto12)}
                </p>
              </Tile>
              <Tile>
                <p className="text-[12px] text-muted-foreground">Uno nuevo</p>
                <p className="display mt-1 text-[26px] leading-none">
                  {dineroCorto(e.reemplazo)}
                </p>
              </Tile>
            </div>
            <Avance
              valor={Math.min(1, x.proporcion)}
              marca={0.25}
              tono={x.revisarReemplazo ? "alerta" : "tinta"}
              className="mt-4"
            />
            <p className="mt-2 text-[12.5px] text-muted-foreground">
              Las reparaciones del año suman {Math.round(x.proporcion * 100)}%
              de lo que cuesta uno nuevo. La marca está en 25%.
            </p>
            {x.revisarReemplazo && (
              <Recomendacion className="mt-4" icono={<AlertTriangle />}>
                Falla seguido y cada reparación cuesta más. Conviene que
                dirección compare reparar contra reemplazar antes de la
                siguiente falla.
              </Recomendacion>
            )}
          </Panel>

          <Panel className="px-0 sm:px-0">
            <PanelHeader
              className="px-5 sm:px-6"
              title="Órdenes de trabajo"
              count={x.ordenes.length}
            />
            {x.ordenes.length === 0 ? (
              <div className="px-5 pt-4 sm:px-6">
                <Vacio titulo="Sin fallas registradas">
                  Este equipo no ha tenido órdenes de trabajo.
                </Vacio>
              </div>
            ) : (
              <ul className="mt-3">
                {x.ordenes.map((o) => (
                  <li key={o.id} className="border-t">
                    <Link
                      href={`/mantenimiento/${o.id}`}
                      className="grid gap-x-5 gap-y-1 px-5 py-3 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:grid-cols-[90px_minmax(0,1fr)_110px_100px_120px] lg:items-center"
                    >
                      <span className="text-[13px] text-muted-foreground">
                        {fechaCorta(o.creada)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px]">
                          {o.titulo}
                        </span>
                        <span className="block truncate text-[12.5px] text-muted-foreground">
                          {o.folio}, {o.asignado ?? "sin asignar"}
                        </span>
                      </span>
                      <span className="text-[13px] text-muted-foreground">
                        {duracion(horasAbierta(o, reloj))}
                      </span>
                      <span className="num text-[13px]">
                        {o.costo !== undefined ? dineroCorto(o.costo) : ""}
                      </span>
                      <span className="lg:text-right">
                        <PillEstadoOrden o={o} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="El equipo" />
            <dl className="mt-4 grid grid-cols-[96px_1fr] gap-x-3 gap-y-2 text-[13px]">
              <dt className="text-muted-foreground">Restaurante</dt>
              <dd className="flex items-center gap-1.5">
                <PuntoUnidad unidad={e.unidad} />
                {nombreUnidad(e.unidad, false)}
              </dd>
              <dt className="text-muted-foreground">Área</dt>
              <dd>{e.area}</dd>
              <dt className="text-muted-foreground">Descripción</dt>
              <dd>{e.marca}</dd>
              <dt className="text-muted-foreground">Instalado</dt>
              <dd>
                {partes(e.instalado).anio}, hace {plural(anios, "año", "años")}
              </dd>
              <dt className="text-muted-foreground">Desde entonces</dt>
              <dd>{dinero(gastoTotal)} en reparaciones registradas</dd>
            </dl>
          </Panel>

          <Panel>
            <PanelHeader
              title="Preventivo"
              count={preventivos.length || undefined}
            />
            {preventivos.length === 0 ? (
              <p className="mt-2 text-[13px] leading-snug text-muted-foreground">
                No tiene mantenimiento programado.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col">
                {preventivos.map((p) => {
                  const prox = proximoPreventivo(p, reloj);
                  return (
                    <li
                      key={p.id}
                      className="flex flex-col gap-2 border-t py-3 first:border-t-0"
                    >
                      <div className="text-[13.5px] leading-snug">
                        <p>{p.tarea}</p>
                        <p
                          className={cn(
                            "text-[12.5px]",
                            prox.estado === "vencido"
                              ? "text-chile"
                              : prox.estado === "pronto"
                                ? "text-azafran-ink"
                                : "text-muted-foreground",
                          )}
                        >
                          {prox.estado === "vencido"
                            ? `Venció hace ${plural(-prox.faltan, "día", "días")}`
                            : `Toca el ${fechaCorta(prox.proximo)}`}
                          , cada {plural(p.cadaDias, "día", "días")}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="self-start"
                        onClick={() => {
                          hacerPreventivo(p.id);
                          toast.success(`${p.tarea}: hecho`);
                        }}
                      >
                        <Check />
                        Marcar como hecho
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <NotaDemo>Equipos y costos ficticios.</NotaDemo>
        </div>
      </div>
    </div>
  );
}
