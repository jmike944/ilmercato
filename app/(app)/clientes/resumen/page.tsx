import type { Metadata } from "next";
import { ResumenClientesVista } from "@/components/clientes/resumen-vista";

export const metadata: Metadata = { title: "Resumen de clientes" };

export default function Page() {
  return <ResumenClientesVista />;
}
