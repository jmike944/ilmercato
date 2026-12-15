import type { Metadata } from "next";
import { Suspense } from "react";
import { NuevaCotizacionVista } from "@/components/cotizaciones/nueva-vista";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Nueva cotización" };

export default function Page(props: PageProps<"/cotizaciones/nueva">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Nueva searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Nueva({
  searchParams,
}: {
  searchParams: PageProps<"/cotizaciones/nueva">["searchParams"];
}) {
  const { cliente, tipo } = await searchParams;
  const c = typeof cliente === "string" ? cliente : undefined;
  const t = typeof tipo === "string" ? tipo : undefined;
  return (
    <NuevaCotizacionVista
      key={`${c ?? ""}-${t ?? ""}`}
      clienteInicial={c}
      tipoInicial={t}
    />
  );
}
