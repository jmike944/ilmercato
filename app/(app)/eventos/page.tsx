import type { Metadata } from "next";
import { EventosVista } from "@/components/eventos/eventos-vista";

export const metadata: Metadata = { title: "Eventos" };

export default function Page() {
  return <EventosVista />;
}
