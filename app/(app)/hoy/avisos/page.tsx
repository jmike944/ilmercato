import type { Metadata } from "next";
import { AvisosVista } from "@/components/hoy/avisos-vista";

export const metadata: Metadata = { title: "Avisos al equipo" };

export default function Page() {
  return <AvisosVista />;
}
