import type { Metadata } from "next";
import { Suspense } from "react";
import { PlatilloCatalogoVista } from "@/components/cotizaciones/platillo-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Platillo" };

export default function Page(
  props: PageProps<"/cotizaciones/catalogo/platillos/[id]">,
) {
  return (
    <Suspense fallback={<Cargando />}>
      <Platillo params={props.params} />
    </Suspense>
  );
}

async function Platillo({
  params,
}: {
  params: PageProps<"/cotizaciones/catalogo/platillos/[id]">["params"];
}) {
  const { id } = await params;
  return <PlatilloCatalogoVista id={id} />;
}
