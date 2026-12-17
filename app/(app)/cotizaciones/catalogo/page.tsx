import type { Metadata } from "next";
import { MenusVista } from "@/components/cotizaciones/catalogo";

export const metadata: Metadata = { title: "Menús para eventos" };

export default function Page() {
  return <MenusVista />;
}
