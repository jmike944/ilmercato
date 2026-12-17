"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/lib/store";
import {
  dinero,
  dineroCorto,
  fechaCorta,
  fechaLarga,
  numero,
} from "@/lib/formato";
import { OBJETIVOS, resultadosAnuncio } from "@/lib/meta";
import { listaPorId } from "@/lib/listas";
import { OPCIONES_META } from "@/lib/data/meta-semilla";
import {
  Avance,
  Cifra,
  NotaDemo,
  Panel,
  PanelHeader,
  Pildoras,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import Cargando from "@/app/(app)/loading";
import { AnuncioPrevio } from "./anuncio-previo";

/** Un anuncio de Facebook e Instagram y sus resultados (simulados). */
export function AnuncioDetalleVista({ id }: { id: string }) {
  const { estado, reloj, listo } = useDemo();
  const [red, setRed] = useState<"facebook" | "instagram">("instagram");
  // Los anuncios viven en el navegador: hay que esperar a leerlos.
  if (!listo) return <Cargando />;
  const a = estado.meta.anuncios.find((x) => x.id === id);
  if (!a)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos este anuncio"
          accion={
            <Link
              href="/campanas/enviadas"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Ver campañas enviadas
            </Link>
          }
        />
      </div>
    );

  const r = resultadosAnuncio(a, reloj);
  const cuenta = estado.meta.cuenta;
  const objetivo = OBJETIVOS[a.objetivo];
  const lista = a.lista ? listaPorId(a.lista, estado) : null;
  const insignia =
    r.estado.tipo === "programado"
      ? `Empieza el ${fechaCorta(a.inicio)}`
      : r.estado.tipo === "activo"
        ? `Activo, día ${r.estado.dia} de ${r.estado.duracion}`
        : "Terminó";
  const cifras = [
    { nombre: "Personas alcanzadas", valor: numero(r.alcance) },
    { nombre: "Impresiones", valor: numero(r.impresiones) },
    { nombre: "Clics", valor: numero(r.clics) },
    { nombre: "Gasto", valor: dineroCorto(r.gasto) },
    { nombre: objetivo.resultado, valor: numero(r.resultados) },
    {
      nombre: "Costo por resultado",
      valor: r.resultados ? dinero(r.costoPorResultado) : "—",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/campanas/enviadas"
        migas={[
          { nombre: "Campañas", href: "/campanas" },
          { nombre: "Enviadas", href: "/campanas/enviadas" },
          { nombre: a.nombre },
        ]}
        titulo={a.nombre}
        insignia={<InsigniaTitulo tono="contorno">{insignia}</InsigniaTitulo>}
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader
              title="Resultados"
              count={`del ${fechaCorta(a.inicio)} al ${fechaCorta(a.fin)}`}
            />
            {r.estado.tipo === "programado" ? (
              <div className="mt-4">
                <Vacio titulo={`Empieza el ${fechaLarga(a.inicio)}`}>
                  Los resultados aparecen aquí en cuanto Meta empiece a
                  mostrarlo.
                </Vacio>
              </div>
            ) : (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Cifra>{numero(r.resultados)}</Cifra>
                  <span className="text-[13.5px] text-muted-foreground">
                    {objetivo.resultado.toLowerCase()}
                    {r.resultados
                      ? `, a ${dinero(r.costoPorResultado)} cada uno`
                      : ""}
                    {r.estado.tipo === "activo" ? " hasta hoy" : ""}
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {cifras.map((x) => (
                    <Tile key={x.nombre}>
                      <p className="text-[12px] text-muted-foreground">
                        {x.nombre}
                      </p>
                      <p className="display num mt-1 text-[24px] leading-none">
                        {x.valor}
                      </p>
                    </Tile>
                  ))}
                </div>
                <div className="mt-5">
                  <div className="mb-1.5 flex justify-between gap-3 text-[12.5px] text-muted-foreground">
                    <span>Gasto</span>
                    <span className="num">
                      {dinero(r.gasto)} de {dinero(r.presupuesto)}
                    </span>
                  </div>
                  <Avance
                    valor={r.presupuesto ? r.gasto / r.presupuesto : 0}
                    tono="talavera"
                  />
                </div>
                {r.limitado && (
                  <Recomendacion className="mt-4">
                    El público es chico: Meta solo pudo gastar unos{" "}
                    {dinero(r.gastoDia)} al día de {dinero(a.presupuestoDiario)}
                    . Para llegar a más gente, usa la lista para excluirla y
                    buscar clientes nuevos.
                  </Recomendacion>
                )}
              </>
            )}
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PanelHeader title="El anuncio" />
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
              pagina={cuenta?.pagina ?? OPCIONES_META.paginas[0]}
              instagram={cuenta?.instagram ?? OPCIONES_META.instagram[0]}
              texto={a.texto}
              titulo={a.titulo}
              imagen={a.imagen}
              objetivo={a.objetivo}
            />
            <dl className="mt-4 grid grid-cols-[96px_1fr] gap-x-3 gap-y-2 text-[13px]">
              <dt className="text-muted-foreground">Público</dt>
              <dd>
                {a.publico}
                {lista && (
                  <Link
                    href={`/campanas/listas/${lista.id}`}
                    className="mt-0.5 block text-talavera-ink hover:underline"
                  >
                    Ver la lista
                  </Link>
                )}
              </dd>
              <dt className="text-muted-foreground">Objetivo</dt>
              <dd>{objetivo.nombre}</dd>
              <dt className="text-muted-foreground">Presupuesto</dt>
              <dd>{dinero(a.presupuestoDiario)} al día</dd>
              <dt className="text-muted-foreground">Dónde</dt>
              <dd>Facebook e Instagram</dd>
              <dt className="text-muted-foreground">Lo hizo</dt>
              <dd>
                {a.origen === "plataforma"
                  ? `El equipo, desde la plataforma, el ${fechaCorta(a.publicado)}`
                  : `${cuenta?.agencia ?? "La agencia"}, en Meta Ads Manager`}
              </dd>
            </dl>
          </Panel>
          {!cuenta && (
            <Recomendacion>
              Meta está desconectado: estos resultados ya no se actualizan.{" "}
              <Link href="/campanas/meta" className="underline">
                Conectar
              </Link>
            </Recomendacion>
          )}
          <NotaDemo>
            Resultados simulados. En la operación real Meta los manda a la
            plataforma varias veces al día.
            {a.origen === "ads-manager" &&
              " Este anuncio no se hizo aquí: se leyó de la cuenta al conectar Meta."}
          </NotaDemo>
        </div>
      </div>
    </div>
  );
}
