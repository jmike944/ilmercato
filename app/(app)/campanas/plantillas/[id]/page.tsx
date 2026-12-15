import type { Metadata } from "next";
import { Suspense } from "react";
import { PlantillaEditorVista } from "@/components/campanas/plantilla-editor";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Plantilla" };

export default function Page(props: PageProps<"/campanas/plantillas/[id]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Plantilla params={props.params} />
    </Suspense>
  );
}

async function Plantilla({
  params,
}: {
  params: PageProps<"/campanas/plantillas/[id]">["params"];
}) {
  const { id } = await params;
  return <PlantillaEditorVista id={id} />;
}
