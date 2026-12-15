import type { Metadata } from "next";
import { Suspense } from "react";
import { PlantillaEditorVista } from "@/components/campanas/plantilla-editor";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Nueva plantilla" };

export default function Page(props: PageProps<"/campanas/plantillas/nueva">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Nueva searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Nueva({
  searchParams,
}: {
  searchParams: PageProps<"/campanas/plantillas/nueva">["searchParams"];
}) {
  const { canal } = await searchParams;
  const c = typeof canal === "string" ? canal : undefined;
  return <PlantillaEditorVista key={c} canal={c} />;
}
