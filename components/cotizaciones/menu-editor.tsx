"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  CATEGORIAS,
  MAX_OPCIONES,
  cobroTexto,
  cotizado,
  letra,
  nombreCategoria,
  opcionDesdeMenu,
  precioOpcion,
} from "@/lib/cotizaciones";
import type {
  OpcionMenu,
  Platillo,
  PlatilloCotizado,
  PlatilloSuelto,
} from "@/lib/data/tipos";
import { dinero, numero } from "@/lib/formato";
import { Nota, Panel, PanelHeader, Pildoras } from "@/components/kit";
import { Button } from "@/components/ui/button";

const campo =
  "h-11 w-full rounded-xl border bg-card px-3.5 text-[15px] outline-none placeholder:text-muted-foreground focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

/** Platillos del catálogo agrupados por categoría, para un select. */
function OpcionesPlatillo({
  platillos,
  actual,
  conPrecio = false,
}: {
  platillos: Platillo[];
  /** El que ya está elegido, aunque ya no exista en el catálogo */
  actual?: PlatilloCotizado;
  conPrecio?: boolean;
}) {
  return (
    <>
      {actual && !platillos.some((p) => p.id === actual.id) && (
        <option value={actual.id}>{actual.nombre}</option>
      )}
      {CATEGORIAS.map((c) => {
        const xs = platillos.filter((p) => p.categoria === c.id);
        if (!xs.length) return null;
        return (
          <optgroup key={c.id} label={c.plural}>
            {xs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
                {conPrecio ? `, ${dinero(p.precio)} ${cobroTexto(p.cobro)}` : ""}
              </option>
            ))}
          </optgroup>
        );
      })}
    </>
  );
}

/** Menú de la cotización: una o hasta tres opciones para que el cliente elija. */
export function EditorMenus({
  opciones,
  onOpciones,
  elegida,
  onElegida,
}: {
  opciones: OpcionMenu[];
  onOpciones: (o: OpcionMenu[]) => void;
  elegida: number | undefined;
  onElegida: (i: number | undefined) => void;
}) {
  const { estado } = useDemo();
  const { menus, platillos } = estado.catalogo;
  const [activa, setActiva] = useState(0);
  const i = Math.min(activa, Math.max(0, opciones.length - 1));
  const o = opciones[i];

  const cambiar = (nueva: OpcionMenu) =>
    onOpciones(opciones.map((x, k) => (k === i ? nueva : x)));

  const agregar = () => {
    const usados = new Set(opciones.map((x) => x.menuId));
    const m = menus.find((x) => !usados.has(x.id)) ?? menus[0];
    if (!m) return;
    onOpciones([...opciones, opcionDesdeMenu(m, platillos)]);
    setActiva(opciones.length);
  };

  const quitar = () => {
    if (opciones.length <= 1) {
      onOpciones([]);
      onElegida(undefined);
      return;
    }
    const resto = opciones.filter((_, k) => k !== i);
    onOpciones(resto);
    // La elegida se recorre si quitas una anterior; con una sola ya no hay que elegir.
    if (resto.length <= 1 || elegida === i) onElegida(undefined);
    else if (elegida != null && elegida > i) onElegida(elegida - 1);
    setActiva(Math.max(0, i - 1));
  };

  return (
    <Panel>
      <PanelHeader
        title="Menú"
        right={
          <Link
            href="/cotizaciones/catalogo"
            className="text-[12.5px] text-talavera-ink hover:underline"
          >
            Ver menús y platillos
          </Link>
        }
      />
      {!o ? (
        <>
          <div
            className="mt-4 grid gap-2.5 sm:grid-cols-2"
            role="radiogroup"
            aria-label="Menú"
          >
            {menus.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={false}
                onClick={() => {
                  onOpciones([opcionDesdeMenu(m, platillos)]);
                  setActiva(0);
                }}
                className="flex flex-col items-start gap-1 rounded-xl border bg-card p-3.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <span className="text-[14px]">{m.nombre}</span>
                <span className="num text-[12.5px] text-muted-foreground">
                  {dinero(m.precio)} por persona
                </span>
              </button>
            ))}
            <span
              role="radio"
              aria-checked
              className="flex flex-col items-start gap-1 rounded-xl border border-talavera bg-talavera-soft p-3.5"
            >
              <span className="text-[14px]">Sin menú</span>
              <span className="text-[12.5px] text-muted-foreground">
                Solo bebidas, coctelería, postres o platillos sueltos
              </span>
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {opciones.length > 1 && (
              <Pildoras
                etiqueta="Opciones de menú"
                valor={String(i)}
                onChange={(v) => setActiva(Number(v))}
                opciones={opciones.map((_, k) => ({
                  id: String(k),
                  nombre: (
                    <>
                      Opción {letra(k)}
                      {elegida === k && (
                        <Check className="size-3.5" aria-label="elegida" />
                      )}
                    </>
                  ),
                }))}
              />
            )}
            {opciones.length < MAX_OPCIONES && (
              <Button variant="outline" size="sm" onClick={agregar}>
                <Plus />
                {opciones.length === 1
                  ? "Ofrecer otra opción"
                  : "Otra opción"}
              </Button>
            )}
          </div>
          <EditorOpcion
            key={i}
            o={o}
            letraOpcion={opciones.length > 1 ? letra(i) : null}
            onCambiar={cambiar}
            onQuitar={quitar}
            unica={opciones.length === 1}
          />
          {opciones.length > 1 && (
            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-[13.5px]">
              <input
                type="checkbox"
                checked={elegida === i}
                onChange={(e) => onElegida(e.target.checked ? i : undefined)}
                className="size-4 accent-[var(--talavera)]"
              />
              El cliente eligió la opción {letra(i)}
            </label>
          )}
          {opciones.length > 1 && elegida == null && (
            <Nota className="mt-3">
              El cliente ve las {opciones.length} opciones con su total. Al
              aprobar, marcas cuál eligió y el total queda con esa.
            </Nota>
          )}
        </>
      )}
    </Panel>
  );
}

