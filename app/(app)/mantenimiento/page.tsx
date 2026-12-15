import type { Metadata } from "next";
import { MantenimientoVista } from "@/components/mantenimiento/mantenimiento-vista";

export const metadata: Metadata = { title: "Mantenimiento" };

export default function Page() {
  return <MantenimientoVista />;
}
