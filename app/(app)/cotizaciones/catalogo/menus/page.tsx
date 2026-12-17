import { redirect } from "next/navigation";

// Los menús son la primera sección del catálogo.
export default function Page() {
  redirect("/cotizaciones/catalogo");
}
