import type { Metadata } from "next";
import { Suspense } from "react";
import { NuevaCampanaVista } from "@/components/campanas/nueva";
import Cargando from "@/app/(app)/loading";

export const metadata: Metadata = { title: "Nueva campaña" };

export default function Page(props: PageProps<"/campanas/nueva">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Nueva searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Nueva({
  searchParams,
}: {
  searchParams: PageProps<"/campanas/nueva">["searchParams"];
}) {
  const { lista, borrador, plantilla, canal } = await searchParams;
  const l = typeof lista === "string" ? lista : undefined;
  const b = typeof borrador === "string" ? borrador : undefined;
  const p = typeof plantilla === "string" ? plantilla : undefined;
  // ?canal=anuncio abre Nueva campaña con el anuncio de Facebook e Instagram
  const anuncio = canal === "anuncio";
  return (
    <NuevaCampanaVista
      key={`${l ?? ""}-${b ?? ""}-${p ?? ""}-${anuncio ? "a" : ""}`}
      listaInicial={l}
      borradorId={b}
      plantillaInicial={p}
      anuncioInicial={anuncio}
    />
  );
}
