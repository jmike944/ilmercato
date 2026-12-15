import type { Metadata } from "next";
import { Suspense } from "react";
import { EquipoDetalleVista } from "@/components/mantenimiento/equipo-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Equipo" };

export default function Page(props: PageProps<"/mantenimiento/equipos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/mantenimiento/equipos/[id]">["params"];
}) {
  const { id } = await params;
  return <EquipoDetalleVista id={id} />;
}
