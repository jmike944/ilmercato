"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { mesLargo } from "@/lib/formato";
import type { Cliente, FechaDelAnio } from "@/lib/data/tipos";
import { Panel, PanelHeader, Vacio } from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import Cargando from "@/app/(app)/loading";

export const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

export function Campo({
  etiqueta,
  ayuda,
  className,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5 text-[13px]", className)}>
      {etiqueta}
      {children}
      {ayuda && (
        <span className="text-[12px] text-muted-foreground">{ayuda}</span>
      )}
    </label>
  );
}

export function EditarClienteVista({ id }: { id: string }) {
  // Los cambios viven en el navegador: hay que leerlos antes de llenar el formulario.
  const { todo: estado, listo } = useDemo();
  if (!listo) return <Cargando />;
  const c = estado.clientes.find((x) => x.id === id);
  if (!c)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos este cliente"
          accion={
            <Link href="/clientes" className="text-[13px] underline">
              Ver todos los clientes
            </Link>
          }
        />
      </div>
    );
  return <Formulario c={c} />;
}

type Texto = Record<
  | "nombre"
  | "telefono"
  | "correo"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "colonia"
  | "ciudad"
  | "ocupacion"
  | "mesa"
  | "bebida"
  | "alergias"
  | "notas",
  string
>;

const fechaVacia = { dia: "", mes: "", anio: "" };
const aTexto = (f?: FechaDelAnio) =>
  f
    ? {
        dia: String(f.dia),
        mes: String(f.mes),
        anio: f.anio ? String(f.anio) : "",
      }
    : fechaVacia;
const aFecha = (f: typeof fechaVacia): FechaDelAnio | undefined =>
  f.dia && f.mes
    ? {
        dia: Number(f.dia),
        mes: Number(f.mes),
        ...(f.anio ? { anio: Number(f.anio) } : {}),
      }
    : undefined;
const limpio = (s: string) => s.trim() || undefined;
const conArroba = (s: string) => {
  const t = s.trim().replace(/^@+/, "");
  return t ? `@${t}` : undefined;
};

