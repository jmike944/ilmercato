import type { Metadata } from "next";
import { Suspense } from "react";
import { CotizacionesVista } from "@/components/cotizaciones/cotizaciones-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Cotizaciones" };

export default function Page(props: PageProps<"/cotizaciones">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Cotizaciones searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Cotizaciones({
  searchParams,
}: {
  searchParams: PageProps<"/cotizaciones">["searchParams"];
}) {
  const { donde } = await searchParams;
  const d = typeof donde === "string" ? donde : undefined;
  return <CotizacionesVista key={d ?? "todos"} dondeInicial={d} />;
}
