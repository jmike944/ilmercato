"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Mail, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { todasLasListas, type Lista, type Miembro } from "@/lib/listas";
import { Panel, PildorasEnlace } from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";

export type SeccionCampanas =
  | "/campanas"
  | "/campanas/plantillas"
  | "/campanas/borradores"
  | "/campanas/enviadas"
  | "/campanas/meta";

export function EncabezadoCampanas({ actual }: { actual: SeccionCampanas }) {
  const { estado } = useDemo();
  return (
    <PageHeader
      migas={[{ nombre: "Marketing" }, { nombre: "Campañas" }]}
      titulo="Campañas"
      insignia={
        <InsigniaTitulo tono="contorno">
          En la demo no sale ningún mensaje
        </InsigniaTitulo>
      }
      pestanas={
        <PildorasEnlace
          etiqueta="Secciones de campañas"
          actual={actual}
          opciones={[
            { href: "/campanas", nombre: "Listas" },
            {
              href: "/campanas/plantillas",
              nombre: "Plantillas",
              cuenta: estado.plantillas.length,
            },
            {
              href: "/campanas/borradores",
              nombre: "Borradores",
              cuenta: estado.borradores.length,
            },
            {
              href: "/campanas/enviadas",
              nombre: "Enviadas",
              // Mensajes y anuncios de Facebook e Instagram
              cuenta: estado.campanas.length + estado.meta.anuncios.length,
            },
            { href: "/campanas/meta", nombre: "Meta" },
          ]}
        />
      }
      acciones={<BotonNuevaCampana />}
    />
  );
}

export function BotonNuevaCampana({ lista }: { lista?: string }) {
  return (
    <Button
      render={
        <Link
          href={lista ? `/campanas/nueva?lista=${lista}` : "/campanas/nueva"}
        />
      }
      nativeButton={false}
    >
      <Plus />
      {lista ? "Crear campaña con esta lista" : "Nueva campaña"}
    </Button>
  );
}

/** Todas las listas con sus miembros de hoy. */
export function useListas() {
  const { estado, resumenes } = useDemo();
  return useMemo(
    () =>
      todasLasListas(estado).map((lista) => ({
        lista,
        miembros: lista.miembros(estado, resumenes),
      })),
    [estado, resumenes],
  );
}

export type ListaConMiembros = { lista: Lista; miembros: Miembro[] };

/** La plantilla tal como se escribió, con las variables marcadas. */
export function TextoConVariables({ texto }: { texto: string }) {
  const partes = texto.split(/(\{\w+\})/g);
  return (
    <>
      {partes.map((p, i) =>
        /^\{\w+\}$/.test(p) ? (
          <span
            key={i}
            className="rounded-md bg-talavera-soft px-1 text-talavera-ink"
          >
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** Cómo se ve el mensaje en el teléfono o en el correo de quien lo recibe. */
export function VistaPrevia({
  canal,
  asunto,
  texto,
}: {
  canal: "whatsapp" | "correo";
  asunto?: string;
  texto: string;
}) {
  if (canal === "whatsapp")
    return (
      <div className="rounded-2xl bg-[#e7f6e9] p-4 dark:bg-[#12261a]">
        <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[14px] leading-snug whitespace-pre-line text-[#15171c] dark:bg-[#1f3a2a] dark:text-[#f2f2ef]">
          {texto}
          <span className="mt-1 block text-right text-[11px] opacity-60">
            Il Mercato
          </span>
        </div>
      </div>
    );
  return (
    <div className="rounded-xl border bg-tile p-4 text-[13.5px] leading-relaxed">
      <p className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
        <Mail className="size-3.5" aria-hidden />
        De: Il Mercato
      </p>
      {asunto && <p className="mt-1.5 text-[14px]">{asunto}</p>}
      <p className="mt-2 whitespace-pre-line">{texto}</p>
    </div>
  );
}

/** Un paso de Nueva campaña, con su número. */
export function Paso({
  n,
  titulo,
  apagado,
  children,
}: {
  n: number;
  titulo: string;
  apagado?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Panel
      className={cn(apagado && "pointer-events-none opacity-50")}
      aria-disabled={apagado || undefined}
    >
      <h2 className="flex items-center gap-2.5 text-[15px]">
        <span
          aria-hidden
          className={cn(
            "num flex size-6 items-center justify-center rounded-full border text-[12px]",
            !apagado && "border-talavera bg-talavera text-white",
          )}
        >
          {n}
        </span>
        {titulo}
      </h2>
      <div className="mt-4">{children}</div>
    </Panel>
  );
}
