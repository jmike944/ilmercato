import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ListasVista } from "@/components/campanas/listas";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Campañas" };

export default function Page(props: PageProps<"/campanas">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Campanas searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Campanas({
  searchParams,
}: {
  searchParams: PageProps<"/campanas">["searchParams"];
}) {
  const { tipo, segmento, vista } = await searchParams;
  // Enlaces de antes: ?segmento= abre la lista, ?vista= su sección.
  if (typeof segmento === "string") redirect(`/campanas/listas/${segmento}`);
  if (vista === "borradores" || vista === "enviadas")
    redirect(`/campanas/${vista}`);
  const t = typeof tipo === "string" ? tipo : undefined;
  return <ListasVista key={t ?? "todas"} tipoInicial={t} />;
}
