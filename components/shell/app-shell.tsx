"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Lock, X } from "lucide-react";
import { useDemo } from "@/lib/store";
import { ROLES } from "@/lib/data/grupo";
import { nombreAlcance } from "@/lib/sedes";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Sidebar } from "./sidebar";
import { BarraPestanas } from "./barra-pestanas";
import { AvisoInstalar } from "./aviso-instalar";
import { NAV, inicioDeRol } from "./navegacion";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1680px] gap-3 lg:p-3">
      <aside
        data-lateral
        className="sticky top-3 hidden h-[calc(100dvh-24px)] w-[252px] shrink-0 transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block in-data-[barra=plegada]:w-[76px]"
      >
        <Sidebar />
      </aside>

      {/* En el celular: sin barra superior, el contenido llega arriba y la barra de pestañas va abajo */}
      <main className="flex min-w-0 flex-1 flex-col px-4 pt-[max(env(safe-area-inset-top),20px)] pb-32 sm:px-6 lg:px-3 lg:py-3">
        <AvisoInstalar />
        <FiltroSedeMovil onCambiar={() => setAbierto(true)} />
        <Suspense fallback={null}>
          <Puerta>{children}</Puerta>
        </Suspense>
      </main>

      <Suspense
        fallback={
          <BarraPestanas conRuta={false} onMas={() => setAbierto(true)} />
        }
      >
        <BarraPestanas onMas={() => setAbierto(true)} />
      </Suspense>

      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="max-h-[90dvh] overflow-y-auto rounded-t-[28px] border-0 bg-transparent p-2 pb-[max(env(safe-area-inset-bottom),8px)] shadow-none lg:hidden"
        >
          <SheetTitle className="sr-only">Más secciones y ajustes</SheetTitle>
          <Sidebar variante="hoja" onNavegar={() => setAbierto(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

/**
 * En el celular no hay menú lateral a la vista: si se eligió una sede, se dice
 * arriba de todo para que nadie piense que faltan datos.
 */
function FiltroSedeMovil({ onCambiar }: { onCambiar: () => void }) {
  const { estado, setSede } = useDemo();
  if (estado.sede === "todas") return null;
  return (
    <div className="mb-3 flex items-center gap-1 self-start rounded-full border bg-card py-1 pr-1 pl-3.5 text-[13px] lg:hidden">
      <button
        type="button"
        onClick={onCambiar}
        className="outline-none focus-visible:underline"
      >
        Solo {nombreAlcance(estado.sede).nombre}
      </button>
      <button
        type="button"
        onClick={() => setSede("todas")}
        aria-label="Ver todas las sedes"
        className="grid size-7 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <X className="size-4" aria-hidden />
      </button>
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
