import type { Metadata } from "next";
import { MenuCatalogoVista } from "@/components/cotizaciones/menu-detalle";

export const metadata: Metadata = { title: "Nuevo menú" };

export default function Page() {
  return <MenuCatalogoVista />;
}
