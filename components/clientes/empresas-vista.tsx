"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Building2, Megaphone, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { dineroCorto, plural } from "@/lib/formato";
import { resumenEmpresa } from "@/lib/empresas";
import { Panel, Pildoras, Pill, Recomendacion, Vacio } from "@/components/kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EncabezadoClientes } from "./encabezado";

type Filtro = "todas" | "proximo" | "recuperar";

const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

/** Clientes empresariales: quién organiza sus eventos y qué han hecho con nosotros. */
export function EmpresasVista() {
  const { estado } = useDemo();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [busca, setBusca] = useState("");
  const [nueva, setNueva] = useState(false);

  const filas = useMemo(
    () =>
      estado.empresas.map((e) => ({
        e,
        r: resumenEmpresa(estado, e),
        contacto: estado.clientes.find((c) => c.id === e.contactoId),
      })),
    [estado],
  );
  const recuperar = (f: (typeof filas)[number]) =>
    !f.r.proximo && !f.r.abierta && (f.r.posada != null || f.r.perdida != null);
  const cumple: Record<Filtro, (f: (typeof filas)[number]) => boolean> = {
    todas: () => true,
    proximo: (f) => f.r.proximo != null || f.r.abierta != null,
    recuperar,
  };
  const texto = busca.trim().toLowerCase();
  const lista = filas
    .filter(cumple[filtro])
    .filter(
      (f) =>
        !texto ||
        f.e.nombre.toLowerCase().includes(texto) ||
        f.contacto?.nombre.toLowerCase().includes(texto),
    )
    .sort((a, b) => b.r.gasto - a.r.gasto);
  const posadas = filas.filter(
    (f) => f.r.posada && !f.r.proximo && !f.r.abierta,
  ).length;

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoClientes
        actual="/clientes/empresas"
        acciones={
          <Button onClick={() => setNueva(true)}>
            <Building2 />
            Nueva empresa
          </Button>
        }
      />

      {posadas > 0 && (
        <Recomendacion icono={<Megaphone />}>
          <span className="flex flex-wrap items-center justify-between gap-3">
            <span>
              {plural(posadas, "empresa hizo", "empresas hicieron")} su posada
              con nosotros el año pasado y este año no han apartado nada.
            </span>
            <Button
              variant="talavera"
              size="sm"
              render={<Link href="/campanas/listas/posada" />}
              nativeButton={false}
            >
              Ver la lista
            </Button>
          </span>
        </Recomendacion>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Pildoras
          etiqueta="Qué empresas ver"
          valor={filtro}
          onChange={setFiltro}
          opciones={[
            { id: "todas", nombre: "Todas", cuenta: filas.length },
            {
              id: "proximo",
              nombre: "Con evento o cotización",
              cuenta: filas.filter(cumple.proximo).length,
            },
            {
              id: "recuperar",
              nombre: "Por recuperar",
              cuenta: filas.filter(recuperar).length,
            },
          ]}
        />
        <label className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Buscar empresa o contacto</span>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar empresa o contacto"
            className={cn(campo, "pl-9")}
          />
        </label>
      </div>

      <Panel className="px-0 py-2 sm:px-0 sm:py-2">
        {lista.length ? (
          <ul>
            <li
              aria-hidden
              className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_90px_110px_220px] gap-x-4 border-b px-6 py-2.5 text-[12px] text-muted-foreground lg:grid"
            >
              <span>Empresa</span>
              <span>Organiza sus eventos</span>
              <span className="text-right">Eventos</span>
              <span className="text-right">Han gastado</span>
              <span className="text-right">Qué sigue</span>
            </li>
            {lista.map(({ e, r, contacto }) => (
              <li key={e.id} className="border-b last:border-0">
                <Link
                  href={`/clientes/empresas/${e.id}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted sm:px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_90px_110px_220px]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[14px]">
                      {e.nombre}
                    </span>
                    <span className="block truncate text-[12px] text-muted-foreground">
                      {e.giro}, {e.empleados} empleados
                    </span>
                  </span>
                  <span className="min-w-0 text-[13.5px] max-lg:hidden">
                    <span className="block truncate">
                      {contacto?.nombre ?? "Sin contacto"}
                    </span>
                    <span className="block truncate text-[12px] text-muted-foreground">
                      {e.puesto}
                    </span>
                  </span>
                  <span className="num text-right text-[13.5px] max-lg:hidden">
                    {r.hechos.length}
                  </span>
                  <span className="num text-right text-[13.5px] max-lg:hidden">
                    {r.gasto ? dineroCorto(r.gasto) : "—"}
                  </span>
                  <span className="flex justify-end">
                    <Pill tono={r.siguiente.tono} punto>
                      {r.siguiente.texto}
                    </Pill>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5 sm:p-6">
            <Vacio titulo="No hay empresas aquí">
              Prueba con otro filtro o busca por el nombre del contacto.
            </Vacio>
          </div>
        )}
      </Panel>

      <NuevaEmpresa abierto={nueva} onCerrar={() => setNueva(false)} />
    </div>
  );
}

function NuevaEmpresa({
  abierto,
  onCerrar,
}: {
  abierto: boolean;
  onCerrar: () => void;
}) {
  const router = useRouter();
  const { crearCliente, crearEmpresa } = useDemo();
  const [nombre, setNombre] = useState("");
  const [giro, setGiro] = useState("");
  const [empleados, setEmpleados] = useState(50);
  const [contacto, setContacto] = useState("");
  const [puesto, setPuesto] = useState("Recursos humanos");
  const [tel, setTel] = useState("");
  const listo =
    nombre.trim() && contacto.trim() && tel.replace(/\D/g, "").length === 10;
  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva empresa</DialogTitle>
          <DialogDescription>
            Con quién se organizan sus eventos. El contacto queda como cliente
            con la etiqueta Empresa.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <label className="flex flex-col gap-1.5 text-[13px]">
            Empresa
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={campo}
            />
          </label>
          <div className="grid grid-cols-[1fr_110px] gap-2">
            <label className="flex flex-col gap-1.5 text-[13px]">
              Giro
              <input
                value={giro}
                onChange={(e) => setGiro(e.target.value)}
                placeholder="Por ejemplo, manufactura"
                className={campo}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px]">
              Empleados
              <input
                type="number"
                min={1}
                value={empleados}
                onChange={(e) => setEmpleados(Number(e.target.value))}
                className={cn(campo, "num")}
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Quién organiza sus eventos
            <input
              value={contacto}
              onChange={(e) => setContacto(e.target.value)}
              className={campo}
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1.5 text-[13px]">
              Puesto
              <input
                value={puesto}
                onChange={(e) => setPuesto(e.target.value)}
                className={campo}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px]">
              Teléfono
              <input
                value={tel}
                onChange={(e) => setTel(e.target.value)}
                inputMode="tel"
                placeholder="10 dígitos"
                className={cn(campo, "num")}
              />
            </label>
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancelar
          </DialogClose>
          <Button
            disabled={!listo}
            onClick={() => {
              const c = crearCliente(
                contacto.trim(),
                tel.replace(/\D/g, ""),
                "correo",
              );
              const e = crearEmpresa({
                nombre: nombre.trim(),
                giro: giro.trim() || "Sin giro",
                empleados: Math.max(1, empleados),
                contactoId: c.id,
                puesto: puesto.trim() || "Contacto",
              });
              toast.success(`${e.nombre} quedó registrada`, {
                description: `${c.nombre} organiza sus eventos.`,
              });
              onCerrar();
              router.push(`/clientes/empresas/${e.id}`);
            }}
          >
            Guardar empresa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