function Formulario({ c }: { c: Cliente }) {
  const router = useRouter();
  const { actualizarCliente } = useDemo();
  const [t, setT] = useState<Texto>({
    nombre: c.nombre,
    telefono: c.telefono,
    correo: c.correo ?? "",
    instagram: c.instagram ?? "",
    facebook: c.facebook ?? "",
    tiktok: c.tiktok ?? "",
    colonia: c.colonia ?? "",
    ciudad: c.ciudad ?? "",
    ocupacion: c.ocupacion ?? "",
    mesa: c.preferencias?.mesa ?? "",
    bebida: c.preferencias?.bebida ?? "",
    alergias: c.preferencias?.alergias ?? "",
    notas: c.notas ?? "",
  });
  const [cumple, setCumple] = useState(aTexto(c.cumpleanos));
  const [aniv, setAniv] = useState(aTexto(c.aniversario));
  const campoDe = (k: keyof Texto) => ({
    value: t[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setT((x) => ({ ...x, [k]: e.target.value })),
  });

  const digitos = t.telefono.replace(/\D/g, "");
  const correoMal =
    t.correo.trim() !== "" && !/^\S+@\S+\.\S+$/.test(t.correo.trim());
  const errores = [
    !t.nombre.trim() && "Escribe el nombre.",
    // Quien se registró solo con su nombre puede seguir sin teléfono.
    digitos.length !== 10 &&
      !(digitos.length === 0 && !c.telefono) &&
      "El teléfono lleva 10 dígitos.",
    correoMal && "Revisa el correo: le falta la @ o el dominio.",
  ].filter(Boolean) as string[];

  const guardar = () => {
    const preferencias = {
      mesa: limpio(t.mesa),
      bebida: limpio(t.bebida),
      alergias: limpio(t.alergias),
    };
    actualizarCliente(c.id, {
      nombre: t.nombre.trim(),
      telefono: digitos,
      correo: limpio(t.correo),
      instagram: conArroba(t.instagram),
      facebook: limpio(t.facebook),
      tiktok: conArroba(t.tiktok),
      cumpleanos: aFecha(cumple),
      aniversario: aFecha(aniv),
      colonia: limpio(t.colonia),
      ciudad: limpio(t.ciudad),
      ocupacion: limpio(t.ocupacion),
      preferencias: Object.values(preferencias).some(Boolean)
        ? preferencias
        : undefined,
      notas: limpio(t.notas),
    });
    toast.success("Datos guardados", { description: t.nombre.trim() });
    router.push(`/clientes/${c.id}`);
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver={`/clientes/${c.id}`}
        migas={[
          { nombre: "Clientes", href: "/clientes" },
          { nombre: c.nombre, href: `/clientes/${c.id}` },
          { nombre: "Editar datos" },
        ]}
        titulo="Editar datos"
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader title="Contacto" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Campo etiqueta="Nombre completo" className="sm:col-span-2">
                <input {...campoDe("nombre")} className={campo} />
              </Campo>
              <Campo etiqueta="Teléfono" ayuda="10 dígitos, con lada.">
                <input
                  {...campoDe("telefono")}
                  inputMode="tel"
                  className={cn(campo, "num")}
                />
              </Campo>
              <Campo etiqueta="Correo">
                <input
                  {...campoDe("correo")}
                  type="email"
                  placeholder="nombre@correo.com"
                  className={campo}
                />
              </Campo>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Redes sociales" />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Campo etiqueta="Instagram">
                <input
                  {...campoDe("instagram")}
                  placeholder="@usuario"
                  className={campo}
                />
              </Campo>
              <Campo etiqueta="Facebook">
                <input
                  {...campoDe("facebook")}
                  placeholder="usuario"
                  className={campo}
                />
              </Campo>
              <Campo etiqueta="TikTok">
                <input
                  {...campoDe("tiktok")}
                  placeholder="@usuario"
                  className={campo}
                />
              </Campo>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Fechas que celebra" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <EntradaFecha
                titulo="Cumpleaños"
                valor={cumple}
                onChange={setCumple}
                ayudaAnio="Año en que nació, si lo sabes."
              />
              <EntradaFecha
                titulo="Aniversario"
                valor={aniv}
                onChange={setAniv}
                ayudaAnio="Año de la boda, si lo sabes."
              />
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Dónde vive y a qué se dedica" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Campo etiqueta="Colonia">
                <input {...campoDe("colonia")} className={campo} />
              </Campo>
              <Campo etiqueta="Ciudad">
                <input
                  {...campoDe("ciudad")}
                  placeholder="Saltillo"
                  className={campo}
                />
              </Campo>
              <Campo
                etiqueta="A qué se dedica o dónde trabaja"
                className="sm:col-span-2"
              >
                <input {...campoDe("ocupacion")} className={campo} />
              </Campo>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Lo que prefiere en el restaurante" />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Campo etiqueta="Mesa">
                <input
                  {...campoDe("mesa")}
                  placeholder="Terraza"
                  className={campo}
                />
              </Campo>
              <Campo etiqueta="Bebida">
                <input {...campoDe("bebida")} className={campo} />
              </Campo>
              <Campo etiqueta="Alergias o dieta" ayuda="Se avisa a cocina.">
                <input {...campoDe("alergias")} className={campo} />
              </Campo>
              <Campo etiqueta="Notas" className="sm:col-span-3">
                <textarea
                  {...campoDe("notas")}
                  rows={3}
                  className={cn(campo, "h-auto resize-none py-2.5")}
                />
              </Campo>
            </div>
          </Panel>
        </div>

        <Panel className="xl:sticky xl:top-3">
          <PanelHeader title="Guardar" />
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Solo se guarda lo que el cliente te compartió. Los permisos para
            mandarle mensajes no se cambian aquí: los da el cliente.
          </p>
          {errores.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1 text-[13px] text-chile">
              {errores.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <Button
              variant="talavera"
              size="lg"
              disabled={errores.length > 0}
              onClick={guardar}
            >
              Guardar datos
            </Button>
            <Button
              variant="outline"
              size="lg"
              render={<Link href={`/clientes/${c.id}`} />}
              nativeButton={false}
            >
              Cancelar
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function EntradaFecha({
  titulo,
  valor,
  onChange,
  ayudaAnio,
}: {
  titulo: string;
  valor: typeof fechaVacia;
  onChange: (v: typeof fechaVacia) => void;
  ayudaAnio: string;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-[13px]">{titulo}</legend>
      <div className="grid grid-cols-[80px_minmax(0,1fr)_90px] gap-2">
        <select
          aria-label={`Día de ${titulo.toLowerCase()}`}
          value={valor.dia}
          onChange={(e) => onChange({ ...valor, dia: e.target.value })}
          className={campo}
        >
          <option value="">Día</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
        <select
          aria-label={`Mes de ${titulo.toLowerCase()}`}
          value={valor.mes}
          onChange={(e) => onChange({ ...valor, mes: e.target.value })}
          className={campo}
        >
          <option value="">Mes</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={i}>
              {mesLargo(i)}
            </option>
          ))}
        </select>
        <input
          aria-label={`Año de ${titulo.toLowerCase()}`}
          value={valor.anio}
          onChange={(e) =>
            onChange({
              ...valor,
              anio: e.target.value.replace(/\D/g, "").slice(0, 4),
            })
          }
          inputMode="numeric"
          placeholder="Año"
          className={cn(campo, "num")}
        />
      </div>
      <span className="text-[12px] text-muted-foreground">{ayudaAnio}</span>
      {(valor.dia || valor.mes) && (
        <button
          type="button"
          onClick={() => onChange(fechaVacia)}
          className="w-fit text-[12px] text-talavera-ink hover:underline"
        >
          Quitar fecha
        </button>
      )}
    </fieldset>
  );
}
