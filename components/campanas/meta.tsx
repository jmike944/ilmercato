"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  CircleCheck,
  LoaderCircle,
  Lock,
  Megaphone,
  MessageCircle,
  Plus,
  ShieldCheck,
  Target,
  Unlink,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { dineroCorto, fechaLarga, hace, numero, plural } from "@/lib/formato";
import { cuentaPublico, resultadosAnuncio } from "@/lib/meta";
import { OPCIONES_META } from "@/lib/data/meta-semilla";
import type { CuentaMeta } from "@/lib/data/tipos";
import {
  Avance,
  IconoCaja,
  NotaDemo,
  Panel,
  PanelHeader,
  Pildoras,
  Pill,
  Tile,
  Vacio,
} from "@/components/kit";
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
import { EncabezadoCampanas, useListas } from "./comun";

const campo =
  "w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

/** Campañas › Meta: conectar Facebook e Instagram para anunciarse. */
export function MetaVista() {
  const { estado, listo } = useDemo();
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCampanas actual="/campanas/meta" />
      {!listo ? (
        <Cargando />
      ) : estado.meta.cuenta ? (
        <Conectada cuenta={estado.meta.cuenta} />
      ) : (
        <SinConectar />
      )}
    </div>
  );
}

/** Lo que el cliente preguntó: mensajes a clientes y anuncios son dos cosas. */
function DosFormas({ compacto }: { compacto?: boolean }) {
  return (
    <Panel>
      <PanelHeader title="Mensajes y anuncios: se pueden hacer los dos" />
      <div className={cn("mt-4 grid gap-3", !compacto && "sm:grid-cols-2")}>
        <Tile className="flex gap-3">
          <IconoCaja>
            <MessageCircle />
          </IconoCaja>
          <div>
            <p className="text-[14.5px]">Mensajes a clientes</p>
            <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
              Por WhatsApp y correo, uno por uno, a quien dio permiso. Es lo que
              ya hace Campañas con las listas y las plantillas.
            </p>
          </div>
        </Tile>
        <Tile className="flex gap-3">
          <IconoCaja>
            <Megaphone />
          </IconoCaja>
          <div>
            <p className="text-[14.5px]">Anuncios en Facebook e Instagram</p>
            <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
              Publicaciones pagadas en el feed, para una lista de clientes o
              para gente nueva de Saltillo. Se activan al conectar Meta.
            </p>
          </div>
        </Tile>
      </div>
    </Panel>
  );
}

