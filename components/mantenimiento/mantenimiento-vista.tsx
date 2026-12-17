"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Check, Plus, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { enAlcance } from "@/lib/sedes";
import { nombreUnidad } from "@/lib/data/grupo";
import type { OrdenTrabajo } from "@/lib/data/tipos";
import {
  dineroCorto,
  fechaCorta,
  mesLargo,
  partes,
  plural,
} from "@/lib/formato";
import {
  abierta,
  duracion,
  expediente,
  fueraDeTiempo,
  gastoDelMes,
  horasAbierta,
  horasObjetivo,
  promedioResolver,
  proximoPreventivo,
} from "@/lib/mantenimiento";
import {
  Avance,
  Cifra,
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
import { NuevaOrden, PillEstadoOrden, PillPrioridad } from "./comun";
import { Portada, type Diapositiva } from "@/components/portada";

type Vista = "ordenes" | "preventivo" | "equipos" | "cerradas";

const ORDEN_PRIORIDAD = { urgente: 0, alta: 1, normal: 2 };

export function MantenimientoVista() {
  const { estado, reloj } = useDemo();
  const [vista, setVista] = useState<Vista>("ordenes");
  const [reportar, setReportar] = useState(false);
  const abiertas = estado.ordenes.filter(abierta);
  const cerradas = estado.ordenes
    .filter((o) => !abierta(o))
    .sort((a, b) => (b.terminada ?? 0) - (a.terminada ?? 0));
  const vencidos = estado.preventivos.filter(
    (p) => proximoPreventivo(p, reloj).estado === "vencido",
  ).length;
  const aRevisar = estado.equipos.filter(
    (e) => expediente(estado, e.id, reloj).revisarReemplazo,
  ).length;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[{ nombre: "Il Mercato" }, { nombre: "Mantenimiento" }]}
        titulo="Mantenimiento"
        insignia={
          <InsigniaTitulo>
            {plural(abiertas.length, "orden abierta", "órdenes abiertas")}
          </InsigniaTitulo>
        }
        pestanas={
          <Pildoras
            etiqueta="Qué ver de mantenimiento"
            valor={vista}
            onChange={setVista}
            opciones={[
              {
                id: "ordenes",
                nombre: "Órdenes abiertas",
                cuenta: abiertas.length,
              },
              {
                id: "preventivo",
                nombre: "Preventivo",
                cuenta: vencidos || undefined,
              },
              {
                id: "equipos",
                nombre: "Equipos",
                cuenta: aRevisar || undefined,
              },
              { id: "cerradas", nombre: "Cerradas", cuenta: cerradas.length },
            ]}
          />
        }
        acciones={
          <Button variant="talavera" onClick={() => setReportar(true)}>
            <Plus />
            Nueva orden de trabajo
          </Button>
        }
      />

      {vista === "ordenes" && <Abiertas lista={abiertas} />}
      {vista === "preventivo" && <PreventivoLista />}
      {vista === "equipos" && <Equipos />}
      {vista === "cerradas" && <Cerradas lista={cerradas} />}

      {enAlcance(estado.sede, "terraza-romana") && (
        <NotaDemo>
          Abre la orden OT-0412 de la cámara de Terraza Romana: tiene tres
          cotizaciones de proveedores y una pasa del límite que autoriza
          dirección. Cambia de rol a Mantenimiento para verlo como técnico.
        </NotaDemo>
      )}

      <NuevaOrden
        abierto={reportar}
        onCerrar={() => setReportar(false)}
        unidadInicial={estado.unidad}
      />
    </div>
  );
}

// ─── Órdenes abiertas ───────────────────────────────────────────────────────

const COLUMNAS = "lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_150px_130px]";

