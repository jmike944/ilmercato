"use client";

import { useDemo } from "@/lib/store";
import { numero } from "@/lib/formato";
import { PildorasEnlace } from "@/components/kit";
import { InsigniaTitulo, PageHeader } from "@/components/shell/page-header";

export type SeccionClientes =
  | "/clientes"
  | "/clientes/empresas"
  | "/clientes/etiquetas"
  | "/clientes/resumen"
  | "/clientes/registro";

/** Encabezado común de Clientes: cada sección es su propia página. */
export function EncabezadoClientes({
  actual,
  acciones,
}: {
  actual: SeccionClientes;
  acciones?: React.ReactNode;
}) {
  const { estado } = useDemo();
  return (
    <PageHeader
      migas={[{ nombre: "Grupo Il Mercato" }, { nombre: "Clientes" }]}
      titulo="Clientes"
      insignia={
        <InsigniaTitulo>
          {numero(estado.clientes.length)} perfiles
        </InsigniaTitulo>
      }
      pestanas={
        <PildorasEnlace
          etiqueta="Secciones de clientes"
          actual={actual}
          opciones={[
            { href: "/clientes", nombre: "Lista" },
            {
              href: "/clientes/empresas",
              nombre: "Empresas",
              cuenta: estado.empresas.length,
            },
            {
              href: "/clientes/etiquetas",
              nombre: "Etiquetas",
              cuenta: estado.etiquetas.length,
            },
            { href: "/clientes/resumen", nombre: "Resumen" },
            { href: "/clientes/registro", nombre: "Registro" },
          ]}
        />
      }
      acciones={acciones}
    />
  );
}
