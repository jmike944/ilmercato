"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useDemo } from "@/lib/store";
import { enAlcance } from "@/lib/sedes";
import { UNIDADES, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import type { Ocasion } from "@/lib/data/tipos";
import { INICIO_HOY } from "@/lib/hoy";
import { hora, minutos } from "@/lib/formato";
import { NotaDemo } from "@/components/kit";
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

/** Unidades que no tienen OpenTable: registran a sus clientes en la plataforma. */
export const SIN_OPENTABLE = UNIDADES.filter(
  (u) => !u.openTable && u.id !== "silveri",
).map((u) => u.id);

export const OCASIONES: { id: Ocasion; nombre: string }[] = [
  { id: "ninguna", nombre: "Ninguna en especial" },
  { id: "cumpleanos", nombre: "Cumpleaños" },
  { id: "aniversario", nombre: "Aniversario" },
  { id: "negocios", nombre: "Comida de negocios" },
  { id: "familia", nombre: "Reunión familiar" },
];

/** Horarios de hoy cada media hora, de 13:00 a 22:30. */
const HORARIOS = Array.from({ length: 20 }, (_, i) =>
  minutos(13 * 60 + i * 30, INICIO_HOY),
);

/** El call center captura aquí las reservas de los restaurantes sin OpenTable. */
export function RegistrarCliente({
  abierto,
  onCerrar,
  unidadInicial,
}: {
  abierto: boolean;
  onCerrar: () => void;
  unidadInicial?: UnidadId;
}) {
  const { estado, registrarCliente, reloj } = useDemo();
  // Solo los restaurantes sin OpenTable de la sede elegida arriba del menú.
  const opciones = SIN_OPENTABLE.filter((u) => enAlcance(estado.sede, u));
  const inicial =
    unidadInicial && opciones.includes(unidadInicial)
      ? unidadInicial
      : (opciones[0] ?? SIN_OPENTABLE[0]);
  const [unidad, setUnidad] = useState<UnidadId>(inicial);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [personas, setPersonas] = useState(2);
  const proximos = HORARIOS.filter((h) => h > reloj);
  const [cuando, setCuando] = useState<number>(proximos[0] ?? HORARIOS.at(-1)!);
  const [ocasion, setOcasion] = useState<Ocasion>("ninguna");
  const [acepta, setAcepta] = useState(true);

  const digitos = telefono.replace(/\D/g, "");
  const listo = nombre.trim().length > 2 && digitos.length === 10;

  const guardar = () => {
    const c = registrarCliente({
      unidad,
      via: "llamada",
      nombre,
      telefono: digitos,
      personas,
      hora: cuando,
      ocasion,
      acepta,
    });
    toast.success(`Reserva de ${c.nombre.split(" ")[0]} registrada`, {
      description: `${nombreUnidad(unidad)}, hoy a las ${hora(cuando)}. Ya aparece en Clientes de hoy y en su perfil.`,
    });
    setNombre("");
    setTelefono("");
    setPersonas(2);
    setOcasion("ninguna");
    onCerrar();
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar reserva por teléfono</DialogTitle>
          <DialogDescription>
            Para los restaurantes sin OpenTable. El call center la captura aquí
            en menos de un minuto y el cliente queda con perfil propio.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
            Restaurante
            <select
              value={unidad}
              onChange={(e) => setUnidad(e.target.value as UnidadId)}
              className={campo}
            >
              {opciones.map((u) => (
                <option key={u} value={u}>
                  {nombreUnidad(u)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
            Nombre
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Nombre y apellido"
              autoComplete="off"
              className={campo}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Teléfono
            <input
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              inputMode="tel"
              placeholder="844 123 4567"
              className={campo}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Personas
            <input
              type="number"
              min={1}
              max={40}
              value={personas}
              onChange={(e) => setPersonas(Math.max(1, Number(e.target.value)))}
              className={campo}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Hora, hoy
            <select
              value={cuando}
              onChange={(e) => setCuando(Number(e.target.value))}
              className={campo}
            >
              {(proximos.length ? proximos : HORARIOS).map((h) => (
                <option key={h} value={h}>
                  {hora(h)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Ocasión
            <select
              value={ocasion}
              onChange={(e) => setOcasion(e.target.value as Ocasion)}
              className={campo}
            >
              {OCASIONES.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-start gap-2.5 rounded-xl border p-3 text-[13px] leading-snug sm:col-span-2">
            <input
              type="checkbox"
              checked={acepta}
              onChange={(e) => setAcepta(e.target.checked)}
              className="mt-0.5 accent-talavera"
            />
            <span>
              Se le leyó el aviso de privacidad y acepta recibir mensajes por
              WhatsApp
              <span className="block text-[12px] text-muted-foreground">
                Sin esto solo se le puede llamar; no entra a campañas.
              </span>
            </span>
          </label>
        </div>
        <NotaDemo>
          Quien llega sin reservar no pasa por aquí: deja sus datos con el QR de
          su mesa. Lo ves en Clientes › Registro.
        </NotaDemo>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button variant="talavera" disabled={!listo} onClick={guardar}>
            Registrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
