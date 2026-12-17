import type { Metadata } from "next";
import { Suspense } from "react";
import { AnuncioDetalleVista } from "@/components/campanas/anuncio-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Anuncio" };

export default function Page(props: PageProps<"/campanas/anuncios/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/campanas/anuncios/[id]">["params"];
}) {
  const { id } = await params;
  return <AnuncioDetalleVista id={id} />;
}
