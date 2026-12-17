import type { Metadata } from "next";
import { Suspense } from "react";
import { PlatillosVista } from "@/components/cotizaciones/catalogo";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Platillos para eventos" };

export default function Page(props: PageProps<"/cotizaciones/catalogo/platillos">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Platillos searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Platillos({
  searchParams,
}: {
  searchParams: PageProps<"/cotizaciones/catalogo/platillos">["searchParams"];
}) {
  const { categoria } = await searchParams;
  const c = typeof categoria === "string" ? categoria : undefined;
  return <PlatillosVista key={c ?? "todos"} categoria={c} />;
}
