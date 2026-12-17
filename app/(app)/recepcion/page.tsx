import type { Metadata } from "next";
import { RecepcionVista } from "@/components/recepcion/recepcion-vista";

export const metadata: Metadata = { title: "Recepción" };

export default function Page() {
  return <RecepcionVista />;
}
