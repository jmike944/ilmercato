"use client";

import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { useDemo } from "@/lib/store";
import { controlDe, pagosDe } from "@/lib/eventos";
import { Button } from "@/components/ui/button";
import { DocumentoCotizacion } from "./documento";

export function PdfVista({ id }: { id: string }) {
  const { todo: estado, listo } = useDemo();
  const q = estado.cotizaciones.find((x) => x.id === id);
  const c = q ? estado.clientes.find((x) => x.id === q.clienteId) : undefined;
  const pagos = q ? pagosDe(q, controlDe(estado, q)) : undefined;

  return (
    <div className="min-h-dvh bg-[#ecece8] py-8 print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 14mm; } @media print { html, body { background: white !important; } }`}</style>
      <div className="no-print mx-auto mb-5 flex max-w-[210mm] items-center justify-between px-2">
        <Button
          variant="outline"
          render={<Link href={q ? `/cotizaciones/${q.id}` : "/cotizaciones"} />}
          nativeButton={false}
        >
          <ArrowLeft />
          Volver
        </Button>
        <p className="hidden text-[13px] text-[#6b6e76] sm:block">
          En el cuadro de impresión elige «Guardar como PDF».
        </p>
        <Button variant="talavera" onClick={() => window.print()} disabled={!q}>
          <Download />
          Descargar PDF
        </Button>
      </div>
      <div className="mx-auto w-full max-w-[210mm] bg-white p-[14mm] shadow-sm print:max-w-none print:p-0 print:shadow-none">
        {q ? (
          <DocumentoCotizacion q={q} cliente={c} pagos={pagos} />
        ) : (
          <p className="text-[14px] text-[#6b6e76]">
            {listo
              ? "No encontramos esta cotización en este navegador."
              : "Cargando…"}
          </p>
        )}
      </div>
    </div>
  );
}
