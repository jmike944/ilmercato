"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Megaphone,
  MessageCircle,
  Save,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  TIPOS_LISTA,
  VARIABLES_DE,
  aceptaCanal,
  listaDeSeleccion,
  listaPorId,
  llenar,
  todasLasListas,
  type Lista,
  type TipoLista,
} from "@/lib/listas";
import { ESTADO_META, sirvePara } from "@/lib/plantillas";
import { Panel } from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import Cargando from "@/app/(app)/loading";
import { Paso, VistaPrevia } from "./comun";
// Anuncios en Facebook e Instagram: tercer canal de Nueva campaña
import { FormularioAnuncio } from "./anuncio-form";
import { cuentaPublico, publicoDe } from "@/lib/meta";
import { CorreoPrevio, WhatsAppPrevio } from "./plantilla-previa";

type Canal = "whatsapp" | "correo";

const campo =
  "w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

const ORDEN: TipoLista[] = ["comensales", "eventos", "empresas", "etiqueta"];

/**
 * Arma una campaña en tres pasos: a quién (una lista), por dónde y qué dice.
 * Se abre desde una lista, desde un borrador o vacía.
 */
interface Props {
  listaInicial?: string;
  borradorId?: string;
  plantillaInicial?: string;
  /** Abre con el canal «Anuncio en Facebook e Instagram» */
  anuncioInicial?: boolean;
}

export function NuevaCampanaVista(props: Props) {
  // El borrador vive en el navegador: hay que esperar a leerlo antes de llenar el formulario.
  const { listo } = useDemo();
  return listo ? <Formulario {...props} /> : <Cargando />;
}

