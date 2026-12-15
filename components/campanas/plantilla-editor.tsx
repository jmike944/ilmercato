"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { MARCAS, type MarcaId } from "@/lib/data/grupo";
import { hace } from "@/lib/formato";
import {
  ESTADO_META,
  LIMITE,
  PARA,
  VARIABLES_PARA,
  contenido,
  contenidoMeta,
  formatoMeta,
  plantillaNueva,
  revisar,
  tipoDeLista,
  usosDe,
} from "@/lib/plantillas";
import type {
  BotonWhatsApp,
  ParaPlantilla,
  Plantilla,
  PlantillaCorreo,
  PlantillaWhatsApp,
} from "@/lib/data/tipos";
import { Panel, PanelHeader, Pildoras, Pill, Vacio } from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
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
import { useListas } from "./comun";
import { CorreoPrevio, WhatsAppPrevio } from "./plantilla-previa";

export function PlantillaEditorVista({
  id,
  canal,
}: {
  id?: string;
  canal?: string;
}) {
  // Las plantillas viven en el navegador: hay que leerlas antes de editar.
  const { estado, listo } = useDemo();
  if (!listo) return <Cargando />;
  if (!id)
    return (
      <Editor
        inicial={plantillaNueva(canal === "whatsapp" ? "whatsapp" : "correo")}
      />
    );
  const p = estado.plantillas.find((x) => x.id === id);
  if (!p)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos esta plantilla"
          accion={
            <Link
              href="/campanas/plantillas"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Ver todas las plantillas
            </Link>
          }
        />
      </div>
    );
  return <Editor key={p.id} inicial={p} />;
}

/** Campos de texto donde se pueden poner variables */
type CampoTexto = "asunto" | "preencabezado" | "titulo" | "cuerpo" | "firma";

const MARCAS_CORREO: { id: PlantillaCorreo["marca"]; nombre: string }[] = [
  { id: "grupo", nombre: "Il Mercato, el grupo" },
  ...(Object.keys(MARCAS) as MarcaId[]).map((id) => ({
    id,
    nombre: MARCAS[id].nombre,
  })),
];

const TIPOS_BOTON: { id: BotonWhatsApp["tipo"]; nombre: string }[] = [
  { id: "respuesta", nombre: "Respuesta rápida" },
  { id: "enlace", nombre: "Abrir enlace" },
  { id: "llamar", nombre: "Llamar" },
];

