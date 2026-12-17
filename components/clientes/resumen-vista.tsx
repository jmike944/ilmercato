"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Megaphone, MessageCircle, Sparkles, Store, Users } from "lucide-react";
import { useDemo } from "@/lib/store";
import { MARCAS, UNIDAD, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import { dineroCorto, numero } from "@/lib/formato";
import {
  Avance,
  BarraSegmentos,
  Cifra,
  IconoCaja,
  Panel,
  PanelHeader,
  Pill,
  Recomendacion,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { EncabezadoClientes } from "./encabezado";

export function ResumenClientesVista() {
  const { estado, resumenes } = useDemo();
  const todos = useMemo(() => [...resumenes.values()], [resumenes]);

  const origen = useMemo(() => {
    const c = { opentable: 0, espera: 0, plataforma: 0, silveri: 0, redes: 0 };
    for (const r of todos) {
      const o = r.cliente.origen;
      if (o === "opentable") c.opentable++;
      else if (o === "espera") c.espera++;
      else if (o === "llamada" || o === "qr" || o === "recepcion")
        c.plataforma++;
      else if (o === "silveri") c.silveri++;
      else c.redes++;
    }
    return c;
  }, [todos]);

  const dejaron = todos.filter((r) => r.estado === "dejo");
  const gastoDejaron = dejaron.reduce(
    (s, r) =>
      s +
      (r.ticketPromedio ?? 0) * (365 / Math.max(14, r.frecuenciaDias ?? 30)),
    0,
  );
  const frecDejaron = dejaron.length
    ? Math.round(
        dejaron.reduce((s, r) => s + (r.frecuenciaDias ?? 0), 0) /
          dejaron.length,
      )
    : 0;
  const aceptan = dejaron.filter(
    (r) => r.cliente.consentimiento.whatsapp,
  ).length;
  const topUnidad = topDe(
    dejaron.map((r) => r.favorita).filter(Boolean) as UnidadId[],
  );

  const porRestaurante = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of todos)
      if (r.favorita)
        m.set(
          UNIDAD[r.favorita].marca,
          (m.get(UNIDAD[r.favorita].marca) ?? 0) + 1,
        );
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [todos]);
  const maxRest = porRestaurante[0]?.[1] ?? 1;

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoClientes actual="/clientes/resumen" />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelHeader
              title="Un solo perfil por persona"
              right={
                <span className="text-[12.5px] text-muted-foreground">
                  Por dónde llegó cada cliente la primera vez
                </span>
              }
            />
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Cifra>{numero(todos.length)}</Cifra>
              <span className="max-w-md text-[13.5px] leading-snug text-muted-foreground">
                perfiles que juntan {numero(estado.interacciones.length)}{" "}
                reservas, visitas sin reservación, cotizaciones y mensajes
              </span>
            </div>
            <BarraSegmentos
              className="mt-5"
              segmentos={[
                {
                  valor: origen.opentable,
                  color: "var(--talavera)",
                  etiqueta: "OpenTable",
                },
                {
                  valor: origen.espera,
                  color: "var(--albahaca)",
                  etiqueta: "Lista de espera",
                },
                {
                  valor: origen.plataforma,
                  color: "var(--azafran)",
                  etiqueta: "Call center y QR, sin OpenTable",
                },
                {
                  valor: origen.silveri,
                  color: MARCAS.silveri.color,
                  etiqueta: "Silveri",
                },
                {
                  valor: origen.redes,
                  color: "var(--muted-foreground)",
                  etiqueta: "Redes sociales",
                },
              ]}
            />
          </Panel>

          <Panel>
            <PanelHeader
              title="Restaurante favorito"
              count="por número de clientes"
            />
            <ul className="mt-4 flex flex-col gap-3">
              {porRestaurante.slice(0, 8).map(([marca, n]) => (
                <li
                  key={marca}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 text-[13px]"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="size-2 rounded-full"
                      style={{
                        background: MARCAS[marca as keyof typeof MARCAS].color,
                      }}
                      aria-hidden
                    />
                    {MARCAS[marca as keyof typeof MARCAS].nombre}
                  </span>
                  <span className="num text-muted-foreground">{n}</span>
                  <Avance valor={n / maxRest} className="col-span-2 h-1.5" />
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <Panel>
          <PanelHeader
            title={
              <span className="flex items-center gap-2">
                <Sparkles className="size-4 text-talavera-ink" aria-hidden />
                Dejaron de venir
              </span>
            }
            right={<Pill tono="alerta">{dejaron.length} clientes</Pill>}
          />
          <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
            Venían en promedio cada{" "}
            <span className="text-foreground">{frecDejaron} días</span> y llevan
            más de 60 sin volver. Al ritmo que venían, dejaban cerca de{" "}
            <span className="text-foreground">{dineroCorto(gastoDejaron)}</span>{" "}
            al año.
          </p>
          <ul className="mt-4 flex flex-col gap-2">
            <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px]">
              <IconoCaja>
                <MessageCircle />
              </IconoCaja>
              {aceptan} de {dejaron.length} aceptaron recibir mensajes por
              WhatsApp
            </li>
            {topUnidad && (
              <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px]">
                <IconoCaja>
                  <Store />
                </IconoCaja>
                La mayoría iba a {nombreUnidad(topUnidad)}
              </li>
            )}
            <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5 text-[13px]">
              <IconoCaja>
                <Users />
              </IconoCaja>
              Hoy nadie les da seguimiento: no aparecen en ningún reporte
            </li>
          </ul>
          <Recomendacion className="mt-4" icono={<Sparkles />}>
            Invitarles a volver antes de Navidad, con un mensaje que mencione su
            restaurante de siempre.
          </Recomendacion>
          <div className="mt-4 flex items-center justify-between gap-2">
            <Link
              href="/clientes?estado=dejo"
              className="text-[13px] text-talavera-ink hover:underline"
            >
              Ver la lista
            </Link>
            <Button
              variant="talavera"
              render={<Link href="/campanas/listas/dejaron" />}
              nativeButton={false}
            >
              <Megaphone />
              Preparar campaña
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function topDe<T>(xs: T[]) {
  const m = new Map<T, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}
