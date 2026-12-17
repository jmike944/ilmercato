"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Bell, ChevronDown, Search, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { ROLES, nombreUnidad } from "@/lib/data/grupo";
import { ETAPAS_ABIERTAS, DIAS_ALERTA } from "@/lib/data/catalogo";
import {
  diasEnEtapa,
  gastoPeriodo,
  PERIODOS,
  ESTADO_CLIENTE,
} from "@/lib/selectores";
import { pct, telefono } from "@/lib/formato";
import { Avatar } from "@/components/kit";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { inicioDeRol } from "./navegacion";

export interface Miga {
  nombre: string;
  href?: string;
}

export function PageHeader({
  migas,
  encima,
  titulo,
  insignia,
  volver,
  pestanas,
  acciones,
  debajo,
}: {
  migas?: Miga[];
  /** Línea chica sobre el título en lugar de la ruta, por ejemplo la fecha */
  encima?: React.ReactNode;
  titulo: React.ReactNode;
  insignia?: React.ReactNode;
  /** Va bajo el título, por ejemplo las etiquetas de un cliente */
  debajo?: React.ReactNode;
  volver?: string;
  pestanas?: React.ReactNode;
  acciones?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          {volver && (
            <Link
              href={volver}
              aria-label="Volver"
              className="grid size-10 shrink-0 place-items-center rounded-full border bg-card transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
            >
              <ArrowLeft className="size-4" />
            </Link>
          )}
          <div className="min-w-0">
            {encima ? (
              <p className="mb-1 text-[13px] text-muted-foreground">{encima}</p>
            ) : (
              <nav
                aria-label="Ruta"
                className="mb-1 flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted-foreground"
              >
                {(migas ?? []).map((m, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden>/</span>}
                    {m.href ? (
                      <Link href={m.href} className="hover:text-foreground">
                        {m.nombre}
                      </Link>
                    ) : (
                      <span>{m.nombre}</span>
                    )}
                  </span>
                ))}
              </nav>
            )}
            <h1 className="display flex flex-wrap items-center gap-x-3 gap-y-1 text-[30px] leading-[1.1] sm:text-[34px]">
              <span className="min-w-0">{titulo}</span>
              {insignia}
            </h1>
            {debajo && <div className="mt-2.5">{debajo}</div>}
          </div>
        </div>
        <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
          <Buscador />
          <MenuRol />
          <Avisos />
        </div>
        {/* En el celular y la tableta: solo el avatar del rol, como en una app */}
        <div className="shrink-0 xl:hidden">
          <MenuRol compacto />
        </div>
      </div>
      {(pestanas || acciones) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 max-w-full">{pestanas}</div>
          {acciones && (
            <div className="flex flex-wrap items-center gap-2">{acciones}</div>
          )}
        </div>
      )}
    </header>
  );
}

/** Insignia junto al título, como "Day 40 of 100". */
export function InsigniaTitulo({
  children,
  tono = "tinta",
}: {
  children: React.ReactNode;
  tono?: "tinta" | "contorno";
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full px-3 font-sans text-[12.5px] font-medium tracking-normal",
        tono === "tinta"
          ? "bg-primary text-primary-foreground"
          : "border bg-card text-foreground",
      )}
      style={{ fontVariationSettings: "normal" }}
    >
      {children}
    </span>
  );
}

