"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { MoreHorizontal, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useDemo } from "@/lib/store";
import { numero, plural } from "@/lib/formato";
import type { Etiqueta } from "@/lib/data/tipos";
import { Panel, Vacio } from "@/components/kit";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EncabezadoClientes } from "./encabezado";
import { DialogoEtiqueta } from "./etiquetas";

export function EtiquetasVista() {
  const { estado, borrarEtiqueta } = useDemo();
  const [editando, setEditando] = useState<Etiqueta | null>(null);
  const [creando, setCreando] = useState(false);
  const [borrando, setBorrando] = useState<Etiqueta | null>(null);

  const filas = useMemo(
    () =>
      estado.etiquetas
        .map((e) => {
          const con = estado.clientes.filter((c) =>
            c.etiquetas?.includes(e.nombre),
          );
          return {
            e,
            total: con.length,
            whatsapp: con.filter((c) => c.consentimiento.whatsapp).length,
          };
        })
        .sort((a, b) => b.total - a.total),
    [estado.etiquetas, estado.clientes],
  );
  const cuantosBorrando = borrando
    ? (filas.find((f) => f.e.nombre === borrando.nombre)?.total ?? 0)
    : 0;

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoClientes
        actual="/clientes/etiquetas"
        acciones={
          <Button onClick={() => setCreando(true)}>
            <Plus />
            Nueva etiqueta
          </Button>
        }
      />

      {filas.length === 0 ? (
        <Vacio
          titulo="Todavía no hay etiquetas"
          accion={
            <Button onClick={() => setCreando(true)}>Crear la primera</Button>
          }
        >
          Sirven para agrupar clientes, por ejemplo quienes vienen con niños o
          quienes tienen alguna alergia.
        </Vacio>
      ) : (
        <Panel className="px-0 py-2 sm:px-0 sm:py-2">
          <table className="w-full text-left text-[13.5px]">
            <thead className="text-[12px] text-muted-foreground">
              <tr className="border-b">
                <th className="py-3 pr-3 pl-5 font-normal sm:pl-6">Etiqueta</th>
                <th className="hidden px-3 py-3 font-normal md:table-cell">
                  Para qué sirve
                </th>
                <th className="px-3 py-3 text-right font-normal">Clientes</th>
                <th className="hidden px-3 py-3 text-right font-normal sm:table-cell">
                  Aceptan WhatsApp
                </th>
                <th className="py-3 pr-5 pl-3 font-normal sm:pr-6">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filas.map(({ e, total, whatsapp }) => (
                <tr key={e.nombre} className="border-b last:border-0">
                  <td className="py-3.5 pr-3 pl-5 sm:pl-6">
                    <Link
                      href={`/clientes?etiqueta=${encodeURIComponent(e.nombre)}`}
                      className="inline-flex items-center gap-2 text-[14px] hover:underline"
                    >
                      <Tag
                        className="size-4 text-muted-foreground"
                        aria-hidden
                      />
                      {e.nombre}
                    </Link>
                  </td>
                  <td className="hidden max-w-md px-3 py-3.5 text-muted-foreground md:table-cell">
                    {e.descripcion || "Sin descripción"}
                  </td>
                  <td className="num px-3 py-3.5 text-right text-[15px]">
                    {numero(total)}
                  </td>
                  <td className="num hidden px-3 py-3.5 text-right text-muted-foreground sm:table-cell">
                    {numero(whatsapp)}
                  </td>
                  <td className="py-3.5 pr-5 pl-3 sm:pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        render={
                          <Link
                            href={`/clientes?etiqueta=${encodeURIComponent(e.nombre)}`}
                          />
                        }
                        nativeButton={false}
                      >
                        Ver clientes
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Más acciones para ${e.nombre}`}
                            />
                          }
                        >
                          <MoreHorizontal />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem onClick={() => setEditando(e)}>
                            <Pencil />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setBorrando(e)}
                          >
                            <Trash2 />
                            Borrar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      <DialogoEtiqueta
        abierto={creando || editando != null}
        editando={editando}
        onCerrar={() => (setCreando(false), setEditando(null))}
      />

      <Dialog
        open={borrando != null}
        onOpenChange={(o) => !o && setBorrando(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Borrar la etiqueta «{borrando?.nombre}»</DialogTitle>
            <DialogDescription>
              {cuantosBorrando
                ? `Se quita de ${plural(cuantosBorrando, "cliente", "clientes")}. Los clientes no se borran.`
                : "Ningún cliente la tiene."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (!borrando) return;
                borrarEtiqueta(borrando.nombre);
                toast.success(`Etiqueta «${borrando.nombre}» borrada`);
                setBorrando(null);
              }}
            >
              Borrar etiqueta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
