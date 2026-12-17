"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { useDemo } from "@/lib/store";
import {
  CATEGORIAS,
  cobroTexto,
  nombreCategoria,
  usosMenu,
} from "@/lib/cotizaciones";
import type { CategoriaPlatillo, MenuCatalogo, Platillo } from "@/lib/data/tipos";
import { dinero, plural } from "@/lib/formato";
import {
  Nota,
  Panel,
  PanelHeader,
  Pildoras,
  PildorasEnlace,
  Vacio,
} from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";

type SeccionCatalogo = "/cotizaciones/catalogo" | "/cotizaciones/catalogo/platillos";

export function EncabezadoCatalogo({
  actual,
  titulo = "Menús y platillos",
}: {
  actual: SeccionCatalogo;
  titulo?: string;
}) {
  const { estado } = useDemo();
  const menus = actual === "/cotizaciones/catalogo";
  return (
    <PageHeader
      volver="/cotizaciones"
      migas={[
        { nombre: "Cotizaciones", href: "/cotizaciones" },
        { nombre: "Menús y platillos" },
      ]}
      titulo={titulo}
      pestanas={
        <PildorasEnlace
          etiqueta="Catálogo de eventos"
          actual={actual}
          opciones={[
            {
              href: "/cotizaciones/catalogo",
              nombre: "Menús",
              cuenta: estado.catalogo.menus.length,
            },
            {
              href: "/cotizaciones/catalogo/platillos",
              nombre: "Platillos",
              cuenta: estado.catalogo.platillos.length,
            },
          ]}
        />
      }
      acciones={
        <Button
          render={
            <Link
              href={
                menus
                  ? "/cotizaciones/catalogo/menus/nuevo"
                  : "/cotizaciones/catalogo/platillos/nuevo"
              }
            />
          }
          nativeButton={false}
        >
          <Plus />
          {menus ? "Nuevo menú" : "Nuevo platillo"}
        </Button>
      }
    />
  );
}

export function MenusVista() {
  const { estado } = useDemo();
  const { menus } = estado.catalogo;
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCatalogo actual="/cotizaciones/catalogo" />
      <Panel className="p-0 sm:p-0">
        <div className="px-5 pt-5 sm:px-6">
          <PanelHeader title="Menús para eventos" count={menus.length} />
          <p className="mt-1.5 max-w-[70ch] text-[13px] leading-relaxed text-muted-foreground">
            Cada menú tiene sus tiempos y su precio por persona. Al cotizar se
            pueden cambiar o quitar platillos y ofrecer hasta tres opciones
            para que el cliente elija.
          </p>
        </div>
        {menus.length ? (
          <ul className="mt-3">
            {menus.map((m) => (
              <FilaMenu key={m.id} m={m} />
            ))}
          </ul>
        ) : (
          <div className="p-5 sm:p-6">
            <Vacio titulo="Todavía no hay menús">
              Crea el primero con sus tiempos y platillos.
            </Vacio>
          </div>
        )}
      </Panel>
      <Nota>
        Los cambios al catálogo no tocan las cotizaciones ya hechas: cada una
        guarda el menú como se cotizó.
      </Nota>
    </div>
  );
}

function FilaMenu({ m }: { m: MenuCatalogo }) {
  const { estado } = useDemo();
  const porId = new Map(estado.catalogo.platillos.map((p) => [p.id, p]));
  const nombres = m.tiempos
    .flatMap((t) => t.platilloIds)
    .map((id) => porId.get(id)?.nombre)
    .filter(Boolean);
  const usos = usosMenu(estado.cotizaciones, m.id).length;
  return (
    <li className="border-t">
      <Link
        href={`/cotizaciones/catalogo/menus/${m.id}`}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:grid-cols-[minmax(0,1fr)_150px_170px_16px]"
      >
        <span className="min-w-0">
          <span className="block text-[14.5px]">{m.nombre}</span>
          <span className="mt-0.5 line-clamp-2 text-[12.5px] text-muted-foreground">
            {nombres.length ? nombres.join(" · ") : "Sin platillos"}
          </span>
        </span>
        <span className="text-right lg:text-left">
          <span className="num block text-[14px]">{dinero(m.precio)}</span>
          <span className="text-[12px] text-muted-foreground">por persona</span>
        </span>
        <span className="col-span-2 text-[12px] text-muted-foreground lg:col-span-1">
          {plural(m.tiempos.length, "tiempo", "tiempos")}
          {", "}
          {usos
            ? `en ${plural(usos, "cotización vigente", "cotizaciones vigentes")}`
            : "sin cotizaciones vigentes"}
        </span>
        <ChevronRight
          className="hidden size-4 text-muted-foreground lg:block"
          aria-hidden
        />
      </Link>
    </li>
  );
}

