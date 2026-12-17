"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDemo } from "@/lib/store";
import { unidadesEnAlcance } from "@/lib/sedes";
import { AREAS, ESTADOS_ORDEN, PRIORIDADES } from "@/lib/data/catalogo";
import { nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import { gerenteDe } from "@/lib/data/mantenimiento-semilla";
import type {
  EstadoOrden,
  OrdenTrabajo,
  PrioridadOrden,
} from "@/lib/data/tipos";
import { Pill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const TONO_ESTADO: Record<
  EstadoOrden,
  "neutral" | "talavera" | "revisar" | "ok" | "contorno" | "alerta"
> = {
  nueva: "alerta",
  asignada: "neutral",
  "en-proceso": "talavera",
  esperando: "revisar",
  terminada: "ok",
  cerrada: "contorno",
};

export function PillEstadoOrden({ o }: { o: OrdenTrabajo }) {
  if (o.autorizacion === "pendiente")
    return (
      <Pill tono="revisar" punto>
        Por autorizar
      </Pill>
    );
  return (
    <Pill tono={TONO_ESTADO[o.estado]} punto>
      {ESTADOS_ORDEN.find((e) => e.id === o.estado)!.nombre}
    </Pill>
  );
}

export function PillPrioridad({ prioridad }: { prioridad: PrioridadOrden }) {
  const tono = {
    urgente: "alerta",
    alta: "revisar",
    normal: "contorno",
  } as const;
  return (
    <Pill tono={tono[prioridad]}>
      {PRIORIDADES.find((p) => p.id === prioridad)!.nombre}
    </Pill>
  );
}

const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

/** Formulario corto para abrir una orden de trabajo: una falla, una reparación o una mejora. */
export function NuevaOrden({
  abierto,
  onCerrar,
  unidadInicial,
}: {
  abierto: boolean;
  onCerrar: () => void;
  unidadInicial: UnidadId;
}) {
  const router = useRouter();
  const { estado, crearOrden } = useDemo();
  // Solo las unidades de la sede elegida arriba del menú.
  const unidades = unidadesEnAlcance(estado.sede).map((u) => u.id);
  const [unidad, setUnidad] = useState<UnidadId>(
    unidades.includes(unidadInicial) ? unidadInicial : unidades[0],
  );
  const [equipoId, setEquipoId] = useState("");
  const [area, setArea] = useState(AREAS[0]);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState<PrioridadOrden>("alta");

  const equipos = estado.equipos.filter((e) => e.unidad === unidad);
  const listo = titulo.trim().length > 3;

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nueva orden de trabajo</DialogTitle>
          <DialogDescription>
            Le llega a mantenimiento al instante. Si es urgente, también le
            avisa al técnico en turno.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[13px]">
            Restaurante
            <select
              value={unidad}
              onChange={(e) => {
                setUnidad(e.target.value as UnidadId);
                setEquipoId("");
              }}
              className={campo}
            >
              {unidades.map((u) => (
                <option key={u} value={u}>
                  {nombreUnidad(u)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Equipo
            <select
              value={equipoId}
              onChange={(e) => {
                setEquipoId(e.target.value);
                const eq = equipos.find((x) => x.id === e.target.value);
                if (eq) setArea(eq.area);
              }}
              className={campo}
            >
              <option value="">No es un equipo</option>
              {equipos.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </label>
          {!equipoId && (
            <label className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
              Área
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className={campo}
              >
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
            Qué hay que hacer
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Por ejemplo, la freidora no prende o cambiar una lámpara"
              className={campo}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
            Detalles para el técnico
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              placeholder="Desde cuándo, qué ya intentaron, si afecta el servicio"
              className="w-full rounded-xl border bg-card px-3 py-2 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
            />
          </label>
          <fieldset className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
            <legend className="mb-1.5">Prioridad</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {PRIORIDADES.map((p) => (
                <label
                  key={p.id}
                  className="flex cursor-pointer flex-col gap-0.5 rounded-xl border p-2.5 has-checked:border-talavera has-checked:bg-talavera-soft has-focus-visible:ring-3 has-focus-visible:ring-talavera/20"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="prioridad"
                      value={p.id}
                      checked={prioridad === p.id}
                      onChange={() => setPrioridad(p.id)}
                      className="accent-talavera"
                    />
                    {p.nombre}
                  </span>
                  <span className="text-[11.5px] leading-snug text-muted-foreground">
                    {p.ayuda}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button
            variant="talavera"
            disabled={!listo}
            onClick={() => {
              const o = crearOrden({
                unidad,
                equipoId: equipoId || null,
                area: equipoId
                  ? (equipos.find((x) => x.id === equipoId)?.area ?? area)
                  : area,
                titulo: titulo.trim(),
                descripcion: descripcion.trim() || `${titulo.trim()}.`,
                prioridad,
                detieneServicio: prioridad === "urgente",
                reporto: gerenteDe(unidad),
              });
              toast.success(`Orden ${o.folio} creada`, {
                description:
                  "Mantenimiento ya la ve en sus órdenes sin asignar.",
              });
              onCerrar();
              setTitulo("");
              setDescripcion("");
              router.push(`/mantenimiento/${o.id}`);
            }}
          >
            Crear orden
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