function Buscador() {
  const router = useRouter();
  const { estado, resumenes } = useDemo();
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const resultados = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    const dig = t.replace(/\D/g, "");
    return estado.clientes
      .filter(
        (c) =>
          c.nombre.toLowerCase().includes(t) ||
          (dig.length >= 3 && c.telefono.includes(dig)),
      )
      .slice(0, 6);
  }, [q, estado.clientes]);

  return (
    <div className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (resultados[0]) router.push(`/clientes/${resultados[0].id}`);
          else router.push(`/clientes?q=${encodeURIComponent(q)}`);
          setAbierto(false);
        }}
      >
        <label className="flex h-10 w-56 items-center gap-2 rounded-full border bg-card px-3.5 text-[13.5px] focus-within:ring-3 focus-within:ring-ring/30 2xl:w-64">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <span className="sr-only">Buscar cliente</span>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAbierto(true);
            }}
            onFocus={() => setAbierto(true)}
            onBlur={() => setTimeout(() => setAbierto(false), 150)}
            placeholder="Buscar cliente o teléfono"
            className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </label>
      </form>
      {abierto && resultados.length > 0 && (
        <ul className="absolute top-12 right-0 z-40 w-80 rounded-xl border bg-popover p-1.5 shadow-lg">
          {resultados.map((c) => {
            const r = resumenes.get(c.id);
            return (
              <li key={c.id}>
                <Link
                  href={`/clientes/${c.id}`}
                  className="flex items-center gap-3 rounded-lg px-2.5 py-2 hover:bg-muted"
                  onClick={() => setAbierto(false)}
                >
                  <Avatar nombre={c.nombre} className="size-8" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px]">
                      {c.nombre}
                    </span>
                    <span className="block text-[12px] text-muted-foreground num">
                      {telefono(c.telefono)}
                      {r
                        ? `, ${r.numVisitas} visitas, ${ESTADO_CLIENTE[r.estado].toLowerCase()}`
                        : ""}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function MenuRol({ compacto = false }: { compacto?: boolean }) {
  const router = useRouter();
  const { estado, setRol } = useDemo();
  const rol = ROLES.find((r) => r.id === estado.rol)!;
  return (
    <DropdownMenu>
      {compacto ? (
        <DropdownMenuTrigger
          aria-label={`Rol: ${rol.nombre}. Cambiar de rol`}
          className="grid size-11 place-items-center rounded-full border bg-card outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <Avatar
            nombre={rol.nombre}
            className="size-9 bg-talavera-soft text-talavera-ink"
          />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger className="flex h-10 items-center gap-2.5 rounded-full border bg-card py-1 pr-3.5 pl-1 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40">
          <Avatar
            nombre={rol.nombre}
            className="size-8 bg-talavera-soft text-talavera-ink"
          />
          <span className="leading-tight">
            <span className="block text-[13px]">{rol.nombre}</span>
            <span className="block text-[11.5px] text-muted-foreground">
              {rol.persona}
            </span>
          </span>
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent align="end" className="w-72 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="leading-snug font-normal">
            Cada rol ve solo su parte de la plataforma. Cambia de rol para
            mostrarlo.
          </DropdownMenuLabel>
          {ROLES.map((r) => (
            <DropdownMenuItem
              key={r.id}
              className="py-2"
              onClick={() => {
                setRol(r.id);
                router.push(inicioDeRol(r.id));
              }}
            >
              <span className="flex-1">
                <span className="block text-[13.5px]">{r.nombre}</span>
                <span className="block text-[12px] text-muted-foreground">
                  {r.persona}
                </span>
              </span>
              {r.id === estado.rol && <Check className="size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Avisos() {
  const router = useRouter();
  const { estado } = useDemo();
  const avisos = useMemo(() => {
    const lista: {
      texto: string;
      href: string;
      tono: "alerta" | "revisar" | "talavera";
    }[] = [];
    for (const g of gastoPeriodo(estado)) {
      if (g.uso >= 0.9)
        lista.push({
          texto: `${nombreUnidad(g.unidad)} lleva ${pct(g.uso)} de su presupuesto ${PERIODOS[g.periodo].adjetivo}`,
          href: `/presupuestos/${g.unidad}`,
          tono: "alerta",
        });
    }
    for (const q of estado.cotizaciones) {
      const lim = DIAS_ALERTA[q.etapa];
      if (
        ETAPAS_ABIERTAS.includes(q.etapa) &&
        lim != null &&
        diasEnEtapa(q) >= lim &&
        q.etapa === "enviada"
      )
        lista.push({
          texto: `${q.folio} lleva ${diasEnEtapa(q)} días sin respuesta`,
          href: `/cotizaciones/${q.id}`,
          tono: "revisar",
        });
    }
    lista.push({
      texto: "Daniela Garza Treviño viene a cenar hoy y tiene su boda cotizada",
      href: "/clientes/c-daniela",
      tono: "talavera",
    });
    return lista;
  }, [estado]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Avisos, ${avisos.length}`}
        className="relative grid size-10 place-items-center rounded-full border bg-card outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <Bell className="size-4" />
        {avisos.length > 0 && (
          <span
            className="absolute top-2 right-2.5 size-2 rounded-full bg-chile ring-2 ring-card"
            aria-hidden
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Avisos de hoy</DropdownMenuLabel>
          {avisos.map((a, i) => (
            <DropdownMenuItem
              key={i}
              className="items-start gap-2.5 py-2"
              onClick={() => router.push(a.href)}
            >
              <span
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  {
                    alerta: "bg-chile",
                    revisar: "bg-azafran",
                    talavera: "bg-talavera",
                  }[a.tono],
                )}
                aria-hidden
              />
              <span className="text-[13px] leading-snug">{a.texto}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
