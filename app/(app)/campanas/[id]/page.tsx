import type { Metadata } from "next";
import { Suspense } from "react";
import { CampanaDetalleVista } from "@/components/campanas/campana-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Campaña" };

export default function Page(props: PageProps<"/campanas/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/campanas/[id]">["params"];
}) {
  const { id } = await params;
  return <CampanaDetalleVista id={id} />;
}
