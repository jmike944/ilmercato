"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FilePlus2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  EXTRAS,
  LUGARES,
  PAQUETES,
  SERVICIOS,
  SIN_MENU,
  TIPOS_EVENTO,
  armarConceptos,
  totales,
  type DondeId,
  type ExtraId,
  type Organiza,
  type PaqueteId,
  type Servicio,
} from "@/lib/data/catalogo";
import type { TipoEvento } from "@/lib/data/tipos";
import {
  AHORA,
  dias,
  dinero,
  local,
  numero,
  partes,
  telefono,
} from "@/lib/formato";
import { Avatar, Nota, Panel, PanelHeader, Pildoras } from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";

const campo =
  "h-11 w-full rounded-xl border bg-card px-3.5 text-[15px] outline-none placeholder:text-muted-foreground focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

const GRUPOS_EXTRAS: Servicio[] = ["bebidas", "postres", "montaje"];

// Los salones ejecutivos van aparte: no están dentro de ningún restaurante.
const GRUPOS_LUGAR: {
  nombre: string;
  organiza: Organiza;
  donde: (d: DondeId) => boolean;
}[] = [
  {
    nombre: "Restaurantes",
    organiza: "il-mercato",
    donde: (d) => d !== "salones" && d !== "jardin" && d !== "catering",
  },
  {
    nombre: "Salones ejecutivos",
    organiza: "il-mercato",
    donde: (d) => d === "salones",
  },
  { nombre: "Jardín", organiza: "il-mercato", donde: (d) => d === "jardin" },
  {
    nombre: "Catering de Silveri",
    organiza: "silveri",
    donde: (d) => d === "catering",
  },
];

function aInput(ms: number) {
  const p = partes(ms);
  return `${p.anio}-${String(p.mes + 1).padStart(2, "0")}-${String(p.dia).padStart(2, "0")}`;
}

