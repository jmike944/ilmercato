"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Receipt } from "lucide-react";
import { useDemo } from "@/lib/store";
import { controlDe, pagosDe } from "@/lib/eventos";
import {
  folioFiscalEjemplo,
  pagosFacturables,
  type PagoFacturable,
} from "@/lib/cotizaciones";
import { dinero, fechaConAnio, fechaCorta, local, partes } from "@/lib/formato";
import {
  Avance,
  IconoCaja,
  Nota,
  NotaDemo,
  Panel,
  PanelHeader,
  Pill,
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
import { CotizacionNoEncontrada, EncabezadoCotizacion } from "./encabezado";

const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

function aInput(ms: number) {
  const p = partes(ms);
  return `${p.anio}-${String(p.mes + 1).padStart(2, "0")}-${String(p.dia).padStart(2, "0")}`;
}

export function PagosCotizacionVista({ id }: { id: string }) {
  const { todo: estado, reloj, facturarPago } = useDemo();
  const [abierto, setAbierto] = useState<PagoFacturable | null>(null);
  const [folio, setFolio] = useState("");
  const [fecha, setFecha] = useState("");
  const q = estado.cotizaciones.find((x) => x.id === id);
  if (!q) return <CotizacionNoEncontrada />;
  const control = controlDe(estado, q);
  const pagos = pagosDe(q, control);
  const lista = pagosFacturables(q, control);
  const facturados = lista.filter((p) => q.facturas?.[p.clave]).length;
  const factura = abierto ? q.facturas?.[abierto.clave] : undefined;

  const abrir = (p: PagoFacturable) => {
    const f = q.facturas?.[p.clave];
    setFolio(
      f?.folioFiscal ??
        folioFiscalEjemplo(`${q.id}-${p.clave}-${reloj}`),
    );
    setFecha(aInput(f?.fecha ?? reloj));
    setAbierto(p);
  };

  const guardar = () => {
    if (!abierto || !folio.trim() || !fecha) return;
    const [y, m, d] = fecha.split("-").map(Number);
    facturarPago(q.id, abierto.clave, {
      folioFiscal: folio.trim().toUpperCase(),
      fecha: local(y, m - 1, d, 12),
    });
    toast.success(`${abierto.nombre} de ${q.folio}: facturado`, {
      description: `${dinero(abierto.monto)}, folio fiscal ${folio.trim().slice(0, 8).toUpperCase()}…`,
    });
    setAbierto(null);
  };

  const quitar = () => {
    if (!abierto) return;
    facturarPago(q.id, abierto.clave, null);
    toast(`${abierto.nombre} de ${q.folio} queda por facturar`);
    setAbierto(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoCotizacion q={q} actual="/pagos" />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel className="min-w-0">
          <PanelHeader
            title="Pagos"
            count={lista.length || undefined}
            right={
              lista.length > 0 && (
                <Pill tono={facturados === lista.length ? "ok" : "revisar"}>
                  {facturados} de {lista.length} facturados
                </Pill>
              )
            }
          />
          {lista.length ? (
            <ul className="mt-4 flex flex-col gap-2">
              {lista.map((p) => {
                const f = q.facturas?.[p.clave];
                return (
                  <li key={p.clave}>
                    <button
                      type="button"
                      onClick={() => abrir(p)}
                      className="flex w-full items-start gap-3 rounded-xl border bg-tile px-3.5 py-3 text-left text-[13.5px] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
                    >
                      <IconoCaja>
                        <Receipt />
                      </IconoCaja>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span>{p.nombre}</span>
                          <span className="num">{dinero(p.monto)}</span>
                        </span>
                        <span className="mt-0.5 block text-[12.5px] text-muted-foreground">
                          Pagado el {fechaCorta(p.fecha)}
                          {p.nota ? `, ${p.nota.toLowerCase()}` : ""}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
                          {f ? (
                            <>
                              <Pill tono="ok" punto>
                                Facturado
                              </Pill>
                              <span className="font-mono text-[11.5px]">
                                {f.folioFiscal.slice(0, 8)}…
                              </span>
                              <span>{fechaCorta(f.fecha)}</span>
                            </>
                          ) : (
                            <Pill tono="revisar" punto>
                              Por facturar
                            </Pill>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-4">
              <Vacio titulo="Todavía no hay pagos">
                Al registrar el anticipo aparece aquí, para marcar si ya se
                facturó.
              </Vacio>
            </div>
          )}
          <Nota className="mt-4">
            Toca un pago para registrar su factura o corregirla. Si la
            cotización cambia después de facturar, puede que haya que rehacer
            la factura.
          </Nota>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel>
            <PanelHeader title="Cuenta del evento" />
            <dl className="mt-4 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-[13.5px]">
              <dt className="text-muted-foreground">Total</dt>
              <dd className="num text-right">{dinero(pagos.total)}</dd>
              <dt className="text-muted-foreground">Pagado</dt>
              <dd className="num text-right">{dinero(pagos.pagado)}</dd>
              <dt>Saldo</dt>
              <dd className="num text-right">{dinero(pagos.saldo)}</dd>
            </dl>
            <Avance
              valor={pagos.total ? pagos.pagado / pagos.total : 0}
              tono={pagos.saldo <= 0 ? "ok" : "tinta"}
              className="mt-3 h-1.5"
            />
            {pagos.saldo > 0 && pagos.pagado > 0 && (
              <p className="mt-2 text-[12.5px] text-muted-foreground">
                Vence el {fechaCorta(pagos.venceSaldo)}.
              </p>
            )}
          </Panel>
          <NotaDemo>
            Timbrar la factura (CFDI) necesita un proveedor autorizado por el
            SAT, o se sigue haciendo en OneSoft. Aquí solo se registra el folio
            fiscal, para saber qué pagos ya están facturados.
          </NotaDemo>
        </div>
      </div>

      <Dialog
        open={abierto != null}
        onOpenChange={(o) => {
          if (!o) setAbierto(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {factura ? "Factura" : "Facturar"}:{" "}
              {abierto?.nombre.toLowerCase()} de {q.folio}
            </DialogTitle>
            <DialogDescription>
              {abierto &&
                `${dinero(abierto.monto)}, pagado el ${fechaConAnio(abierto.fecha)}.`}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-[13px]">
              Folio fiscal
              <input
                value={folio}
                onChange={(e) => setFolio(e.target.value)}
                className={`${campo} font-mono text-[12.5px]`}
                spellCheck={false}
              />
              <span className="text-[12px] text-muted-foreground">
                El UUID de 36 caracteres de la factura. Viene uno de ejemplo.
              </span>
            </label>
            <label className="flex flex-col gap-1.5 text-[13px]">
              Fecha de la factura
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className={`${campo} num`}
              />
            </label>
            <NotaDemo>
              Para timbrar se necesita un proveedor autorizado o seguir en
              OneSoft; aquí solo se registra.
            </NotaDemo>
          </div>
          <DialogFooter>
            {factura ? (
              <Button variant="outline" onClick={quitar}>
                Quitar factura
              </Button>
            ) : (
              <DialogClose render={<Button variant="outline" />}>
                Cancelar
              </DialogClose>
            )}
            <Button
              variant="talavera"
              onClick={guardar}
              disabled={!folio.trim() || !fecha}
            >
              {factura ? "Guardar" : "Marcar facturado"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
