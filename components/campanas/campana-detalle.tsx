"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Mail, RotateCcw } from "lucide-react";
import { useDemo } from "@/lib/store";
import {
  dinero,
  dineroCorto,
  fechaCorta,
  fechaLarga,
  numero,
  plural,
} from "@/lib/formato";
import { resultadoCampana } from "@/lib/campanas";
import { listaPorId, llenar } from "@/lib/listas";
import { CorreoPrevio, WhatsAppPrevio } from "./plantilla-previa";
import { llenarPlantilla } from "@/lib/selectores";
import {
  Avatar,
  NombreUnidad,
  NotaDemo,
  Panel,
  PanelHeader,
  Recomendacion,
  Tile,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { pct } from "./enviadas";

export function CampanaDetalleVista({ id }: { id: string }) {
  const router = useRouter();
  const {
    todo: estado,
    reloj,
    resumenesTodos: resumenes,
    guardarBorrador,
  } = useDemo();
  const c = estado.campanas.find((x) => x.id === id);
  if (!c)
    return (
      <div className="mx-auto mt-24 max-w-md">
        <Vacio
          titulo="No encontramos esta campaña"
          accion={
            <Link
              href="/campanas"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Volver a campañas
            </Link>
          }
        />
      </div>
    );

  const r = resultadoCampana(estado, c, reloj);
  const pasos = [
    { nombre: "Enviados", n: r.enviados },
    { nombre: "Entregados", n: c.entregados },
    { nombre: c.canal === "whatsapp" ? "Leyeron" : "Abrieron", n: c.abrieron },
    { nombre: r.buscaCotizar ? "Cotizaron" : "Volvieron", n: r.respondieron },
  ];
  const regresaron = new Set(
    r.buscaCotizar ? r.cotizaron : r.volvieron.map((v) => v.clienteId),
  );
  const sinVolver = c.clienteIds.filter((x) => !regresaron.has(x)).length;
  // El mensaje se muestra con los datos del primer cliente que lo recibió.
  const lista = listaPorId(c.segmento, estado);
  const deLista = lista
    ?.miembros(estado, resumenes)
    .find((m) => c.clienteIds.includes(m.cliente.id));
  const primero = resumenes.get(c.clienteIds[0]);
  const ejemplo =
    deLista ??
    (primero
      ? {
          cliente: primero.cliente,
          motivo: "",
          datos: { restaurante: llenarPlantilla("{restaurante}", primero) },
        }
      : undefined);
  const texto = llenar(c.mensaje, ejemplo);
  const plantilla = estado.plantillas.find((p) => p.id === c.plantillaId);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/campanas/enviadas"
        migas={[
          { nombre: "Campañas", href: "/campanas" },
          { nombre: "Enviadas", href: "/campanas/enviadas" },
          { nombre: c.nombre },
        ]}
        titulo={c.nombre}
        insignia={
          <InsigniaTitulo tono="contorno">
            {r.midiendo
              ? `Midiendo, ${plural(r.diasRestantes, "día", "días")} más`
              : "Medición cerrada"}
          </InsigniaTitulo>
        }
        acciones={
          <Button
            variant="outline"
            onClick={() => {
              const faltan = c.clienteIds.filter((x) => !regresaron.has(x));
              const id = guardarBorrador({
                segmento: c.segmento,
                nombre: `${c.nombre}, segundo envío`,
                clienteIds: faltan,
                canal: c.canal,
                asunto: c.asunto,
                mensaje: c.mensaje,
                plantillaId: c.plantillaId,
                alcance: faltan.length,
              });
              toast.success("Borrador guardado", {
                description: `Para los ${numero(sinVolver)} que no respondieron.`,
              });
              router.push(`/campanas/nueva?borrador=${id}`);
            }}
          >
            <RotateCcw />
            Repetir con quienes no respondieron
          </Button>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader
              title="Resultado"
              count={`del ${fechaCorta(c.enviada)} al ${fechaCorta(r.fin)}`}
            />
            <ol className="mt-5 flex flex-col gap-3">
              {pasos.map((p, i) => (
                <li
                  key={p.nombre}
                  className="grid grid-cols-[96px_minmax(0,1fr)_92px] items-center gap-3 text-[13px]"
                >
                  <span className="text-muted-foreground">{p.nombre}</span>
                  <span className="h-6 rounded-md bg-muted">
                    <span
                      className={
                        i === pasos.length - 1
                          ? "block h-full rounded-md bg-talavera"
                          : "block h-full rounded-md bg-foreground/70"
                      }
                      style={{
                        width: `${Math.max(1.5, (p.n / Math.max(1, r.enviados)) * 100)}%`,
                      }}
                    />
                  </span>
                  <span className="num text-right">
                    {numero(p.n)}{" "}
                    <span className="text-muted-foreground">
                      {i ? pct(p.n / Math.max(1, r.enviados)) : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              <Tile>
                <p className="text-[12px] text-muted-foreground">
                  {r.buscaCotizar
                    ? "Mensajes entregados"
                    : "Consumo de quienes volvieron"}
                </p>
                <p className="display mt-1 text-[26px] leading-none">
                  {r.buscaCotizar ? c.entregados : dineroCorto(r.ventas)}
                </p>
              </Tile>
              <Tile>
                <p className="text-[12px] text-muted-foreground">
                  Pidieron cotización
                </p>
                <p className="display mt-1 text-[26px] leading-none">
                  {r.cotizaron.length}
                </p>
              </Tile>
              <Tile>
                <p className="text-[12px] text-muted-foreground">
                  Se dieron de baja
                </p>
                <p className="display mt-1 text-[26px] leading-none">
                  {c.bajas}
                </p>
              </Tile>
            </div>
            {r.midiendo && (
              <Recomendacion className="mt-4">
                Se sigue midiendo hasta el {fechaLarga(r.fin)}. Quien venga
                antes de esa fecha se suma aquí solo.
              </Recomendacion>
            )}
          </Panel>

          {r.buscaCotizar ? (
            <Panel className="px-0 sm:px-0">
              <PanelHeader
                className="px-5 sm:px-6"
                title="Quiénes pidieron cotización"
                count={r.cotizaron.length}
              />
              <ul className="mt-3">
                {r.cotizaron.map((id) => {
                  const cliente = resumenes.get(id)?.cliente;
                  return (
                    <li key={id} className="border-t">
                      <Link
                        href={`/clientes/${id}`}
                        className="flex items-center gap-3 px-5 py-3 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6"
                      >
                        <Avatar
                          nombre={cliente?.nombre ?? "Cliente"}
                          className="size-8"
                        />
                        <span className="truncate text-[14px]">
                          {cliente?.nombre}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          ) : (
            <Panel className="px-0 sm:px-0">
              <PanelHeader
                className="px-5 sm:px-6"
                title="Quiénes volvieron"
                count={r.volvieron.length}
              />
              {r.volvieron.length === 0 ? (
                <div className="px-5 pt-4 sm:px-6">
                  <Vacio titulo="Todavía nadie">
                    Cuando alguien que la recibió vaya a un restaurante del
                    grupo, aparece aquí.
                  </Vacio>
                </div>
              ) : (
                <ul className="mt-3">
                  {r.volvieron.map((v) => {
                    const cliente = resumenes.get(v.clienteId)?.cliente;
                    return (
                      <li key={v.clienteId} className="border-t">
                        <Link
                          href={`/clientes/${v.clienteId}`}
                          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-1 px-5 py-3 outline-none transition-colors hover:bg-tile focus-visible:bg-tile sm:px-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_90px_110px] lg:items-center"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <Avatar
                              nombre={cliente?.nombre ?? "Cliente"}
                              className="size-8"
                            />
                            <span className="truncate text-[14px]">
                              {cliente?.nombre}
                            </span>
                          </span>
                          <span className="text-[13px] lg:order-none">
                            <NombreUnidad unidad={v.unidad} />
                          </span>
                          <span className="text-[13px] text-muted-foreground">
                            {fechaCorta(v.fecha)}
                          </span>
                          <span className="num text-[13px] lg:text-right">
                            {dinero(v.monto)}
                            {v.visitas > 1 && (
                              <span className="block text-[11.5px] text-muted-foreground">
                                {plural(v.visitas, "visita", "visitas")}
                              </span>
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="El mensaje" />
            {plantilla?.canal === "correo" ? (
              <CorreoPrevio
                className="mt-4"
                p={plantilla}
                m={ejemplo}
                asunto={c.asunto}
                cuerpo={c.mensaje}
              />
            ) : plantilla?.canal === "whatsapp" ? (
              <WhatsAppPrevio
                className="mt-4"
                p={{ ...plantilla, cuerpo: c.mensaje }}
                m={ejemplo}
              />
            ) : (
              <div className="mt-4 rounded-xl border bg-tile p-4 text-[13.5px] leading-relaxed">
                <p className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                  <Mail className="size-3.5" aria-hidden />
                  De: Il Mercato
                </p>
                {c.asunto && <p className="mt-2 text-[14px]">{c.asunto}</p>}
                <p className="mt-2">{texto}</p>
              </div>
            )}
            <dl className="mt-4 grid grid-cols-[88px_1fr] gap-x-3 gap-y-2 text-[13px]">
              <dt className="text-muted-foreground">Para</dt>
              <dd>{c.publico}</dd>
              <dt className="text-muted-foreground">Canal</dt>
              <dd>{c.canal === "whatsapp" ? "WhatsApp" : "Correo"}</dd>
              {plantilla && (
                <>
                  <dt className="text-muted-foreground">Plantilla</dt>
                  <dd>
                    <Link
                      href={`/campanas/plantillas/${plantilla.id}`}
                      className="text-talavera-ink hover:underline"
                    >
                      {plantilla.nombre}
                    </Link>
                  </dd>
                </>
              )}
              <dt className="text-muted-foreground">Enviada</dt>
              <dd>{fechaLarga(c.enviada)}</dd>
              <dt className="text-muted-foreground">Le llegó a</dt>
              <dd>
                {plural(r.enviados, "cliente", "clientes")} que aceptaron
                recibirla
              </dd>
            </dl>
          </Panel>
          <NotaDemo>
            Resultados calculados con las visitas ficticias de la demo. Cada
            cliente que la recibió la tiene en su perfil.
          </NotaDemo>
        </div>
      </div>
    </div>
  );
}
