import type { Metadata } from "next";
import { Suspense } from "react";
import { PagosCotizacionVista } from "@/components/cotizaciones/pagos-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Pagos y facturas" };

export default function Page(props: PageProps<"/cotizaciones/[id]/pagos">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Pagos params={props.params} />
    </Suspense>
  );
}

async function Pagos({
  params,
}: {
  params: PageProps<"/cotizaciones/[id]/pagos">["params"];
}) {
  const { id } = await params;
  return <PagosCotizacionVista id={id} />;
}
