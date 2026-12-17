"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { CATEGORIAS, cobroTexto } from "@/lib/cotizaciones";
import type { CategoriaPlatillo, Platillo } from "@/lib/data/tipos";
import { dinero, plural } from "@/lib/formato";
import { Nota, Panel, PanelHeader, Pildoras, Vacio } from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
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
import Cargando from "@/app/(app)/loading";
import { Campo, campo } from "@/components/clientes/editar-cliente";

export function PlatilloCatalogoVista({
  id,
  categoria,
}: {
  id?: string;
  categoria?: string;
}) {
  // El catálogo vive en el navegador: hay que leerlo antes de editar.
  const { estado, listo } = useDemo();
  if (!listo) return <Cargando />;
  if (!id)
    return (
      <EditorPlatillo
        inicial={{
          id: "",
          nombre: "",
          categoria: CATEGORIAS.some((c) => c.id === categoria)
            ? (categoria as CategoriaPlatillo)
            : "entrada",
          descripcion: "",
          precio: 0,
          cobro: "persona",
        }}
      />
    );
  const p = estado.catalogo.platillos.find((x) => x.id === id);
  if (!p)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos este platillo"
          accion={
            <Link
              href="/cotizaciones/catalogo/platillos"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Ver todos los platillos
            </Link>
          }
        />
      </div>
    );
  return <EditorPlatillo key={p.id} inicial={p} />;
}

function EditorPlatillo({ inicial }: { inicial: Platillo }) {
  const router = useRouter();
  const { estado, guardarPlatillo, borrarPlatillo } = useDemo();
  const [p, setP] = useState<Platillo>(inicial);
  const [borrar, setBorrar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const esNuevo = !inicial.id;
  const menus = esNuevo
    ? []
    : estado.catalogo.menus.filter((m) =>
        m.tiempos.some((t) => t.platilloIds.includes(inicial.id)),
      );

  const guardar = () => {
    if (!p.nombre.trim()) return setError("Escribe el nombre del platillo.");
    if (!(p.precio > 0)) return setError("Escribe el precio.");
    setError(null);
    const id = inicial.id || `pl-${Date.now().toString(36)}`;
    guardarPlatillo({
      ...p,
      id,
      nombre: p.nombre.trim(),
      descripcion: p.descripcion.trim(),
    });
    toast.success(esNuevo ? "Platillo creado" : "Platillo guardado", {
      description: esNuevo
        ? `${p.nombre.trim()} ya se puede agregar a menús y cotizaciones.`
        : "Las cotizaciones ya hechas no cambian.",
    });
    router.push(
      esNuevo
        ? `/cotizaciones/catalogo/platillos?categoria=${p.categoria}`
        : `/cotizaciones/catalogo/platillos/${id}`,
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/cotizaciones/catalogo/platillos"
        migas={[
          { nombre: "Cotizaciones", href: "/cotizaciones" },
          { nombre: "Platillos", href: "/cotizaciones/catalogo/platillos" },
          { nombre: esNuevo ? "Nuevo platillo" : inicial.nombre },
        ]}
        titulo={esNuevo ? "Nuevo platillo" : inicial.nombre}
        acciones={
          !esNuevo && (
            <Button variant="outline" onClick={() => setBorrar(true)}>
              <Trash2 />
              Borrar
            </Button>
          )
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel className="min-w-0">
          <PanelHeader title="El platillo" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Campo etiqueta="Nombre" className="sm:col-span-2">
              <input
                value={p.nombre}
                onChange={(e) => setP({ ...p, nombre: e.target.value })}
                placeholder="Ej. Risotto de hongos"
                className={campo}
              />
            </Campo>
            <Campo etiqueta="Categoría">
              <select
                value={p.categoria}
                onChange={(e) =>
                  setP({ ...p, categoria: e.target.value as CategoriaPlatillo })
                }
                className={campo}
              >
                {CATEGORIAS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Precio">
              <input
                type="number"
                min={0}
                step={5}
                value={p.precio || ""}
                onChange={(e) =>
                  setP({ ...p, precio: Math.max(0, Number(e.target.value)) })
                }
                placeholder="0"
                className={cn(campo, "num")}
              />
            </Campo>
            <div className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
              Se cobra
              <Pildoras
                etiqueta="Cómo se cobra"
                valor={p.cobro}
                onChange={(cobro) => setP({ ...p, cobro })}
                opciones={[
                  { id: "persona", nombre: "Por persona" },
                  { id: "pieza", nombre: "Por pieza" },
                ]}
              />
              <span className="text-[12px] text-muted-foreground">
                {p.cobro === "persona"
                  ? "Se multiplica por los invitados y se puede poner en los menús."
                  : "Una tabla, una botella o una charola: se cotiza suelta, por las piezas que pidan."}
              </span>
            </div>
            <Campo etiqueta="Descripción" className="sm:col-span-2">
              <textarea
                value={p.descripcion}
                onChange={(e) => setP({ ...p, descripcion: e.target.value })}
                rows={2}
                placeholder="Lo que lleva, como aparece en la cotización"
                className={cn(campo, "h-auto py-2.5")}
              />
            </Campo>
          </div>
        </Panel>

        <div className="flex flex-col gap-4 xl:sticky xl:top-3">
          <Panel>
            <PanelHeader title="Precio" />
            <p className="mt-4 flex items-baseline gap-2">
              <span className="display num text-[34px] leading-none">
                {dinero(p.precio)}
              </span>
              <span className="text-[13px] text-muted-foreground">
                {cobroTexto(p.cobro)}
              </span>
            </p>
            {error && (
              <p className="mt-4 text-[13px] text-chile" role="alert">
                {error}
              </p>
            )}
            <Button
              variant="talavera"
              size="lg"
              className="mt-5 w-full"
              onClick={guardar}
            >
              <Save />
              {esNuevo ? "Crear platillo" : "Guardar cambios"}
            </Button>
          </Panel>
          {!esNuevo && (
            <Panel>
              <PanelHeader
                title="En menús"
                count={menus.length || undefined}
              />
              {menus.length ? (
                <ul className="mt-3 flex flex-col gap-1.5 text-[13px]">
                  {menus.map((m) => (
                    <li key={m.id}>
                      <Link
                        href={`/cotizaciones/catalogo/menus/${m.id}`}
                        className="flex justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-muted"
                      >
                        <span className="min-w-0 truncate">{m.nombre}</span>
                        <span className="num shrink-0 text-muted-foreground">
                          {dinero(m.precio)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[13px] text-muted-foreground">
                  No está en ningún menú; se puede cotizar suelto.
                </p>
              )}
              <Nota className="mt-3">
                Cambiar el precio no cambia el precio de los menús.
              </Nota>
            </Panel>
          )}
        </div>
      </div>

      <Dialog open={borrar} onOpenChange={setBorrar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Borrar «{inicial.nombre}»?</DialogTitle>
            <DialogDescription>
              {menus.length
                ? `Se quita de ${plural(menus.length, "menú", "menús")}. `
                : ""}
              Las cotizaciones que ya lo llevan lo conservan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                borrarPlatillo(inicial.id);
                toast.success("Platillo borrado", {
                  description: inicial.nombre,
                });
                router.push("/cotizaciones/catalogo/platillos");
              }}
            >
              Borrar platillo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
