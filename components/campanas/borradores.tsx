"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaCorto, numero } from "@/lib/formato";
import { TIPOS_LISTA, listaPorId } from "@/lib/listas";
import { Panel, Pill, Vacio } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { EncabezadoCampanas, TextoConVariables } from "./comun";

export function BorradoresVista() {
  const { estado, borrarBorrador } = useDemo();
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCampanas actual="/campanas/borradores" />

      {estado.borradores.length === 0 ? (
        <Panel>
          <Vacio
            titulo="Todavía no hay borradores"
            accion={
              <Link
                href="/campanas"
                className="text-[13px] text-talavera-ink hover:underline"
              >
                Elegir una lista
              </Link>
            }
          >
            Elige una lista, escribe el mensaje y guárdalo. Los de WhatsApp se
            quedan aquí hasta que exista la cuenta de WhatsApp Business.
          </Vacio>
        </Panel>
      ) : (
        <div className="flex flex-col gap-3">
          {estado.borradores.map((b) => {
            const lista = listaPorId(b.segmento, estado);
            return (
              <Panel key={b.id} className="p-5 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px]">
                      {b.nombre ?? lista?.nombre ?? "Campaña"}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                      {b.clienteIds
                        ? lista
                          ? `${numero(b.clienteIds.length)} clientes de «${lista.nombre}»`
                          : `${numero(b.clienteIds.length)} clientes elegidos en Clientes`
                        : lista
                          ? `Lista «${lista.nombre}», ${TIPOS_LISTA[lista.tipo].nombre.toLowerCase()}`
                          : "La lista ya no existe"}
                      . Guardado el {diaCorto(b.creado)}.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <Pill tono="contorno">
                      {b.canal === "whatsapp" ? "WhatsApp" : "Correo"}
                    </Pill>
                    <Pill tono="talavera">Llega a {numero(b.alcance)}</Pill>
                  </div>
                </div>
                <p className="mt-3 max-w-[80ch] text-[13.5px] leading-relaxed text-muted-foreground">
                  <TextoConVariables texto={b.mensaje} />
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant={b.canal === "correo" ? "talavera" : "outline"}
                    render={<Link href={`/campanas/nueva?borrador=${b.id}`} />}
                    nativeButton={false}
                  >
                    {b.canal === "correo" ? "Revisar y enviar" : "Abrir"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      borrarBorrador(b.id);
                      toast.success("Borrador borrado");
                    }}
                  >
                    <Trash2 />
                    Borrar
                  </Button>
                  {b.canal === "whatsapp" && (
                    <span className="text-[12px] text-muted-foreground">
                      Se programa cuando exista la cuenta de WhatsApp Business
                    </span>
                  )}
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
