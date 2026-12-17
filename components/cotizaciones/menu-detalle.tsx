"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Save, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { CATEGORIAS, usosMenu } from "@/lib/cotizaciones";
import type { MenuCatalogo } from "@/lib/data/tipos";
import { dinero, fechaCorta, plural } from "@/lib/formato";
import { Nota, Panel, PanelHeader, Vacio } from "@/components/kit";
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

const MENU_NUEVO: MenuCatalogo = {
  id: "",
  nombre: "",
  descripcion: "",
  precio: 0,
  tiempos: [
    { nombre: "Entrada", platilloIds: [] },
    { nombre: "Plato fuerte", platilloIds: [] },
    { nombre: "Postre", platilloIds: [] },
  ],
};

export function MenuCatalogoVista({ id }: { id?: string }) {
  // El catálogo vive en el navegador: hay que leerlo antes de editar.
  const { estado, listo } = useDemo();
  if (!listo) return <Cargando />;
  if (!id) return <EditorMenu inicial={MENU_NUEVO} />;
  const m = estado.catalogo.menus.find((x) => x.id === id);
  if (!m)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos este menú"
          accion={
            <Link
              href="/cotizaciones/catalogo"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Ver todos los menús
            </Link>
          }
        />
      </div>
    );
  return <EditorMenu key={m.id} inicial={m} />;
}

