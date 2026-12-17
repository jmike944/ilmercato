"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import type { ContactoEmpresa, Empresa } from "@/lib/data/tipos";
import { Panel, PanelHeader, Vacio } from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import Cargando from "@/app/(app)/loading";
import { Campo, campo } from "./editar-cliente";

export function EditarEmpresaVista({ id }: { id: string }) {
  const { todo: estado, listo } = useDemo();
  if (!listo) return <Cargando />;
  const e = estado.empresas.find((x) => x.id === id);
  if (!e)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos esta empresa"
          accion={
            <Link href="/clientes/empresas" className="text-[13px] underline">
              Ver todas las empresas
            </Link>
          }
        />
      </div>
    );
  return <Formulario e={e} />;
}

const CAMPOS = [
  "nombre",
  "giro",
  "empleados",
  "puesto",
  "telefono",
  "correo",
  "sitioWeb",
  "direccion",
  "instagram",
  "facebook",
  "linkedin",
  "razonSocial",
  "rfc",
  "fundacion",
  "notas",
] as const;
type Texto = Record<(typeof CAMPOS)[number], string>;

const limpio = (s: string) => s.trim() || undefined;

function Formulario({ e }: { e: Empresa }) {
  const router = useRouter();
  const { todo: estado, actualizarEmpresa } = useDemo();
  const contacto = estado.clientes.find((c) => c.id === e.contactoId);
  const [t, setT] = useState<Texto>(
    Object.fromEntries(
      CAMPOS.map((k) => [k, e[k] != null ? String(e[k]) : ""]),
    ) as Texto,
  );
  const [otros, setOtros] = useState<ContactoEmpresa[]>(e.otrosContactos ?? []);
  const campoDe = (k: keyof Texto) => ({
    value: t[k],
    onChange: (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setT((x) => ({ ...x, [k]: ev.target.value })),
  });

  const tel = t.telefono.replace(/\D/g, "");
  const rfc = t.rfc.trim().toUpperCase();
  const errores = [
    !t.nombre.trim() && "Escribe el nombre de la empresa.",
    tel && tel.length !== 10 && "El teléfono lleva 10 dígitos.",
    rfc &&
      !/^[A-ZÑ&]{3,4}\d{6}[A-Z\d]{3}$/.test(rfc) &&
      "El RFC de una empresa lleva 12 caracteres: 3 letras, 6 números de la fecha y 3 de homoclave.",
    otros.some((o) => !o.nombre.trim()) &&
      "A uno de los otros contactos le falta el nombre.",
  ].filter(Boolean) as string[];

  const guardar = () => {
    actualizarEmpresa(e.id, {
      nombre: t.nombre.trim(),
      giro: t.giro.trim() || e.giro,
      empleados: Math.max(1, Number(t.empleados) || e.empleados),
      puesto: t.puesto.trim() || e.puesto,
      telefono: tel || undefined,
      correo: limpio(t.correo),
      sitioWeb: limpio(t.sitioWeb),
      direccion: limpio(t.direccion),
      instagram: limpio(t.instagram),
      facebook: limpio(t.facebook),
      linkedin: limpio(t.linkedin),
      razonSocial: limpio(t.razonSocial),
      rfc: rfc || undefined,
      fundacion: Number(t.fundacion) || undefined,
      notas: limpio(t.notas),
      otrosContactos: otros.map((o) => ({
        nombre: o.nombre.trim(),
        puesto: o.puesto.trim(),
        telefono: o.telefono?.replace(/\D/g, "") || undefined,
        correo: o.correo?.trim() || undefined,
      })),
    });
    toast.success("Datos guardados", { description: t.nombre.trim() });
    router.push(`/clientes/empresas/${e.id}`);
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver={`/clientes/empresas/${e.id}`}
        migas={[
          { nombre: "Clientes", href: "/clientes" },
          { nombre: "Empresas", href: "/clientes/empresas" },
          { nombre: e.nombre, href: `/clientes/empresas/${e.id}` },
          { nombre: "Editar datos" },
        ]}
        titulo="Editar datos de la empresa"
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader title="La empresa" />
            <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_110px]">
              <Campo etiqueta="Nombre">
                <input {...campoDe("nombre")} className={campo} />
              </Campo>
              <Campo etiqueta="Giro">
                <input {...campoDe("giro")} className={campo} />
              </Campo>
              <Campo etiqueta="Empleados">
                <input
                  {...campoDe("empleados")}
                  inputMode="numeric"
                  className={cn(campo, "num")}
                />
              </Campo>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Contacto y redes" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Campo etiqueta="Teléfono" ayuda="10 dígitos, con lada.">
                <input
                  {...campoDe("telefono")}
                  inputMode="tel"
                  className={cn(campo, "num")}
                />
              </Campo>
              <Campo etiqueta="Correo para cotizaciones y facturas">
                <input {...campoDe("correo")} type="email" className={campo} />
              </Campo>
              <Campo etiqueta="Sitio web">
                <input {...campoDe("sitioWeb")} className={campo} />
              </Campo>
              <Campo etiqueta="Dirección">
                <input {...campoDe("direccion")} className={campo} />
              </Campo>
              <Campo etiqueta="Instagram">
                <input
                  {...campoDe("instagram")}
                  placeholder="@empresa"
                  className={campo}
                />
              </Campo>
              <Campo etiqueta="Facebook">
                <input {...campoDe("facebook")} className={campo} />
              </Campo>
              <Campo etiqueta="LinkedIn">
                <input {...campoDe("linkedin")} className={campo} />
              </Campo>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Facturación" />
            <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_110px]">
              <Campo etiqueta="Razón social">
                <input {...campoDe("razonSocial")} className={campo} />
              </Campo>
              <Campo etiqueta="RFC">
                <input
                  {...campoDe("rfc")}
                  className={cn(campo, "num uppercase")}
                />
              </Campo>
              <Campo etiqueta="Fundada en">
                <input
                  {...campoDe("fundacion")}
                  inputMode="numeric"
                  placeholder="Año"
                  className={cn(campo, "num")}
                />
              </Campo>
              <Campo
                etiqueta="Notas"
                ayuda="Cómo pagan, quién autoriza, qué piden siempre."
                className="sm:col-span-3"
              >
                <textarea
                  {...campoDe("notas")}
                  rows={3}
                  className={cn(campo, "h-auto resize-none py-2.5")}
                />
              </Campo>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Con quién se trata" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border bg-tile p-3 text-[13.5px]">
                <p className="text-[12px] text-muted-foreground">
                  Organiza sus eventos
                </p>
                <p className="mt-1">{contacto?.nombre ?? "Sin contacto"}</p>
                {contacto && (
                  <Link
                    href={`/clientes/${contacto.id}/editar`}
                    className="mt-1 inline-block text-[12.5px] text-talavera-ink hover:underline"
                  >
                    Editar sus datos
                  </Link>
                )}
              </div>
              <Campo etiqueta="Su puesto">
                <input {...campoDe("puesto")} className={campo} />
              </Campo>
            </div>

            <p className="mt-5 text-[13px]">Otros contactos</p>
            <div className="mt-2 flex flex-col gap-3">
              {otros.map((o, i) => {
                const cambiar = (k: keyof ContactoEmpresa, v: string) =>
                  setOtros((xs) =>
                    xs.map((x, j) => (j === i ? { ...x, [k]: v } : x)),
                  );
                return (
                  <div
                    key={i}
                    className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_1fr_140px_1fr_auto]"
                  >
                    <input
                      aria-label="Nombre"
                      placeholder="Nombre"
                      value={o.nombre}
                      onChange={(ev) => cambiar("nombre", ev.target.value)}
                      className={campo}
                    />
                    <input
                      aria-label="Puesto"
                      placeholder="Puesto"
                      value={o.puesto}
                      onChange={(ev) => cambiar("puesto", ev.target.value)}
                      className={campo}
                    />
                    <input
                      aria-label="Teléfono"
                      placeholder="Teléfono"
                      inputMode="tel"
                      value={o.telefono ?? ""}
                      onChange={(ev) => cambiar("telefono", ev.target.value)}
                      className={cn(campo, "num")}
                    />
                    <input
                      aria-label="Correo"
                      placeholder="Correo"
                      value={o.correo ?? ""}
                      onChange={(ev) => cambiar("correo", ev.target.value)}
                      className={campo}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="self-center"
                      aria-label={`Quitar a ${o.nombre || "este contacto"}`}
                      onClick={() =>
                        setOtros((xs) => xs.filter((_, j) => j !== i))
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() =>
                  setOtros((xs) => [...xs, { nombre: "", puesto: "" }])
                }
              >
                <Plus />
                Agregar contacto
              </Button>
            </div>
          </Panel>
        </div>

        <Panel className="xl:sticky xl:top-3">
          <PanelHeader title="Guardar" />
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            La razón social y el RFC se usan en las cotizaciones y facturas de
            sus eventos.
          </p>
          {errores.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1 text-[13px] text-chile">
              {errores.map((x) => (
                <li key={x}>{x}</li>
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
              render={<Link href={`/clientes/empresas/${e.id}`} />}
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
