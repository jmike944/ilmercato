import type { Metadata } from "next";
import { BorradoresVista } from "@/components/campanas/borradores";

export const metadata: Metadata = { title: "Borradores" };

export default function Page() {
  return <BorradoresVista />;
}
