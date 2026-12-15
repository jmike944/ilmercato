import type { Metadata } from "next";
import { Suspense } from "react";
import { RestauranteVista } from "@/components/presupuestos/restaurante";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Presupuesto" };

export default function Page(props: PageProps<"/presupuestos/[unidad]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/presupuestos/[unidad]">["params"];
}) {
  const { unidad } = await params;
  return <RestauranteVista unidad={unidad} />;
}
