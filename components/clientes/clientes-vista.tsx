"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Megaphone,
  Search,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { nombreUnidad } from "@/lib/data/grupo";
import { fechaCorta, hace, numero, plural, telefono } from "@/lib/formato";
import {
  ESTADO_CLIENTE,
  primerNombre,
  type ResumenCliente,
} from "@/lib/selectores";
import { Avatar, NombreUnidad, Panel, Pildoras } from "@/components/kit";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PillEstado } from "./comun";
import { ChipEtiqueta, DialogoEtiquetas } from "./etiquetas";
import { EncabezadoClientes } from "./encabezado";
import {
  ChipsFiltros,
  PanelFiltros,
  SIN_FILTROS,
  aUrl,
  contarFiltros,
  cumple,
  deParams,
  describir,
  type Filtros,
  type ParamsClientes,
  type Vista,
} from "./filtros";

const POR_PAGINA = 12;

export function ClientesVista({ params }: { params: ParamsClientes }) {
  const { resumenes } = useDemo();
  const inicial = useMemo(() => deParams(params), [params]);
  const [vista, setVista] = useState<Vista>(inicial.vista);
  const [f, setF] = useState<Filtros>(inicial.f);
  const [q, setQ] = useState(inicial.q);
  const [pagina, setPagina] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [dialogo, setDialogo] = useState<
    null | "poner" | "quitar" | "escribir"
  >(null);
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  // La URL guarda los filtros: al volver de un perfil, la lista sigue igual.
  useEffect(() => {
    window.history.replaceState(null, "", aUrl(vista, f, q));
  }, [vista, f, q]);

  const todos = useMemo(() => [...resumenes.values()], [resumenes]);
  const filtrados = useMemo(
    () => todos.filter((r) => cumple(r, f)),
    [todos, f],
  );
  const cuenta = (v: Vista) =>
    v === "todos"
      ? filtrados.length
      : filtrados.filter((r) => r.estado === v).length;

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    const dig = t.replace(/\D/g, "");
    return filtrados
      .filter((r) => vista === "todos" || r.estado === vista)
      .filter(
        (r) =>
          !t ||
          r.cliente.nombre.toLowerCase().includes(t) ||
          (dig.length >= 3 && r.cliente.telefono.includes(dig)),
      )
      .sort(
        (a, b) =>
          (b.ultimaVisita ?? b.cliente.creado) -
          (a.ultimaVisita ?? a.cliente.creado),
      );
  }, [filtrados, vista, q]);

  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const visibles = lista.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const elegidos = lista.filter((r) => sel.has(r.cliente.id));
  const todosMarcados = lista.length > 0 && elegidos.length === lista.length;
  const nFiltros = contarFiltros(f);

  const reiniciar = () => {
    setPagina(0);
    setSel(new Set());
  };
  const cambiar = (c: Partial<Filtros>) => {
    setF((x) => ({ ...x, ...c }));
    reiniciar();
  };
  const marcar = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const exportar = () => {
    const filas = [
      [
        "Nombre",
        "Teléfono",
        "Correo",
        "Estado",
        "Visitas",
        "Última visita",
        "Va más a",
        "Etiquetas",
        "Acepta WhatsApp",
        "Acepta correo",
      ],
      ...elegidos.map((r) => [
        r.cliente.nombre,
        r.cliente.telefono ? telefono(r.cliente.telefono) : "",
        r.cliente.correo ?? "",
        ESTADO_CLIENTE[r.estado],
        String(r.numVisitas),
        r.ultimaVisita ? fechaCorta(r.ultimaVisita) : "",
        r.favorita ? nombreUnidad(r.favorita) : "",
        (r.cliente.etiquetas ?? []).join("; "),
        r.cliente.consentimiento.whatsapp ? "Sí" : "No",
        r.cliente.consentimiento.correo ? "Sí" : "No",
      ]),
    ];
    const csv = filas
      .map((fila) => fila.map((v) => `"${v.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(
      new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "clientes-il-mercato.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(
      `Lista de ${plural(elegidos.length, "cliente", "clientes")} descargada`,
      { description: "Datos ficticios de la demo." },
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoClientes actual="/clientes" />

      <Panel className="px-0 pb-3 sm:px-0 sm:pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6">
          <Pildoras
            etiqueta="Estado del cliente"
            valor={vista}
            onChange={(v) => {
              setVista(v);
              reiniciar();
            }}
            opciones={[
              { id: "todos", nombre: "Todos", cuenta: cuenta("todos") },
              {
                id: "frecuente",
                nombre: "Frecuentes",
                cuenta: cuenta("frecuente"),
              },
              {
                id: "dejo",
                nombre: "Dejaron de venir",
                cuenta: cuenta("dejo"),
              },
              { id: "nuevo", nombre: "Nuevos", cuenta: cuenta("nuevo") },
              {
                id: "ocasional",
                nombre: "Ocasionales",
                cuenta: cuenta("ocasional"),
              },
            ]}
          />
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border bg-card px-3 text-[13px] focus-within:ring-3 focus-within:ring-ring/30 sm:w-56 sm:flex-none">
              <Search className="size-4 text-muted-foreground" aria-hidden />
              <span className="sr-only">Buscar por nombre o teléfono</span>
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  reiniciar();
                }}
                placeholder="Nombre o teléfono"
                className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
              />
            </label>
            <Button
              variant={nFiltros ? "default" : "outline"}
              onClick={() => setFiltrosAbiertos(true)}
            >
              <SlidersHorizontal />
              Filtros
              {nFiltros > 0 && (
                <span className="num -mr-1 grid size-5 place-items-center rounded-full bg-primary-foreground/20 text-[11.5px]">
                  {nFiltros}
                </span>
              )}
            </Button>
          </div>
        </div>

        {nFiltros > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 px-5 sm:px-6">
            <ChipsFiltros f={f} onCambiar={cambiar} />
          </div>
        )}

        {/* En el celular: una fila por cliente, sin columnas que se salgan */}
        <ul className="mt-3 border-t md:hidden">
          {visibles.map((r) => (
            <FilaMovil
              key={r.cliente.id}
              r={r}
              marcado={sel.has(r.cliente.id)}
              onMarcar={() => marcar(r.cliente.id)}
            />
          ))}
        </ul>

        <div className="mt-4 overflow-x-auto max-md:mt-0">
          <table className="w-full min-w-[820px] text-left text-[13.5px] max-md:hidden">
            <thead className="text-[12px] text-muted-foreground">
              <tr className="border-y">
                <th className="w-11 py-2.5 pl-5 font-normal sm:pl-6">
                  <input
                    type="checkbox"
                    aria-label={
                      todosMarcados
                        ? "Quitar selección"
                        : `Seleccionar los ${lista.length} clientes de esta lista`
                    }
                    checked={todosMarcados}
                    ref={(el) => {
                      if (el) el.indeterminate = sel.size > 0 && !todosMarcados;
                    }}
                    onChange={() =>
                      setSel(
                        todosMarcados
                          ? new Set()
                          : new Set(lista.map((r) => r.cliente.id)),
                      )
                    }
                    className="size-4 accent-talavera"
                  />
                </th>
                <th className="py-2.5 pr-3 pl-1 font-normal">Cliente</th>
                <th className="px-3 py-2.5 font-normal">Estado</th>
                <th className="px-3 py-2.5 text-right font-normal">Visitas</th>
                <th className="px-3 py-2.5 font-normal">Última visita</th>
                <th className="px-3 py-2.5 font-normal">Va más a</th>
                <th className="py-2.5 pr-5 pl-3 font-normal sm:pr-6">
                  Etiquetas
                </th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((r) => (
                <Fila
                  key={r.cliente.id}
                  r={r}
                  marcado={sel.has(r.cliente.id)}
                  onMarcar={() => marcar(r.cliente.id)}
                />
              ))}
            </tbody>
          </table>
          {visibles.length === 0 && (
            <div className="flex flex-col items-start gap-3 px-6 py-10 text-[13.5px] text-muted-foreground">
              {q
                ? `Nadie coincide con «${q}». Prueba con otra parte del nombre o los últimos dígitos del teléfono.`
                : "Nadie cumple estos filtros."}
              {(nFiltros > 0 || vista !== "todos") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setVista("todos");
                    cambiar(SIN_FILTROS);
                  }}
                >
                  Ver todos los clientes
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between px-5 text-[12.5px] text-muted-foreground sm:px-6">
          <span className="num">
            {lista.length
              ? `${pagina * POR_PAGINA + 1} a ${Math.min(lista.length, (pagina + 1) * POR_PAGINA)} de ${numero(lista.length)}`
              : "Sin resultados"}
          </span>
          <div className="flex gap-1.5">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Página anterior"
              disabled={pagina === 0}
              onClick={() => setPagina((p) => p - 1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Página siguiente"
              disabled={pagina >= paginas - 1}
              onClick={() => setPagina((p) => p + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>

        {sel.size > 0 && (
          <div className="sticky bottom-[calc(max(env(safe-area-inset-bottom),12px)+84px)] z-20 mx-auto mt-3 flex w-fit lg:bottom-4 max-w-[calc(100%-2.5rem)] flex-wrap items-center gap-1.5 rounded-full border bg-popover py-1.5 pr-1.5 pl-4 shadow-lg">
            <span className="text-[13px]">
              {plural(elegidos.length, "seleccionado", "seleccionados")}
            </span>
            {!todosMarcados && (
              <button
                type="button"
                className="text-[13px] text-talavera-ink hover:underline"
                onClick={() => setSel(new Set(lista.map((r) => r.cliente.id)))}
              >
                Seleccionar los {numero(lista.length)}
              </button>
            )}
            <span className="mx-1.5 h-5 w-px bg-border" aria-hidden />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="sm" />}
              >
                <Tag />
                Etiquetas
                <ChevronDown className="opacity-60" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" side="top" className="w-48">
                <DropdownMenuItem onClick={() => setDialogo("poner")}>
                  Poner etiqueta
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDialogo("quitar")}>
                  Quitar etiqueta
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="sm" onClick={exportar}>
              <Download />
              Descargar
            </Button>
            <Button
              variant="talavera"
              size="sm"
              onClick={() => setDialogo("escribir")}
            >
              <Megaphone />
              Escribirles
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Quitar selección"
              onClick={() => setSel(new Set())}
            >
              <X />
            </Button>
          </div>
        )}
      </Panel>

      <PanelFiltros
        abierto={filtrosAbiertos}
        onCerrar={() => setFiltrosAbiertos(false)}
        f={f}
        onCambiar={cambiar}
        resultado={lista.length}
      />
      <DialogoEtiquetas
        abierto={dialogo === "poner" || dialogo === "quitar"}
        modo={dialogo === "quitar" ? "quitar" : "poner"}
        clienteIds={elegidos.map((r) => r.cliente.id)}
        onCerrar={() => setDialogo(null)}
      />
      <DialogoEscribir
        key={dialogo === "escribir" ? "abierto" : "cerrado"}
        abierto={dialogo === "escribir"}
        elegidos={elegidos}
        nombre={describir(vista, f)}
        onCerrar={() => setDialogo(null)}
      />
    </div>
  );
}

/** Arma un borrador de campaña con los clientes seleccionados. */
function DialogoEscribir({
  abierto,
  elegidos,
  nombre,
  onCerrar,
}: {
  abierto: boolean;
  elegidos: ResumenCliente[];
  nombre: string;
  onCerrar: () => void;
}) {
  const router = useRouter();
  const { guardarBorrador } = useDemo();
  const [canal, setCanal] = useState<"whatsapp" | "correo">("whatsapp");
  const [texto, setTexto] = useState("Hola {nombre}, ");
  const aceptan = elegidos.filter((r) =>
    canal === "whatsapp"
      ? r.cliente.consentimiento.whatsapp
      : r.cliente.consentimiento.correo,
  );
  const ejemplo = aceptan[0] ?? elegidos[0];
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Escribir a {plural(elegidos.length, "cliente", "clientes")}
          </DialogTitle>
          <DialogDescription>
            Queda como borrador en Campañas. Solo le llega a quien aceptó
            recibir mensajes por ese canal.
          </DialogDescription>
        </DialogHeader>
        <Pildoras
          etiqueta="Canal"
          valor={canal}
          onChange={setCanal}
          opciones={[
            { id: "whatsapp", nombre: "WhatsApp" },
            { id: "correo", nombre: "Correo" },
          ]}
        />
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={4}
          aria-label="Mensaje"
          className="w-full resize-none rounded-xl border bg-card p-3 text-[14px] leading-relaxed outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
        />
        <p className="text-[12.5px] text-muted-foreground">
          Le llega a{" "}
          <span className="text-foreground">
            {plural(aceptan.length, "cliente", "clientes")}
          </span>{" "}
          de {elegidos.length}.
          {ejemplo &&
            ` Así lo ve ${primerNombre(ejemplo.cliente.nombre)}: «${texto.replaceAll("{nombre}", primerNombre(ejemplo.cliente.nombre))}»`}
        </p>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button
            variant="talavera"
            disabled={!aceptan.length || texto.trim().length < 10}
            onClick={() => {
              guardarBorrador({
                segmento: "seleccion",
                nombre,
                clienteIds: aceptan.map((r) => r.cliente.id),
                canal,
                mensaje: texto.trim(),
                alcance: aceptan.length,
              });
              toast.success("Borrador guardado en Campañas", {
                description: `${nombre}: le llegaría a ${aceptan.length} clientes.`,
              });
              onCerrar();
              router.push("/campanas/borradores");
            }}
          >
            Guardar borrador
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FilaMovil({
  r,
  marcado,
  onMarcar,
}: {
  r: ResumenCliente;
  marcado: boolean;
  onMarcar: () => void;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-3 border-b px-5 py-3 last:border-0",
        marcado && "bg-talavera-soft/50",
      )}
    >
      <input
        type="checkbox"
        checked={marcado}
        onChange={onMarcar}
        aria-label={`Seleccionar a ${r.cliente.nombre}`}
        className="size-4 shrink-0 accent-talavera"
      />
      <Link
        href={`/clientes/${r.cliente.id}`}
        className="flex min-w-0 flex-1 items-center gap-3 outline-none focus-visible:underline"
      >
        <Avatar nombre={r.cliente.nombre} />
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px] leading-snug">
            {r.cliente.nombre}
          </span>
          <span className="num block truncate text-[12px] text-muted-foreground">
            {plural(r.numVisitas, "visita", "visitas")}
            {r.ultimaVisita ? `, la última ${hace(r.ultimaVisita)}` : ""}
          </span>
        </span>
        <PillEstado estado={r.estado} />
      </Link>
    </li>
  );
}

function Fila({
  r,
  marcado,
  onMarcar,
}: {
  r: ResumenCliente;
  marcado: boolean;
  onMarcar: () => void;
}) {
  const etiquetas = r.cliente.etiquetas ?? [];
  return (
    <tr
      className={cn(
        "border-b transition-colors last:border-0 hover:bg-tile",
        marcado && "bg-talavera-soft/50 hover:bg-talavera-soft/70",
      )}
    >
      <td className="py-3 pl-5 sm:pl-6">
        <input
          type="checkbox"
          checked={marcado}
          onChange={onMarcar}
          aria-label={`Seleccionar a ${r.cliente.nombre}`}
          className="size-4 accent-talavera"
        />
      </td>
      <td className="py-3 pr-3 pl-1">
        <Link
          href={`/clientes/${r.cliente.id}`}
          className="flex items-center gap-3 outline-none focus-visible:underline"
        >
          <Avatar nombre={r.cliente.nombre} />
          <span className="min-w-0">
            <span className="block truncate text-[14px] hover:underline">
              {r.cliente.nombre}
            </span>
            <span className="num block text-[12px] text-muted-foreground">
              {telefono(r.cliente.telefono)}
            </span>
          </span>
        </Link>
      </td>
      <td className="px-3 py-3">
        <PillEstado estado={r.estado} />
      </td>
      <td className="num px-3 py-3 text-right text-[15px]">{r.numVisitas}</td>
      <td className="px-3 py-3 whitespace-nowrap">
        {r.ultimaVisita ? (
          <>
            <span className="num">{fechaCorta(r.ultimaVisita)}</span>
            <span className="block text-[12px] text-muted-foreground">
              {hace(r.ultimaVisita)}
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">Sin visitas</span>
        )}
      </td>
      <td className="px-3 py-3">
        {r.favorita ? (
          <NombreUnidad unidad={r.favorita} />
        ) : (
          <span className="text-muted-foreground">
            {r.cliente.origen === "silveri" ? "Silveri" : "Viene hoy"}
          </span>
        )}
      </td>
      <td className="py-3 pr-5 pl-3 sm:pr-6">
        <span className="flex flex-wrap items-center gap-1">
          {etiquetas.slice(0, 2).map((e) => (
            <ChipEtiqueta key={e} nombre={e} />
          ))}
          {etiquetas.length > 2 && (
            <span className="num text-[11.5px] text-muted-foreground">
              +{etiquetas.length - 2}
            </span>
          )}
        </span>
      </td>
    </tr>
  );
}
