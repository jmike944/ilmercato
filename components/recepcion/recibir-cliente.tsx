"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import type { Ocasion } from "@/lib/data/tipos";
import { ESTADO_CLIENTE, primerNombre } from "@/lib/selectores";
import { faltan, hace, hora, mesLargo, plural } from "@/lib/formato";
import { Avatar, Nota, Pill } from "@/components/kit";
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
import { campo } from "@/components/clientes/editar-cliente";
import { OCASIONES } from "@/components/hoy/registrar-cliente";

const DIAS = Array.from({ length: 31 }, (_, i) => i + 1);
const MESES = Array.from({ length: 12 }, (_, i) => i);

/**
 * La hostess recibe en la entrada a quien llega sin reservación: con el
 * teléfono se ve si ya es cliente; si no, se le da de alta ahí mismo.
 */
export function RecibirCliente({
  abierto,
  onCerrar,
  unidad,
}: {
  abierto: boolean;
  onCerrar: () => void;
  unidad: UnidadId;
}) {
  const {
    todo,
    reloj,
    resumenesTodos: resumenes,
    registrarCliente,
    llegadaReserva,
  } = useDemo();
  const [telefono, setTelefono] = useState("");
  const [nombre, setNombre] = useState("");
  const [personas, setPersonas] = useState(2);
  const [ocasion, setOcasion] = useState<Ocasion>("ninguna");
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [acepta, setAcepta] = useState(true);

  const digitos = telefono.replace(/\D/g, "");
  const completo = digitos.length === 10;
  // Se busca en todo el grupo: puede ser cliente de otro restaurante.
  const existente = completo
    ? todo.clientes.find((c) => c.telefono === digitos)
    : undefined;
  const r = existente ? resumenes.get(existente.id) : undefined;
  const reserva = existente
    ? todo.reservas.find(
        (x) =>
          x.clienteId === existente.id &&
          x.unidad === unidad &&
          x.estado === "confirmada",
      )
    : undefined;
  const sinPermiso = existente && !existente.consentimiento.whatsapp;
  const listo = completo && (!!existente || nombre.trim().length > 2);

  const cerrar = () => {
    setTelefono("");
    setNombre("");
    setPersonas(2);
    setOcasion("ninguna");
    setDia("");
    setMes("");
    setAcepta(true);
    onCerrar();
  };

  const marcarReserva = () => {
    if (!reserva || !existente) return;
    llegadaReserva(reserva.id, "llego");
    toast.success(`Llegó ${primerNombre(existente.nombre)}`, {
      description: `Su reserva de las ${hora(reserva.hora)} quedó como recibida.`,
    });
    cerrar();
  };

  const guardar = () => {
    const c = registrarCliente({
      unidad,
      via: "recepcion",
      nombre: existente?.nombre ?? nombre,
      telefono: digitos,
      personas,
      ocasion,
      // Si ya había dado permiso, se respeta el que tiene.
      acepta: existente && !sinPermiso ? false : acepta,
      cumpleanos:
        !existente && dia && mes !== ""
          ? { dia: Number(dia), mes: Number(mes) }
          : undefined,
    });
    toast.success(`Llegada de ${primerNombre(c.nombre)} registrada`, {
      description: r
        ? `Mesa para ${personas}. Es su visita número ${r.numVisitas + 1}; ya está en su perfil.`
        : `Mesa para ${personas}. Ya tiene perfil propio y aparece en Clientes de hoy.`,
    });
    cerrar();
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && cerrar()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Recibir cliente sin reservación</DialogTitle>
          <DialogDescription>
            {nombreUnidad(unidad)}. Empieza por el teléfono: si ya es cliente,
            aparece solo.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[13px]">
            Teléfono (WhatsApp)
            <input
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              inputMode="tel"
              autoComplete="off"
              placeholder="844 123 4567"
              className={cn(campo, "h-12 text-[17px]")}
            />
          </label>

          {existente && r && (
            <div className="flex items-start gap-3 rounded-xl border bg-tile p-3.5">
              <Avatar nombre={existente.nombre} className="size-10" />
              <div className="min-w-0 flex-1">
                <p className="text-[15px]">{existente.nombre}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {ESTADO_CLIENTE[r.estado]},{" "}
                  {plural(r.numVisitas, "visita", "visitas")}
                  {r.ultimaVisita != null &&
                    `, la última ${hace(r.ultimaVisita, reloj)}`}
                  {r.favorita && `. Va más a ${nombreUnidad(r.favorita)}`}
                </p>
                {r.proximaFecha && r.proximaFecha.dias <= 7 && (
                  <Pill tono="talavera" className="mt-2">
                    {r.proximaFecha.tipo === "cumpleanos"
                      ? "Cumpleaños"
                      : "Aniversario"}{" "}
                    {faltan(r.proximaFecha.ms, reloj)}
                  </Pill>
                )}
              </div>
            </div>
          )}

          {reserva && (
            <Nota>
              Tiene reserva hoy a las {hora(reserva.hora)} para{" "}
              {plural(reserva.personas, "persona", "personas")}.{" "}
              <button
                type="button"
                onClick={marcarReserva}
                className="font-medium text-foreground underline underline-offset-2"
              >
                Marcar que llegó
              </button>
            </Nota>
          )}

          {completo && !existente && (
            <>
              <p className="text-[13px] text-muted-foreground">
                Es la primera vez que viene: se le da de alta.
              </p>
              <label className="flex flex-col gap-1.5 text-[13px]">
                Nombre
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Nombre y apellido"
                  autoComplete="off"
                  className={campo}
                />
              </label>
              <div className="flex flex-col gap-1.5 text-[13px]">
                <span>
                  Cumpleaños{" "}
                  <span className="text-muted-foreground">(opcional)</span>
                </span>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
                  <select
                    aria-label="Día del cumpleaños"
                    value={dia}
                    onChange={(e) => setDia(e.target.value)}
                    className={campo}
                  >
                    <option value="">Día</option>
                    {DIAS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Mes del cumpleaños"
                    value={mes}
                    onChange={(e) => setMes(e.target.value)}
                    className={campo}
                  >
                    <option value="">Mes</option>
                    {MESES.map((m) => (
                      <option key={m} value={m}>
                        {mesLargo(m)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {completo && (
            <>
              <div className="flex flex-col gap-1.5 text-[13px]">
                Personas
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon-lg"
                    aria-label="Una persona menos"
                    disabled={personas <= 1}
                    onClick={() => setPersonas((p) => Math.max(1, p - 1))}
                  >
                    <Minus />
                  </Button>
                  <span className="num w-12 text-center text-[20px]">
                    {personas}
                  </span>
                  <Button
                    variant="outline"
                    size="icon-lg"
                    aria-label="Una persona más"
                    onClick={() => setPersonas((p) => Math.min(40, p + 1))}
                  >
                    <Plus />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 text-[13px]">
                ¿Vienen a celebrar algo?
                <div className="flex flex-wrap gap-2">
                  {OCASIONES.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={ocasion === o.id}
                      onClick={() => setOcasion(o.id)}
                      className={cn(
                        "h-9 rounded-full border px-3.5 text-[13px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                        ocasion === o.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-card hover:bg-muted",
                      )}
                    >
                      {o.id === "ninguna" ? "Nada en especial" : o.nombre}
                    </button>
                  ))}
                </div>
              </div>

              {(!existente || sinPermiso) && (
                <label className="flex items-start gap-2.5 rounded-xl border p-3 text-[13px] leading-snug">
                  <input
                    type="checkbox"
                    checked={acepta}
                    onChange={(e) => setAcepta(e.target.checked)}
                    className="mt-0.5 accent-talavera"
                  />
                  <span>
                    Se le leyó el aviso de privacidad y acepta recibir mensajes
                    por WhatsApp
                    <span className="block text-[12px] text-muted-foreground">
                      Sin esto solo se le puede llamar; no entra a campañas.
                    </span>
                  </span>
                </label>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button variant="talavera" disabled={!listo} onClick={guardar}>
            Registrar llegada
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
