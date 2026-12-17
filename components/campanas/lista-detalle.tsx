"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { useDemo } from "@/lib/store";
import { fechaCorta, plural } from "@/lib/formato";
import { resultadoCampana } from "@/lib/campanas";
import { TIPOS_LISTA, aceptaCanal, listaPorId } from "@/lib/listas";
import {
  Avatar,
  Panel,
  PanelHeader,
  Pill,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { BotonNuevaCampana } from "./comun";
import { PublicoMetaPanel } from "./meta-publico";

const MOSTRAR = 60;

export function ListaDetalleVista({ id }: { id: string }) {
  const { estado, resumenes, reloj } = useDemo();
  const lista = listaPorId(id, estado);
  if (!lista)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="Esta lista ya no existe"
          accion={
            <Link href="/campanas" className="text-[13px] underline">
              Ver todas las listas
            </Link>
          }
        >
          Si era una etiqueta, quizá se borró o se le cambió el nombre.
        </Vacio>
      </div>
    );

  const tipo = TIPOS_LISTA[lista.tipo];
  const miembros = lista.miembros(estado, resumenes);
  const whatsapp = miembros.filter((m) => aceptaCanal(m.cliente, "whatsapp"));
  const correo = miembros.filter((m) => aceptaCanal(m.cliente, "correo"));
  const conEmpresa = miembros.some((m) => m.empresa);
  const anteriores = estado.campanas
    .filter((c) => c.segmento === lista.id)
    .sort((a, b) => b.enviada - a.enviada);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/campanas"
        migas={[
          { nombre: "Campañas", href: "/campanas" },
          { nombre: tipo.nombre, href: `/campanas?tipo=${lista.tipo}` },
          { nombre: lista.nombre },
        ]}
        titulo={lista.nombre}
        insignia={
          <InsigniaTitulo tono="contorno">{tipo.nombre}</InsigniaTitulo>
        }
        acciones={
          miembros.length ? <BotonNuevaCampana lista={lista.id} /> : undefined
        }
      />

      <Recomendacion icono={<RefreshCw />}>
        <span className="font-medium">Quién entra:</span> {lista.regla} La lista
        se actualiza sola con cada visita, reservación o cotización; no hay que
        armarla a mano.
      </Recomendacion>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                En la lista hoy
              </p>
              <p className="display num mt-1 text-[26px] leading-none">
                {miembros.length}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Aceptan WhatsApp
              </p>
              <p className="display num mt-1 text-[26px] leading-none">
                {whatsapp.length}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">
                Aceptan correo
              </p>
              <p className="display num mt-1 text-[26px] leading-none">
                {correo.length}
              </p>
            </Tile>
            <Tile>
              <p className="text-[12px] text-muted-foreground">Se mide por</p>
              <p className="mt-1.5 text-[15px] leading-tight">
                {tipo.mide === "visitas" ? "Visitas" : "Cotizaciones"}
                <span className="block text-[12px] text-muted-foreground">
                  en los 30 días siguientes
                </span>
              </p>
            </Tile>
          </div>

          <Panel className="px-0 sm:px-0">
            <PanelHeader
              className="px-5 sm:px-6"
              title="Quiénes están"
              count={miembros.length}
            />
            {miembros.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-[13.5px]">
                  <thead className="text-[12px] text-muted-foreground">
                    <tr className="border-b">
                      <th className="py-2.5 pr-3 pl-5 font-normal sm:pl-6">
                        {conEmpresa ? "Contacto" : "Cliente"}
                      </th>
                      {conEmpresa && (
                        <th className="px-3 py-2.5 font-normal">Empresa</th>
                      )}
                      <th className="px-3 py-2.5 font-normal">Por qué entra</th>
                      <th className="py-2.5 pr-5 pl-3 font-normal sm:pr-6">
                        Se le puede escribir por
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {miembros.slice(0, MOSTRAR).map((m) => (
                      <tr key={m.cliente.id} className="border-b last:border-0">
                        <td className="py-3 pr-3 pl-5 sm:pl-6">
                          <Link
                            href={`/clientes/${m.cliente.id}`}
                            className="flex items-center gap-3 hover:underline"
                          >
                            <Avatar
                              nombre={m.cliente.nombre}
                              className="size-8"
                            />
                            {m.cliente.nombre}
                          </Link>
                        </td>
                        {conEmpresa && (
                          <td className="px-3 py-3">
                            {m.empresa ? (
                              <Link
                                href={`/clientes/empresas/${m.empresa.id}`}
                                className="hover:underline"
                              >
                                {m.empresa.nombre}
                              </Link>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                        )}
                        <td className="px-3 py-3 text-muted-foreground">
                          {m.motivo}
                        </td>
                        <td className="py-3 pr-5 pl-3 sm:pr-6">
                          <span className="flex flex-wrap gap-1.5">
                            {aceptaCanal(m.cliente, "whatsapp") && (
                              <Pill tono="ok">WhatsApp</Pill>
                            )}
                            {aceptaCanal(m.cliente, "correo") && (
                              <Pill tono="ok">Correo</Pill>
                            )}
                            {!aceptaCanal(m.cliente, "whatsapp") &&
                              !aceptaCanal(m.cliente, "correo") && (
                                <Pill tono="contorno">No dio permiso</Pill>
                              )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {miembros.length > MOSTRAR && (
                  <p className="px-5 pt-3 text-[12.5px] text-muted-foreground sm:px-6">
                    Y{" "}
                    {plural(
                      miembros.length - MOSTRAR,
                      "cliente más",
                      "clientes más",
                    )}
                    .
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4 px-5 sm:px-6">
                <Vacio titulo="Nadie entra en esta lista hoy">
                  Se llena sola conforme se registran visitas, reservaciones y
                  eventos.
                </Vacio>
              </div>
            )}
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          {/* Meta: la lista como público para anuncios en Facebook e Instagram */}
          <PublicoMetaPanel lista={lista} miembros={miembros} />
          <Panel>
            <PanelHeader
              title="Campañas a esta lista"
              count={anteriores.length || undefined}
            />
            {anteriores.length ? (
              <ul className="mt-3 flex flex-col">
                {anteriores.map((c) => {
                  const r = resultadoCampana(estado, c, reloj);
                  return (
                    <li key={c.id} className="border-b last:border-0">
                      <Link
                        href={`/campanas/${c.id}`}
                        className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-muted"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[13.5px]">
                            {c.nombre}
                          </span>
                          <span className="block text-[12px] text-muted-foreground">
                            {fechaCorta(c.enviada)},{" "}
                            {c.canal === "whatsapp" ? "WhatsApp" : "correo"}
                          </span>
                        </span>
                        <span className="shrink-0 text-right text-[12.5px]">
                          <span className="num block">
                            {r.respondieron} de {r.enviados}
                          </span>
                          <span className="block text-muted-foreground">
                            {r.buscaCotizar ? "cotizaron" : "volvieron"}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Nunca se le ha escrito a esta lista. Cuando mandes una campaña,
                aquí verás cuántos respondieron.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
