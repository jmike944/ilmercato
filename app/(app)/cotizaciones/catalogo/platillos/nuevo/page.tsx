import type { Metadata } from "next";
import { Suspense } from "react";
import { PlatilloCatalogoVista } from "@/components/cotizaciones/platillo-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Nuevo platillo" };

export default function Page(
  props: PageProps<"/cotizaciones/catalogo/platillos/nuevo">,
) {
  return (
    <Suspense fallback={<Cargando />}>
      <Nuevo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Nuevo({
  searchParams,
}: {
  searchParams: PageProps<"/cotizaciones/catalogo/platillos/nuevo">["searchParams"];
}) {
  const { categoria } = await searchParams;
  const c = typeof categoria === "string" ? categoria : undefined;
  return <PlatilloCatalogoVista key={c} categoria={c} />;
}
