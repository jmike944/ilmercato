import type { Metadata } from "next";
import { ComoVanVista } from "@/components/presupuestos/como-van";

export const metadata: Metadata = { title: "Presupuestos" };

export default function Page() {
  return <ComoVanVista />;
}
