import type { Metadata } from "next";
import { Suspense } from "react";
import { NuevoPedidoVista } from "@/components/presupuestos/nuevo-pedido";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Pedido al almacén" };

export default function Page(props: PageProps<"/presupuestos/pedidos/nuevo">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Nuevo searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Nuevo({
  searchParams,
}: {
  searchParams: PageProps<"/presupuestos/pedidos/nuevo">["searchParams"];
}) {
  const { unidad } = await searchParams;
  const u = typeof unidad === "string" ? unidad : undefined;
  return <NuevoPedidoVista key={u ?? "todas"} unidadInicial={u} />;
}
