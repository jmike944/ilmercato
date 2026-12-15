import type { Metadata } from "next";
import { HoyVista } from "@/components/hoy/hoy-vista";

export const metadata: Metadata = { title: "Clientes de hoy" };

export default function Page() {
  return <HoyVista />;
}
