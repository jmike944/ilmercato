import type { Metadata } from "next";
import { Suspense } from "react";
import { EditarClienteVista } from "@/components/clientes/editar-cliente";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Editar cliente" };

export default function Page(props: PageProps<"/clientes/[id]/editar">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Editar params={props.params} />
    </Suspense>
  );
}

async function Editar({
  params,
}: {
  params: PageProps<"/clientes/[id]/editar">["params"];
}) {
  const { id } = await params;
  return <EditarClienteVista id={id} />;
}
