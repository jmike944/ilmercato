"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { unidadesEnAlcance } from "@/lib/sedes";
import { AHORA, plural } from "@/lib/formato";
import { UNIDAD, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import {
  ESTADO_CLIENTE,
  type EstadoCliente,
  type ResumenCliente,
} from "@/lib/selectores";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export type Vista = "todos" | EstadoCliente;
export type Ultima = "" | "30" | "90" | "mas90" | "nunca";
export type Permiso = "" | "whatsapp" | "correo" | "ninguno";

export interface Filtros {
  etiqueta: string;
  unidad: string;
  ultima: Ultima;
  permiso: Permiso;
  fecha: boolean;
}

export const SIN_FILTROS: Filtros = {
  etiqueta: "",
  unidad: "",
  ultima: "",
  permiso: "",
  fecha: false,
};

const ULTIMA: { id: Exclude<Ultima, "">; nombre: string; chip: string }[] = [
  {
    id: "30",
    nombre: "En los últimos 30 días",
    chip: "Vino en los últimos 30 días",
  },
  {
    id: "90",
    nombre: "En los últimos 90 días",
    chip: "Vino en los últimos 90 días",
  },
  {
    id: "mas90",
    nombre: "Hace más de 90 días",
    chip: "No viene hace más de 90 días",
  },
  { id: "nunca", nombre: "Nunca ha venido", chip: "Nunca ha venido" },
];

const PERMISO: { id: Exclude<Permiso, "">; nombre: string; chip: string }[] = [
  { id: "whatsapp", nombre: "WhatsApp", chip: "Acepta WhatsApp" },
  { id: "correo", nombre: "Correo", chip: "Acepta correo" },
  { id: "ninguno", nombre: "Ninguno", chip: "No acepta mensajes" },
];

const DIA = 86_400_000;
const VISTAS: Vista[] = ["todos", "frecuente", "dejo", "nuevo", "ocasional"];

export function cumple(r: ResumenCliente, f: Filtros) {
  const c = r.cliente;
  if (f.etiqueta && !c.etiquetas?.includes(f.etiqueta)) return false;
  if (f.unidad && r.favorita !== f.unidad) return false;
  if (f.ultima) {
    const u = r.ultimaVisita;
    if (f.ultima === "nunca") {
      if (u != null) return false;
    } else {
      if (u == null) return false;
      if (f.ultima === "30" && AHORA - u > 30 * DIA) return false;
      if (f.ultima === "90" && AHORA - u > 90 * DIA) return false;
      if (f.ultima === "mas90" && AHORA - u <= 90 * DIA) return false;
    }
  }
  if (f.permiso === "whatsapp" && !c.consentimiento.whatsapp) return false;
  if (f.permiso === "correo" && !c.consentimiento.correo) return false;
  if (
    f.permiso === "ninguno" &&
    (c.consentimiento.whatsapp || c.consentimiento.correo)
  )
    return false;
  if (f.fecha && !(r.proximaFecha && r.proximaFecha.dias <= 30)) return false;
  return true;
}

export function contarFiltros(f: Filtros) {
  return [f.etiqueta, f.unidad, f.ultima, f.permiso, f.fecha].filter(Boolean)
    .length;
}

/** Los filtros en palabras, para nombrar un borrador de campaña. */
export function describir(vista: Vista, f: Filtros) {
  const partes = [
    vista !== "todos" ? ESTADO_CLIENTE[vista] : "",
    ...chips(f).map((c) => c.texto),
  ].filter(Boolean);
  return partes.length ? partes.join(", ") : "Todos los clientes";
}

function chips(f: Filtros): { clave: keyof Filtros; texto: string }[] {
  const lista: { clave: keyof Filtros; texto: string }[] = [];
  if (f.etiqueta)
    lista.push({ clave: "etiqueta", texto: `Etiqueta ${f.etiqueta}` });
  if (f.unidad)
    lista.push({
      clave: "unidad",
      texto: `Va más a ${nombreUnidad(f.unidad as UnidadId)}`,
    });
  if (f.ultima)
    lista.push({
      clave: "ultima",
      texto: ULTIMA.find((x) => x.id === f.ultima)!.chip,
    });
  if (f.permiso)
    lista.push({
      clave: "permiso",
      texto: PERMISO.find((x) => x.id === f.permiso)!.chip,
    });
  if (f.fecha)
    lista.push({ clave: "fecha", texto: "Fecha especial en 30 días" });
  return lista;
}

// ─── URL ─────────────────────────────────────────────────────────────────────

export type ParamsClientes = Partial<
  Record<
    "estado" | "etiqueta" | "unidad" | "ultima" | "permiso" | "fecha" | "q",
    string
  >
>;

export function deParams(p: ParamsClientes) {
  const vista = VISTAS.includes(p.estado as Vista)
    ? (p.estado as Vista)
    : "todos";
  const f: Filtros = {
    etiqueta: p.etiqueta ?? "",
    unidad: p.unidad && p.unidad in UNIDAD ? p.unidad : "",
    ultima: ULTIMA.some((x) => x.id === p.ultima) ? (p.ultima as Ultima) : "",
    permiso: PERMISO.some((x) => x.id === p.permiso)
      ? (p.permiso as Permiso)
      : "",
    fecha: p.fecha === "1",
  };
  return { vista, f, q: p.q ?? "" };
}

export function aUrl(vista: Vista, f: Filtros, q: string) {
  const p = new URLSearchParams();
  if (vista !== "todos") p.set("estado", vista);
  if (f.etiqueta) p.set("etiqueta", f.etiqueta);
  if (f.unidad) p.set("unidad", f.unidad);
  if (f.ultima) p.set("ultima", f.ultima);
  if (f.permiso) p.set("permiso", f.permiso);
  if (f.fecha) p.set("fecha", "1");
  if (q.trim()) p.set("q", q.trim());
  const s = p.toString();
  return s ? `/clientes?${s}` : "/clientes";
}

// ─── Vista ───────────────────────────────────────────────────────────────────

/** Los filtros activos, cada uno con su botón para quitarlo. */
export function ChipsFiltros({
  f,
  onCambiar,
}: {
  f: Filtros;
  onCambiar: (c: Partial<Filtros>) => void;
}) {
  const lista = chips(f);
  if (!lista.length) return null;
  return (
    <>
      {lista.map((c) => (
        <button
          key={c.clave}
          type="button"
          onClick={() =>
            onCambiar({ [c.clave]: c.clave === "fecha" ? false : "" })
          }
          className="inline-flex h-7 items-center gap-1.5 rounded-full border bg-tile pr-2 pl-3 text-[12.5px] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          {c.texto}
          <X className="size-3.5 text-muted-foreground" aria-hidden />
          <span className="sr-only">Quitar este filtro</span>
        </button>
      ))}
      {lista.length > 1 && (
        <button
          type="button"
          onClick={() => onCambiar(SIN_FILTROS)}
          className="px-1 text-[12.5px] text-talavera-ink hover:underline"
        >
          Quitar todos
        </button>
      )}
    </>
  );
}

function Opcion({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
        activo
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-card hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

function Grupo({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 text-[13px] text-muted-foreground">
        {titulo}
      </legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

/** Panel lateral con todos los filtros. Se aplican al momento. */
export function PanelFiltros({
  abierto,
  onCerrar,
  f,
  onCambiar,
  resultado,
}: {
  abierto: boolean;
  onCerrar: () => void;
  f: Filtros;
  onCambiar: (c: Partial<Filtros>) => void;
  resultado: number;
}) {
  const { estado } = useDemo();
  const conteo = (nombre: string) =>
    estado.clientes.filter((c) => c.etiquetas?.includes(nombre)).length;
  return (
    <Sheet open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="text-[18px]">Filtrar clientes</SheetTitle>
          <SheetDescription>
            Se suman entre sí: la lista muestra a quien cumple todos.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-7 overflow-y-auto px-6 py-2">
          <Grupo titulo="Etiqueta">
            <Opcion
              activo={!f.etiqueta}
              onClick={() => onCambiar({ etiqueta: "" })}
            >
              Cualquiera
            </Opcion>
            {estado.etiquetas.map((e) => (
              <Opcion
                key={e.nombre}
                activo={f.etiqueta === e.nombre}
                onClick={() => onCambiar({ etiqueta: e.nombre })}
              >
                {e.nombre}
                <span className="num text-[11.5px] opacity-60">
                  {conteo(e.nombre)}
                </span>
              </Opcion>
            ))}
          </Grupo>

          <Grupo titulo="Última visita">
            <Opcion
              activo={!f.ultima}
              onClick={() => onCambiar({ ultima: "" })}
            >
              Cualquier fecha
            </Opcion>
            {ULTIMA.map((x) => (
              <Opcion
                key={x.id}
                activo={f.ultima === x.id}
                onClick={() => onCambiar({ ultima: x.id })}
              >
                {x.nombre}
              </Opcion>
            ))}
          </Grupo>

          <Grupo titulo="Acepta mensajes por">
            <Opcion
              activo={!f.permiso}
              onClick={() => onCambiar({ permiso: "" })}
            >
              Da igual
            </Opcion>
            {PERMISO.map((x) => (
              <Opcion
                key={x.id}
                activo={f.permiso === x.id}
                onClick={() => onCambiar({ permiso: x.id })}
              >
                {x.nombre}
              </Opcion>
            ))}
          </Grupo>

          <div className="flex flex-col gap-2.5">
            <label
              htmlFor="f-unidad"
              className="text-[13px] text-muted-foreground"
            >
              Restaurante al que más va
            </label>
            <select
              id="f-unidad"
              value={f.unidad}
              onChange={(e) => onCambiar({ unidad: e.target.value })}
              className="h-10 rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
            >
              <option value="">Cualquier restaurante</option>
              {unidadesEnAlcance(estado.sede)
                .filter((u) => u.id !== "silveri")
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {nombreUnidad(u.id)}
                  </option>
                ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border bg-tile px-3.5 py-3 text-[13.5px]">
            <input
              type="checkbox"
              checked={f.fecha}
              onChange={(e) => onCambiar({ fecha: e.target.checked })}
              className="mt-0.5 size-4 accent-talavera"
            />
            <span>
              Cumpleaños o aniversario en los próximos 30 días
              <span className="mt-0.5 block text-[12.5px] text-muted-foreground">
                Solo de quien dejó su fecha.
              </span>
            </span>
          </label>
        </div>
        <SheetFooter className="flex-row justify-between border-t px-6 py-4">
          <Button
            variant="ghost"
            disabled={contarFiltros(f) === 0}
            onClick={() => onCambiar(SIN_FILTROS)}
          >
            Quitar filtros
          </Button>
          <SheetClose render={<Button />}>
            Ver {plural(resultado, "cliente", "clientes")}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
