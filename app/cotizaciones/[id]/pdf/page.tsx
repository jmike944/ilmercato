import type { Metadata } from "next";
import { Suspense } from "react";
import { PdfVista } from "@/components/cotizaciones/pdf-vista";

export const metadata: Metadata = { title: "Cotización en PDF" };

export default function Page(props: PageProps<"/cotizaciones/[id]/pdf">) {
  return (
    <Suspense fallback={null}>
      <Pdf params={props.params} />
    </Suspense>
  );
}

async function Pdf({
  params,
}: {
  params: PageProps<"/cotizaciones/[id]/pdf">["params"];
}) {
  const { id } = await params;
  return <PdfVista id={id} />;
}
