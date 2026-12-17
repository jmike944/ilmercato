"use client";

import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diasEntre, fechaCorta, hace } from "@/lib/formato";
import { diasEnEtapa } from "@/lib/selectores";
import { controlDe, pagosDe } from "@/lib/eventos";
import { dinero } from "@/lib/formato";
import { versionActual } from "@/lib/cotizaciones";
import {
  Avance,
  Avatar,
  Panel,
  PanelHeader,
  Recomendacion,
} from "@/components/kit";
import { Pasos, PillEtapa, diasParaLiquidar, esUrgente } from "./comun";
import { DocumentoCotizacion } from "./documento";
import { CotizacionNoEncontrada, EncabezadoCotizacion } from "./encabezado";
import { OpcionesMenu } from "./opciones";
import { Palomitas } from "./whatsapp";

export function DetalleCotizacionVista({ id }: { id: string }) {
  const { todo: estado, resumenesTodos: resumenes } = useDemo();
  const q = estado.cotizaciones.find((x) => x.id === id);
  if (!q) return <CotizacionNoEncontrada />;
  const c = estado.clientes.find((x) => x.id === q.clienteId);
  const r = resumenes.get(q.clienteId);
  const dias = diasEnEtapa(q);
  const pagos = pagosDe(q, controlDe(estado, q));
  const vence = diasParaLiquidar(q);
  const version = versionActual(q);
  const ultimo = q.envios?.[q.envios.length - 1];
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
      <EncabezadoCotizacion q={q} actual="" />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 overflow-x-auto rounded-[20px] border bg-white p-6 sm:p-10">
          <div className="min-w-[620px]">
            <DocumentoCotizacion q={q} cliente={c} pagos={pagos} />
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
            {(version.n > 1 || ultimo) && (
              <Link
                href={`/cotizaciones/${q.id}/historial`}
                className="mt-3 flex items-center gap-3 rounded-xl border px-3 py-2.5 text-[13px] hover:bg-muted"
              >
                <span className="min-w-0 flex-1">
                  {version.n > 1 && (
                    <span className="block">
                      Versión {version.n}, {fechaCorta(version.fecha)}
                    </span>
                  )}
                  {ultimo && (
                    <span className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted-foreground">
                      Enviada por WhatsApp el {fechaCorta(ultimo.fecha)}
                      {ultimo.estado && <Palomitas estado={ultimo.estado} />}
                    </span>
                  )}
                </span>
                <ChevronRight
                  className="size-4 text-muted-foreground"
                  aria-hidden
                />
              </Link>
            )}
          </Panel>

          <OpcionesMenu q={q} />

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
