import type { Metadata } from "next";
import { Suspense } from "react";
import { QrMesa } from "@/components/hoy/qr-mesa";

export const metadata: Metadata = { title: "Déjanos tus datos" };

export default function Page(props: PageProps<"/qr/[unidad]">) {
  return (
    <Suspense fallback={null}>
      <Formulario params={props.params} />
    </Suspense>
  );
}

async function Formulario({
  params,
}: {
  params: PageProps<"/qr/[unidad]">["params"];
}) {
  const { unidad } = await params;
  return <QrMesa unidad={unidad} />;
}
