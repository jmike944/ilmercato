import type { Metadata } from "next";
import { EtiquetasVista } from "@/components/clientes/etiquetas-vista";

export const metadata: Metadata = { title: "Etiquetas de clientes" };

export default function Page() {
  return <EtiquetasVista />;
}
