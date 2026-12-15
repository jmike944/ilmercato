import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaDetalleVista } from "@/components/campanas/lista-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Lista" };

export default function Page(props: PageProps<"/campanas/listas/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/campanas/listas/[id]">["params"];
}) {
  const { id } = await params;
  return <ListaDetalleVista id={id} />;
}
