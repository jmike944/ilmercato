"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Check, ChevronDown, Search, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { useMontado } from "@/lib/montado";
import Cargando from "@/app/(app)/loading";
import { enAlcance, nombreAlcance } from "@/lib/sedes";
import { nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import type { ReservaHoy } from "@/lib/data/tipos";
import { invitadosDeHoy, motivo, type Invitado, type Motivo } from "@/lib/hoy";
import { primerNombre, type ResumenCliente } from "@/lib/selectores";
import { diaLargo, hora, minutosDesde, plural } from "@/lib/formato";
import {
  NotaDemo,
  Pildoras,
  Pill,
  PuntoUnidad,
  Panel,
  Vacio,
} from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { campo } from "@/components/clientes/editar-cliente";
import { SIN_OPENTABLE } from "@/components/hoy/registrar-cliente";
import { ICONO_MOTIVO } from "@/components/hoy/inicio";
import { Portada } from "@/components/portada";
import { RecibirCliente } from "./recibir-cliente";

type Vista = "llegar" | "llegaron" | "todos";

interface Fila {
  inv: Invitado;
  /** La reserva, si vino con reservación */
  rv?: ReservaHoy;
  r?: ResumenCliente;
  m: Motivo;
  /** por llegar, ya llegó (con o sin reserva) o no llegó */
  situacion: "llegar" | "llego" | "no-llego";
}

/**
 * Pantalla de la hostess en la entrada de un restaurante sin OpenTable: marca
 * quién de las reservas llegó y da de alta a quien llega sin reservar.
 */
export function RecepcionVista() {
  const { estado, reloj, resumenes, llegadaReserva, setSede } = useDemo();
  const montado = useMontado();
  // Solo los restaurantes sin OpenTable de la sede elegida arriba del menú.
  const opciones = SIN_OPENTABLE.filter((u) => enAlcance(estado.sede, u));
  const [eleccion, setEleccion] = useState<UnidadId | null>(null);
  const unidad: UnidadId | undefined =
    eleccion && opciones.includes(eleccion)
      ? eleccion
      : opciones.includes(estado.unidad)
        ? estado.unidad
        : opciones[0];
  const [vista, setVista] = useState<Vista>("llegar");
  const [busqueda, setBusqueda] = useState("");
  const [recibir, setRecibir] = useState(false);

  if (!montado) return <Cargando />;

  if (!unidad)
    return (
      <div className="flex flex-col gap-5">
        <PageHeader encima={diaLargo(reloj)} titulo="Recepción" />
        <Vacio
          titulo={`${nombreAlcance(estado.sede).nombre} no tiene recepción en la plataforma`}
          accion={
            <Button variant="outline" onClick={() => setSede("todas")}>
              Ver todas las sedes
            </Button>
          }
        >
          La recepción es para los restaurantes sin OpenTable. Silveri es
          catering y no recibe comensales.
        </Vacio>
      </div>
    );

  const reservas = new Map(estado.reservas.map((x) => [x.id, x]));
  const filasDe = (u: UnidadId): Fila[] =>
    invitadosDeHoy(estado, u).map((inv) => {
      const rv = reservas.get(inv.id);
      const r = resumenes.get(inv.clienteId);
      return {
        inv,
        rv,
        r,
        m: motivo(inv, r, estado),
        situacion: !rv
          ? "llego"
          : rv.estado === "confirmada"
            ? "llegar"
            : rv.estado === "llego"
              ? "llego"
              : "no-llego",
      };
    });
  const todas = filasDe(unidad);
  const porLlegar = todas
    .filter((f) => f.situacion === "llegar")
    .sort((a, b) => a.inv.hora - b.inv.hora);
  const llegaron = todas
    .filter((f) => f.situacion === "llego")
    .sort((a, b) => b.inv.hora - a.inv.hora);
  const enCasa = llegaron.reduce((s, f) => s + f.inv.personas, 0);

  const base =
    vista === "llegar"
      ? porLlegar
      : vista === "llegaron"
        ? llegaron
        : [...todas].sort((a, b) => a.inv.hora - b.inv.hora);
  const texto = busqueda.trim().toLowerCase();
  const digitos = busqueda.replace(/\D/g, "");
  const lista = texto
    ? base.filter(
        (f) =>
          f.r?.cliente.nombre.toLowerCase().includes(texto) ||
          (digitos.length >= 3 && f.r?.cliente.telefono.includes(digitos)),
      )
    : base;

  const marcar = (f: Fila, nuevo: ReservaHoy["estado"]) => {
    if (!f.rv) return;
    llegadaReserva(f.rv.id, nuevo);
    const nombre = primerNombre(f.r?.cliente.nombre ?? "");
    if (nuevo === "llego")
      toast.success(`Llegó ${nombre}`, {
        description: `Mesa para ${f.inv.personas}. ${f.m.texto}`,
      });
    else if (nuevo === "no-llego")
      toast(`${nombre} quedó como que no llegó`, {
        description: "Queda en su perfil para la próxima reserva.",
      });
    else toast(`La reserva de ${nombre} vuelve a «por llegar»`);
  };

  const fila = (f: Fila) => {
    const tarde =
      f.situacion === "llegar" ? minutosDesde(f.inv.hora, reloj) : 0;
    return (
      <li
        key={f.inv.id}
        className="flex flex-col gap-3 border-b px-5 py-4 last:border-0 sm:px-6 md:flex-row md:items-center"
      >
        <div className="flex min-w-0 flex-1 gap-4">
          <div className="w-14 shrink-0">
            <p className="num text-[17px] leading-tight">{hora(f.inv.hora)}</p>
            {tarde > 10 && (
              <p className="mt-0.5 text-[12px] text-chile">{tarde} min tarde</p>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <Link
                href={`/clientes/${f.inv.clienteId}`}
                className="text-[15px] underline-offset-2 hover:underline"
              >
                {f.r?.cliente.nombre ?? "Cliente"}
              </Link>
              <span className="text-[13px] text-muted-foreground">
                {plural(f.inv.personas, "persona", "personas")}
              </span>
              <Pill tono={f.m.tono}>{f.m.etiqueta}</Pill>
            </div>
            <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
              {f.m.texto}
              {f.rv?.nota && ` Nota: ${f.rv.nota}`}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 md:justify-end">
          {f.situacion === "llegar" && (
            <>
              <Button
                variant="outline"
                size="lg"
                onClick={() => marcar(f, "no-llego")}
              >
                No llegó
              </Button>
              <Button
                size="lg"
                className="flex-1 md:flex-none"
                onClick={() => marcar(f, "llego")}
              >
                <Check />
                Llegó
              </Button>
            </>
          )}
          {f.situacion !== "llegar" && (
            <>
              {!f.rv ? (
                <Pill tono="contorno">Sin reservación</Pill>
              ) : f.situacion === "llego" ? (
                <Pill tono="ok" punto>
                  Llegó
                </Pill>
              ) : (
                <Pill tono="alerta" punto>
                  No llegó
                </Pill>
              )}
              {f.rv && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => marcar(f, "confirmada")}
                >
                  Deshacer
                </Button>
              )}
            </>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        encima={`Recepción, ${diaLargo(reloj).toLowerCase()}, ${hora(reloj)}`}
        titulo={
          <SelectorRecepcion
            unidad={unidad}
            opciones={opciones}
            cuentaDe={(u) =>
              filasDe(u).filter((f) => f.situacion === "llegar").length
            }
            onElegir={setEleccion}
          />
        }
        pestanas={
          <Pildoras
            etiqueta="Qué reservas ver"
            valor={vista}
            onChange={setVista}
            opciones={[
              { id: "llegar", nombre: "Por llegar", cuenta: porLlegar.length },
              {
                id: "llegaron",
                nombre: "Ya llegaron",
                cuenta: llegaron.length,
              },
              { id: "todos", nombre: "Todos", cuenta: todas.length },
            ]}
          />
        }
        acciones={
          <Button variant="talavera" size="lg" onClick={() => setRecibir(true)}>
            <UserPlus />
            Recibir cliente
          </Button>
        }
      />

      <Portada
        etiqueta="Las siguientes llegadas"
        diapositivas={porLlegar.slice(0, 3).map((f) => {
          const tarde = minutosDesde(f.inv.hora, reloj);
          return {
            id: f.inv.id,
            icono: ICONO_MOTIVO[f.m.clave],
            etiqueta: f.m.etiqueta,
            titulo: f.r?.cliente.nombre ?? "Cliente",
            href: `/clientes/${f.inv.clienteId}`,
            meta: `Reserva a las ${hora(f.inv.hora)}, ${plural(f.inv.personas, "persona", "personas")}${tarde > 10 ? `, ${tarde} min tarde` : ""}`,
            texto: `${f.m.texto}${f.rv?.nota ? ` Nota: ${f.rv.nota}` : ""}`,
            accion: {
              texto: "Llegó",
              icono: Check,
              onClick: () => marcar(f, "llego"),
            },
          };
        })}
      />

      <Panel className="px-0 sm:px-0">
        <div className="flex flex-col gap-3 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[13.5px] text-muted-foreground">
            {plural(enCasa, "persona", "personas")} en el restaurante,{" "}
            {plural(porLlegar.length, "reserva", "reservas")} por llegar
          </p>
          <label className="relative sm:w-72">
            <span className="sr-only">Buscar por nombre o teléfono</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o teléfono"
              className={cn(campo, "pl-9")}
            />
          </label>
        </div>
        {lista.length ? (
          <ul className="mt-3">{lista.map(fila)}</ul>
        ) : (
          <div className="mt-4 px-5 sm:px-6">
            <Vacio
              titulo={
                texto
                  ? "Nadie con ese nombre o teléfono"
                  : vista === "llegar"
                    ? "Ya llegaron todas las reservas"
                    : "Todavía no llega nadie"
              }
            >
              {texto
                ? "Si llegó sin reservar, recíbelo con «Recibir cliente»."
                : "Quien llegue sin reservación se recibe con «Recibir cliente»."}
            </Vacio>
          </div>
        )}
      </Panel>

      <NotaDemo>
        La hostess usa esta pantalla en una tablet en la entrada. Prueba
        «Recibir cliente» con el teléfono 844 555 0142: Mariana ya es clienta y
        su aniversario es en unos días.
      </NotaDemo>

      <RecibirCliente
        key={unidad}
        abierto={recibir}
        onCerrar={() => setRecibir(false)}
        unidad={unidad}
      />
    </div>
  );
}

/** El título es el restaurante; se cambia tocándolo. */
function SelectorRecepcion({
  unidad,
  opciones,
  cuentaDe,
  onElegir,
}: {
  unidad: UnidadId;
  opciones: UnidadId[];
  cuentaDe: (u: UnidadId) => number;
  onElegir: (u: UnidadId) => void;
}) {
  if (opciones.length < 2) return <>{nombreUnidad(unidad)}</>;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="-mx-1 rounded-xl px-1 text-left text-balance outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/40">
        {nombreUnidad(unidad)}
        <ChevronDown
          className="ml-1.5 inline size-5 align-[-0.05em] text-muted-foreground"
          strokeWidth={1.75}
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Restaurantes sin OpenTable</DropdownMenuLabel>
          {opciones.map((u) => (
            <DropdownMenuItem
              key={u}
              className="gap-2.5 py-2"
              onClick={() => onElegir(u)}
            >
              <PuntoUnidad unidad={u} />
              <span className="flex-1 text-[13.5px]">{nombreUnidad(u)}</span>
              <span className="num text-[12px] text-muted-foreground">
                {cuentaDe(u)} por llegar
              </span>
              {u === unidad && <Check className="size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