type Filtro = "todos" | CategoriaPlatillo;

export function PlatillosVista({ categoria }: { categoria?: string }) {
  const { estado } = useDemo();
  const { platillos, menus } = estado.catalogo;
  const [filtro, setFiltro] = useState<Filtro>(
    CATEGORIAS.some((c) => c.id === categoria)
      ? (categoria as CategoriaPlatillo)
      : "todos",
  );
  // El filtro queda en la URL para volver al mismo lugar.
  useEffect(() => {
    window.history.replaceState(
      null,
      "",
      filtro === "todos"
        ? "/cotizaciones/catalogo/platillos"
        : `/cotizaciones/catalogo/platillos?categoria=${filtro}`,
    );
  }, [filtro]);

  const enMenus = (id: string) =>
    menus.filter((m) => m.tiempos.some((t) => t.platilloIds.includes(id)))
      .length;
  const grupos = CATEGORIAS.filter(
    (c) => filtro === "todos" || c.id === filtro,
  ).map((c) => ({
    ...c,
    lista: platillos.filter((p) => p.categoria === c.id),
  }));

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCatalogo actual="/cotizaciones/catalogo/platillos" />
      <Pildoras
        etiqueta="Categoría"
        valor={filtro}
        onChange={setFiltro}
        opciones={[
          { id: "todos", nombre: "Todos", cuenta: platillos.length },
          ...CATEGORIAS.map((c) => ({
            id: c.id,
            nombre: c.plural,
            cuenta: platillos.filter((p) => p.categoria === c.id).length,
          })),
        ]}
      />
      {grupos.map((g) => (
        <Panel key={g.id} className="p-0 sm:p-0">
          <div className="px-5 pt-5 sm:px-6">
            <PanelHeader title={g.plural} count={g.lista.length} />
          </div>
          {g.lista.length ? (
            <ul className="mt-3">
              {g.lista.map((p) => (
                <FilaPlatillo key={p.id} p={p} menus={enMenus(p.id)} />
              ))}
            </ul>
          ) : (
            <div className="px-5 pt-3 pb-5 sm:px-6">
              <Vacio titulo={`Sin ${g.plural.toLowerCase()}`} />
            </div>
          )}
        </Panel>
      ))}
      <Nota>
        Los platillos por persona se pueden poner en los menús; los de por
        pieza (una tabla, una botella) se cotizan sueltos.
      </Nota>
    </div>
  );
}

function FilaPlatillo({ p, menus }: { p: Platillo; menus: number }) {
  return (
    <li className="border-t">
      <Link
        href={`/cotizaciones/catalogo/platillos/${p.id}`}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:grid-cols-[minmax(0,1fr)_150px_120px_16px]"
      >
        <span className="min-w-0">
          <span className="block text-[14px]">{p.nombre}</span>
          <span className="block truncate text-[12.5px] text-muted-foreground">
            {p.descripcion || nombreCategoria(p.categoria)}
          </span>
        </span>
        <span className="text-right lg:text-left">
          <span className="num block text-[14px]">{dinero(p.precio)}</span>
          <span className="text-[12px] text-muted-foreground">
            {cobroTexto(p.cobro)}
          </span>
        </span>
        <span className="col-span-2 text-[12px] text-muted-foreground lg:col-span-1">
          {menus ? `En ${plural(menus, "menú", "menús")}` : "Solo suelto"}
        </span>
        <ChevronRight
          className="hidden size-4 text-muted-foreground lg:block"
          aria-hidden
        />
      </Link>
    </li>
  );
}
