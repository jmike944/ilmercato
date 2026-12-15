import type { Metadata } from "next";
import { TablerosVista } from "@/components/tableros/tableros-vista";

export const metadata: Metadata = { title: "Tableros" };

export default function Page() {
  return <TablerosVista />;
}
