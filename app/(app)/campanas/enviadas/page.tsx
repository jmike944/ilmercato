import type { Metadata } from "next";
import { EnviadasVista } from "@/components/campanas/enviadas-vista";

export const metadata: Metadata = { title: "Campañas enviadas" };

export default function Page() {
  return <EnviadasVista />;
}