function SinConectar() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <DosFormas />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel>
          <PanelHeader title="Conecta Facebook e Instagram" />
          <p className="mt-1.5 max-w-[64ch] text-[13.5px] text-muted-foreground">
            Con la cuenta de Meta Business conectada, las listas de la
            plataforma también sirven para anunciarse.
          </p>
          <ul className="mt-5 flex flex-col gap-4">
            {[
              {
                icono: <Users />,
                titulo: "Tus listas como públicos",
                texto:
                  "Manda una lista a Meta para mostrarles anuncios a esos clientes, o para dejarlos fuera y buscar gente nueva.",
              },
              {
                icono: <Megaphone />,
                titulo: "Anuncios desde Nueva campaña",
                texto:
                  "Eliges la lista, el objetivo, el presupuesto por día y las fechas, y ves cómo se verá en el feed.",
              },
              {
                icono: <Target />,
                titulo: "Resultados junto a tus mensajes",
                texto:
                  "Alcance, clics, gasto y mensajes o reservaciones, en Enviadas.",
              },
            ].map((x) => (
              <li key={x.titulo} className="flex gap-3">
                <IconoCaja>{x.icono}</IconoCaja>
                <div>
                  <p className="text-[14.5px]">{x.titulo}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">
                    {x.texto}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Button
            variant="talavera"
            size="lg"
            className="mt-6"
            onClick={() => setAbierto(true)}
          >
            Conectar con Meta
          </Button>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="Qué se necesita" as="h3" />
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-4 text-[13px] leading-snug text-muted-foreground">
              <li>
                Una cuenta de Meta Business con la página de Facebook, la cuenta
                de Instagram y una cuenta publicitaria con forma de pago.
              </li>
              <li>
                Que quien la administra dé permiso una vez. Lo que se gasta en
                anuncios lo cobra Meta a esa forma de pago.
              </li>
            </ul>
          </Panel>
          <NotaDemo>
            El botón abre la ventana de Meta para dar permiso; aquí se simula.
            Al conectar aparecen dos anuncios que la agencia ya había hecho en
            Meta, con sus resultados.
          </NotaDemo>
        </div>
      </div>
      <DialogoConectar abierto={abierto} onCerrar={() => setAbierto(false)} />
    </>
  );
}

function DialogoConectar({
  abierto,
  onCerrar,
}: {
  abierto: boolean;
  onCerrar: () => void;
}) {
  const { conectarMeta } = useDemo();
  const [cuentaAnuncios, setCuentaAnuncios] = useState(
    OPCIONES_META.cuentasAnuncios[0],
  );
  const [pagina, setPagina] = useState(OPCIONES_META.paginas[0]);
  const [instagram, setInstagram] = useState(OPCIONES_META.instagram[0]);
  const [opera, setOpera] = useState<CuentaMeta["opera"]>("agencia");
  const [agencia, setAgencia] = useState(OPCIONES_META.agencia);

  const conectar = () => {
    conectarMeta({
      negocio: OPCIONES_META.negocio,
      cuentaAnuncios,
      pagina,
      instagram,
      opera,
      agencia: opera === "agencia" ? agencia.trim() || "La agencia" : undefined,
    });
    toast.success("Meta conectado", {
      description: "Se leyeron 2 anuncios que ya estaban en la cuenta.",
    });
    onCerrar();
  };

  return (
    <Dialog open={abierto} onOpenChange={(v) => !v && onCerrar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Conectar con Meta</DialogTitle>
          <DialogDescription>
            Meta pide elegir qué compartir con la plataforma. Negocio:{" "}
            {OPCIONES_META.negocio}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Seleccion
            etiqueta="Cuenta publicitaria"
            valor={cuentaAnuncios}
            opciones={OPCIONES_META.cuentasAnuncios}
            onChange={setCuentaAnuncios}
          />
          <Seleccion
            etiqueta="Página de Facebook"
            valor={pagina}
            opciones={OPCIONES_META.paginas}
            onChange={setPagina}
          />
          <Seleccion
            etiqueta="Cuenta de Instagram"
            valor={instagram}
            opciones={OPCIONES_META.instagram}
            onChange={setInstagram}
          />
          <fieldset className="flex flex-col gap-1.5 text-[13px]">
            <legend className="mb-1.5">Quién hace los anuncios</legend>
            <Pildoras
              etiqueta="Quién hace los anuncios"
              valor={opera}
              onChange={setOpera}
              opciones={[
                { id: "grupo", nombre: "El grupo" },
                { id: "agencia", nombre: "La agencia" },
              ]}
            />
            <span className="text-[12px] text-muted-foreground">
              {TEXTO_OPERA[opera]}
            </span>
          </fieldset>
          {opera === "agencia" && (
            <label className="flex flex-col gap-1.5 text-[13px]">
              Nombre de la agencia
              <input
                value={agencia}
                onChange={(e) => setAgencia(e.target.value)}
                className={cn(campo, "h-10")}
              />
            </label>
          )}
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button variant="talavera" onClick={conectar}>
            Conectar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const TEXTO_OPERA: Record<CuentaMeta["opera"], string> = {
  grupo: "El equipo crea y publica los anuncios desde Nueva campaña.",
  agencia:
    "La agencia usa las listas de aquí en Meta Ads Manager; aquí se ven los resultados. El equipo también puede publicar.",
};

function Seleccion({
  etiqueta,
  valor,
  opciones,
  onChange,
}: {
  etiqueta: string;
  valor: string;
  opciones: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px]">
      {etiqueta}
      <select
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className={cn(campo, "h-10")}
      >
        {opciones.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Conectada({ cuenta }: { cuenta: CuentaMeta }) {
  const { estado, reloj, desconectarMeta, actualizarCuentaMeta } = useDemo();
  const [desconectar, setDesconectar] = useState(false);
  const anuncios = estado.meta.anuncios.map((a) => resultadosAnuncio(a, reloj));
  const activos = anuncios.filter((r) => r.estado.tipo === "activo").length;
  const gasto = anuncios.reduce((s, r) => s + r.gasto, 0);

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Panel>
          <PanelHeader
            title="Cuenta de Meta"
            right={
              <Pill tono="ok" punto>
                Conectada
              </Pill>
            }
          />
          <dl className="mt-4 grid gap-x-4 gap-y-2.5 text-[13.5px] sm:grid-cols-[170px_minmax(0,1fr)]">
            <dt className="text-muted-foreground">Negocio</dt>
            <dd>{cuenta.negocio}</dd>
            <dt className="text-muted-foreground">Cuenta publicitaria</dt>
            <dd>{cuenta.cuentaAnuncios}</dd>
            <dt className="text-muted-foreground">Página de Facebook</dt>
            <dd>{cuenta.pagina}</dd>
            <dt className="text-muted-foreground">Instagram</dt>
            <dd>{cuenta.instagram}</dd>
            <dt className="text-muted-foreground">Conectada</dt>
            <dd>{fechaLarga(cuenta.conectada)}</dd>
          </dl>
          <div className="mt-5 border-t pt-4">
            <p className="text-[13px]">Quién hace los anuncios</p>
            <Pildoras
              className="mt-2"
              etiqueta="Quién hace los anuncios"
              valor={cuenta.opera}
              onChange={(opera) =>
                actualizarCuentaMeta({
                  opera,
                  agencia:
                    opera === "agencia"
                      ? (cuenta.agencia ?? OPCIONES_META.agencia)
                      : cuenta.agencia,
                })
              }
              opciones={[
                { id: "grupo", nombre: "El grupo" },
                {
                  id: "agencia",
                  nombre: cuenta.agencia ?? "La agencia",
                },
              ]}
            />
            <p className="mt-2 text-[12.5px] text-muted-foreground">
              {TEXTO_OPERA[cuenta.opera]}
            </p>
          </div>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => setDesconectar(true)}
          >
            <Unlink />
            Desconectar
          </Button>
        </Panel>

        <ListasEnMeta />

        <Panel>
          <PanelHeader
            title="Anuncios"
            count={anuncios.length || undefined}
            right={
              <Button
                size="sm"
                variant="outline"
                render={<Link href="/campanas/nueva?canal=anuncio" />}
                nativeButton={false}
              >
                <Plus />
                Crear anuncio
              </Button>
            }
          />
          {anuncios.length ? (
            <>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Tile>
                  <p className="text-[12px] text-muted-foreground">Activos</p>
                  <p className="display num mt-1 text-[26px] leading-none">
                    {activos}
                  </p>
                </Tile>
                <Tile>
                  <p className="text-[12px] text-muted-foreground">
                    Gastado en Meta
                  </p>
                  <p className="display mt-1 text-[26px] leading-none">
                    {dineroCorto(gasto)}
                  </p>
                </Tile>
              </div>
              <Link
                href="/campanas/enviadas#anuncios"
                className="mt-3 inline-block text-[13px] text-talavera-ink hover:underline"
              >
                Ver los anuncios y sus resultados en Enviadas
              </Link>
            </>
          ) : (
            <p className="mt-3 text-[13px] text-muted-foreground">
              Todavía no hay anuncios. Créalos desde Nueva campaña, eligiendo
              «Anuncio en Facebook e Instagram».
            </p>
          )}
        </Panel>
      </div>

      <div className="flex flex-col gap-4">
        <Panel>
          <PanelHeader
            as="h3"
            title={
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-albahaca" aria-hidden />
                Cómo se cuidan los datos
              </span>
            }
          />
          <ul className="mt-3 flex flex-col gap-2.5 text-[13px] leading-snug text-muted-foreground">
            <li className="flex gap-2">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Teléfono y correo van codificados: Meta solo los compara con sus
              cuentas y no puede leerlos.
            </li>
            <li className="flex gap-2">
              <CircleCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Solo van clientes que aceptaron recibir promociones.
            </li>
            <li className="flex gap-2">
              <CircleCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Quien se da de baja sale del público en la siguiente
              actualización.
            </li>
          </ul>
        </Panel>
        <DosFormas compacto />
        <NotaDemo>
          Para publicar desde la plataforma, Meta tiene que aprobar la app.
          Mientras, la agencia crea el anuncio en Meta Ads Manager con la lista
          ya sincronizada y la plataforma lee los resultados.
        </NotaDemo>
      </div>

      <Dialog open={desconectar} onOpenChange={setDesconectar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>¿Desconectar Meta?</DialogTitle>
            <DialogDescription>
              Las listas dejan de actualizarse en Meta y ya no se pueden crear
              anuncios desde aquí. Los anuncios activos siguen en Meta hasta que
              se pausen allá.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                desconectarMeta();
                setDesconectar(false);
                toast.success("Meta desconectado");
              }}
            >
              Desconectar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Las listas mandadas a Meta como públicos. */
function ListasEnMeta() {
  const { estado, reloj } = useDemo();
  const listas = useListas();
  const publicos = estado.meta.publicos;
  return (
    <Panel className="px-0 sm:px-0">
      <PanelHeader
        className="px-5 sm:px-6"
        title="Listas en Meta"
        count={publicos.length || undefined}
      />
      {publicos.length === 0 ? (
        <div className="mt-4 px-5 sm:px-6">
          <Vacio
            titulo="Todavía no mandas ninguna lista"
            accion={
              <Link
                href="/campanas"
                className="text-[13px] text-talavera-ink hover:underline"
              >
                Elegir una lista
              </Link>
            }
          >
            Abre una lista y usa «Mandar a Meta como público».
          </Vacio>
        </div>
      ) : (
        <ul className="mt-3">
          {publicos.map((p) => {
            const l = listas.find((x) => x.lista.id === p.lista);
            const n = l ? cuentaPublico(l.miembros, p.tasa) : null;
            return (
              <li key={p.lista} className="border-t">
                <Link
                  href={`/campanas/listas/${p.lista}`}
                  className="flex flex-col gap-2 px-5 py-3.5 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6"
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[14.5px]">
                      {l?.lista.nombre ?? "Esta lista ya no existe"}
                    </span>
                    {p.listo ? (
                      <Pill tono="ok" punto>
                        Lista en Meta
                      </Pill>
                    ) : (
                      <Pill
                        tono="revisar"
                        icono={<LoaderCircle className="animate-spin" />}
                      >
                        Sincronizando
                      </Pill>
                    )}
                  </span>
                  {n && p.listo && (
                    <>
                      <Avance
                        valor={n.enviados ? n.encontrados / n.enviados : 0}
                        tono="talavera"
                      />
                      <span className="text-[12.5px] text-muted-foreground">
                        {numero(n.encontrados)} de{" "}
                        {plural(
                          n.enviados,
                          "persona encontrada",
                          "personas encontradas",
                        )}{" "}
                        en Meta. Actualizada {hace(p.actualizado, reloj)}; se
                        actualiza sola cada día.
                      </span>
                    </>
                  )}
                  {n && !p.listo && (
                    <span className="text-[12.5px] text-muted-foreground">
                      Meta está buscando a{" "}
                      {plural(n.enviados, "persona", "personas")}.
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
