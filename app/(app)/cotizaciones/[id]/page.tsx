import type { Metadata } from "next";
import { Suspense } from "react";
import { DetalleCotizacionVista } from "@/components/cotizaciones/detalle-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Cotización" };

export default function Page(props: PageProps<"/cotizaciones/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/cotizaciones/[id]">["params"];
}) {
  const { id } = await params;
  return <DetalleCotizacionVista id={id} />;
}
