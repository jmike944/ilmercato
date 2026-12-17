import type { Metadata } from "next";
import { Suspense } from "react";
import { EditarCotizacionVista } from "@/components/cotizaciones/nueva-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Editar cotización" };

export default function Page(props: PageProps<"/cotizaciones/[id]/editar">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Editar params={props.params} />
    </Suspense>
  );
}

async function Editar({
  params,
}: {
  params: PageProps<"/cotizaciones/[id]/editar">["params"];
}) {
  const { id } = await params;
  return <EditarCotizacionVista id={id} />;
}
