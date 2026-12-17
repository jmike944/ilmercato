import type { Metadata } from "next";
import { GrupoVista } from "@/components/grupo/grupo-vista";

export const metadata: Metadata = { title: "Resumen del grupo" };

export default function Page() {
  return <GrupoVista />;
}
