import type { Metadata } from "next";
import { Suspense } from "react";
import { UnidadVista } from "@/components/grupo/unidad-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Unidad" };

export default function Page(props: PageProps<"/grupo/[unidad]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/grupo/[unidad]">["params"];
}) {
  const { unidad } = await params;
  return <UnidadVista unidad={unidad} />;
}
