import type { Metadata } from "next";
import { PedidosVista } from "@/components/presupuestos/pedidos";

export const metadata: Metadata = { title: "Pedidos al almacén" };

export default function Page() {
  return <PedidosVista />;
}
