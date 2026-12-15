import type { Metadata } from "next";
import { Suspense } from "react";
import { PedidoVista } from "@/components/presupuestos/pedido-detalle";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Pedido" };

export default function Page(props: PageProps<"/presupuestos/pedidos/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}

async function Detalle({
  params,
}: {
  params: PageProps<"/presupuestos/pedidos/[id]">["params"];
}) {
  const { id } = await params;
  return <PedidoVista id={id} />;
}
