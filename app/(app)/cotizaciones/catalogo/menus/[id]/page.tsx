import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuCatalogoVista } from "@/components/cotizaciones/menu-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Menú" };

export default function Page(props: PageProps<"/cotizaciones/catalogo/menus/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Menu params={props.params} />
    </Suspense>
  );
}

async function Menu({
  params,
}: {
  params: PageProps<"/cotizaciones/catalogo/menus/[id]">["params"];
}) {
  const { id } = await params;
  return <MenuCatalogoVista id={id} />;
}
