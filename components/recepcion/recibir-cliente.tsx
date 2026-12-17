"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import type { Ocasion } from "@/lib/data/tipos";
import { ESTADO_CLIENTE, primerNombre } from "@/lib/selectores";
import {
  faltan,
  hace,
  hora,
  mesLargo,
  plural,
  telefono as conEspacios,
} from "@/lib/formato";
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

/** "Mónica" y "monica" deben coincidir al buscar por nombre. */
const plano = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/**
 * La hostess recibe en la entrada a quien llega sin reservación: con el
 * nombre, el teléfono o los dos se ve si ya es cliente; si no, se le da de
 * alta ahí mismo.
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
  const [elegidoId, setElegidoId] = useState<string | null>(null);

  const digitos = telefono.replace(/\D/g, "");
  const completo = digitos.length === 10;
  // Teléfono a medias: no se puede registrar hasta completarlo o borrarlo.
  const aMedias = digitos.length > 0 && !completo;
  // Se busca en todo el grupo: puede ser cliente de otro restaurante.
  const porTelefono = completo
    ? todo.clientes.find((c) => c.telefono === digitos)
    : undefined;
  const elegido = elegidoId
    ? todo.clientes.find((c) => c.id === elegidoId)
    : undefined;
  const existente = porTelefono ?? elegido;
  // Sin teléfono, quien ya es cliente se encuentra por su nombre.
  const buscado = plano(nombre);
  const sugeridos =
    !existente && buscado.length >= 3
      ? todo.clientes
          .filter((c) => plano(c.nombre).includes(buscado))
          .slice(0, 3)
      : [];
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
  // Con el nombre, el teléfono o los dos basta.
  const conTelefono = completo || !!existente?.telefono;
  const listo =
    !aMedias && (!!existente || completo || nombre.trim().length > 2);
  const datosListos = !!existente || completo || nombre.trim().length > 2;

  const cerrar = () => {
    setTelefono("");
    setNombre("");
    setElegidoId(null);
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
      clienteId: existente?.id,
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
        : c.telefono
          ? `Mesa para ${personas}. Ya tiene perfil propio y aparece en Clientes de hoy.`
          : `Mesa para ${personas}. Su teléfono se puede agregar después en su perfil.`,
    });
    cerrar();
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && cerrar()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Recibir cliente sin reservación</DialogTitle>
          <DialogDescription>
            {nombreUnidad(unidad)}. Con el nombre, el teléfono o los dos: si ya
            es cliente, aparece solo.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-[13px]">
              Nombre
              <input
                value={existente && !elegido ? existente.nombre : nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setElegidoId(null);
                }}
                readOnly={!!existente && !elegido}
                placeholder="Nombre y apellido"
                autoComplete="off"
                className={cn(campo, "h-12 text-[17px]")}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px]">
              Teléfono (WhatsApp)
              <input
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                inputMode="tel"
                autoComplete="off"
                placeholder="844 123 4567"
                aria-invalid={aMedias || undefined}
                aria-describedby={aMedias ? "tel-incompleto" : undefined}
                className={cn(campo, "h-12 text-[17px]")}
              />
            </label>
          </div>
          {aMedias && (
            <p
              id="tel-incompleto"
              className="-mt-2 text-[12.5px] text-muted-foreground"
            >
              Faltan {10 - digitos.length} dígitos. Si no lo quiere dar, bórralo
              y se registra solo con el nombre.
            </p>
          )}

          {sugeridos.length > 0 && (
            <div className="flex flex-col gap-1.5 text-[13px]">
              <span className="text-muted-foreground">
                ¿Es alguno de estos clientes?
              </span>
              <ul className="flex flex-col divide-y rounded-xl border">
                {sugeridos.map((c) => {
                  const rc = resumenes.get(c.id);
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setElegidoId(c.id);
                          setNombre(c.nombre);
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none hover:bg-muted focus-visible:bg-muted"
                      >
                        <Avatar nombre={c.nombre} className="size-8" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px]">
                            {c.nombre}
                          </span>
                          <span className="block text-[12.5px] text-muted-foreground">
                            {c.telefono
                              ? conEspacios(c.telefono)
                              : "Sin teléfono"}
                            {rc &&
                              `, ${plural(rc.numVisitas, "visita", "visitas")}`}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <span className="text-[12.5px] text-muted-foreground">
                Si no es ninguno, sigue: se le da de alta como cliente nuevo.
              </span>
            </div>
          )}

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
              {elegido && !porTelefono && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="No es este cliente"
                  onClick={() => setElegidoId(null)}
                >
                  <X />
                </Button>
              )}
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

          {datosListos && !existente && (
            <>
              {sugeridos.length === 0 && (
                <p className="text-[13px] text-muted-foreground">
                  Es la primera vez que viene: se le da de alta.
                </p>
              )}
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

          {datosListos && (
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

              {!conTelefono && (
                <p className="rounded-xl border border-dashed p-3 text-[12.5px] leading-snug text-muted-foreground">
                  Sin teléfono queda registrada su visita, pero no se le pueden
                  mandar mensajes. Se puede agregar después en su perfil.
                </p>
              )}
              {conTelefono && (!existente || sinPermiso) && (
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
