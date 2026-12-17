"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CircleDot, ShieldCheck, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  ESTADOS_ORDEN,
  LIMITE_AUTORIZACION,
  PROVEEDORES,
  PRIORIDADES,
  TECNICOS,
} from "@/lib/data/catalogo";
import { nombreUnidad } from "@/lib/data/grupo";
import type { OrdenTrabajo } from "@/lib/data/tipos";
import {
  dinero,
  dineroCorto,
  fechaCorta,
  hace,
  hora,
  plural,
} from "@/lib/formato";
import {
  duracion,
  expediente,
  fueraDeTiempo,
  horasAbierta,
  horasObjetivo,
} from "@/lib/mantenimiento";
import {
  Avance,
  IconoCaja,
  NotaDemo,
  Panel,
  PanelHeader,
  Pill,
  PuntoUnidad,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { PillPrioridad } from "./comun";

export function OrdenDetalleVista({ id }: { id: string }) {
  const { todo: estado } = useDemo();
  const o = estado.ordenes.find((x) => x.id === id);
  if (!o)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos esta orden"
          accion={
            <Link
              href="/mantenimiento"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Volver a mantenimiento
            </Link>
          }
        >
          Puede que se haya reiniciado la demo.
        </Vacio>
      </div>
    );
  return <Orden o={o} />;
}

const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

