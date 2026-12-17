"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoaderCircle, Lock, Megaphone, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  dinero,
  fechaCorta,
  local,
  numero,
  partes,
  plural,
} from "@/lib/formato";
import {
  MINIMO_PUBLICO,
  OBJETIVOS,
  cuentaPublico,
  diasDeAnuncio,
  publicoDe,
  simular,
} from "@/lib/meta";
import { POTENCIAL_SALTILLO } from "@/lib/data/meta-semilla";
import type { Lista, Miembro } from "@/lib/listas";
import type { AnuncioMeta, ObjetivoAnuncio } from "@/lib/data/tipos";
import { NotaDemo, Panel, Pildoras, Tile } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { AnuncioPrevio, IMAGENES } from "./anuncio-previo";
import { Paso } from "./comun";

const campo =
  "w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

const DIA = 86_400_000;
/** Lo que se recomienda para que el texto no se corte en el feed */
const LARGO_TEXTO = 125;

const TITULO: Record<ObjetivoAnuncio, string> = {
  mensajes: "Escríbenos por WhatsApp",
  reservaciones: "Reserva tu mesa",
  sitio: "Conoce el menú",
};

/** "2026-12-17" para los campos de fecha */
const aCampo = (ms: number) => {
  const p = partes(ms);
  return `${p.anio}-${String(p.mes + 1).padStart(2, "0")}-${String(p.dia).padStart(2, "0")}`;
};
const deCampo = (v: string) => {
  const [y, m, d] = v.split("-").map(Number);
  return y && m && d ? local(y, m - 1, d, 0, 0) : NaN;
};

function textoSugerido(lista: Lista | null, uso: AnuncioMeta["uso"]) {
  if (uso === "nuevos")
    return "Conoce los restaurantes de Il Mercato en Saltillo. Reserva tu mesa esta semana.";
  if (lista?.tipo === "eventos" || lista?.tipo === "empresas")
    return "Tu próximo evento, con nosotros. Escríbenos y te cotizamos hoy.";
  return "Te extrañamos en Il Mercato. Esta semana te guardamos la mejor mesa.";
}

/**
 * Nueva campaña con el canal «Anuncio en Facebook e Instagram»: la lista ya
 * mandada a Meta es el público. Recibe el paso 1 y el selector de canal.
 */