function Abiertas({ lista }: { lista: OrdenTrabajo[] }) {
  const { estado, reloj } = useDemo();
  const detienen = lista.filter((o) => o.detieneServicio).length;
  const sinAsignar = lista.filter((o) => o.estado === "nueva").length;
  const tarde = lista.filter((o) => fueraDeTiempo(o, reloj)).length;
  const gasto = gastoDelMes(estado, reloj);
  const promedio = promedioResolver(estado, reloj);
  const camara = lista.find(
    (o) =>
      o.equipoId &&
      o.cotizaciones.length > 0 &&
      expediente(estado, o.equipoId, reloj).revisarReemplazo,
  );
  const expCamara = camara?.equipoId
    ? expediente(estado, camara.equipoId, reloj)
    : null;

  const ordenar = (a: OrdenTrabajo, b: OrdenTrabajo) =>
    ORDEN_PRIORIDAD[a.prioridad] - ORDEN_PRIORIDAD[b.prioridad] ||
    a.creada - b.creada;
  const grupos = [
    {
      nombre: "Necesitan a alguien",
      ayuda: "Sin asignar o esperando autorización",
      ordenes: lista.filter(
        (o) => o.estado === "nueva" || o.autorizacion === "pendiente",
      ),
    },
    {
      nombre: "En curso",
      ayuda: "Asignadas, en proceso o esperando refacción",
      ordenes: lista.filter(
        (o) =>
          ["asignada", "en-proceso", "esperando"].includes(o.estado) &&
          o.autorizacion !== "pendiente",
      ),
    },
    {
      nombre: "Por validar",
      ayuda: "El técnico la terminó; el gerente confirma que funciona",
      ordenes: lista.filter((o) => o.estado === "terminada"),
    },
  ]
    .map((g) => ({ ...g, ordenes: g.ordenes.sort(ordenar) }))
    .filter((g) => g.ordenes.length);

  // La portada: primero decidir si reparar o reemplazar, luego lo que detiene el servicio.
  const portada: Diapositiva[] = [
    ...(camara && expCamara?.equipo
      ? [
          {
            id: camara.id,
            icono: Scale,
            etiqueta: "Reparar o reemplazar",
            titulo: `${expCamara.equipo.nombre} de ${nombreUnidad(camara.unidad, false)}`,
            href: `/mantenimiento/${camara.id}`,
            meta: `${camara.folio}, ${plural(expCamara.fallas12, "falla", "fallas")} en 12 meses`,
            texto: `Lleva ${dineroCorto(expCamara.gasto12)} en reparaciones en 12 meses. Ya tiene ${plural(camara.cotizaciones.length, "cotización", "cotizaciones")} de proveedores para comparar.`,
            accion: {
              texto: "Comparar opciones",
              href: `/mantenimiento/${camara.id}`,
            },
          },
        ]
      : []),
    ...lista
      .filter(
        (o) =>
          o.id !== camara?.id &&
          (o.detieneServicio || o.prioridad === "urgente"),
      )
      .sort(ordenar)
      .map((o) => ({
        id: o.id,
        icono: AlertTriangle,
        etiqueta: o.detieneServicio ? "Detiene el servicio" : "Urgente",
        titulo: o.titulo,
        href: `/mantenimiento/${o.id}`,
        meta: `${o.folio}, ${nombreUnidad(o.unidad)}, ${o.area}`,
        texto: `${o.asignado ? `La atiende ${o.asignado}.` : "Todavía no tiene técnico asignado."}${fueraDeTiempo(o, reloj) ? " Ya pasó el tiempo para resolverla." : ""}`,
        accion: { texto: "Abrir orden", href: `/mantenimiento/${o.id}` },
      })),
  ].slice(0, 3);

  return (
    <>
      <Portada etiqueta="Lo primero en mantenimiento" diapositivas={portada} />

      <Panel>
        <PanelHeader title="Hoy en los restaurantes" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-end">
          <div className="flex flex-wrap items-center gap-3">
            <Cifra>{lista.length}</Cifra>
            <span className="text-[13.5px] text-muted-foreground">
              órdenes abiertas,{" "}
              {detienen === 0
                ? "ninguna detiene el servicio"
                : `${plural(detienen, "detiene", "detienen")} el servicio`}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <Tile className={cn(tarde > 0 && "border-chile/40")}>
              <p className="text-[12px] text-muted-foreground">
                Fuera de tiempo
              </p>
              <p
                className={cn(
                  "display mt-1 text-[26px] leading-none",
                  tarde > 0 && "text-chile",
                )}
              >
                {tarde}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Gastado en {mesLargo(partes(reloj).mes).toLowerCase()}
              </p>
              <p className="display mt-1 text-[26px] leading-none">
                {dineroCorto(gasto)}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Tardan en resolverse
              </p>
              <p className="display mt-1 text-[26px] leading-none">
                {promedio ? duracion(promedio) : "Sin datos"}
              </p>
            </Tile>
          </div>
        </div>
        {sinAsignar > 0 && portada.length === 0 && (
          <Recomendacion className="mt-4" icono={<AlertTriangle />}>
            {plural(sinAsignar, "orden sigue", "órdenes siguen")} sin técnico
            asignado.
          </Recomendacion>
        )}
      </Panel>

      <Panel className="px-0 sm:px-0">
        <PanelHeader
          className="px-5 sm:px-6"
          title="Órdenes abiertas"
          count={lista.length}
        />
        {lista.length === 0 ? (
          <div className="px-5 pt-4 sm:px-6">
            <Vacio titulo="No hay órdenes abiertas">
              Cuando un gerente pide una reparación o una mejora, aparece aquí
              para asignarla.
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
              <span>Orden</span>
              <span>Quién la atiende</span>
              <span>Tiempo abierta</span>
              <span className="text-right">Estado</span>
            </div>
            {grupos.map((g) => (
              <div key={g.nombre}>
                <h3 className="flex flex-wrap items-baseline gap-x-2 px-5 pt-4 pb-1.5 text-[12.5px] sm:px-6">
                  <span>{g.nombre}</span>
                  <span className="text-muted-foreground">{g.ayuda}</span>
                </h3>
                <ul>
                  {g.ordenes.map((o) => (
                    <FilaOrden key={o.id} o={o} />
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

function FilaOrden({ o }: { o: OrdenTrabajo }) {
  const { estado, reloj } = useDemo();
  const horas = horasAbierta(o, reloj);
  const objetivo = horasObjetivo(o);
  const tarde = fueraDeTiempo(o, reloj);
  const equipo = estado.equipos.find((e) => e.id === o.equipoId);
  return (
    <li className="border-t">
      <Link
        href={`/mantenimiento/${o.id}`}
        className={cn(
          "grid gap-x-5 gap-y-2 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:items-center",
          COLUMNAS,
        )}
      >
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className="num text-[12px] text-muted-foreground">
              {o.folio}
            </span>
            {o.prioridad !== "normal" && (
              <PillPrioridad prioridad={o.prioridad} />
            )}
          </span>
          <span className="mt-0.5 block truncate text-[14.5px]">
            {o.titulo}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
            <PuntoUnidad unidad={o.unidad} />
            <span className="truncate">
              {nombreUnidad(o.unidad, false)},{" "}
              {equipo ? equipo.nombre.toLowerCase() : o.area.toLowerCase()}
            </span>
          </span>
        </span>
        <span className="text-[13px] leading-snug">
          {o.asignado ?? <span className="text-chile">Sin asignar</span>}
          {o.asignado && (
            <span className="block text-[12px] text-muted-foreground">
              {o.externo ? "Proveedor" : "Técnico del grupo"}
            </span>
          )}
        </span>
        <span className="text-[13px]">
          <span className={cn("num", tarde && "text-chile")}>
            {duracion(horas)}
          </span>
          <span className="text-muted-foreground">
            {" "}
            de {duracion(objetivo)}
          </span>
          <Avance
            valor={Math.min(1, horas / objetivo)}
            tono={
              tarde ? "alerta" : horas / objetivo > 0.75 ? "revisar" : "tinta"
            }
            className="mt-1.5 h-1.5"
          />
        </span>
        <span className="lg:text-right">
          <PillEstadoOrden o={o} />
        </span>
      </Link>
    </li>
  );
}

// ─── Preventivo ─────────────────────────────────────────────────────────────

function PreventivoLista() {
  const { estado, reloj, hacerPreventivo } = useDemo();
  const lista = estado.preventivos
    .map((p) => ({ p, ...proximoPreventivo(p, reloj) }))
    .sort((a, b) => a.proximo - b.proximo);
  const vencidos = lista.filter((x) => x.estado === "vencido").length;
  const pronto = lista.filter((x) => x.estado === "pronto").length;

  return (
    <Panel className="px-0 sm:px-0">
      <PanelHeader
        className="px-5 sm:px-6"
        title="Mantenimiento preventivo"
        count={lista.length}
        right={
          <span className="text-[12.5px] text-muted-foreground">
            {vencidos ? `${plural(vencidos, "vencido", "vencidos")}, ` : ""}
            {plural(pronto, "toca esta semana", "tocan esta semana")}
          </span>
        }
      />
      <p className="mt-1.5 px-5 text-[13px] leading-snug text-muted-foreground sm:px-6">
        Lo que se hace cada cierto tiempo para que los equipos no fallen en
        pleno servicio.
      </p>
      <ul className="mt-3">
        {lista.map(({ p, proximo, faltan, estado: e }) => {
          const equipo = estado.equipos.find((x) => x.id === p.equipoId);
          return (
            <li
              key={p.id}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t px-5 py-3.5 sm:px-6"
            >
              <div className="min-w-0 flex-1 basis-64">
                <p className="text-[14.5px] leading-snug">{p.tarea}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                  <PuntoUnidad unidad={p.unidad} />
                  <span className="truncate">
                    {nombreUnidad(p.unidad, false)}, cada{" "}
                    {plural(p.cadaDias, "día", "días")}, {p.quien}
                  </span>
                </p>
                {equipo && (
                  <Link
                    href={`/mantenimiento/equipos/${equipo.id}`}
                    className="mt-0.5 inline-block text-[12.5px] text-talavera-ink hover:underline"
                  >
                    Ver {equipo.nombre.toLowerCase()}
                  </Link>
                )}
              </div>
              <div className="w-44 text-[13px] leading-snug">
                <p
                  className={cn(
                    e === "vencido"
                      ? "text-chile"
                      : e === "pronto"
                        ? "text-azafran-ink"
                        : "",
                  )}
                >
                  {e === "vencido"
                    ? `Venció hace ${plural(-faltan, "día", "días")}`
                    : faltan === 0
                      ? "Toca hoy"
                      : `Toca el ${fechaCorta(proximo)}`}
                </p>
                <p className="text-[12px] text-muted-foreground">
                  Última vez el {fechaCorta(p.ultimo)}
                </p>
              </div>
              <Button
                variant={e === "al-dia" ? "ghost" : "outline"}
                size="sm"
                onClick={() => {
                  hacerPreventivo(p.id);
                  toast.success(`${p.tarea}: hecho`, {
                    description: `La siguiente toca en ${plural(p.cadaDias, "día", "días")}.`,
                  });
                }}
              >
                <Check />
                Marcar como hecho
              </Button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

// ─── Equipos ────────────────────────────────────────────────────────────────

function Equipos() {
  const { estado, reloj } = useDemo();
  const lista = estado.equipos
    .map((e) => ({ e, x: expediente(estado, e.id, reloj) }))
    .sort(
      (a, b) =>
        Number(b.x.revisarReemplazo) - Number(a.x.revisarReemplazo) ||
        b.x.gasto12 - a.x.gasto12,
    );
  return (
    <Panel className="px-0 sm:px-0">
      <PanelHeader
        className="px-5 sm:px-6"
        title="Equipos"
        count={lista.length}
      />
      <p className="mt-1.5 px-5 text-[13px] leading-snug text-muted-foreground sm:px-6">
        Cada equipo guarda sus fallas y lo que ha costado repararlo. Cuando las
        reparaciones de un año pasan de la cuarta parte de uno nuevo, conviene
        revisar si se reemplaza.
      </p>
      <div className="mt-4 hidden grid-cols-[minmax(0,1.6fr)_90px_minmax(0,1.2fr)_150px] gap-x-5 border-b px-6 pb-2 text-[12px] text-muted-foreground lg:grid">
        <span>Equipo</span>
        <span>Fallas, 12 meses</span>
        <span>Reparaciones contra uno nuevo</span>
        <span className="text-right">Situación</span>
      </div>
      <ul>
        {lista.map(({ e, x }) => (
          <li key={e.id} className="border-t">
            <Link
              href={`/mantenimiento/equipos/${e.id}`}
              className="grid gap-x-5 gap-y-2 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:grid-cols-[minmax(0,1.6fr)_90px_minmax(0,1.2fr)_150px] lg:items-center"
            >
              <span className="min-w-0">
                <span className="block truncate text-[14.5px]">{e.nombre}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                  <PuntoUnidad unidad={e.unidad} />
                  <span className="truncate">
                    {nombreUnidad(e.unidad, false)}, {e.area.toLowerCase()}
                  </span>
                </span>
              </span>
              <span className="num text-[13.5px]">{x.fallas12}</span>
              <span className="text-[12.5px] text-muted-foreground">
                <span className="num text-foreground">
                  {dineroCorto(x.gasto12)}
                </span>{" "}
                de {dineroCorto(e.reemplazo)}
                <Avance
                  valor={Math.min(1, x.proporcion)}
                  tono={
                    x.revisarReemplazo
                      ? "alerta"
                      : x.proporcion > 0.15
                        ? "revisar"
                        : "tinta"
                  }
                  marca={0.25}
                  className="mt-1.5 h-1.5"
                />
              </span>
              <span className="lg:text-right">
                {x.revisarReemplazo ? (
                  <Pill tono="alerta" punto>
                    Revisar reemplazo
                  </Pill>
                ) : (
                  <Pill tono="contorno">Bien</Pill>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// ─── Cerradas ───────────────────────────────────────────────────────────────

function Cerradas({ lista }: { lista: OrdenTrabajo[] }) {
  const { estado, reloj } = useDemo();
  const [cuantas, setCuantas] = useState(15);
  const total = lista.reduce((s, o) => s + (o.costo ?? 0), 0);
  const aTiempo = lista.filter(
    (o) => horasAbierta(o, reloj) <= horasObjetivo(o),
  ).length;
  return (
    <Panel className="px-0 sm:px-0">
      <PanelHeader
        className="px-5 sm:px-6"
        title="Órdenes cerradas"
        count={lista.length}
        right={
          <span className="text-[12.5px] text-muted-foreground">
            {Math.round((aTiempo / Math.max(1, lista.length)) * 100)}% a tiempo,{" "}
            {dineroCorto(total)} en el año
          </span>
        }
      />
      <ul className="mt-3">
        {lista.slice(0, cuantas).map((o) => {
          const equipo = estado.equipos.find((e) => e.id === o.equipoId);
          const tarde = horasAbierta(o, reloj) > horasObjetivo(o);
          return (
            <li key={o.id} className="border-t">
              <Link
                href={`/mantenimiento/${o.id}`}
                className="grid gap-x-5 gap-y-1 px-5 py-3 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_120px_110px] lg:items-center"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[14px]">
                    <span className="num mr-2 text-[12px] text-muted-foreground">
                      {o.folio}
                    </span>
                    {o.titulo}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                    <PuntoUnidad unidad={o.unidad} />
                    <span className="truncate">
                      {nombreUnidad(o.unidad, false)},{" "}
                      {equipo
                        ? equipo.nombre.toLowerCase()
                        : o.area.toLowerCase()}
                    </span>
                  </span>
                </span>
                <span className="truncate text-[13px] text-muted-foreground">
                  {o.asignado}
                </span>
                <span
                  className={cn(
                    "text-[13px]",
                    tarde ? "text-azafran-ink" : "text-muted-foreground",
                  )}
                >
                  {duracion(horasAbierta(o, reloj))}
                  {tarde ? ", tarde" : ""}
                </span>
                <span className="num text-[13px] lg:text-right">
                  {dineroCorto(o.costo ?? 0)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {cuantas < lista.length && (
        <div className="border-t px-5 pt-3 sm:px-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCuantas((n) => n + 15)}
          >
            Ver más
          </Button>
        </div>
      )}
    </Panel>
  );
}