function Orden({ o }: { o: OrdenTrabajo }) {
  const { todo: estado, reloj } = useDemo();
  const equipo = estado.equipos.find((e) => e.id === o.equipoId);
  const exp = o.equipoId ? expediente(estado, o.equipoId, reloj) : null;
  const horas = horasAbierta(o, reloj);
  const objetivo = horasObjetivo(o);
  const tarde = fueraDeTiempo(o, reloj);
  const nombreEstado =
    o.autorizacion === "pendiente"
      ? "Por autorizar"
      : ESTADOS_ORDEN.find((e) => e.id === o.estado)!.nombre;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/mantenimiento"
        migas={[
          { nombre: "Mantenimiento", href: "/mantenimiento" },
          { nombre: o.folio },
        ]}
        titulo={o.titulo}
        insignia={
          <InsigniaTitulo tono="contorno">{nombreEstado}</InsigniaTitulo>
        }
        acciones={
          equipo && (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/mantenimiento/equipos/${equipo.id}`} />}
            >
              Ver el equipo
            </Button>
          )
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <QueSigue o={o} />
          {o.cotizaciones.length > 0 && <Cotizaciones o={o} />}
          <Panel>
            <PanelHeader title="Historial" count={o.historial.length} />
            <ol className="mt-3 flex flex-col">
              {[...o.historial].reverse().map((h, i) => (
                <li
                  key={i}
                  className="flex gap-3 border-t py-3 first:border-t-0"
                >
                  <IconoCaja className="size-8">
                    <CircleDot />
                  </IconoCaja>
                  <div className="min-w-0 flex-1 text-[13.5px] leading-snug">
                    <p>{h.texto}</p>
                    {h.nota && (
                      <p className="text-[12.5px] text-muted-foreground">
                        {h.nota}
                      </p>
                    )}
                  </div>
                  <span className="text-[12px] whitespace-nowrap text-muted-foreground">
                    {fechaCorta(h.fecha)}, {hora(h.fecha)}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader
              title="Qué hay que hacer"
              right={<PillPrioridad prioridad={o.prioridad} />}
            />
            <p className="mt-3 text-[14px] leading-relaxed">{o.descripcion}</p>
            {o.detieneServicio && o.estado !== "cerrada" && (
              <p className="mt-3 flex items-center gap-2 text-[13px] text-chile">
                <AlertTriangle className="size-4" aria-hidden />
                Afecta el servicio
              </p>
            )}
            <dl className="mt-4 grid grid-cols-[96px_1fr] gap-x-3 gap-y-2 text-[13px]">
              <dt className="text-muted-foreground">Restaurante</dt>
              <dd className="flex items-center gap-1.5">
                <PuntoUnidad unidad={o.unidad} />
                {nombreUnidad(o.unidad, false)}
              </dd>
              <dt className="text-muted-foreground">
                {equipo ? "Equipo" : "Área"}
              </dt>
              <dd>
                {equipo ? (
                  <Link
                    href={`/mantenimiento/equipos/${equipo.id}`}
                    className="hover:underline"
                  >
                    {equipo.nombre}
                  </Link>
                ) : (
                  o.area
                )}
              </dd>
              <dt className="text-muted-foreground">La pidió</dt>
              <dd>{o.reporto}</dd>
              <dt className="text-muted-foreground">Creada</dt>
              <dd>
                {fechaCorta(o.creada)}, {hora(o.creada)}
              </dd>
              <dt className="text-muted-foreground">Atiende</dt>
              <dd>
                {o.asignado ?? <span className="text-chile">Sin asignar</span>}
              </dd>
            </dl>
          </Panel>

          <Panel>
            <PanelHeader
              title={
                o.estado === "cerrada" || o.estado === "terminada"
                  ? "Se resolvió en"
                  : "Lleva abierta"
              }
            />
            <p
              className={cn(
                "display mt-3 text-[30px] leading-none",
                tarde && "text-chile",
              )}
            >
              {duracion(horas)}
            </p>
            <Avance
              valor={Math.min(1, horas / objetivo)}
              tono={
                tarde ? "alerta" : horas / objetivo > 0.75 ? "revisar" : "ok"
              }
              className="mt-3"
            />
            <p className="mt-2 text-[12.5px] text-muted-foreground">
              Las de prioridad{" "}
              {PRIORIDADES.find(
                (p) => p.id === o.prioridad,
              )!.nombre.toLowerCase()}{" "}
              se resuelven en {duracion(objetivo)}.
            </p>
            {o.costo !== undefined && (
              <p className="mt-3 text-[13px]">
                Costo <span className="num">{dinero(o.costo)}</span>
              </p>
            )}
          </Panel>

          {exp?.equipo && (
            <Panel>
              <PanelHeader title="Este equipo" />
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Tile>
                  <p className="text-[12px] text-muted-foreground">
                    Fallas en 12 meses
                  </p>
                  <p className="display mt-1 text-[26px] leading-none">
                    {exp.fallas12}
                  </p>
                </Tile>
                <Tile>
                  <p className="text-[12px] text-muted-foreground">
                    En reparaciones
                  </p>
                  <p className="display mt-1 text-[26px] leading-none">
                    {dineroCorto(exp.gasto12)}
                  </p>
                </Tile>
              </div>
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                Uno nuevo cuesta alrededor de{" "}
                {dineroCorto(exp.equipo.reemplazo)}.{" "}
                <Link
                  href={`/mantenimiento/equipos/${exp.equipo.id}`}
                  className="text-talavera-ink hover:underline"
                >
                  Ver todas sus órdenes
                </Link>
              </p>
            </Panel>
          )}

          <NotaDemo>
            Los avisos al técnico y al gerente quedan en el historial. En esta
            demo no sale ningún mensaje.
          </NotaDemo>
        </div>
      </div>
    </div>
  );
}

/** El siguiente paso de la orden, según su estado. */
function QueSigue({ o }: { o: OrdenTrabajo }) {
  const { todo: estado, reloj, actualizarOrden } = useDemo();
  const [quien, setQuien] = useState(TECNICOS[0]);
  const [costo, setCosto] = useState("");
  const [nota, setNota] = useState("");
  const esDireccion = estado.rol === "direccion";

  if (o.estado === "cerrada")
    return (
      <Panel>
        <PanelHeader title="Cerrada" />
        <p className="mt-2 text-[14px] leading-snug">
          {o.asignado} la terminó el {fechaCorta(o.terminada!)} y el gerente
          confirmó que funciona
          {o.costo !== undefined ? `. Costó ${dinero(o.costo)}.` : "."}
        </p>
      </Panel>
    );

  if (o.autorizacion === "pendiente") {
    const c = o.cotizaciones[o.elegida!];
    return (
      <Panel className="border-azafran/50 bg-azafran-soft">
        <PanelHeader title="Espera autorización de dirección" />
        <p className="mt-2 text-[14px] leading-snug">
          {c.proveedor} cobra {dinero(c.monto)}. Las reparaciones de más de{" "}
          {dinero(LIMITE_AUTORIZACION)} las autoriza dirección.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            variant="talavera"
            disabled={!esDireccion}
            onClick={() => {
              actualizarOrden(
                o.id,
                {
                  autorizacion: "autorizada",
                  estado: "en-proceso",
                  asignado: c.proveedor,
                  externo: true,
                  costo: c.monto,
                },
                "Autorizada por dirección",
                `${c.proveedor}, ${dinero(c.monto)}`,
              );
              toast.success("Reparación autorizada", {
                description: `${c.proveedor} recibe la confirmación para empezar.`,
              });
            }}
          >
            <ShieldCheck />
            Autorizar
          </Button>
          <Button
            variant="outline"
            disabled={!esDireccion}
            onClick={() => {
              actualizarOrden(
                o.id,
                { autorizacion: undefined, elegida: undefined },
                "Dirección pidió otra opción",
              );
              toast.success("Se regresó a mantenimiento", {
                description: "Pueden elegir otra cotización o pedir una nueva.",
              });
            }}
          >
            Pedir otra opción
          </Button>
          {!esDireccion && (
            <span className="text-[12.5px] text-muted-foreground">
              Cambia al rol Dirección para autorizarla.
            </span>
          )}
        </div>
      </Panel>
    );
  }

  if (o.estado === "nueva") {
    const opciones = [...TECNICOS, ...PROVEEDORES.map((p) => p.nombre)];
    return (
      <Panel>
        <PanelHeader title="Asignar" />
        <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
          Creada {hace(o.creada, reloj)}. Si un técnico del grupo puede
          resolverla, sale más rápido y más barato.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-2">
          <label className="flex min-w-60 flex-1 flex-col gap-1.5 text-[13px]">
            Quién la atiende
            <select
              value={quien}
              onChange={(e) => setQuien(e.target.value)}
              className={campo}
            >
              <optgroup label="Técnicos del grupo">
                {TECNICOS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </optgroup>
              <optgroup label="Proveedores">
                {PROVEEDORES.map((p) => (
                  <option key={p.nombre} value={p.nombre}>
                    {p.nombre}, {p.ramo.toLowerCase()}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <Button
            variant="talavera"
            disabled={!opciones.includes(quien)}
            onClick={() => {
              const externo = !TECNICOS.includes(quien);
              actualizarOrden(
                o.id,
                { estado: "asignada", asignado: quien, externo },
                `Asignada a ${quien}`,
              );
              toast.success(`Asignada a ${quien}`, {
                description: externo
                  ? "Le llega la orden por WhatsApp."
                  : "Le llega a su celular con la descripción.",
              });
            }}
          >
            Asignar
          </Button>
        </div>
      </Panel>
    );
  }

  if (o.estado === "terminada")
    return (
      <Panel>
        <PanelHeader title="Validar con el gerente" />
        <p className="mt-2 text-[14px] leading-snug">
          {o.asignado} la marcó como terminada el {fechaCorta(o.terminada!)}.
          Falta que {o.reporto.split(",")[0]} confirme que funciona en servicio.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="talavera"
            onClick={() => {
              actualizarOrden(
                o.id,
                { estado: "cerrada" },
                "Validada y cerrada por el gerente",
              );
              toast.success(`${o.folio} cerrada`, {
                description: "Queda en el expediente del equipo.",
              });
            }}
          >
            Funciona, cerrar
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              actualizarOrden(
                o.id,
                { estado: "en-proceso", terminada: undefined },
                "El gerente reporta que sigue fallando",
              );
              toast.success("Se reabrió la orden", {
                description: `${o.asignado} recibe el aviso.`,
              });
            }}
          >
            Sigue fallando
          </Button>
        </div>
      </Panel>
    );

  if (
    o.estado === "esperando" &&
    o.cotizaciones.length > 0 &&
    o.elegida === undefined
  )
    return (
      <Panel>
        <PanelHeader title="Elegir una cotización" />
        <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
          Abajo están las {o.cotizaciones.length} que llegaron. Si la elegida
          pasa de {dinero(LIMITE_AUTORIZACION)}, se va a dirección para
          autorizar.
        </p>
      </Panel>
    );

  // asignada, en proceso o esperando refacción
  return (
    <Panel>
      <PanelHeader
        title={
          o.estado === "asignada"
            ? "Asignada"
            : o.estado === "esperando"
              ? "Esperando refacción o proveedor"
              : "En proceso"
        }
      />
      <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
        {o.estado === "asignada"
          ? `${o.asignado} ya tiene la orden. Cuando llegue al restaurante, la marca en proceso.`
          : "Cuando quede, registra el costo final para el expediente del equipo."}
      </p>
      {o.estado === "asignada" ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="talavera"
            onClick={() => {
              actualizarOrden(o.id, { estado: "en-proceso" }, "En proceso");
              toast.success("En proceso", {
                description: `${o.reporto.split(",")[0]} recibe el aviso.`,
              });
            }}
          >
            <Wrench />
            Empezar
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-[160px_minmax(0,1fr)_auto] sm:items-end">
          <label className="flex flex-col gap-1.5 text-[13px]">
            Costo final
            <input
              value={costo}
              inputMode="numeric"
              onChange={(e) => setCosto(e.target.value.replace(/[^\d]/g, ""))}
              placeholder={o.costo ? String(o.costo) : "0"}
              className={cn(campo, "num")}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Qué se hizo
            <input
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              placeholder="Por ejemplo, se cambió el capacitor"
              className={campo}
            />
          </label>
          <Button
            variant="talavera"
            onClick={() => {
              const monto = Number(costo || o.costo || 0);
              actualizarOrden(
                o.id,
                { estado: "terminada", costo: monto, terminada: reloj },
                "Terminada",
                nota.trim() || undefined,
              );
              toast.success("Marcada como terminada", {
                description: `Falta que ${o.reporto.split(",")[0]} confirme que funciona.`,
              });
            }}
          >
            Marcar como terminada
          </Button>
        </div>
      )}
      {o.estado === "en-proceso" && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2"
          onClick={() => {
            actualizarOrden(
              o.id,
              { estado: "esperando" },
              "Esperando refacción",
            );
            toast.success("En espera de refacción");
          }}
        >
          Falta una refacción
        </Button>
      )}
      {o.estado === "esperando" && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2"
          onClick={() => {
            actualizarOrden(
              o.id,
              { estado: "en-proceso" },
              "Llegó la refacción",
            );
            toast.success("De vuelta en proceso");
          }}
        >
          Ya llegó, seguir
        </Button>
      )}
    </Panel>
  );
}

function Cotizaciones({ o }: { o: OrdenTrabajo }) {
  const { todo: estado, reloj, actualizarOrden } = useDemo();
  const exp = o.equipoId ? expediente(estado, o.equipoId, reloj) : null;
  const decidida = o.elegida !== undefined;
  const reparaciones = o.cotizaciones.filter(
    (c) => !exp?.equipo || c.monto < exp.equipo.reemplazo * 0.5,
  );
  const masBarata = Math.min(...reparaciones.map((c) => c.monto));

  return (
    <Panel>
      <PanelHeader
        title="Cotizaciones de proveedores"
        count={o.cotizaciones.length}
      />
      <ul className="mt-3 flex flex-col gap-2">
        {o.cotizaciones.map((c, i) => {
          const elegida = o.elegida === i;
          const pasa = c.monto > LIMITE_AUTORIZACION;
          return (
            <li
              key={i}
              className={cn(
                "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border p-3.5",
                elegida && "border-talavera bg-talavera-soft",
              )}
            >
              <div className="min-w-0 flex-1 basis-56">
                <p className="text-[14px] leading-snug">{c.proveedor}</p>
                <p className="text-[12.5px] text-muted-foreground">
                  {c.nota}. Resuelve en {plural(c.dias, "día", "días")}.
                </p>
              </div>
              <div className="text-right">
                <p className="num text-[15px]">{dinero(c.monto)}</p>
                <p className="text-[12px] text-muted-foreground">
                  {pasa ? "La autoriza dirección" : "Mantenimiento decide"}
                </p>
              </div>
              {elegida ? (
                <Pill tono="talavera" punto>
                  Elegida
                </Pill>
              ) : (
                !decidida && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (pasa) {
                        actualizarOrden(
                          o.id,
                          { elegida: i, autorizacion: "pendiente" },
                          "Cotización elegida, se pide autorización",
                          `${c.proveedor}, ${dinero(c.monto)}`,
                        );
                        toast.success("Enviada a dirección", {
                          description: `Pasa de ${dinero(LIMITE_AUTORIZACION)}: dirección la autoriza.`,
                        });
                      } else {
                        actualizarOrden(
                          o.id,
                          {
                            elegida: i,
                            estado: "en-proceso",
                            asignado: c.proveedor,
                            externo: true,
                            costo: c.monto,
                          },
                          "Cotización elegida",
                          `${c.proveedor}, ${dinero(c.monto)}`,
                        );
                        toast.success(`${c.proveedor} empieza`, {
                          description: "Le llega la confirmación por WhatsApp.",
                        });
                      }
                    }}
                  >
                    Elegir
                  </Button>
                )
              )}
            </li>
          );
        })}
      </ul>
      {exp?.equipo && exp.revisarReemplazo && (
        <Recomendacion className="mt-4" icono={<AlertTriangle />}>
          En 12 meses van {dinero(exp.gasto12)} en{" "}
          {plural(exp.reparadas12, "reparación", "reparaciones")} de esta{" "}
          {exp.equipo.nombre.toLowerCase()}. Con la reparación más barata
          sumarían {dinero(exp.gasto12 + masBarata)},{" "}
          {Math.round(((exp.gasto12 + masBarata) / exp.equipo.reemplazo) * 100)}
          % de lo que cuesta una nueva. Vale la pena que dirección compare.
        </Recomendacion>
      )}
    </Panel>
  );
}
