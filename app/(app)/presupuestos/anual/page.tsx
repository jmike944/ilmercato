import type { Metadata } from "next";
import { AnualVista } from "@/components/presupuestos/anual";

export const metadata: Metadata = { title: "Presupuesto anual" };

export default function Page() {
  return <AnualVista />;
}