export function FormularioAnuncio({
  paso1,
  selectorCanal,
  lista,
  miembros,
}: {
  paso1: React.ReactNode;
  selectorCanal: React.ReactNode;
  lista: Lista | null;
  miembros: Miembro[];
}) {
  const router = useRouter();
  const { estado, reloj, mandarListaAMeta, publicarAnuncio } = useDemo();
  const cuenta = estado.meta.cuenta;
  const publico = lista ? publicoDe(estado, lista.id) : undefined;
  const n = publico ? cuentaPublico(miembros, publico.tasa) : null;
  const sinMandar = lista ? cuentaPublico(miembros, 0) : null;
  const listoMeta = !!cuenta && !!publico?.listo;

  const [uso, setUso] = useState<AnuncioMeta["uso"]>("lista");
  const [objetivo, setObjetivo] = useState<ObjetivoAnuncio>("mensajes");
  const [nombre, setNombre] = useState("");
  const [texto, setTexto] = useState(() => textoSugerido(lista, "lista"));
  const [titulo, setTitulo] = useState("");
  const [imagen, setImagen] = useState<string>(IMAGENES[0].id);
  const [presupuesto, setPresupuesto] = useState(300);
  const hoy = aCampo(reloj);
  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState(() => aCampo(reloj + 6 * DIA));
  const [red, setRed] = useState<"facebook" | "instagram">("instagram");

  const cambiarUso = (u: AnuncioMeta["uso"]) => {
    // Si el texto es el sugerido, se cambia por el de este uso.
    if (texto === textoSugerido(lista, uso)) setTexto(textoSugerido(lista, u));
    setUso(u);
  };

  const inicio = deCampo(desde);
  const fin = deCampo(hasta);
  const fechasBien =
    !Number.isNaN(inicio) && !Number.isNaN(fin) && fin >= inicio;
  const dias = fechasBien ? diasDeAnuncio({ inicio, fin }) : 0;
  const encontrados = n?.encontrados ?? 0;
  const personas =
    uso === "lista" ? encontrados : POTENCIAL_SALTILLO - encontrados;
  const tituloFinal = titulo.trim() || TITULO[objetivo];
  const nombreFinal =
    nombre.trim() ||
    (lista ? `${lista.nombre} en Facebook e Instagram` : "Anuncio");

  const dia = simular(
    {
      id: `previa-${lista?.id ?? ""}`,
      uso,
      personas,
      objetivo,
      presupuestoDiario: presupuesto,
    },
    1,
  );

  const faltante = !cuenta
    ? "Conecta la cuenta de Meta."
    : !lista
      ? "Elige una lista para empezar."
      : !publico
        ? "Manda la lista a Meta como público."
        : !publico.listo
          ? "Espera a que Meta termine de buscar a la lista."
          : uso === "lista" && encontrados === 0
            ? "Meta no encontró a nadie de esta lista."
            : texto.trim().length < 10
              ? "Escribe el texto del anuncio."
              : !(presupuesto >= 50)
                ? "El presupuesto mínimo es de $50 al día."
                : !fechasBien
                  ? "Revisa las fechas."
                  : null;

  const publicar = () => {
    if (!lista || faltante) return;
    const id = publicarAnuncio({
      nombre: nombreFinal,
      lista: lista.id,
      uso,
      publico:
        uso === "lista"
          ? `Lista «${lista.nombre}»: ${plural(encontrados, "persona encontrada", "personas encontradas")} en Meta`
          : `Gente nueva en Saltillo, Ramos Arizpe y Arteaga, sin la lista «${lista.nombre}»`,
      personas,
      objetivo,
      presupuestoDiario: presupuesto,
      inicio,
      fin,
      texto: texto.trim(),
      titulo: tituloFinal,
      imagen,
    });
    toast.success("Anuncio publicado", {
      description: `${dinero(presupuesto)} al día, del ${fechaCorta(inicio)} al ${fechaCorta(fin)}. Resultados simulados.`,
    });
    router.push(`/campanas/anuncios/${id}`);
  };

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-4">
        {paso1}

        {/* Sin cuenta de Meta, el aviso para conectarla se puede usar aun sin lista */}
        <Paso n={2} titulo="Por dónde" apagado={!lista && !!cuenta}>
          {selectorCanal}
          <div className="mt-4">
            {!cuenta ? (
              <Aviso>
                Para anunciarte en Facebook e Instagram hay que conectar la
                cuenta de Meta una vez.{" "}
                <Link
                  href="/campanas/meta"
                  className="text-talavera-ink underline"
                >
                  Conectar Meta
                </Link>
              </Aviso>
            ) : !lista ? null : !publico ? (
              <Tile>
                <p className="text-[14px]">
                  Esta lista todavía no está en Meta
                </p>
                <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
                  Van {numero(sinMandar?.enviados ?? 0)} de{" "}
                  {plural(miembros.length, "cliente", "clientes")}: solo quienes
                  aceptaron promociones. Teléfono y correo van codificados; Meta
                  no puede leerlos.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  disabled={!sinMandar?.enviados}
                  onClick={() => mandarListaAMeta(lista.id)}
                >
                  <Lock />
                  Mandar a Meta como público
                </Button>
              </Tile>
            ) : !publico.listo ? (
              <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
                Meta está buscando a{" "}
                {plural(n?.enviados ?? 0, "persona", "personas")} de la lista…
              </p>
            ) : (
              <>
                <p className="text-[13px] text-muted-foreground">
                  <span className="text-foreground">
                    {numero(encontrados)} de{" "}
                    {plural(n?.enviados ?? 0, "persona", "personas")}
                  </span>{" "}
                  de la lista están en Meta. ¿Para qué la usas?
                </p>
                <Pildoras
                  className="mt-3"
                  etiqueta="Para qué usar la lista"
                  valor={uso}
                  onChange={cambiarUso}
                  opciones={[
                    { id: "lista", nombre: "Mostrarles el anuncio" },
                    { id: "nuevos", nombre: "Excluirlos" },
                  ]}
                />
                <p className="mt-2 text-[12.5px] leading-snug text-muted-foreground">
                  {uso === "lista"
                    ? `Solo lo ven las ${numero(encontrados)} personas de la lista que Meta encontró.`
                    : `Lo ve gente nueva de 25 a 60 años en Saltillo, Ramos Arizpe y Arteaga, unas ${numero(Math.round(personas / 1000))} mil personas, sin los clientes de la lista.`}
                </p>
                {uso === "lista" && encontrados < MINIMO_PUBLICO && (
                  <NotaDemo className="mt-3">
                    Meta pide al menos {MINIMO_PUBLICO} personas encontradas
                    para mostrarle un anuncio a una lista. Con los clientes
                    reales del grupo las listas son más grandes; aquí te deja
                    seguir.
                  </NotaDemo>
                )}
              </>
            )}
          </div>
        </Paso>

        <Paso n={3} titulo="El anuncio" apagado={!listoMeta}>
          <div className="grid gap-4">
            <div className="flex flex-col gap-1.5 text-[13px]">
              <span>Qué buscas</span>
              <Pildoras
                etiqueta="Objetivo del anuncio"
                valor={objetivo}
                onChange={setObjetivo}
                opciones={(Object.keys(OBJETIVOS) as ObjetivoAnuncio[]).map(
                  (id) => ({ id, nombre: OBJETIVOS[id].nombre }),
                )}
              />
              <span className="text-[12px] text-muted-foreground">
                {OBJETIVOS[objetivo].descripcion}
              </span>
            </div>
            <label className="flex flex-col gap-1.5 text-[13px]">
              Nombre de la campaña, solo lo ve el equipo
              <input
                value={nombre}
                placeholder={nombreFinal}
                onChange={(e) => setNombre(e.target.value)}
                className={cn(campo, "h-10")}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px]">
              Texto del anuncio
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                rows={4}
                className={cn(campo, "resize-none p-3.5 leading-relaxed")}
              />
              <span
                className={cn(
                  "text-[12px] text-muted-foreground",
                  texto.length > LARGO_TEXTO && "text-azafran-ink",
                )}
              >
                {texto.length} de {LARGO_TEXTO} letras recomendadas; más largo
                se corta con «Ver más». El anuncio es igual para todos: no lleva
                el nombre de cada cliente.
              </span>
            </label>
            <label className="flex flex-col gap-1.5 text-[13px]">
              Título, junto al botón
              <input
                value={titulo}
                placeholder={TITULO[objetivo]}
                maxLength={40}
                onChange={(e) => setTitulo(e.target.value)}
                className={cn(campo, "h-10")}
              />
            </label>
            <div className="flex flex-col gap-1.5 text-[13px]">
              <span>Foto</span>
              <div
                role="radiogroup"
                aria-label="Foto del anuncio"
                className="grid grid-cols-4 gap-2"
              >
                {IMAGENES.map((img) => {
                  const Icono = img.icono;
                  const activa = img.id === imagen;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      role="radio"
                      aria-checked={activa}
                      aria-label={img.nombre}
                      onClick={() => setImagen(img.id)}
                      className={cn(
                        "grid aspect-square place-items-center rounded-xl text-white outline-none ring-offset-2 ring-offset-card focus-visible:ring-3 focus-visible:ring-talavera/40",
                        activa && "ring-2 ring-talavera",
                      )}
                      style={{ background: img.fondo }}
                    >
                      <Icono className="size-6" strokeWidth={1.5} aria-hidden />
                    </button>
                  );
                })}
              </div>
              <span className="text-[12px] text-muted-foreground">
                Fotos de ejemplo. En la operación real se sube la foto o el
                video del anuncio.
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5 text-[13px]">
                Presupuesto al día
                <span className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={50}
                    step={50}
                    value={Number.isFinite(presupuesto) ? presupuesto : ""}
                    onChange={(e) => setPresupuesto(e.target.valueAsNumber)}
                    className={cn(campo, "num h-10 pl-6")}
                  />
                </span>
              </label>
              <label className="flex flex-col gap-1.5 text-[13px]">
                Desde
                <input
                  type="date"
                  value={desde}
                  min={hoy}
                  onChange={(e) => setDesde(e.target.value)}
                  className={cn(campo, "h-10")}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[13px]">
                Hasta
                <input
                  type="date"
                  value={hasta}
                  min={desde}
                  onChange={(e) => setHasta(e.target.value)}
                  className={cn(campo, "h-10")}
                />
              </label>
            </div>
          </div>
        </Paso>
      </div>

      <div className="flex flex-col gap-4 xl:sticky xl:top-3">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px]">Así se ve en el feed</h2>
            <Pildoras
              etiqueta="Red social"
              valor={red}
              onChange={setRed}
              opciones={[
                { id: "instagram", nombre: "Instagram" },
                { id: "facebook", nombre: "Facebook" },
              ]}
            />
          </div>
          <AnuncioPrevio
            className="mt-4"
            red={red}
            pagina={cuenta?.pagina ?? "Il Mercato"}
            instagram={cuenta?.instagram ?? "@ilmercato"}
            texto={texto}
            titulo={tituloFinal}
            imagen={imagen}
            objetivo={objetivo}
          />

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border bg-tile p-3">
              <p className="text-[12px] text-muted-foreground">
                Presupuesto total
              </p>
              <p className="display mt-1 text-[24px] leading-none">
                {dinero(fechasBien ? (presupuesto || 0) * dias : 0)}
              </p>
              <p className="mt-1 text-[11.5px] text-muted-foreground">
                {plural(dias, "día", "días")}
              </p>
            </div>
            <div className="rounded-xl border bg-tile p-3">
              <p className="text-[12px] text-muted-foreground">Público</p>
              <p className="display num mt-1 text-[24px] leading-none">
                {!listoMeta
                  ? "—"
                  : uso === "lista"
                    ? numero(personas)
                    : `${numero(Math.round(personas / 1000))} mil`}
              </p>
              <p className="mt-1 text-[11.5px] text-muted-foreground">
                {uso === "lista" ? "de la lista" : "gente nueva"}
              </p>
            </div>
          </div>
          {listoMeta && presupuesto >= 50 && (
            <p className="mt-3 text-[12.5px] leading-snug text-muted-foreground">
              Estimado por día: unas {numero(dia.alcance)} personas y{" "}
              {numero(Math.max(0, Math.round(dia.resultados * 0.8)))} a{" "}
              {numero(Math.max(1, Math.round(dia.resultados * 1.2)))}{" "}
              {OBJETIVOS[objetivo].resultado.toLowerCase()}.
              {dia.limitado &&
                ` El público es chico: Meta gastaría unos ${dinero(dia.gastoDia)} al día, no ${dinero(presupuesto)}.`}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2">
            <Button
              variant="talavera"
              size="lg"
              disabled={!!faltante}
              onClick={publicar}
            >
              <Megaphone />
              Publicar anuncio
            </Button>
            {faltante && (
              <p className="text-center text-[12px] text-muted-foreground">
                {faltante}
              </p>
            )}
          </div>
        </Panel>
        <NotaDemo>
          Para publicar desde la plataforma, Meta tiene que aprobar la app.
          Mientras, la agencia crea el anuncio en Meta Ads Manager con la lista
          ya sincronizada y la plataforma lee los resultados.
        </NotaDemo>
      </div>
    </div>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-azafran/40 bg-azafran-soft p-3.5 text-[13px] leading-snug">
      <TriangleAlert
        className="mt-0.5 size-4 shrink-0 text-azafran-ink"
        aria-hidden
      />
      <p>{children}</p>
    </div>
  );
}
