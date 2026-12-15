"use client";

import Link from "next/link";
import { Download, MessageCircle, Sparkles } from "lucide-react";
import { useDemo } from "@/lib/store";
import { ETAPAS } from "@/lib/data/catalogo";
import { diasEntre, fechaCorta, hace } from "@/lib/formato";
import { diasEnEtapa } from "@/lib/selectores";
import { controlDe, esEvento, pagosDe } from "@/lib/eventos";
import { dinero } from "@/lib/formato";
import {
  Avance,
  Avatar,
  IconoCaja,
  Panel,
  PanelHeader,
  Recomendacion,
  Vacio,
} from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import {
  AccionesEtapa,
  Pasos,
  PillEtapa,
  diasParaLiquidar,
  esUrgente,
  nombreEtapa,
} from "./comun";
import { DocumentoCotizacion } from "./documento";

export function DetalleCotizacionVista({ id }: { id: string }) {
  const { estado, resumenes } = useDemo();
  const q = estado.cotizaciones.find((x) => x.id === id);
  if (!q) {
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
        >
          Si la creaste en otro navegador, no está aquí: la demo guarda los
          datos en el navegador donde se capturaron.
        </Vacio>
      </div>
    );
  }
  const c = estado.clientes.find((x) => x.id === q.clienteId);
  const r = resumenes.get(q.clienteId);
  const avisos = q.historial.filter(
    (h) => ETAPAS.find((e) => e.id === h.etapa)?.aviso,
  );
  const dias = diasEnEtapa(q);
  const pagos = pagosDe(q, controlDe(estado, q));
  const vence = diasParaLiquidar(q);
  const mensaje = estado.interacciones.find(
    (i) => i.clienteId === q.clienteId && i.tipo === "mensaje",
  );
  // Cuánto tardan en aprobarse las que sí se ganan (de enviada a aprobada).
  const tiempos = estado.cotizaciones
    .filter((x) => x.etapa === "realizada")
    .map((x) => {
      const env = x.historial.find((h) => h.etapa === "enviada");
      const apr = x.historial.find((h) => h.etapa === "aprobada");
      return env && apr ? diasEntre(env.fecha, apr.fecha) : null;
    })
    .filter((x): x is number => x != null);
  const respuesta = tiempos.length
    ? Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length)
    : null;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        volver="/cotizaciones"
        migas={[
          { nombre: "Cotizaciones", href: "/cotizaciones" },
          { nombre: q.folio },
        ]}
        titulo={q.titulo}
        insignia={
          <InsigniaTitulo tono="contorno">
            {nombreEtapa(q.etapa)}
          </InsigniaTitulo>
        }
        acciones={
          <>
            {esEvento(q) && (
              <Button
                variant="outline"
                render={<Link href={`/eventos/${q.id}`} />}
                nativeButton={false}
              >
                Ver en Eventos
              </Button>
            )}
            <Button
              variant="outline"
              render={
                <a
                  href={`/cotizaciones/${q.id}/pdf`}
                  target="_blank"
                  rel="noopener"
                />
              }
              nativeButton={false}
            >
              <Download />
              Descargar PDF
            </Button>
            <AccionesEtapa q={q} />
          </>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 overflow-x-auto rounded-[20px] border bg-white p-6 sm:p-10">
          <div className="min-w-[620px]">
            <DocumentoCotizacion q={q} cliente={c} />
          </div>
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-3">
          {esUrgente(q) && (
            <Recomendacion icono={<Sparkles />}>
              {q.etapa === "anticipo"
                ? `${vence < 0 ? `El saldo venció hace ${-vence} ${vence === -1 ? "día" : "días"}` : vence === 0 ? "El saldo vence hoy" : `El saldo vence en ${vence} ${vence === 1 ? "día" : "días"}`} y faltan ${dinero(pagos.saldo)}. Al registrarlo la venta se cierra y el evento queda confirmado.`
                : q.etapa === "enviada"
                  ? `Lleva ${dias} días sin respuesta. Las que se ganan se aprueban en ${respuesta ?? "pocos"} días en promedio; conviene llamar hoy.`
                  : q.etapa === "aprobada"
                    ? `Aprobada hace ${dias} días y sin anticipo. La fecha no está apartada hasta que llegue el pago.`
                    : `Lleva ${dias} días sin cotizarse. Quien pide cotización suele pedirla a dos o tres lugares a la vez.`}
            </Recomendacion>
          )}
          {mensaje && (
            <Panel>
              <PanelHeader title="Lo que escribió" />
              <p className="mt-3 text-[13.5px] leading-snug italic">
                «{mensaje.detalle}»
              </p>
              <p className="mt-1.5 text-[12px] text-muted-foreground">
                {fechaCorta(mensaje.fecha)}
              </p>
            </Panel>
          )}
          <Panel>
            <PanelHeader title="Avance" right={<PillEtapa etapa={q.etapa} />} />
            <div className="mt-4">
              <Pasos q={q} />
            </div>
            {(q.etapa === "anticipo" || q.etapa === "liquidada") && (
              <div className="mt-1 rounded-xl border bg-tile p-3 text-[13px]">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Pagado</span>
                  <span className="num">
                    {dinero(pagos.pagado)} de {dinero(pagos.total)}
                  </span>
                </div>
                <Avance
                  valor={pagos.pagado / pagos.total}
                  tono={pagos.saldo <= 0 ? "ok" : "tinta"}
                  className="mt-2 h-1.5"
                />
                <p className="mt-2 text-[12.5px] text-muted-foreground">
                  {pagos.saldo > 0
                    ? `Falta liquidar ${dinero(pagos.saldo)}, vence el ${fechaCorta(pagos.venceSaldo)}.`
                    : "Liquidada: la venta está cerrada y el evento confirmado."}
                </p>
              </div>
            )}
          </Panel>

          <Panel>
            <PanelHeader title="Avisos al cliente" count={avisos.length} />
            <ul className="mt-4 flex flex-col gap-2">
              {avisos.map((h, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px] leading-snug"
                >
                  <IconoCaja>
                    <MessageCircle />
                  </IconoCaja>
                  <span>
                    «{ETAPAS.find((e) => e.id === h.etapa)!.aviso}»
                    <span className="block text-[12px] text-muted-foreground">
                      {fechaCorta(h.fecha)}, por WhatsApp
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          {c && (
            <Panel>
              <PanelHeader title="Cliente" />
              <Link
                href={`/clientes/${c.id}`}
                className="mt-4 flex items-center gap-3 rounded-xl border bg-tile p-3 hover:bg-muted"
              >
                <Avatar nombre={c.nombre} />
                <span className="min-w-0 text-[13px]">
                  <span className="block text-[14px]">{c.nombre}</span>
                  <span className="text-muted-foreground">
                    {r?.numVisitas
                      ? `${r.numVisitas} visitas a restaurantes, la última ${hace(r.ultimaVisita!)}`
                      : "Todavía no visita los restaurantes"}
                  </span>
                </span>
              </Link>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