function EditorMenu({ inicial }: { inicial: MenuCatalogo }) {
  const router = useRouter();
  const { estado, guardarMenu, borrarMenu } = useDemo();
  const [m, setM] = useState<MenuCatalogo>(inicial);
  const [borrar, setBorrar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const esNuevo = !inicial.id;
  const { platillos } = estado.catalogo;
  const porId = new Map(platillos.map((p) => [p.id, p]));
  // En un menú van los platillos que se cobran por persona.
  const porPersona = platillos.filter((p) => p.cobro === "persona");
  const suma = m.tiempos.reduce(
    (s, t) =>
      s + t.platilloIds.reduce((a, id) => a + (porId.get(id)?.precio ?? 0), 0),
    0,
  );
  const usos = esNuevo ? [] : usosMenu(estado.cotizaciones, inicial.id);

  const tiempo = (
    i: number,
    cambio: Partial<MenuCatalogo["tiempos"][number]>,
  ) =>
    setM((x) => ({
      ...x,
      tiempos: x.tiempos.map((t, k) => (k === i ? { ...t, ...cambio } : t)),
    }));

  const guardar = () => {
    if (!m.nombre.trim()) return setError("Escribe el nombre del menú.");
    if (!(m.precio > 0)) return setError("Escribe el precio por persona.");
    const tiempos = m.tiempos
      .map((t) => ({ ...t, nombre: t.nombre.trim() || "Tiempo" }))
      .filter((t) => t.platilloIds.length);
    if (!tiempos.length)
      return setError("Agrega al menos un platillo a algún tiempo.");
    setError(null);
    const id = inicial.id || `m-${Date.now().toString(36)}`;
    guardarMenu({ ...m, id, nombre: m.nombre.trim(), tiempos });
    toast.success(esNuevo ? "Menú creado" : "Menú guardado", {
      description: esNuevo
        ? `${m.nombre.trim()} ya se puede elegir al cotizar.`
        : "Las cotizaciones nuevas lo usan así; las ya hechas no cambian.",
    });
    router.push(esNuevo ? "/cotizaciones/catalogo" : `/cotizaciones/catalogo/menus/${id}`);
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/cotizaciones/catalogo"
        migas={[
          { nombre: "Cotizaciones", href: "/cotizaciones" },
          { nombre: "Menús y platillos", href: "/cotizaciones/catalogo" },
          { nombre: esNuevo ? "Nuevo menú" : inicial.nombre },
        ]}
        titulo={esNuevo ? "Nuevo menú" : inicial.nombre}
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
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader title="El menú" />
            <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
              <Campo etiqueta="Nombre">
                <input
                  value={m.nombre}
                  onChange={(e) => setM({ ...m, nombre: e.target.value })}
                  placeholder="Ej. Italiano, cuatro tiempos"
                  className={campo}
                />
              </Campo>
              <Campo etiqueta="Precio por persona">
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={m.precio || ""}
                  onChange={(e) =>
                    setM({ ...m, precio: Math.max(0, Number(e.target.value)) })
                  }
                  placeholder="0"
                  className={cn(campo, "num")}
                />
              </Campo>
              <Campo etiqueta="Qué incluye además" className="sm:col-span-2">
                <textarea
                  value={m.descripcion}
                  onChange={(e) => setM({ ...m, descripcion: e.target.value })}
                  rows={2}
                  placeholder="Ej. Pan de la casa, refrescos y café"
                  className={cn(campo, "h-auto py-2.5")}
                />
              </Campo>
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Tiempos"
              count={m.tiempos.length}
              right={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setM({
                      ...m,
                      tiempos: [...m.tiempos, { nombre: "", platilloIds: [] }],
                    })
                  }
                >
                  <Plus />
                  Agregar tiempo
                </Button>
              }
            />
            <ol className="mt-4 flex flex-col gap-3">
              {m.tiempos.map((t, i) => (
                <li key={i} className="rounded-xl border bg-tile p-3">
                  <div className="flex items-center gap-2">
                    <input
                      value={t.nombre}
                      onChange={(e) => tiempo(i, { nombre: e.target.value })}
                      placeholder="Nombre del tiempo, ej. Pasta"
                      aria-label={`Nombre del tiempo ${i + 1}`}
                      className={cn(campo, "min-w-0 flex-1")}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Quitar el tiempo ${t.nombre || i + 1}`}
                      onClick={() =>
                        setM({
                          ...m,
                          tiempos: m.tiempos.filter((_, k) => k !== i),
                        })
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  {t.platilloIds.length > 0 && (
                    <ul className="mt-2 flex flex-col divide-y rounded-lg border bg-card">
                      {t.platilloIds.map((id, k) => {
                        const p = porId.get(id);
                        return (
                          <li
                            key={`${id}-${k}`}
                            className="flex items-center gap-2 px-3 py-2 text-[13.5px]"
                          >
                            <span className="min-w-0 flex-1">
                              {p ? (
                                <Link
                                  href={`/cotizaciones/catalogo/platillos/${p.id}`}
                                  className="hover:underline"
                                >
                                  {p.nombre}
                                </Link>
                              ) : (
                                "Platillo borrado"
                              )}
                            </span>
                            <span className="num text-[12.5px] text-muted-foreground">
                              {p ? dinero(p.precio) : ""}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Quitar ${p?.nombre ?? "platillo"}`}
                              onClick={() =>
                                tiempo(i, {
                                  platilloIds: t.platilloIds.filter(
                                    (_, j) => j !== k,
                                  ),
                                })
                              }
                            >
                              <X />
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <select
                    value=""
                    onChange={(e) =>
                      e.target.value &&
                      tiempo(i, {
                        platilloIds: [...t.platilloIds, e.target.value],
                      })
                    }
                    aria-label={`Agregar platillo a ${t.nombre || "este tiempo"}`}
                    className={cn(
                      campo,
                      "mt-2 h-9 border-dashed text-[13px] text-muted-foreground",
                    )}
                  >
                    <option value="">Agregar platillo</option>
                    {CATEGORIAS.map((c) => {
                      const xs = porPersona.filter((p) => p.categoria === c.id);
                      return xs.length ? (
                        <optgroup key={c.id} label={c.plural}>
                          {xs.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nombre}, {dinero(p.precio)}
                            </option>
                          ))}
                        </optgroup>
                      ) : null;
                    })}
                  </select>
                </li>
              ))}
            </ol>
            {m.tiempos.length === 0 && (
              <Vacio titulo="Sin tiempos">
                Agrega el primero: entrada, sopa, pasta, plato fuerte o postre.
              </Vacio>
            )}
            <Nota className="mt-4">
              ¿Falta un platillo?{" "}
              <Link
                href="/cotizaciones/catalogo/platillos/nuevo"
                className="text-talavera-ink hover:underline"
              >
                Créalo en platillos
              </Link>{" "}
              y regresa aquí.
            </Nota>
          </Panel>
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-3">
          <Panel>
            <PanelHeader title="Precio" />
            <p className="mt-4 flex items-baseline gap-2">
              <span className="display num text-[34px] leading-none">
                {dinero(m.precio)}
              </span>
              <span className="text-[13px] text-muted-foreground">
                por persona
              </span>
            </p>
            <p className="mt-2 text-[12.5px] leading-snug text-muted-foreground">
              Los platillos por separado suman {dinero(suma)} por persona. Al
              cotizar, cambiar un platillo por otro suma o resta la diferencia.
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
              {esNuevo ? "Crear menú" : "Guardar cambios"}
            </Button>
          </Panel>
          {!esNuevo && (
            <Panel>
              <PanelHeader
                title="Dónde se usa"
                count={usos.length || undefined}
              />
              {usos.length ? (
                <ul className="mt-3 flex flex-col gap-1.5 text-[13px]">
                  {usos.slice(0, 8).map((q) => (
                    <li key={q.id}>
                      <Link
                        href={`/cotizaciones/${q.id}`}
                        className="flex justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-muted"
                      >
                        <span className="min-w-0 truncate">
                          <span className="font-mono text-[12px] text-muted-foreground">
                            {q.folio}
                          </span>{" "}
                          {q.titulo}
                        </span>
                        <span className="shrink-0 text-muted-foreground">
                          {fechaCorta(q.fechaEvento)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[13px] text-muted-foreground">
                  Ninguna cotización vigente lo usa.
                </p>
              )}
              <Nota className="mt-3">
                {usos.length
                  ? `${plural(usos.length, "cotización conserva", "cotizaciones conservan")} el menú como se cotizó, aunque lo cambies aquí.`
                  : "Las cotizaciones guardan el menú como se cotizó."}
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
              Ya no se podrá elegir al cotizar. Las cotizaciones que lo llevan
              conservan su menú.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                borrarMenu(inicial.id);
                toast.success("Menú borrado", { description: inicial.nombre });
                router.push("/cotizaciones/catalogo");
              }}
            >
              Borrar menú
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
