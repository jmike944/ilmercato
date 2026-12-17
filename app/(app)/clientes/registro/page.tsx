import type { Metadata } from "next";
import { RegistroVista } from "@/components/clientes/registro-vista";

export const metadata: Metadata = { title: "Registro de clientes" };

export default function Page() {
  return <RegistroVista />;
}