function Editor({ inicial }: { inicial: Plantilla }) {
  const router = useRouter();
  const { estado, guardarPlantilla, borrarPlantilla, responderMeta } =
    useDemo();
  const esNueva = !inicial.id;
  const guardada = estado.plantillas.find((x) => x.id === inicial.id);
  const [p, setP] = useState<Plantilla>(inicial);
  const [foco, setFoco] = useState<CampoTexto>("cuerpo");
  const [borrar, setBorrar] = useState(false);
  const [ejemplo, setEjemplo] = useState(0);
  const refs = useRef<
    Partial<Record<CampoTexto, HTMLInputElement | HTMLTextAreaElement | null>>
  >({});

  const cambiar = (c: Partial<PlantillaCorreo> | Partial<PlantillaWhatsApp>) =>
    setP((x) => ({ ...x, ...c }) as Plantilla);

  // Clientes de ejemplo para la vista previa, de las listas de ese tipo.
  const listas = useListas();
  const miembros = useMemo(() => {
    const tipo = tipoDeLista(p.para);
    const vistos = new Set<string>();
    return listas
      .filter((x) => x.lista.tipo === tipo)
      .flatMap((x) => x.miembros)
      .filter((m) =>
        vistos.has(m.cliente.id) ? false : (vistos.add(m.cliente.id), true),
      )
      .slice(0, 30);
  }, [listas, p.para]);
  const m = miembros.length
    ? miembros[
        ((ejemplo % miembros.length) + miembros.length) % miembros.length
      ]
    : undefined;

  const { errores, consejos } = revisar(p);
  const sinCambios =
    !esNueva && guardada && contenido(guardada) === contenido(p);
  const vaARevision =
    p.canal === "whatsapp" &&
    (esNueva ||
      guardada?.canal !== "whatsapp" ||
      contenidoMeta(guardada) !== contenidoMeta(p));
  const variables = VARIABLES_PARA[p.para];

  /** Pone la variable donde está el cursor del último campo que se tocó. */
  const insertar = (v: string) => {
    const campoActivo: CampoTexto = p.canal === "whatsapp" ? "cuerpo" : foco;
    const el = refs.current[campoActivo];
    const actual = String(
      (p as unknown as Record<string, string | undefined>)[campoActivo] ?? "",
    );
    const desde = el?.selectionStart ?? actual.length;
    const hasta = el?.selectionEnd ?? desde;
    const marca = `{${v}}`;
    cambiar({
      [campoActivo]: actual.slice(0, desde) + marca + actual.slice(hasta),
    });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(desde + marca.length, desde + marca.length);
    });
  };

  const guardar = () => {
    const id = p.id || `pl-${Date.now().toString(36)}`;
    let final: Plantilla = { ...p, id, nombre: p.nombre.trim() };
    if (final.canal === "whatsapp" && vaARevision)
      final = { ...final, estado: "revision", motivoRechazo: undefined };
    guardarPlantilla(final);
    toast.success(
      final.canal === "whatsapp" && vaARevision
        ? "Plantilla enviada a revisión de Meta"
        : "Plantilla guardada",
      {
        description:
          final.canal === "whatsapp" && vaARevision
            ? "Suele tardar de unos minutos a 24 horas. En esta demo puedes simular la respuesta."
            : final.nombre,
      },
    );
    if (esNueva) router.replace(`/campanas/plantillas/${id}`);
    else setP(final);
  };

  const duplicar = () => {
    const id = `pl-${Date.now().toString(36)}`;
    const copia: Plantilla =
      p.canal === "whatsapp"
        ? { ...p, id, nombre: `${p.nombre} (copia)`, estado: "revision" }
        : { ...p, id, nombre: `${p.nombre} (copia)` };
    guardarPlantilla(copia);
    toast.success("Plantilla duplicada", { description: copia.nombre });
    router.push(`/campanas/plantillas/${id}`);
  };

  const usos = guardada ? usosDe(estado, guardada.id) : null;
  const estadoMeta =
    guardada?.canal === "whatsapp" ? ESTADO_META[guardada.estado] : null;
  const titulo = esNueva
    ? p.canal === "correo"
      ? "Nueva plantilla de correo"
      : "Nueva plantilla de WhatsApp"
    : inicial.nombre || "Plantilla";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/campanas/plantillas"
        migas={[
          { nombre: "Campañas", href: "/campanas" },
          { nombre: "Plantillas", href: "/campanas/plantillas" },
          { nombre: esNueva ? "Nueva" : inicial.nombre },
        ]}
        titulo={titulo}
        insignia={
          <InsigniaTitulo tono="contorno">
            {p.canal === "correo" ? "Correo" : "WhatsApp"}
          </InsigniaTitulo>
        }
        acciones={
          !esNueva && (
            <>
              <Button variant="outline" onClick={duplicar}>
                <Copy />
                Duplicar
              </Button>
              <Button variant="outline" onClick={() => setBorrar(true)}>
                <Trash2 />
                Borrar
              </Button>
              {(guardada?.canal === "correo" ||
                (guardada?.canal === "whatsapp" &&
                  guardada.estado === "aprobada")) && (
                <Button
                  render={
                    <Link href={`/campanas/nueva?plantilla=${inicial.id}`} />
                  }
                  nativeButton={false}
                >
                  <Send />
                  Usar en una campaña
                </Button>
              )}
            </>
          )
        }
        debajo={
          !esNueva &&
          usos && (
            <p className="text-[13px] text-muted-foreground">
              Editada {hace(inicial.actualizada)}.{" "}
              {usos.enviadas
                ? `Se usó en ${usos.enviadas} ${usos.enviadas === 1 ? "campaña" : "campañas"}; los cambios no tocan lo ya enviado.`
                : "Todavía no se usa en ninguna campaña."}
            </p>
          )
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader title="La plantilla" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Campo etiqueta="Nombre, solo lo ve el equipo">
                <input
                  value={p.nombre}
                  onChange={(e) => cambiar({ nombre: e.target.value })}
                  placeholder={
                    p.canal === "correo"
                      ? "Te extrañamos"
                      : "Regreso de comensal"
                  }
                  className={campo}
                />
              </Campo>
              <Campo
                etiqueta="Para"
                ayuda="Define qué variables tienen dato y en qué listas aparece."
              >
                <select
                  value={p.para}
                  onChange={(e) =>
                    cambiar({ para: e.target.value as ParaPlantilla })
                  }
                  className={campo}
                >
                  {(Object.keys(PARA) as ParaPlantilla[]).map((k) => (
                    <option key={k} value={k}>
                      {PARA[k]}
                    </option>
                  ))}
                </select>
              </Campo>
              {p.canal === "correo" ? (
                <Campo
                  etiqueta="Marca del encabezado"
                  ayuda="Color y nombre con los que firma el correo."
                >
                  <select
                    value={p.marca}
                    onChange={(e) =>
                      cambiar({
                        marca: e.target.value as PlantillaCorreo["marca"],
                      })
                    }
                    className={campo}
                  >
                    {MARCAS_CORREO.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.nombre}
                      </option>
                    ))}
                  </select>
                </Campo>
              ) : (
                <div className="flex flex-col gap-1.5 text-[13px] sm:col-span-2">
                  Categoría en Meta
                  <Pildoras
                    etiqueta="Categoría en Meta"
                    valor={p.categoria}
                    onChange={(categoria) => cambiar({ categoria })}
                    opciones={[
                      { id: "marketing", nombre: "Marketing" },
                      { id: "utilidad", nombre: "Utilidad" },
                    ]}
                  />
                  <span className="text-[12px] text-muted-foreground">
                    {p.categoria === "marketing"
                      ? "Promociones e invitaciones a volver. El cliente puede bloquearlas."
                      : "Avisos de algo que el cliente ya contrató: saldo, confirmación, cambio de horario. Sin promociones."}
                  </span>
                </div>
              )}
            </div>
          </Panel>

          {p.canal === "correo" ? (
            <>
              <Panel>
                <PanelHeader title="En la bandeja de entrada" />
                <div className="mt-4 grid gap-3">
                  <CampoContado
                    etiqueta="Asunto"
                    valor={p.asunto}
                    sugerido={60}
                  >
                    <input
                      ref={(el) => {
                        refs.current.asunto = el;
                      }}
                      value={p.asunto}
                      onFocus={() => setFoco("asunto")}
                      onChange={(e) => cambiar({ asunto: e.target.value })}
                      className={campo}
                    />
                  </CampoContado>
                  <CampoContado
                    etiqueta="Texto de vista previa"
                    ayuda="Se lee junto al asunto antes de abrir el correo."
                    valor={p.preencabezado}
                    sugerido={90}
                  >
                    <input
                      ref={(el) => {
                        refs.current.preencabezado = el;
                      }}
                      value={p.preencabezado}
                      onFocus={() => setFoco("preencabezado")}
                      onChange={(e) =>
                        cambiar({ preencabezado: e.target.value })
                      }
                      className={campo}
                    />
                  </CampoContado>
                </div>
              </Panel>

              <Panel>
                <PanelHeader title="El correo" />
                <div className="mt-4 grid gap-3">
                  <Campo etiqueta="Título">
                    <input
                      ref={(el) => {
                        refs.current.titulo = el;
                      }}
                      value={p.titulo}
                      onFocus={() => setFoco("titulo")}
                      onChange={(e) => cambiar({ titulo: e.target.value })}
                      className={cn(campo, "display text-[17px]")}
                    />
                  </Campo>
                  <Campo
                    etiqueta="Texto"
                    ayuda="Deja una línea en blanco para separar párrafos."
                  >
                    <textarea
                      ref={(el) => {
                        refs.current.cuerpo = el;
                      }}
                      value={p.cuerpo}
                      onFocus={() => setFoco("cuerpo")}
                      onChange={(e) => cambiar({ cuerpo: e.target.value })}
                      rows={7}
                      className={cn(
                        campo,
                        "h-auto resize-y py-2.5 leading-relaxed",
                      )}
                    />
                  </Campo>
                  <div className="rounded-xl border bg-tile p-3.5">
                    <label className="flex items-center gap-2.5 text-[13.5px]">
                      <input
                        type="checkbox"
                        checked={!!p.boton}
                        onChange={(e) =>
                          cambiar({
                            boton: e.target.checked
                              ? {
                                  texto: "Reservar mesa",
                                  enlace: "ilmercato.ejemplo.mx/reservar",
                                }
                              : undefined,
                          })
                        }
                        className="size-4 accent-[var(--talavera)]"
                      />
                      Botón al final del correo
                    </label>
                    {p.boton && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.4fr]">
                        <Campo etiqueta="Dice">
                          <input
                            value={p.boton.texto}
                            onChange={(e) =>
                              cambiar({
                                boton: { ...p.boton!, texto: e.target.value },
                              })
                            }
                            className={campo}
                          />
                        </Campo>
                        <Campo etiqueta="Abre">
                          <input
                            value={p.boton.enlace}
                            onChange={(e) =>
                              cambiar({
                                boton: { ...p.boton!, enlace: e.target.value },
                              })
                            }
                            className={campo}
                          />
                        </Campo>
                      </div>
                    )}
                  </div>
                  <Campo etiqueta="Firma">
                    <input
                      ref={(el) => {
                        refs.current.firma = el;
                      }}
                      value={p.firma}
                      onFocus={() => setFoco("firma")}
                      onChange={(e) => cambiar({ firma: e.target.value })}
                      className={campo}
                    />
                  </Campo>
                </div>
                <Variables
                  variables={variables}
                  onElegir={insertar}
                  ayuda="Toca una para ponerla donde está el cursor."
                />
              </Panel>
            </>
          ) : (
            <>
              <Panel>
                <PanelHeader title="El mensaje" />
                <div className="mt-4 grid gap-3">
                  <CampoContado
                    etiqueta="Encabezado, opcional"
                    valor={p.encabezado ?? ""}
                    limite={LIMITE.encabezado}
                  >
                    <input
                      value={p.encabezado ?? ""}
                      onChange={(e) =>
                        cambiar({ encabezado: e.target.value || undefined })
                      }
                      className={cn(campo, "font-semibold")}
                    />
                  </CampoContado>
                  <CampoContado
                    etiqueta="Mensaje"
                    valor={p.cuerpo}
                    limite={LIMITE.cuerpo}
                  >
                    <textarea
                      ref={(el) => {
                        refs.current.cuerpo = el;
                      }}
                      value={p.cuerpo}
                      onChange={(e) => cambiar({ cuerpo: e.target.value })}
                      rows={6}
                      className={cn(
                        campo,
                        "h-auto resize-y py-2.5 leading-relaxed",
                      )}
                    />
                  </CampoContado>
                  <CampoContado
                    etiqueta="Pie, opcional"
                    valor={p.pie ?? ""}
                    limite={LIMITE.pie}
                  >
                    <input
                      value={p.pie ?? ""}
                      onChange={(e) =>
                        cambiar({ pie: e.target.value || undefined })
                      }
                      className={campo}
                    />
                  </CampoContado>
                </div>
                <Variables
                  variables={variables}
                  onElegir={insertar}
                  ayuda="Solo van en el mensaje. Toca una para ponerla donde está el cursor."
                />
                {p.cuerpo.includes("{") && (
                  <div className="mt-4 rounded-xl border bg-tile p-3.5">
                    <p className="text-[12px] text-muted-foreground">
                      Así queda registrada en Meta
                    </p>
                    <p className="mt-1 font-mono text-[12.5px] leading-relaxed break-words">
                      {formatoMeta(p.cuerpo)}
                    </p>
                  </div>
                )}
              </Panel>

              <Panel>
                <PanelHeader
                  title="Botones"
                  count={`${p.botones.length} de ${LIMITE.botones}`}
                />
                <p className="mt-1.5 text-[13px] text-muted-foreground">
                  Con un botón de respuesta el cliente contesta con un toque; la
                  respuesta llega al WhatsApp de la sucursal.
                </p>
                <div className="mt-3 flex flex-col gap-2.5">
                  {p.botones.map((b, i) => {
                    const poner = (c: Partial<BotonWhatsApp>) =>
                      cambiar({
                        botones: p.botones.map((x, j) =>
                          j === i ? { ...x, ...c } : x,
                        ),
                      });
                    return (
                      <div
                        key={i}
                        className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[170px_minmax(0,1fr)_auto]"
                      >
                        <select
                          aria-label="Tipo de botón"
                          value={b.tipo}
                          onChange={(e) =>
                            poner({
                              tipo: e.target.value as BotonWhatsApp["tipo"],
                            })
                          }
                          className={campo}
                        >
                          {TIPOS_BOTON.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.nombre}
                            </option>
                          ))}
                        </select>
                        <div className="relative">
                          <input
                            aria-label="Texto del botón"
                            value={b.texto}
                            onChange={(e) => poner({ texto: e.target.value })}
                            className={cn(campo, "pr-14")}
                          />
                          <span
                            className={cn(
                              "num pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11.5px] text-muted-foreground",
                              b.texto.length > LIMITE.boton && "text-chile",
                            )}
                          >
                            {b.texto.length}/{LIMITE.boton}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="self-center"
                          aria-label={`Quitar el botón ${b.texto}`}
                          onClick={() =>
                            cambiar({
                              botones: p.botones.filter((_, j) => j !== i),
                            })
                          }
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    );
                  })}
                  {p.botones.length < LIMITE.botones && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-fit"
                      onClick={() =>
                        cambiar({
                          botones: [
                            ...p.botones,
                            { tipo: "respuesta", texto: "" },
                          ],
                        })
                      }
                    >
                      <Plus />
                      Agregar botón
                    </Button>
                  )}
                </div>
              </Panel>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-3">
          <Panel>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px]">
                Así le llega a{" "}
                {m ? m.cliente.nombre.split(" ")[0] : "un cliente"}
              </h2>
              {miembros.length > 1 && (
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
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Con los datos de un cliente de las listas de{" "}
              {PARA[p.para === "todos" ? "comensales" : p.para].toLowerCase()}.
            </p>
            <div className="mt-4">
              {p.canal === "correo" ? (
                <CorreoPrevio p={p} m={m} />
              ) : (
                <WhatsAppPrevio p={p} m={m} />
              )}
            </div>
          </Panel>

          <Panel>
            {guardada?.canal === "whatsapp" && estadoMeta && (
              <div className="mb-4">
                <Pill tono={estadoMeta.tono} punto>
                  {estadoMeta.nombre}
                </Pill>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {guardada.estado === "aprobada"
                    ? "Ya se puede usar en campañas. Si cambias el texto, vuelve a revisión."
                    : guardada.estado === "revision"
                      ? "Meta la está revisando; suele tardar de unos minutos a 24 horas."
                      : guardada.motivoRechazo}
                </p>
                {guardada.estado === "revision" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2.5"
                    onClick={() => {
                      responderMeta(guardada.id, true);
                      toast.success("Meta aprobó la plantilla", {
                        description: "Respuesta simulada para la demo.",
                      });
                    }}
                  >
                    Simular aprobación de Meta
                  </Button>
                )}
              </div>
            )}
            {errores.length > 0 && (
              <ul className="flex flex-col gap-1 text-[13px] text-chile">
                {errores.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
            {consejos.length > 0 && (
              <ul
                className={cn(
                  "flex flex-col gap-1.5 text-[12.5px] leading-snug text-muted-foreground",
                  errores.length > 0 && "mt-3",
                )}
              >
                {consejos.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
            <Button
              variant="talavera"
              size="lg"
              className={cn(
                "w-full",
                (errores.length > 0 || consejos.length > 0) && "mt-4",
              )}
              disabled={errores.length > 0 || !!sinCambios}
              onClick={guardar}
            >
              {vaARevision
                ? "Guardar y enviar a revisión"
                : "Guardar plantilla"}
            </Button>
            {sinCambios && (
              <p className="mt-2 text-center text-[12px] text-muted-foreground">
                Sin cambios por guardar.
              </p>
            )}
          </Panel>
        </div>
      </div>

      <Dialog open={borrar} onOpenChange={setBorrar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Borrar «{inicial.nombre}»?</DialogTitle>
            <DialogDescription>
              Las campañas que ya la usaron conservan su texto. Los borradores
              que la usan se quedan con el texto, sin la plantilla.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                borrarPlantilla(inicial.id);
                toast.success("Plantilla borrada", {
                  description: inicial.nombre,
                });
                router.push("/campanas/plantillas");
              }}
            >
              Borrar plantilla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Un campo con su cuenta de caracteres: límite duro o largo sugerido. */
function CampoContado({
  etiqueta,
  ayuda,
  valor,
  limite,
  sugerido,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  valor: string;
  limite?: number;
  sugerido?: number;
  children: React.ReactNode;
}) {
  const tope = limite ?? sugerido ?? 0;
  const pasa = valor.length > tope;
  return (
    <label className="flex flex-col gap-1.5 text-[13px]">
      <span className="flex items-baseline justify-between gap-3">
        {etiqueta}
        <span
          className={cn(
            "num text-[11.5px] text-muted-foreground",
            pasa && (limite ? "text-chile" : "text-azafran-ink"),
          )}
        >
          {valor.length}/{tope}
        </span>
      </span>
      {children}
      {ayuda && (
        <span className="text-[12px] text-muted-foreground">{ayuda}</span>
      )}
    </label>
  );
}

function Variables({
  variables,
  onElegir,
  ayuda,
}: {
  variables: string[];
  onElegir: (v: string) => void;
  ayuda: string;
}) {
  return (
    <div className="mt-4 border-t pt-3.5">
      <p className="text-[12px] text-muted-foreground">
        Variables, se llenan con los datos de cada cliente. {ayuda}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {variables.map((v) => (
          <button
            key={v}
            type="button"
            // Que el campo no pierda el cursor al tocar la variable.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onElegir(v)}
            className="h-7 rounded-full border bg-talavera-soft px-2.5 text-[12px] text-talavera-ink hover:bg-talavera-soft/70"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
