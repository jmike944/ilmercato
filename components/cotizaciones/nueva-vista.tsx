"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FilePlus2, Save, Search, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  EXTRAS,
  LUGARES,
  SERVICIOS,
  TIPOS_EVENTO,
  organiza,
  totales,
  type DondeId,
  type ExtraId,
  type Organiza,
  type Servicio,
} from "@/lib/data/catalogo";
import type {
  Cotizacion,
  DatosCotizacion,
  OpcionMenu,
  PlatilloSuelto,
  TipoEvento,
} from "@/lib/data/tipos";
import {
  conceptosDe,
  datosDe,
  esLineaMenu,
  extrasDe,
  letra,
  opcionDesdeMenu,
  opcionesDe,
  paqueteDe,
  pagosFacturados,
  precioOpcion,
  resumenCambios,
  versionActual,
} from "@/lib/cotizaciones";
import { controlDe, pagosDe } from "@/lib/eventos";
import {
  AHORA,
  dias,
  dinero,
  local,
  numero,
  partes,
  telefono,
} from "@/lib/formato";
import { Avatar, Nota, Panel, PanelHeader, Pildoras, Vacio } from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import Cargando from "@/app/(app)/loading";
import { EditorMenus, EditorSueltos } from "./menu-editor";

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

export function NuevaCotizacionVista(props: {
  clienteInicial?: string;
  tipoInicial?: string;
}) {
  // El catálogo vive en el navegador: hay que leerlo antes de llenar el formulario.
  const { listo } = useDemo();
  if (!listo) return <Cargando />;
  return <FormularioCotizacion {...props} />;
}

export function EditarCotizacionVista({ id }: { id: string }) {
  const { todo: estado, listo } = useDemo();
  if (!listo) return <Cargando />;
  const q = estado.cotizaciones.find((x) => x.id === id);
  if (!q)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos esta cotización"
          accion={
            <Link
              href="/cotizaciones"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Volver a cotizaciones
            </Link>
          }
        />
      </div>
    );
  return <FormularioCotizacion key={q.id} q={q} />;
}

