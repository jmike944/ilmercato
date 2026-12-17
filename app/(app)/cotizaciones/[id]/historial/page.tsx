import type { Metadata } from "next";
import { Suspense } from "react";
import { HistorialCotizacionVista } from "@/components/cotizaciones/historial-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Versiones y avisos" };

export default function Page(props: PageProps<"/cotizaciones/[id]/historial">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Historial params={props.params} />
    </Suspense>
  );
}

async function Historial({
  params,
}: {
  params: PageProps<"/cotizaciones/[id]/historial">["params"];
}) {
  const { id } = await params;
  return <HistorialCotizacionVista id={id} />;
}
