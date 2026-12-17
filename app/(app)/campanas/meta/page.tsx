import type { Metadata } from "next";
import { MetaVista } from "@/components/campanas/meta";

export const metadata: Metadata = { title: "Meta: Facebook e Instagram" };

export default function Page() {
  return <MetaVista />;
}
