import type { Metadata } from "next";
import { Suspense } from "react";
import { EditarEmpresaVista } from "@/components/clientes/editar-empresa";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Editar empresa" };

export default function Page(
  props: PageProps<"/clientes/empresas/[id]/editar">,
) {
  return (
    <Suspense fallback={<Cargando />}>
      <Editar params={props.params} />
    </Suspense>
  );
}

async function Editar({
  params,
}: {
  params: PageProps<"/clientes/empresas/[id]/editar">["params"];
}) {
  const { id } = await params;
  return <EditarEmpresaVista id={id} />;
}
