"use client";

import Link from "next/link";
import { toast } from "sonner";
import {
  AtSign,
  Building2,
  Copy,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
} from "lucide-react";
import { telefono } from "@/lib/formato";
import type { Empresa } from "@/lib/data/tipos";
import { Panel, PanelHeader } from "@/components/kit";

function copiar(texto: string, que: string) {
  navigator.clipboard?.writeText(texto).catch(() => {});
  toast.success(`${que} copiado`);
}

function Fila({
  icono,
  etiqueta,
  valor,
  copiable,
}: {
  icono: React.ReactNode;
  etiqueta: string;
  valor?: string;
  copiable?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span className="mt-0.5 text-muted-foreground [&_svg]:size-4" aria-hidden>
        {icono}
      </span>
      <dt className="w-24 shrink-0 text-[12.5px] text-muted-foreground">
        {etiqueta}
      </dt>
      <dd
        className={
          valor ? "min-w-0 flex-1 break-words" : "flex-1 text-muted-foreground"
        }
      >
        {valor ?? "Sin dato"}
      </dd>
      {valor && copiable && (
        <button
          type="button"
          onClick={() => copiar(valor, etiqueta)}
          className="text-muted-foreground hover:text-foreground"
          aria-label={`Copiar ${etiqueta.toLowerCase()}`}
        >
          <Copy className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/** Datos de contacto, redes y facturación de una empresa. */
export function DatosEmpresa({ e }: { e: Empresa }) {
  const editar = (
    <Link
      href={`/clientes/empresas/${e.id}/editar`}
      className="flex items-center gap-1.5 text-[13px] text-talavera-ink hover:underline"
    >
      <Pencil className="size-3.5" aria-hidden />
      Editar
    </Link>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel>
        <PanelHeader title="Datos de la empresa" right={editar} />
        <dl className="mt-3 flex flex-col divide-y text-[13.5px]">
          <Fila
            icono={<Phone />}
            etiqueta="Teléfono"
            valor={e.telefono ? telefono(e.telefono) : undefined}
            copiable
          />
          <Fila icono={<Mail />} etiqueta="Correo" valor={e.correo} copiable />
          <Fila icono={<Globe />} etiqueta="Sitio web" valor={e.sitioWeb} />
          <Fila icono={<MapPin />} etiqueta="Dirección" valor={e.direccion} />
          <Fila icono={<AtSign />} etiqueta="Instagram" valor={e.instagram} />
          <Fila icono={<AtSign />} etiqueta="Facebook" valor={e.facebook} />
          <Fila icono={<AtSign />} etiqueta="LinkedIn" valor={e.linkedin} />
        </dl>
      </Panel>

      <Panel>
        <PanelHeader title="Facturación" right={editar} />
        <dl className="mt-3 flex flex-col divide-y text-[13.5px]">
          <Fila
            icono={<Building2 />}
            etiqueta="Razón social"
            valor={e.razonSocial}
            copiable
          />
          <Fila icono={<Building2 />} etiqueta="RFC" valor={e.rfc} copiable />
          <Fila
            icono={<Building2 />}
            etiqueta="Fundada en"
            valor={e.fundacion ? String(e.fundacion) : undefined}
          />
        </dl>
        <p className="mt-4 text-[12.5px] text-muted-foreground">Notas</p>
        <p className="mt-1 text-[13.5px] leading-relaxed">
          {e.notas ?? (
            <span className="text-muted-foreground">
              Sin notas. Anota cómo pagan, quién autoriza o qué piden siempre.
            </span>
          )}
        </p>
      </Panel>
    </div>
  );
}

/** Otras personas de la empresa además de quien organiza los eventos. */
export function OtrosContactos({ e }: { e: Empresa }) {
  const otros = e.otrosContactos ?? [];
  if (!otros.length)
    return (
      <p className="mt-3 text-[12.5px] text-muted-foreground">
        Sin otros contactos.{" "}
        <Link
          href={`/clientes/empresas/${e.id}/editar`}
          className="text-talavera-ink hover:underline"
        >
          Agregar uno
        </Link>
      </p>
    );
  return (
    <div className="mt-4">
      <p className="text-[12.5px] text-muted-foreground">También con</p>
      <ul className="mt-2 flex flex-col gap-2">
        {otros.map((o) => (
          <li
            key={o.nombre}
            className="rounded-xl border bg-tile px-3 py-2.5 text-[13px]"
          >
            <p>{o.nombre}</p>
            <p className="text-[12.5px] text-muted-foreground">
              {[o.puesto, o.telefono && telefono(o.telefono), o.correo]
                .filter(Boolean)
                .join(", ")}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
