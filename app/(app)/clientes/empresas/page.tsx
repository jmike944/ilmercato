import type { Metadata } from "next";
import { EmpresasVista } from "@/components/clientes/empresas-vista";

export const metadata: Metadata = { title: "Empresas" };

export default function Page() {
  return <EmpresasVista />;
}
