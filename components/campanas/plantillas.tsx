"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Mail, MessageCircle, Plus } from "lucide-react";
import { useDemo } from "@/lib/store";
import { hace, plural } from "@/lib/formato";
import {
  ESTADO_META,
  PARA,
  colorMarca,
  nombreMarca,
  usosDe,
} from "@/lib/plantillas";
import type {
  Plantilla,
  PlantillaCorreo,
  PlantillaWhatsApp,
} from "@/lib/data/tipos";
import {
  Nota,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  Vacio,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { EncabezadoCampanas, TextoConVariables } from "./comun";

type Filtro = "todas" | "correo" | "whatsapp";

export function PlantillasVista({ canal }: { canal?: string }) {
  const { estado } = useDemo();
  const [filtro, setFiltro] = useState<Filtro>(
    canal === "correo" || canal === "whatsapp" ? canal : "todas",
  );
  // El filtro queda en la URL para volver al mismo lugar.
  useEffect(() => {
    window.history.replaceState(
      null,
      "",
      filtro === "todas"
        ? "/campanas/plantillas"
        : `/campanas/plantillas?canal=${filtro}`,
    );
  }, [filtro]);

  const orden = (a: Plantilla, b: Plantilla) => b.actualizada - a.actualizada;
  const correos = estado.plantillas
    .filter((p): p is PlantillaCorreo => p.canal === "correo")
    .sort(orden);
  const whatsapp = estado.plantillas
    .filter((p): p is PlantillaWhatsApp => p.canal === "whatsapp")
    .sort(orden);

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCampanas actual="/campanas/plantillas" />

      <Pildoras
        etiqueta="Canal de las plantillas"
        valor={filtro}
        onChange={setFiltro}
        opciones={[
          { id: "todas", nombre: "Todas", cuenta: estado.plantillas.length },
          { id: "correo", nombre: "Correo", cuenta: correos.length },
          { id: "whatsapp", nombre: "WhatsApp", cuenta: whatsapp.length },
        ]}
      />

      {filtro !== "whatsapp" && (
        <Panel className="p-0 sm:p-0">
          <div className="px-5 pt-5 sm:px-6">
            <PanelHeader
              title="Correo"
              count={correos.length}
              right={<NuevaPlantilla canal="correo" />}
            />
            <p className="mt-1.5 max-w-[70ch] text-[13px] leading-relaxed text-muted-foreground">
              Diseño con la marca del grupo o de un restaurante, asunto, texto
              de vista previa y botón. Al crear la campaña puedes ajustar el
              asunto y el texto.
            </p>
          </div>
          {correos.length ? (
            <ul className="mt-3">
              {correos.map((p) => (
                <Fila key={p.id} p={p} />
              ))}
            </ul>
          ) : (
            <div className="px-5 pb-5 sm:px-6">
              <Vacio titulo="Sin plantillas de correo" />
            </div>
          )}
        </Panel>
      )}

      {filtro !== "correo" && (
        <Panel className="p-0 sm:p-0">
          <div className="px-5 pt-5 sm:px-6">
            <PanelHeader
              title="WhatsApp"
              count={whatsapp.length}
              right={<NuevaPlantilla canal="whatsapp" />}
            />
            <Nota className="mt-3">
              WhatsApp solo deja escribirle primero a un cliente con una
              plantilla aprobada por Meta. Cada cambio al texto vuelve a pasar
              por revisión, que tarda de unos minutos a 24 horas.
            </Nota>
          </div>
          {whatsapp.length ? (
            <ul className="mt-3">
              {whatsapp.map((p) => (
                <Fila key={p.id} p={p} />
              ))}
            </ul>
          ) : (
            <div className="px-5 pb-5 sm:px-6">
              <Vacio titulo="Sin plantillas de WhatsApp" />
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}

function NuevaPlantilla({ canal }: { canal: Plantilla["canal"] }) {
  return (
    <Button
      variant="outline"
      size="sm"
      render={<Link href={`/campanas/plantillas/nueva?canal=${canal}`} />}
      nativeButton={false}
    >
      <Plus />
      Nueva de {canal === "correo" ? "correo" : "WhatsApp"}
    </Button>
  );
}

function Fila({ p }: { p: Plantilla }) {
  const { estado } = useDemo();
  const usos = usosDe(estado, p.id);
  const textoUsos =
    usos.enviadas || usos.borradores
      ? [
          usos.enviadas && plural(usos.enviadas, "campaña", "campañas"),
          usos.borradores && plural(usos.borradores, "borrador", "borradores"),
        ]
          .filter(Boolean)
          .join(" y ")
      : "Sin usar";
  return (
    <li className="border-t">
      <Link
        href={`/campanas/plantillas/${p.id}`}
        className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:grid-cols-[44px_minmax(0,1fr)_170px_130px_16px]"
      >
        <Miniatura p={p} />
        <span className="min-w-0">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-[14.5px]">{p.nombre}</span>
            <span className="text-[12px] text-muted-foreground">
              {PARA[p.para]}
              {p.canal === "whatsapp" &&
                `, ${p.categoria === "marketing" ? "marketing" : "utilidad"}`}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">
            <TextoConVariables
              texto={p.canal === "correo" ? p.asunto : p.cuerpo}
            />
          </span>
          {p.canal === "whatsapp" && p.estado === "rechazada" && (
            <span className="mt-1 block text-[12.5px] leading-snug text-chile">
              {p.motivoRechazo}
            </span>
          )}
        </span>
        <span className="justify-self-end lg:justify-self-start">
          {p.canal === "whatsapp" ? (
            <Pill tono={ESTADO_META[p.estado].tono} punto>
              {ESTADO_META[p.estado].nombre}
            </Pill>
          ) : (
            <span className="text-[12.5px] text-muted-foreground">
              Firma {nombreMarca(p.marca)}
            </span>
          )}
        </span>
        <span className="col-start-2 text-[12px] text-muted-foreground lg:col-start-auto">
          {textoUsos}
          <span className="block">Editada {hace(p.actualizada)}</span>
        </span>
        <ChevronRight
          className="hidden size-4 text-muted-foreground lg:block"
          aria-hidden
        />
      </Link>
    </li>
  );
}

/** Un dibujo chico del canal: banda de la marca o burbuja de WhatsApp. */
function Miniatura({ p }: { p: Plantilla }) {
  if (p.canal === "correo")
    return (
      <span
        aria-hidden
        className="flex h-11 w-11 flex-col overflow-hidden rounded-lg border bg-white"
      >
        <span className="h-3" style={{ background: colorMarca(p.marca) }} />
        <span className="mx-1.5 mt-1.5 h-1 rounded-full bg-[#d9d9d3]" />
        <span className="mx-1.5 mt-1 h-1 w-5 rounded-full bg-[#e6e6e1]" />
        <Mail className="mx-auto mt-auto mb-1 size-3 text-[#9a9da4]" />
      </span>
    );
  return (
    <span
      aria-hidden
      className="grid h-11 w-11 place-items-center rounded-lg border bg-[#efeae2] dark:bg-[#0b141a]"
    >
      <MessageCircle className="size-4.5 text-[#25a35a]" />
    </span>
  );
}
