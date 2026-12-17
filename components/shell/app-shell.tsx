"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Lock } from "lucide-react";
import { useDemo } from "@/lib/store";
import { ROLES } from "@/lib/data/grupo";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { LogoIlMercato } from "@/components/marca/logo";
import { Sidebar } from "./sidebar";
import { NAV, inicioDeRol } from "./navegacion";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1680px] gap-3 p-2 sm:p-3">
      <aside className="sticky top-3 hidden h-[calc(100dvh-24px)] w-[252px] shrink-0 lg:block">
        <Sidebar />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between rounded-2xl border bg-sidebar px-3 py-2 lg:hidden">
          <LogoIlMercato
            leyenda={false}
            barras={false}
            className="ml-1 h-[13px]"
          />
          <Button
            variant="outline"
            size="icon"
            aria-label="Abrir menú"
            onClick={() => setAbierto(true)}
          >
            <Menu />
          </Button>
        </div>

        <main className="flex-1 px-1 py-2 sm:px-3 sm:py-3">
          <Suspense fallback={null}>
            <Puerta>{children}</Puerta>
          </Suspense>
        </main>
      </div>

      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[288px] max-w-[85vw] border-0 bg-transparent p-2 shadow-none"
        >
          <SheetTitle className="sr-only">Menú</SheetTitle>
          <Sidebar onNavegar={() => setAbierto(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** Muestra la sección solo si el rol actual la tiene en su menú. */
function Puerta({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { estado, setRol } = useDemo();
  const seccion = NAV.find((n) => pathname.startsWith(n.href));
  const permitido = !seccion || seccion.roles.includes(estado.rol);
  const rol = ROLES.find((r) => r.id === estado.rol)!;
  if (permitido) return <>{children}</>;
  return (
    <div className="mx-auto mt-24 flex max-w-md flex-col items-start gap-3 rounded-[20px] border bg-card p-6">
      <Lock className="size-5 text-muted-foreground" aria-hidden />
      <h1 className="display text-[26px]">
        {seccion?.nombre} no está en el menú de {rol.nombre.toLowerCase()}
      </h1>
      <p className="text-[14px] text-muted-foreground">
        Cada rol ve solo lo que le toca. Para ver esta sección, cambia a
        Dirección o vuelve a la sección de inicio de este rol.
      </p>
      <div className="flex gap-2">
        <Button onClick={() => router.push(inicioDeRol(estado.rol))}>
          Ir a mi inicio
        </Button>
        <Button variant="outline" onClick={() => setRol("direccion")}>
          Cambiar a Dirección
        </Button>
      </div>
    </div>
  );
}