function Formulario({
  listaInicial,
  borradorId,
  plantillaInicial,
  anuncioInicial,
}: Props) {
  const router = useRouter();
  const { estado, resumenes, guardarBorrador, enviarCampana } = useDemo();
  const borrador = estado.borradores.find((b) => b.id === borradorId);
  const listas = useMemo(() => todasLasListas(estado), [estado]);

  const [listaId, setListaId] = useState(
    borrador?.segmento ??
      (listaInicial && listaPorId(listaInicial, estado)
        ? listaPorId(listaInicial, estado)!.id
        : ""),
  );
  // Un borrador con clientes elegidos a mano conserva esa selección.
  const [seleccion, setSeleccion] = useState(borrador?.clienteIds);
  const base = listaId ? listaPorId(listaId, estado) : null;
  const lista: Lista | null = seleccion
    ? listaDeSeleccion(
        borrador?.nombre ?? "Selección de clientes",
        seleccion,
        base,
        estado,
        resumenes,
      )
    : base;

  const desdePlantilla = estado.plantillas.find(
    (x) => x.id === (borrador?.plantillaId ?? plantillaInicial),
  );
  const [canal, setCanal] = useState<Canal>(
    borrador?.canal ?? desdePlantilla?.canal ?? "whatsapp",
  );
  // Anuncio en Facebook e Instagram en lugar de un mensaje; un borrador siempre es mensaje.
  const [anuncio, setAnuncio] = useState(!borrador && !!anuncioInicial);
  const [plantillaId, setPlantillaId] = useState(desdePlantilla?.id ?? "");
  const plantilla = estado.plantillas.find(
    (x) => x.id === plantillaId && x.canal === canal,
  );
  const [nombre, setNombre] = useState(borrador?.nombre ?? base?.nombre ?? "");
  const [asunto, setAsunto] = useState(
    borrador?.asunto ??
      (desdePlantilla?.canal === "correo"
        ? desdePlantilla.asunto
        : undefined) ??
      base?.asunto ??
      "",
  );
  const [texto, setTexto] = useState(
    borrador?.mensaje ?? desdePlantilla?.cuerpo ?? base?.plantilla ?? "",
  );
  // En WhatsApp solo se puede escribir primero con una plantilla aprobada.
  const waAprobada =
    plantilla?.canal === "whatsapp" && plantilla.estado === "aprobada";
  const opcionesPlantilla = estado.plantillas.filter(
    (x) => x.canal === canal && sirvePara(x, lista?.tipo),
  );
  const elegirPlantilla = (id: string) => {
    setPlantillaId(id);
    const x = estado.plantillas.find((y) => y.id === id);
    if (!x) return;
    setTexto(x.cuerpo);
    if (x.canal === "correo") setAsunto(x.asunto);
  };
  const cambiarCanal = (c: Canal) => {
    setCanal(c);
    // La plantilla es de un canal: al cambiar, se suelta.
    if (plantilla && plantilla.canal !== c) setPlantillaId("");
  };
  const [ejemplo, setEjemplo] = useState(0);

  const miembros = useMemo(
    () => (lista ? lista.miembros(estado, resumenes) : []),
    // La lista se vuelve a armar cuando cambia la selección o los datos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [listaId, seleccion, estado, resumenes],
  );
  const alcance = miembros.filter((m) => aceptaCanal(m.cliente, canal));
  const porCanal = (c: Canal) =>
    miembros.filter((m) => aceptaCanal(m.cliente, c)).length;
  const muestra = alcance.length ? alcance : miembros;
  const m =
    muestra[((ejemplo % muestra.length) + muestra.length) % muestra.length];
  const variables = VARIABLES_DE[lista?.tipo ?? "comensales"];

  const cambiarLista = (id: string) => {
    const nueva = listaPorId(id, estado);
    setListaId(id);
    setSeleccion(undefined);
    setEjemplo(0);
    if (nueva) {
      setNombre(nueva.nombre);
      // Con plantilla elegida se queda su texto; sin ella, el de la lista.
      if (plantilla && sirvePara(plantilla, nueva.tipo)) return;
      setPlantillaId("");
      setAsunto(nueva.asunto);
      setTexto(nueva.plantilla);
    }
  };

  const listo = !!lista && alcance.length > 0 && texto.trim().length >= 10;
  const nombreFinal = nombre.trim() || lista?.nombre || "Campaña";

  const guardar = () => {
    if (!lista) return;
    guardarBorrador(
      {
        segmento: lista.id,
        nombre: nombreFinal,
        clienteIds: seleccion,
        canal,
        asunto: canal === "correo" ? asunto.trim() : undefined,
        mensaje: texto.trim(),
        plantillaId: plantilla?.id,
        alcance: alcance.length,
      },
      borrador?.id,
    );
    toast.success("Borrador guardado", {
      description: `${nombreFinal}: le llegaría a ${alcance.length} clientes.`,
    });
    router.push("/campanas/borradores");
  };

  const enviar = () => {
    if (!lista) return;
    const ids = alcance.map((x) => x.cliente.id);
    const id = enviarCampana(
      {
        nombre: nombreFinal,
        segmento: lista.id,
        publico: lista.regla,
        canal,
        asunto: canal === "correo" ? asunto.trim() || lista.asunto : undefined,
        mensaje: texto.trim(),
        plantillaId: plantilla?.id,
        clienteIds: ids,
        entregados: Math.round(ids.length * 0.97),
        abrieron: 0,
        bajas: 0,
      },
      borrador?.id,
    );
    toast.success("Campaña enviada", {
      description: `Le llega a ${ids.length} clientes. Sus resultados se miden 30 días.`,
    });
    router.push(`/campanas/${id}`);
  };

  // Lo que se ve en la opción de anuncio, según la cuenta de Meta y la lista
  const publicoMeta = lista ? publicoDe(estado, lista.id) : undefined;
  const subAnuncio = !estado.meta.cuenta
    ? "Conecta Meta primero"
    : seleccion
      ? "Solo con una lista completa"
      : !lista
        ? "Para una lista o gente nueva"
        : !publicoMeta
          ? "Manda la lista a Meta"
          : !publicoMeta.listo
            ? "Sincronizando…"
            : `${cuentaPublico(miembros, publicoMeta.tasa).encontrados} en Meta`;
  const selectorCanal = (
    <SelectorCanal
      valor={anuncio ? "anuncio" : canal}
      onChange={(c) => {
        setAnuncio(c === "anuncio");
        if (c !== "anuncio") cambiarCanal(c);
      }}
      whatsapp={porCanal("whatsapp")}
      correo={porCanal("correo")}
      subAnuncio={borrador ? null : subAnuncio}
      anuncioApagado={!!seleccion}
    />
  );
  const paso1 = (
    <Paso n={1} titulo="A quién le escribes">
      {seleccion ? (
        <div className="rounded-xl border bg-tile p-4">
          <p className="text-[14.5px]">{lista?.nombre}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {lista?.regla}
          </p>
          <button
            type="button"
            onClick={() => {
              setSeleccion(undefined);
              if (!base) setListaId("");
            }}
            className="mt-3 text-[13px] text-talavera-ink hover:underline"
          >
            Usar una lista inteligente en su lugar
          </button>
        </div>
      ) : (
        <>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Lista
            <select
              value={listaId}
              onChange={(e) => cambiarLista(e.target.value)}
              className={cn(campo, "h-11")}
            >
              <option value="" disabled>
                Elige una lista
              </option>
              {ORDEN.map((t) => {
                const deTipo = listas.filter((l) => l.tipo === t);
                return deTipo.length ? (
                  <optgroup key={t} label={TIPOS_LISTA[t].nombre}>
                    {deTipo.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nombre}
                      </option>
                    ))}
                  </optgroup>
                ) : null;
              })}
            </select>
          </label>
          {lista ? (
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              <span className="text-foreground">
                {miembros.length} clientes hoy.
              </span>{" "}
              {lista.regla}{" "}
              <Link
                href={`/campanas/listas/${lista.id}`}
                className="text-talavera-ink hover:underline"
              >
                Ver quiénes son
              </Link>
            </p>
          ) : (
            <p className="mt-3 text-[13px] text-muted-foreground">
              Cada lista se arma sola con los datos de visitas y eventos.{" "}
              <Link
                href="/campanas"
                className="text-talavera-ink hover:underline"
              >
                Ver todas las listas
              </Link>
            </p>
          )}
        </>
      )}
    </Paso>
  );

  const encabezado = (
    <PageHeader
      volver={borrador ? "/campanas/borradores" : "/campanas"}
      migas={[
        { nombre: "Campañas", href: "/campanas" },
        borrador
          ? { nombre: "Borradores", href: "/campanas/borradores" }
          : { nombre: "Listas", href: "/campanas" },
        { nombre: borrador ? "Editar borrador" : "Nueva campaña" },
      ]}
      titulo={borrador ? "Editar borrador" : "Nueva campaña"}
    />
  );

  if (anuncio)
    return (
      <div className="flex flex-col gap-5">
        {encabezado}
        <FormularioAnuncio
          paso1={paso1}
          selectorCanal={selectorCanal}
          lista={lista}
          miembros={miembros}
        />
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      {encabezado}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          {paso1}
          <Paso n={2} titulo="Por dónde" apagado={!lista}>
            {selectorCanal}
            <p className="mt-3 text-[13px] text-muted-foreground">
              Solo le llega a quien dio permiso por ese canal: {alcance.length}{" "}
              de {miembros.length}.
            </p>
            {canal === "whatsapp" && !waAprobada && (
              <div className="mt-3 flex gap-3 rounded-xl border border-azafran/40 bg-azafran-soft p-3.5 text-[13px] leading-snug">
                <TriangleAlert
                  className="mt-0.5 size-4 shrink-0 text-azafran-ink"
                  aria-hidden
                />
                <p>
                  WhatsApp solo deja escribirle primero a un cliente con una
                  plantilla aprobada por Meta. Elige una en el paso 3; sin ella,
                  la campaña se guarda como borrador.
                </p>
              </div>
            )}
          </Paso>

          <Paso n={3} titulo="Qué dice" apagado={!lista}>
            <div className="grid gap-3">
              <label className="flex flex-col gap-1.5 text-[13px]">
                Plantilla
                <select
                  value={plantilla?.id ?? ""}
                  onChange={(e) => elegirPlantilla(e.target.value)}
                  className={cn(campo, "h-10")}
                >
                  <option value="">
                    {canal === "correo"
                      ? "Sin plantilla, solo texto"
                      : "Elige una plantilla aprobada"}
                  </option>
                  {opcionesPlantilla.map((x) => (
                    <option
                      key={x.id}
                      value={x.id}
                      disabled={
                        x.canal === "whatsapp" && x.estado !== "aprobada"
                      }
                    >
                      {x.nombre}
                      {x.canal === "whatsapp" && x.estado !== "aprobada"
                        ? `, ${ESTADO_META[x.estado].nombre.toLowerCase()}`
                        : ""}
                    </option>
                  ))}
                </select>
                <span className="text-[12px] text-muted-foreground">
                  {plantilla ? (
                    <>
                      {plantilla.canal === "correo"
                        ? "Usa su diseño; el asunto y el texto se pueden ajustar para esta campaña."
                        : "El texto aprobado no se cambia aquí; solo se llenan las variables."}{" "}
                      <Link
                        href={`/campanas/plantillas/${plantilla.id}`}
                        className="text-talavera-ink hover:underline"
                      >
                        Abrir la plantilla
                      </Link>
                    </>
                  ) : (
                    <Link
                      href={`/campanas/plantillas?canal=${canal}`}
                      className="text-talavera-ink hover:underline"
                    >
                      Ver plantillas de{" "}
                      {canal === "correo" ? "correo" : "WhatsApp"}
                    </Link>
                  )}
                </span>
              </label>
              <label className="flex flex-col gap-1.5 text-[13px]">
                Nombre de la campaña, solo lo ve el equipo
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className={cn(campo, "h-10")}
                />
              </label>
              {canal === "correo" && (
                <label className="flex flex-col gap-1.5 text-[13px]">
                  Asunto del correo
                  <input
                    value={asunto}
                    onChange={(e) => setAsunto(e.target.value)}
                    className={cn(campo, "h-10")}
                  />
                </label>
              )}
              <label className="flex flex-col gap-1.5 text-[13px]">
                Mensaje
                <textarea
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  readOnly={plantilla?.canal === "whatsapp"}
                  rows={6}
                  className={cn(
                    campo,
                    "resize-none p-3.5 leading-relaxed",
                    plantilla?.canal === "whatsapp" &&
                      "bg-tile text-muted-foreground",
                  )}
                />
              </label>
              <div
                className={cn(
                  "flex flex-wrap items-center gap-1.5",
                  plantilla?.canal === "whatsapp" && "hidden",
                )}
              >
                <span className="text-[12px] text-muted-foreground">
                  Se llena con los datos de cada cliente:
                </span>
                {variables.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTexto((t) => `${t.trimEnd()} {${v}}`)}
                    className="h-7 rounded-full border bg-card px-2.5 text-[12px] hover:bg-muted"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </Paso>
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-3">
          <Panel>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px]">
                Así le llega a{" "}
                {m ? m.cliente.nombre.split(" ")[0] : "un cliente"}
              </h2>
              {muestra.length > 1 && (
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label="Ver con el cliente anterior"
                    onClick={() => setEjemplo((x) => x - 1)}
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label="Ver con el siguiente cliente"
                    onClick={() => setEjemplo((x) => x + 1)}
                  >
                    <ChevronRight />
                  </Button>
                </div>
              )}
            </div>
            {m && (
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                {m.empresa ? `${m.empresa.nombre}. ` : ""}
                {m.motivo}
              </p>
            )}
            <div className="mt-4">
              {plantilla?.canal === "correo" ? (
                <CorreoPrevio
                  p={plantilla}
                  m={m}
                  asunto={asunto}
                  cuerpo={texto}
                />
              ) : plantilla?.canal === "whatsapp" ? (
                <WhatsAppPrevio p={plantilla} m={m} />
              ) : (
                <VistaPrevia
                  canal={canal}
                  asunto={asunto}
                  texto={
                    texto.trim() ? llenar(texto, m) : "Escribe el mensaje."
                  }
                />
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border bg-tile p-3">
                <p className="text-[12px] text-muted-foreground">Le llega a</p>
                <p className="display num mt-1 text-[26px] leading-none">
                  {alcance.length}
                </p>
              </div>
              <div className="rounded-xl border bg-tile p-3">
                <p className="text-[12px] text-muted-foreground">Sin permiso</p>
                <p className="display num mt-1 text-[26px] leading-none">
                  {miembros.length - alcance.length}
                </p>
              </div>
            </div>
            {lista && (
              <p className="mt-3 text-[12.5px] leading-snug text-muted-foreground">
                Se mide por las{" "}
                {TIPOS_LISTA[lista.tipo].mide === "visitas"
                  ? "visitas"
                  : "cotizaciones"}{" "}
                de estos clientes en los 30 días siguientes.
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2">
              {(canal === "correo" || waAprobada) && (
                <Button
                  variant="talavera"
                  size="lg"
                  disabled={!listo}
                  onClick={enviar}
                >
                  {canal === "correo" ? <Mail /> : <MessageCircle />}
                  Enviar a {alcance.length} clientes
                </Button>
              )}
              <Button
                variant={
                  canal === "correo" || waAprobada ? "outline" : "talavera"
                }
                size="lg"
                disabled={!listo}
                onClick={guardar}
              >
                <Save />
                Guardar borrador
              </Button>
              {!listo && (
                <p className="text-center text-[12px] text-muted-foreground">
                  {!lista
                    ? "Elige una lista para empezar."
                    : !alcance.length
                      ? "Nadie de esta lista aceptó este canal."
                      : "Escribe el mensaje."}
                </p>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/** Por dónde: mensajes a clientes (WhatsApp, correo) o anuncio en Facebook e Instagram. */
function SelectorCanal({
  valor,
  onChange,
  whatsapp,
  correo,
  subAnuncio,
  anuncioApagado,
}: {
  valor: Canal | "anuncio";
  onChange: (c: Canal | "anuncio") => void;
  whatsapp: number;
  correo: number;
  /** null: sin opción de anuncio (al editar un borrador) */
  subAnuncio: string | null;
  anuncioApagado: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Canal"
      className={cn(
        "grid gap-4",
        subAnuncio !== null && "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
      )}
    >
      <div>
        <p className="mb-2 text-[12px] text-muted-foreground">
          Mensajes a clientes
        </p>
        <div className="grid grid-cols-2 gap-2">
          <OpcionCanal
            activo={valor === "whatsapp"}
            onClick={() => onChange("whatsapp")}
            icono={<MessageCircle />}
            nombre="WhatsApp"
            sub={`${whatsapp} aceptan`}
          />
          <OpcionCanal
            activo={valor === "correo"}
            onClick={() => onChange("correo")}
            icono={<Mail />}
            nombre="Correo"
            sub={`${correo} aceptan`}
          />
        </div>
      </div>
      {subAnuncio !== null && (
        <div>
          <p className="mb-2 text-[12px] text-muted-foreground">Anuncios</p>
          <OpcionCanal
            activo={valor === "anuncio"}
            onClick={() => onChange("anuncio")}
            icono={<Megaphone />}
            nombre="Anuncio en Facebook e Instagram"
            sub={subAnuncio}
            disabled={anuncioApagado}
          />
        </div>
      )}
    </div>
  );
}

function OpcionCanal({
  activo,
  onClick,
  icono,
  nombre,
  sub,
  disabled,
}: {
  activo: boolean;
  onClick: () => void;
  icono: React.ReactNode;
  nombre: string;
  sub: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activo}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-full w-full items-start gap-2.5 rounded-xl border bg-card p-3 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-talavera/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
        activo && "border-talavera bg-talavera-soft hover:bg-talavera-soft",
      )}
    >
      <span
        className={cn(
          "mt-0.5 text-muted-foreground",
          activo && "text-talavera-ink",
        )}
      >
        {icono}
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] leading-tight">{nombre}</span>
        <span className="mt-0.5 block text-[12px] text-muted-foreground">
          {sub}
        </span>
      </span>
    </button>
  );
}
