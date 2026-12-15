import { redirect } from "next/navigation";

// La antigua Recepción ahora es «Clientes de hoy».
export default function Page() {
  redirect("/hoy");
}
