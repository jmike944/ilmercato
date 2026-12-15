"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Tag, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import type { Etiqueta } from "@/lib/data/tipos";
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

const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none placeholder:text-muted-foreground focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

export function ChipEtiqueta({
  nombre,
  onQuitar,
  className,
}: {
  nombre: string;
  onQuitar?: () => void;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full border bg-card px-2 text-[11.5px] whitespace-nowrap",
        className,
      )}
    >
      <Tag className="size-3 text-muted-foreground" aria-hidden />
      {nombre}
      {onQuitar && (
        <button
          type="button"
          onClick={onQuitar}
          aria-label={`Quitar la etiqueta ${nombre}`}
          className="-mr-0.5 grid size-4 place-items-center rounded-full hover:bg-muted"
        >
          <X className="size-3" aria-hidden />
        </button>
      )}
    </span>
  );
}

/** Poner o quitar una etiqueta a uno o varios clientes. */
export function DialogoEtiquetas({
  abierto,
  modo,
  clienteIds,
  onCerrar,
}: {
  abierto: boolean;
  modo: "poner" | "quitar";
  clienteIds: string[];
  onCerrar: () => void;
}) {
  const { estado, etiquetar } = useDemo();
  const [nueva, setNueva] = useState("");
  const ids = new Set(clienteIds);
  const tienen = (e: string) =>
    estado.clientes.filter((c) => ids.has(c.id) && c.etiquetas?.includes(e))
      .length;
  const uno = clienteIds.length === 1;
  const opciones = estado.etiquetas.filter((e) =>
    modo === "poner" ? !uno || tienen(e.nombre) === 0 : tienen(e.nombre) > 0,
  );
  const quien = uno ? "este cliente" : `${clienteIds.length} clientes`;

  const aplicar = (e: string) => {
    etiquetar(clienteIds, e, modo === "poner");
    toast.success(
      modo === "poner" ? `Etiqueta «${e}» puesta` : `Etiqueta «${e}» quitada`,
      { description: uno ? undefined : `A ${quien}.` },
    );
    setNueva("");
    onCerrar();
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {modo === "poner"
              ? `Etiquetar a ${quien}`
              : `Quitar una etiqueta a ${quien}`}
          </DialogTitle>
          <DialogDescription>
            {modo === "poner"
              ? "Elige una etiqueta o crea una nueva."
              : "Solo aparecen las etiquetas que tiene alguno de los seleccionados."}
          </DialogDescription>
        </DialogHeader>
        <ul className="-mx-2 flex max-h-72 flex-col overflow-y-auto">
          {opciones.map((e) => {
            const n = tienen(e.nombre);
            return (
              <li key={e.nombre}>
                <button
                  type="button"
                  onClick={() => aplicar(e.nombre)}
                  className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left outline-none hover:bg-muted focus-visible:bg-muted"
                >
                  <Tag
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px]">{e.nombre}</span>
                    {e.descripcion && (
                      <span className="block text-[12.5px] text-muted-foreground">
                        {e.descripcion}
                      </span>
                    )}
                  </span>
                  {!uno && n > 0 && (
                    <span className="num shrink-0 text-[12px] text-muted-foreground">
                      ya la tienen {n}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
          {opciones.length === 0 && (
            <li className="px-2 py-2 text-[13px] text-muted-foreground">
              {modo === "poner"
                ? "Ya tiene todas las etiquetas."
                : "Ninguno de los seleccionados tiene etiquetas."}
            </li>
          )}
        </ul>
        {modo === "poner" && (
          <form
            className="flex gap-2 border-t pt-4"
            onSubmit={(ev) => {
              ev.preventDefault();
              if (nueva.trim().length > 1) aplicar(nueva.trim());
            }}
          >
            <label className="sr-only" htmlFor="nueva-etiqueta">
              Nueva etiqueta
            </label>
            <input
              id="nueva-etiqueta"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
              placeholder="Nueva etiqueta"
              className={cn(campo, "flex-1")}
            />
            <Button
              type="submit"
              variant="outline"
              disabled={nueva.trim().length < 2}
            >
              <Plus />
              Crear y poner
            </Button>
          </form>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Las etiquetas de un cliente, bajo su nombre en el perfil. */
export function EtiquetasEnLinea({
  clienteId,
  etiquetas,
}: {
  clienteId: string;
  etiquetas: string[];
}) {
  const { etiquetar } = useDemo();
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {etiquetas.map((e) => (
        <ChipEtiqueta
          key={e}
          nombre={e}
          className="h-7 text-[12.5px]"
          onQuitar={() => {
            etiquetar([clienteId], e, false);
            toast.success(`Etiqueta «${e}» quitada`);
          }}
        />
      ))}
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="inline-flex h-7 items-center gap-1 rounded-full border border-dashed px-2.5 text-[12.5px] text-muted-foreground outline-none hover:border-solid hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <Plus className="size-3.5" aria-hidden />
        {etiquetas.length ? "Etiqueta" : "Agregar etiqueta"}
      </button>
      <DialogoEtiquetas
        abierto={abierto}
        modo="poner"
        clienteIds={[clienteId]}
        onCerrar={() => setAbierto(false)}
      />
    </div>
  );
}

/** Crear una etiqueta o cambiar su nombre y descripción. */
export function DialogoEtiqueta({
  abierto,
  editando,
  onCerrar,
}: {
  abierto: boolean;
  editando: Etiqueta | null;
  onCerrar: () => void;
}) {
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-md">
        {abierto && (
          <FormEtiqueta
            key={editando?.nombre ?? "nueva"}
            editando={editando}
            onCerrar={onCerrar}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function FormEtiqueta({
  editando,
  onCerrar,
}: {
  editando: Etiqueta | null;
  onCerrar: () => void;
}) {
  const { estado, crearEtiqueta, editarEtiqueta } = useDemo();
  const [nombre, setNombre] = useState(editando?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(editando?.descripcion ?? "");
  const limpio = nombre.trim();
  const repetida = estado.etiquetas.some(
    (e) =>
      e.nombre.toLowerCase() === limpio.toLowerCase() &&
      e.nombre !== editando?.nombre,
  );
  const valida = limpio.length >= 2 && !repetida;
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (!valida) return;
        if (editando) {
          editarEtiqueta(editando.nombre, limpio, descripcion);
          toast.success("Etiqueta guardada");
        } else {
          crearEtiqueta(limpio, descripcion);
          toast.success(`Etiqueta «${limpio}» creada`, {
            description:
              "Ya se puede poner desde la lista o el perfil de un cliente.",
          });
        }
        onCerrar();
      }}
    >
      <DialogHeader>
        <DialogTitle>
          {editando ? "Editar etiqueta" : "Nueva etiqueta"}
        </DialogTitle>
        <DialogDescription>
          {editando
            ? "Si cambias el nombre, se actualiza en todos los clientes que la tienen."
            : "Escribe para qué sirve, así todo el equipo la usa igual."}
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="etq-nombre" className="text-[13px]">
          Nombre
        </label>
        <input
          id="etq-nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Por ejemplo Sommelier"
          className={campo}
          autoFocus
        />
        {repetida && (
          <p className="text-[12.5px] text-destructive">
            Ya hay una etiqueta con ese nombre.
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="etq-desc" className="text-[13px]">
          Para qué sirve
        </label>
        <input
          id="etq-desc"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Por ejemplo, le gusta que le recomienden vino"
          className={campo}
        />
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>
          Cancelar
        </DialogClose>
        <Button type="submit" disabled={!valida}>
          {editando ? "Guardar" : "Crear etiqueta"}
        </Button>
      </DialogFooter>
    </form>
  );
}