/** Formulario de cotización: para crear una nueva o guardar una versión nueva. */
function FormularioCotizacion({
  q,
  clienteInicial,
  tipoInicial,
}: {
  q?: Cotizacion;
  clienteInicial?: string;
  tipoInicial?: string;
}) {
  const router = useRouter();
  const { todo: estado, crearCliente, crearCotizacion, editarCotizacion } =
    useDemo();
  const [clienteId, setClienteId] = useState<string | null>(
    q?.clienteId ?? clienteInicial ?? null,
  );
  const [busqueda, setBusqueda] = useState("");
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoTel, setNuevoTel] = useState("");
  const [tipo, setTipo] = useState<TipoEvento>(
    q?.tipo ??
      (tipoInicial && tipoInicial in TIPOS_EVENTO
        ? (tipoInicial as TipoEvento)
        : "boda"),
  );
  const [fecha, setFecha] = useState(aInput(q?.fechaEvento ?? dias(90, AHORA)));
  const [invitados, setInvitados] = useState(q?.invitados ?? 120);
  const [quien, setQuien] = useState<Organiza>(
    q ? organiza(q.lugar) : "il-mercato",
  );
  const [lugar, setLugar] = useState(q?.lugar ?? LUGARES[0].nombre);
  const [opciones, setOpciones] = useState<OpcionMenu[]>(() => {
    if (q) return opcionesDe(q);
    const m =
      estado.catalogo.menus.find((x) => x.id === "italiano") ??
      estado.catalogo.menus[0];
    return m ? [opcionDesdeMenu(m, estado.catalogo.platillos)] : [];
  });
  const [elegida, setElegida] = useState<number | undefined>(q?.menuElegido);
  const [sueltos, setSueltos] = useState<PlatilloSuelto[]>(q?.sueltos ?? []);
  const [extras, setExtras] = useState<ExtraId[]>(
    q ? extrasDe(q.conceptos) : ["barra", "mobiliario"],
  );
  const [anticipo, setAnticipo] = useState(q?.anticipoPct ?? 0.3);
  const [nota, setNota] = useState("");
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
  const inv = Math.max(0, invitados);
  const conElegida = opciones.length > 1 ? elegida : undefined;
  const conceptos = conceptosDe({
    opciones,
    elegida: conElegida,
    sueltos,
    extras,
    invitados: inv,
  });
  const t = totales(conceptos, anticipo);
  const porElegir = opciones.length > 1 && conElegida == null;
  const otros = conceptos.filter((c) => !esLineaMenu(c));
  const porOpcion = opciones.map((o, i) => ({
    letra: letra(i),
    nombre: o.nombre,
    precio: precioOpcion(o),
    ...totales(
      [
        { concepto: "menú", cantidad: inv, precio: precioOpcion(o) },
        ...otros,
      ],
      anticipo,
    ),
  }));

  const apellido =
    (cliente?.nombre ?? nuevoNombre).trim().split(/\s+/)[1] ?? "";
  const titulo =
    q && tipo === q.tipo
      ? q.titulo
      : `${TIPOS_EVENTO[tipo]}${apellido ? ` ${apellido}` : ""}`;

  // Al editar: lo que ya pagó no cambia y el saldo se recalcula con el total nuevo.
  const control = q ? controlDe(estado, q) : null;
  const conAnticipo = !!q?.historial.some((h) => h.etapa === "anticipo");
  const proyectado =
    q && control
      ? pagosDe(
          {
            ...q,
            conceptos,
            anticipoPagado: conAnticipo
              ? (q.anticipoPagado ??
                totales(q.conceptos, q.anticipoPct).anticipo)
              : undefined,
          },
          control,
        )
      : null;
  const facturados = q && control ? pagosFacturados(q, control) : [];
  const siguiente = q ? versionActual(q).n + 1 : 1;

  // Al editar se respeta la hora del evento; al crear, 19:00.
  const fechaMs = (() => {
    if (!fecha) return q?.fechaEvento ?? AHORA;
    const [y, m, d] = fecha.split("-").map(Number);
    const h = q ? partes(q.fechaEvento) : null;
    return local(y, m - 1, d, h?.hora ?? 19, h?.minuto ?? 0);
  })();
  const l = LUGARES.find((x) => x.nombre === lugar)!;
  const datos: DatosCotizacion = {
    tipo,
    titulo,
    unidad: l.unidad,
    lugar: l.nombre,
    fechaEvento: fechaMs,
    invitados,
    paquete: paqueteDe(opciones, conElegida),
    conceptos,
    anticipoPct: anticipo,
    menus: opciones,
    menuElegido: conElegida,
    sueltos,
  };
  const resumenAuto = q ? resumenCambios(datosDe(q), datos) : "";

  function datosNuevos(): DatosCotizacion | null {
    if (!fecha) {
      setError("Elige la fecha del evento.");
      return null;
    }
    if (invitados < 10) {
      setError("Escribe cuántos invitados son (mínimo 10).");
      return null;
    }
    if (!opciones.length && !extras.length && !sueltos.length) {
      setError("Elige un menú, un platillo o al menos un servicio.");
      return null;
    }
    return datos;
  }

  function crear() {
    if (
      !cliente &&
      (!nuevoNombre.trim() || nuevoTel.replace(/\D/g, "").length !== 10)
    )
      return setError(
        "Elige un cliente o escribe nombre y teléfono de 10 dígitos.",
      );
    const listos = datosNuevos();
    if (!listos) return;
    setError(null);
    const c = cliente ?? crearCliente(nuevoNombre, nuevoTel);
    const nueva = crearCotizacion({ ...listos, clienteId: c.id });
    toast.success(`Cotización ${nueva.folio} creada`, {
      description:
        "Ya está en el pipeline como solicitada. Mándala por WhatsApp o descárgala en PDF.",
    });
    router.push(`/cotizaciones/${nueva.id}`);
  }

  function guardarVersion() {
    if (!q) return;
    const listos = datosNuevos();
    if (!listos) return;
    if (!resumenAuto && !nota.trim())
      return setError("Todavía no cambias nada de la cotización.");
    setError(null);
    editarCotizacion(q.id, listos, nota.trim() || resumenAuto);
    toast.success(`${q.folio}: versión ${siguiente} guardada`, {
      description:
        "El cliente ve siempre la versión más reciente. Mándasela por WhatsApp desde la cotización.",
    });
    router.push(`/cotizaciones/${q.id}`);
  }


  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver={q ? `/cotizaciones/${q.id}` : "/cotizaciones"}
        migas={
          q
            ? [
                { nombre: "Cotizaciones", href: "/cotizaciones" },
                { nombre: q.folio, href: `/cotizaciones/${q.id}` },
                { nombre: "Editar" },
              ]
            : [
                { nombre: "Cotizaciones", href: "/cotizaciones" },
                { nombre: "Nueva" },
              ]
        }
        titulo={q ? `Editar ${q.folio}` : "Nueva cotización"}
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
                {!q && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Quitar cliente"
                    onClick={() => setClienteId(null)}
                  >
                    <X />
                  </Button>
                )}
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

          <EditorMenus
            opciones={opciones}
            onOpciones={setOpciones}
            elegida={elegida}
            onElegida={setElegida}
          />

          <EditorSueltos
            sueltos={sueltos}
            onSueltos={setSueltos}
            invitados={inv}
          />

          <Panel>
            <PanelHeader
              title="Servicios"
              right={
                <span className="text-[12.5px] text-muted-foreground">
                  Se puede cotizar solo bebidas, coctelería o postres
                </span>
              }
            />
            <div className="mt-4 flex flex-col gap-4">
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
                            <span className="num text-right text-muted-foreground">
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
                  <span className="text-muted-foreground">
                    {porElegir && esLineaMenu(c)
                      ? `Menú, según la opción que elija (${opciones.length})`
                      : c.concepto}
                  </span>
                  <span className="num shrink-0">
                    {porElegir && esLineaMenu(c)
                      ? "–"
                      : dinero(c.cantidad * c.precio)}
                  </span>
                </li>
              ))}
            </ul>
            {porElegir ? (
              <ul className="mt-4 flex flex-col gap-2 border-t pt-3 text-[13px]">
                {porOpcion.map((o) => (
                  <li
                    key={o.letra}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <span className="min-w-0">
                      Total con la opción {o.letra}
                      <span className="block truncate text-[12px] text-muted-foreground">
                        {o.nombre}, {dinero(o.precio)} por persona
                      </span>
                    </span>
                    <span className="display num shrink-0 text-[22px] leading-none">
                      {dinero(o.total)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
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
            )}
            {proyectado && proyectado.pagado > 0 ? (
              <div className="mt-4 rounded-xl border bg-tile p-3 text-[13px]">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Ya pagó</span>
                  <span className="num">{dinero(proyectado.pagado)}</span>
                </div>
                <div className="mt-1 flex justify-between gap-3">
                  <span>Saldo con esta versión</span>
                  <span className="num">{dinero(proyectado.saldo)}</span>
                </div>
                <p className="mt-2 text-[12.5px] text-muted-foreground">
                  El anticipo que ya pagó no cambia; el saldo se recalcula con
                  el total nuevo.
                </p>
              </div>
            ) : (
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
                      {a * 100}%
                      {porElegir ? "" : `, ${dinero(Math.round(t.total * a))}`}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {q && facturados.length > 0 && (
              <p
                className="mt-4 flex items-start gap-2 rounded-xl border border-azafran/40 bg-azafran-soft px-3 py-2.5 text-[12.5px] leading-snug text-azafran-ink"
                role="note"
              >
                <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                {facturados.length === 1
                  ? `El ${facturados[0].nombre.toLowerCase()} ya está facturado.`
                  : `${facturados.length} pagos ya están facturados.`}{" "}
                Si cambia el total, puede que haya que rehacer la factura.
              </p>
            )}

            {q && (
              <label className="mt-4 flex flex-col gap-1.5 text-[13px]">
                Qué cambió
                <textarea
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  rows={2}
                  placeholder={resumenAuto || "Ej. Subieron a 140 invitados"}
                  className="w-full rounded-xl border bg-card px-3.5 py-2.5 text-[14px] outline-none placeholder:text-muted-foreground focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
                />
                <span className="text-[12px] text-muted-foreground">
                  Si lo dejas vacío, se guarda lo que ves en gris.
                </span>
              </label>
            )}

            {error && (
              <p className="mt-4 text-[13px] text-chile" role="alert">
                {error}
              </p>
            )}
            {q ? (
              <Button
                variant="talavera"
                size="lg"
                className="mt-5 w-full"
                onClick={guardarVersion}
              >
                <Save />
                Guardar versión {siguiente}
              </Button>
            ) : (
              <Button
                variant="talavera"
                size="lg"
                className="mt-5 w-full"
                onClick={crear}
              >
                <FilePlus2 />
                Crear cotización
              </Button>
            )}
            <Nota className="mt-3">
              {q
                ? "La versión anterior queda en el historial de la cotización."
                : "Precios de ejemplo. El grupo define sus menús, platillos y precios en Menús y platillos."}
            </Nota>
          </Panel>
        </div>
      </div>
    </div>
  );
}
