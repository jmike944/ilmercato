import type { Metadata } from "next";
import { Suspense } from "react";
import { PerfilVista } from "@/components/clientes/perfil-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Perfil de cliente" };

export default function Page(props: PageProps<"/clientes/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Perfil params={props.params} />
    </Suspense>
  );
}

async function Perfil({
  params,
}: {
  params: PageProps<"/clientes/[id]">["params"];
}) {
  const { id } = await params;
  return <PerfilVista id={id} />;
}
