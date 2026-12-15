import type { Metadata } from "next";
import { Suspense } from "react";
import { EventoDetalleVista } from "@/components/eventos/evento-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Evento" };

export default function Page(props: PageProps<"/eventos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/eventos/[id]">["params"];
}) {
  const { id } = await params;
  return <EventoDetalleVista id={id} />;
}