function EditorOpcion({
  o,
  letraOpcion,
  onCambiar,
  onQuitar,
  unica,
}: {
  o: OpcionMenu;
  letraOpcion: string | null;
  onCambiar: (o: OpcionMenu) => void;
  onQuitar: () => void;
  unica: boolean;
}) {
  const { estado } = useDemo();
  const { menus, platillos } = estado.catalogo;
  // En un menú solo van platillos por persona.
  const porPersona = platillos.filter((p) => p.cobro === "persona");
  const original = menus.find((m) => m.id === o.menuId);
  const precio = precioOpcion(o);
  const diferencia = original ? precio - original.precio : 0;

  const enTiempo = (
    ti: number,
    f: (ps: PlatilloCotizado[]) => PlatilloCotizado[],
  ) =>
    onCambiar({
      ...o,
      tiempos: o.tiempos.map((t, k) =>
        k === ti ? { ...t, platillos: f(t.platillos) } : t,
      ),
    });
  const buscar = (id: string) => platillos.find((p) => p.id === id);

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-[13px]">
          {letraOpcion ? `Opción ${letraOpcion}, parte del menú` : "Parte del menú"}
          <select
            value={o.menuId ?? ""}
            onChange={(e) => {
              const m = menus.find((x) => x.id === e.target.value);
              if (m) onCambiar(opcionDesdeMenu(m, platillos));
            }}
            className={campo}
          >
            {!original && <option value={o.menuId ?? ""}>{o.nombre}</option>}
            {menus.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre}, {dinero(m.precio)}
              </option>
            ))}
          </select>
        </label>
        <Button variant="outline" onClick={onQuitar} className="h-11">
          <Trash2 />
          {unica ? "Sin menú" : "Quitar opción"}
        </Button>
      </div>

      <ol className="mt-4 flex flex-col gap-2.5">
        {o.tiempos.map((t, ti) => (
          <li key={ti} className="rounded-xl border bg-tile p-3">
            <p className="text-[12.5px] text-muted-foreground">{t.nombre}</p>
            {t.platillos.length > 0 && (
              <ul className="mt-2 flex flex-col gap-2">
                {t.platillos.map((p, pi) => (
                  <li key={`${p.id}-${pi}`} className="flex items-center gap-2">
                    <select
                      value={p.id}
                      onChange={(e) => {
                        const n = buscar(e.target.value);
                        if (n)
                          enTiempo(ti, (ps) =>
                            ps.map((x, k) => (k === pi ? cotizado(n) : x)),
                          );
                      }}
                      aria-label={`Cambiar ${p.nombre}`}
                      className={cn(campo, "h-10 min-w-0 flex-1 text-[14px]")}
                    >
                      <OpcionesPlatillo platillos={porPersona} actual={p} />
                    </select>
                    <span className="num w-14 shrink-0 text-right text-[12.5px] text-muted-foreground">
                      {dinero(p.precio)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Quitar ${p.nombre}`}
                      onClick={() =>
                        enTiempo(ti, (ps) => ps.filter((_, k) => k !== pi))
                      }
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <select
              value=""
              onChange={(e) => {
                const n = buscar(e.target.value);
                if (n) enTiempo(ti, (ps) => [...ps, cotizado(n)]);
              }}
              aria-label={`Agregar platillo a ${t.nombre}`}
              className={cn(
                campo,
                "mt-2 h-9 border-dashed text-[13px] text-muted-foreground",
              )}
            >
              <option value="">
                {t.platillos.length
                  ? "Agregar otro platillo"
                  : "Sin platillo: agregar uno"}
              </option>
              <OpcionesPlatillo platillos={porPersona} />
            </select>
          </li>
        ))}
      </ol>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
        <span className="text-muted-foreground">
          {diferencia === 0
            ? "Precio del menú, sin cambios"
            : `Menú ${dinero(original!.precio)}, ${diferencia > 0 ? "+" : "−"}${dinero(Math.abs(diferencia))} por los cambios`}
        </span>
        <span>
          <span className="num text-[16px]">{dinero(precio)}</span>{" "}
          <span className="text-muted-foreground">por persona</span>
        </span>
      </div>
    </div>
  );
}

/** Platillos fuera del menú: por persona o por pieza. */
export function EditorSueltos({
  sueltos,
  onSueltos,
  invitados,
}: {
  sueltos: PlatilloSuelto[];
  onSueltos: (s: PlatilloSuelto[]) => void;
  invitados: number;
}) {
  const { estado } = useDemo();
  const { platillos } = estado.catalogo;
  return (
    <Panel>
      <PanelHeader
        title="Platillos sueltos"
        count={sueltos.length || undefined}
        right={
          <span className="text-[12.5px] text-muted-foreground">
            Fuera del menú: una tabla, vino, mini postres
          </span>
        }
      />
      {sueltos.length > 0 && (
        <ul className="mt-4 flex flex-col divide-y rounded-xl border">
          {sueltos.map((s, k) => {
            const cantidad = s.cobro === "persona" ? invitados : s.cantidad;
            return (
              <li
                key={`${s.id}-${k}`}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-3 text-[13.5px]"
              >
                <span className="min-w-0 flex-1 basis-40">
                  {s.nombre}
                  <span className="block text-[12px] text-muted-foreground">
                    {nombreCategoria(s.categoria)}, {dinero(s.precio)}{" "}
                    {cobroTexto(s.cobro)}
                  </span>
                </span>
                {s.cobro === "pieza" ? (
                  <label className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                    Piezas
                    <input
                      type="number"
                      min={1}
                      value={s.cantidad}
                      onChange={(e) =>
                        onSueltos(
                          sueltos.map((x, j) =>
                            j === k
                              ? { ...x, cantidad: Math.max(1, Number(e.target.value)) }
                              : x,
                          ),
                        )
                      }
                      className={cn(campo, "num h-9 w-20 text-[14px]")}
                    />
                  </label>
                ) : (
                  <span className="num text-[12.5px] text-muted-foreground">
                    × {numero(invitados)} invitados
                  </span>
                )}
                <span className="num w-24 text-right">
                  {dinero(cantidad * s.precio)}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Quitar ${s.nombre}`}
                  onClick={() => onSueltos(sueltos.filter((_, j) => j !== k))}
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
        onChange={(e) => {
          const p = platillos.find((x) => x.id === e.target.value);
          if (p)
            onSueltos([
              ...sueltos,
              {
                ...cotizado(p),
                categoria: p.categoria,
                cobro: p.cobro,
                cantidad: 1,
              },
            ]);
        }}
        aria-label="Agregar un platillo suelto"
        className={cn(campo, "mt-4 text-[14px]")}
      >
        <option value="">Agregar un platillo del catálogo</option>
        <OpcionesPlatillo platillos={platillos} conPrecio />
      </select>
    </Panel>
  );
}