export function NuevaCotizacionVista({
  clienteInicial,
  tipoInicial,
}: {
  clienteInicial?: string;
  tipoInicial?: string;
}) {
  const router = useRouter();
  const { estado, crearCliente, crearCotizacion } = useDemo();
  const [clienteId, setClienteId] = useState<string | null>(
    clienteInicial ?? null,
  );
  const [busqueda, setBusqueda] = useState("");
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoTel, setNuevoTel] = useState("");
  const [tipo, setTipo] = useState<TipoEvento>(
    tipoInicial && tipoInicial in TIPOS_EVENTO
      ? (tipoInicial as TipoEvento)
      : "boda",
  );
  const [fecha, setFecha] = useState(aInput(dias(90, AHORA)));
  const [invitados, setInvitados] = useState(120);
  const [quien, setQuien] = useState<Organiza>("il-mercato");
  const [lugar, setLugar] = useState(LUGARES[0].nombre);
  const [paquete, setPaquete] = useState<PaqueteId | null>("italiano");
  const [extras, setExtras] = useState<ExtraId[]>(["barra", "mobiliario"]);
  const [anticipo, setAnticipo] = useState(0.3);
  const [error, setError] = useState<string | null>(null);

  const cliente = estado.clientes.find((c) => c.id === clienteId);
  const sugeridos = useMemo(() => {
    const t = busqueda.trim().toLowerCase();
    if (t.length < 2) return [];
    const d = t.replace(/\D/g, "");
    return estado.clientes
      .filter(
        (c) =>
          c.nombre.toLowerCase().includes(t) ||
          (d.length >= 3 && c.telefono.includes(d)),
      )
      .slice(0, 5);
  }, [busqueda, estado.clientes]);

  const destino = LUGARES.find((l) => l.nombre === lugar)?.destino;
  const conceptos = armarConceptos(paquete, extras, Math.max(0, invitados));
  const t = totales(conceptos, anticipo);
  const apellido =
    (cliente?.nombre ?? nuevoNombre).trim().split(/\s+/)[1] ?? "";
  const titulo = `${TIPOS_EVENTO[tipo]}${apellido ? ` ${apellido}` : ""}`;

  function crear() {
    if (
      !cliente &&
      (!nuevoNombre.trim() || nuevoTel.replace(/\D/g, "").length !== 10)
    )
      return setError(
        "Elige un cliente o escribe nombre y teléfono de 10 dígitos.",
      );
    if (!fecha) return setError("Elige la fecha del evento.");
    if (invitados < 10)
      return setError("Escribe cuántos invitados son (mínimo 10).");
    if (!paquete && extras.length === 0)
      return setError("Elige un menú o al menos un servicio.");
    setError(null);
    const c = cliente ?? crearCliente(nuevoNombre, nuevoTel);
    const [y, m, d] = fecha.split("-").map(Number);
    const l = LUGARES.find((x) => x.nombre === lugar)!;
    const q = crearCotizacion({
      clienteId: c.id,
      tipo,
      titulo,
      unidad: l.unidad,
      lugar: l.nombre,
      fechaEvento: local(y, m - 1, d, 19),
      invitados,
      paquete: PAQUETES.find((p) => p.id === paquete)?.nombre ?? SIN_MENU,
      conceptos,
      anticipoPct: anticipo,
    });
    toast.success(`Cotización ${q.folio} creada`, {
      description:
        "Ya está en el pipeline como solicitada. Descárgala en PDF o muévela a enviada.",
    });
    router.push(`/cotizaciones/${q.id}`);
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/cotizaciones"
        migas={[
          { nombre: "Cotizaciones", href: "/cotizaciones" },
          { nombre: "Nueva" },
        ]}
        titulo="Nueva cotización"
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader title="Cliente" />
            {cliente ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl border bg-tile p-3">
                <Avatar nombre={cliente.nombre} />
                <span className="min-w-0 flex-1 text-[14px]">
                  {cliente.nombre}
                  <span className="num block text-[12.5px] text-muted-foreground">
                    {telefono(cliente.telefono)}
                  </span>
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Quitar cliente"
                  onClick={() => setClienteId(null)}
                >
                  <X />
                </Button>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-4">
                <div className="relative">
                  <label className={cn(campo, "flex items-center gap-2")}>
                    <Search
                      className="size-4 text-muted-foreground"
                      aria-hidden
                    />
                    <span className="sr-only">Buscar cliente existente</span>
                    <input
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      placeholder="Buscar por nombre o teléfono"
                      className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
                    />
                  </label>
                  {sugeridos.length > 0 && (
                    <ul className="mt-2 flex flex-col gap-1 rounded-xl border p-1.5">
                      {sugeridos.map((c) => (
                        <li key={c.id}>
                          <button
                            type="button"
                            onClick={() => setClienteId(c.id)}
                            className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-muted"
                          >
                            <Avatar nombre={c.nombre} className="size-8" />
                            <span className="text-[13.5px]">
                              {c.nombre}
                              <span className="num block text-[12px] text-muted-foreground">
                                {telefono(c.telefono)}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <p className="text-[12.5px] text-muted-foreground">
                  ¿Es nuevo? Escribe sus datos y se crea su perfil.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={nuevoNombre}
                    onChange={(e) => setNuevoNombre(e.target.value)}
                    placeholder="Nombre completo"
                    className={campo}
                    aria-label="Nombre del cliente nuevo"
                  />
                  <input
                    value={nuevoTel}
                    onChange={(e) => setNuevoTel(e.target.value)}
                    placeholder="Teléfono, 10 dígitos"
                    inputMode="tel"
                    className={cn(campo, "num")}
                    aria-label="Teléfono del cliente nuevo"
                  />
                </div>
              </div>
            )}
          </Panel>

          <Panel>
            <PanelHeader title="Evento" />
            <fieldset className="mt-4">
              <legend className="mb-2 text-[13px]">Tipo</legend>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={tipo === k}
                    onClick={() => setTipo(k)}
                    className={cn(
                      "h-9 rounded-full border px-3.5 text-[13px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                      tipo === k
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-card hover:bg-muted",
                    )}
                  >
                    {TIPOS_EVENTO[k]}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-[13px]">
                Fecha
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className={cn(campo, "num")}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[13px]">
                Invitados
                <input
                  type="number"
                  min={10}
                  step={5}
                  value={invitados}
                  onChange={(e) => setInvitados(Number(e.target.value))}
                  className={cn(campo, "num")}
                />
              </label>
            </div>
            <fieldset className="mt-5 border-t pt-5">
              <legend className="sr-only">Dónde</legend>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[13px]">Dónde</span>
                <Pildoras
                  etiqueta="Quién da el evento"
                  valor={quien}
                  onChange={(v) => {
                    setQuien(v);
                    setLugar(LUGARES.find((l) => l.organiza === v)!.nombre);
                  }}
                  opciones={[
                    { id: "il-mercato", nombre: "En Il Mercato" },
                    { id: "silveri", nombre: "Catering de Silveri" },
                  ]}
                />
              </div>
              <label className="mt-3 flex flex-col gap-1.5 text-[13px]">
                {quien === "il-mercato" ? "Restaurante o salón" : "Destino"}
                <select
                  value={lugar}
                  onChange={(e) => setLugar(e.target.value)}
                  className={campo}
                >
                  {GRUPOS_LUGAR.filter((g) => g.organiza === quien).map((g) => (
                    <optgroup key={g.nombre} label={g.nombre}>
                      {LUGARES.filter((l) => g.donde(l.donde)).map((l) => (
                        <option key={l.nombre}>{l.nombre}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              {destino && (
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                  {destino.zona}, traslado de {destino.traslado}.{" "}
                  {destino.enElLugar}.
                </p>
              )}
            </fieldset>
          </Panel>

          <Panel>
            <PanelHeader
              title="Menú y servicios"
              right={
                <span className="text-[12.5px] text-muted-foreground">
                  Se puede cotizar solo bebidas, coctelería o postres
                </span>
              }
            />
            <div
              className="mt-4 grid gap-2.5 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Paquete"
            >
              {PAQUETES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={paquete === p.id}
                  onClick={() => setPaquete(p.id)}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                    paquete === p.id
                      ? "border-talavera bg-talavera-soft"
                      : "bg-card hover:bg-muted",
                  )}
                >
                  <span className="text-[14px]">{p.nombre}</span>
                  <span className="num text-[12.5px] text-muted-foreground">
                    {dinero(p.precio)} por persona
                  </span>
                </button>
              ))}
              <button
                type="button"
                role="radio"
                aria-checked={paquete === null}
                onClick={() => setPaquete(null)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border border-dashed p-3.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  paquete === null
                    ? "border-solid border-talavera bg-talavera-soft"
                    : "bg-card hover:bg-muted",
                )}
              >
                <span className="text-[14px]">Sin menú</span>
                <span className="text-[12.5px] text-muted-foreground">
                  Solo bebidas, coctelería o postres
                </span>
              </button>
            </div>
            <div className="mt-5 flex flex-col gap-4">
              {GRUPOS_EXTRAS.map((g) => (
                <fieldset key={g}>
                  <legend className="mb-2 text-[13px] text-muted-foreground">
                    {g === "bebidas" ? "Bebidas y coctelería" : SERVICIOS[g]}
                  </legend>
                  <ul className="flex flex-col divide-y rounded-xl border">
                    {EXTRAS.filter((x) =>
                      g === "bebidas"
                        ? x.servicio === "bebidas" || x.servicio === "mixologia"
                        : x.servicio === g,
                    ).map((x) => {
                      const on = extras.includes(x.id);
                      return (
                        <li key={x.id}>
                          <label className="flex cursor-pointer items-center gap-3 px-3.5 py-3 text-[13.5px]">
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() =>
                                setExtras((xs) =>
                                  on
                                    ? xs.filter((y) => y !== x.id)
                                    : [...xs, x.id],
                                )
                              }
                              className="size-4 accent-[var(--talavera)]"
                            />
                            <span className="flex-1">{x.nombre}</span>
                            <span className="num text-muted-foreground">
                              {dinero(x.precio)}
                              {x.porPersona ? " por persona" : ""}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>
              ))}
            </div>
          </Panel>
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-3">
          <Panel>
            <PanelHeader
              title={titulo}
              count={`${numero(invitados)} invitados`}
            />
            <ul className="mt-4 flex flex-col gap-2 text-[13px]">
              {conceptos.map((c, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{c.concepto}</span>
                  <span className="num shrink-0">
                    {dinero(c.cantidad * c.precio)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-1.5 border-t pt-3 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="num">{dinero(t.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">IVA 16%</dt>
                <dd className="num">{dinero(t.iva)}</dd>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <dt>Total</dt>
                <dd className="display num text-[32px] leading-none">
                  {dinero(t.total)}
                </dd>
              </div>
            </dl>
            <fieldset className="mt-4">
              <legend className="mb-2 text-[13px]">
                Anticipo para apartar la fecha
              </legend>
              <div className="flex gap-1.5">
                {[0.3, 0.5].map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={anticipo === a}
                    onClick={() => setAnticipo(a)}
                    className={cn(
                      "h-9 flex-1 rounded-full border text-[13px] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                      anticipo === a
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-card hover:bg-muted",
                    )}
                  >
                    {a * 100}%, {dinero(Math.round(t.total * a))}
                  </button>
                ))}
              </div>
            </fieldset>
            {error && (
              <p className="mt-4 text-[13px] text-chile" role="alert">
                {error}
              </p>
            )}
            <Button
              variant="talavera"
              size="lg"
              className="mt-5 w-full"
              onClick={crear}
            >
              <FilePlus2 />
              Crear cotización
            </Button>
            <Nota className="mt-3">
              Precios de ejemplo. Se cargan los reales a partir de una
              cotización actual de Silveri.
            </Nota>
          </Panel>
        </div>
      </div>
    </div>
  );
}
