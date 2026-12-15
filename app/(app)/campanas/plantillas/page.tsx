import type { Metadata } from "next";
import { Suspense } from "react";
import { PlantillasVista } from "@/components/campanas/plantillas";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Plantillas" };

export default function Page(props: PageProps<"/campanas/plantillas">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Plantillas searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Plantillas({
  searchParams,
}: {
  searchParams: PageProps<"/campanas/plantillas">["searchParams"];
}) {
  const { canal } = await searchParams;
  return (
    <PlantillasVista canal={typeof canal === "string" ? canal : undefined} />
  );
}
