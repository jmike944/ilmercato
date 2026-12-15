import type { Metadata } from "next";
import { Suspense } from "react";
import { ClientesVista } from "@/components/clientes/clientes-vista";
import type { ParamsClientes } from "@/components/clientes/filtros";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Clientes" };

export default function Page(props: PageProps<"/clientes">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Clientes searchParams={props.searchParams} />
    </Suspense>
  );
}

const CLAVES = [
  "estado",
  "etiqueta",
  "unidad",
  "ultima",
  "permiso",
  "fecha",
  "q",
] as const;

async function Clientes({
  searchParams,
}: {
  searchParams: PageProps<"/clientes">["searchParams"];
}) {
  const sp = await searchParams;
  const params: ParamsClientes = {};
  for (const k of CLAVES) {
    const v = sp[k];
    if (typeof v === "string") params[k] = v;
  }
  // Una liga nueva (por ejemplo «Ver clientes» de una etiqueta) arma la lista desde cero.
  return <ClientesVista key={JSON.stringify(params)} params={params} />;
}
