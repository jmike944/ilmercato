"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDemo } from "@/lib/store";
import { inicioDeRol } from "@/components/shell/navegacion";

/** Abre en el inicio del rol: Dirección en el Resumen del grupo, hostess en Clientes de hoy… */
export default function Inicio() {
  const { estado, listo } = useDemo();
  const router = useRouter();
  useEffect(() => {
    if (listo) router.replace(inicioDeRol(estado.rol));
  }, [listo, estado.rol, router]);
  return null;
}
