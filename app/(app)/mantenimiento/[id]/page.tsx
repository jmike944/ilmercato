import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdenDetalleVista } from "@/components/mantenimiento/orden-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Orden de trabajo" };

export default function Page(props: PageProps<"/mantenimiento/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/mantenimiento/[id]">["params"];
}) {
  const { id } = await params;
  return <OrdenDetalleVista id={id} />;
}
