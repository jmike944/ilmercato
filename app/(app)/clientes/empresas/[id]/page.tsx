import type { Metadata } from "next";
import { Suspense } from "react";
import { EmpresaDetalleVista } from "@/components/clientes/empresa-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Empresa" };

export default function Page(props: PageProps<"/clientes/empresas/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/clientes/empresas/[id]">["params"];
}) {
  const { id } = await params;
  return <EmpresaDetalleVista id={id} />;
}
