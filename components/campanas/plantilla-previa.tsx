"use client";

import { BadgeCheck, CornerUpLeft, ExternalLink, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoIlMercato } from "@/components/marca/logo";
import { llenar, type Miembro } from "@/lib/listas";
import { colorMarca, nombreMarca } from "@/lib/plantillas";
import type {
  BotonWhatsApp,
  PlantillaCorreo,
  PlantillaWhatsApp,
} from "@/lib/data/tipos";

/**
 * El correo como lo ve el cliente: primero en la bandeja de entrada, luego
 * abierto. Los correos se leen sobre blanco, también en modo noche.
 */
export function CorreoPrevio({
  p,
  m,
  asunto,
  cuerpo,
  className,
}: {
  p: PlantillaCorreo;
  m?: Miembro;
  /** Para ver los cambios de una campaña sin tocar la plantilla */
  asunto?: string;
  cuerpo?: string;
  className?: string;
}) {
  const color = colorMarca(p.marca);
  const marca = nombreMarca(p.marca);
  const t = (s: string) => llenar(s, m);
  const parrafos = t(cuerpo ?? p.cuerpo)
    .split(/\n\s*\n/)
    .filter((x) => x.trim());
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div>
        <p className="mb-1.5 text-[12px] text-muted-foreground">
          En la bandeja de entrada
        </p>
        <div className="flex items-start gap-3 rounded-xl border bg-card px-3.5 py-3">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full text-[13px] text-white"
            style={{ background: color }}
          >
            {marca.charAt(0)}
          </span>
          <span className="min-w-0 flex-1 text-[13px] leading-snug">
            <span className="flex justify-between gap-2">
              <span className="truncate">{marca}</span>
              <span className="num shrink-0 text-[11.5px] text-muted-foreground">
                14:05
              </span>
            </span>
            <span className="block truncate">
              {t(asunto ?? p.asunto) || "Sin asunto"}
            </span>
            <span className="block truncate text-muted-foreground">
              {t(p.preencabezado) || parrafos[0]}
            </span>
          </span>
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[12px] text-muted-foreground">Abierto</p>
        <div className="overflow-hidden rounded-xl border border-[#e2e2dc] bg-white text-[#1b1d22]">
          <div className="px-6 py-4" style={{ background: color }}>
            {p.marca === "grupo" ? (
              <LogoIlMercato className="h-9 text-white" />
            ) : (
              <p className="display text-[20px] leading-none text-white">
                {marca}
              </p>
            )}
          </div>
          <div className="px-6 pt-6 pb-5">
            {p.titulo.trim() && (
              <h3 className="display text-[24px] leading-tight text-[#1b1d22]">
                {t(p.titulo)}
              </h3>
            )}
            <div className="mt-3 flex flex-col gap-3 text-[14px] leading-relaxed">
              {parrafos.length ? (
                parrafos.map((x, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {x}
                  </p>
                ))
              ) : (
                <p className="text-[#8a8d94]">Escribe el texto del correo.</p>
              )}
            </div>
            {p.boton?.texto.trim() && (
              <span
                title={p.boton.enlace}
                className="mt-5 inline-flex h-10 items-center rounded-lg px-5 text-[14px] text-white"
                style={{ background: color }}
              >
                {p.boton.texto}
              </span>
            )}
            {p.firma.trim() && (
              <p className="mt-6 text-[13.5px] text-[#4a4d55]">{t(p.firma)}</p>
            )}
          </div>
          <div className="border-t border-[#ecece6] bg-[#f7f7f3] px-6 py-3.5 text-[11.5px] leading-relaxed text-[#7a7d85]">
            Grupo Il Mercato, Saltillo, Coahuila. Te escribimos porque aceptaste
            recibir promociones.{" "}
            <span className="underline underline-offset-2">Darte de baja</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const ICONO_BOTON: Record<BotonWhatsApp["tipo"], React.ReactNode> = {
  respuesta: <CornerUpLeft className="size-3.5" aria-hidden />,
  enlace: <ExternalLink className="size-3.5" aria-hidden />,
  llamar: <Phone className="size-3.5" aria-hidden />,
};

/** El mensaje como llega al WhatsApp del cliente, con encabezado, pie y botones. */
export function WhatsAppPrevio({
  p,
  m,
  className,
}: {
  p: PlantillaWhatsApp;
  m?: Miembro;
  className?: string;
}) {
  const cuerpo = llenar(p.cuerpo, m).trim();
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-[#efeae2] dark:bg-[#0b141a]",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 bg-[#f6f5f3] px-3.5 py-2.5 dark:bg-[#1f2c34]">
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-full bg-[#1f2a44] text-[13px] text-white"
        >
          I
        </span>
        <span className="text-[13px] leading-tight text-[#111b21] dark:text-[#e9edef]">
          <span className="flex items-center gap-1">
            Il Mercato
            <BadgeCheck
              className="size-3.5 text-[#25a35a]"
              aria-label="Cuenta de empresa verificada"
            />
          </span>
          <span className="text-[11.5px] text-[#667781] dark:text-[#8696a0]">
            Cuenta de empresa
          </span>
        </span>
      </div>
      <div className="p-3.5">
        <div className="max-w-[88%]">
          <div className="rounded-xl rounded-tl-sm bg-white px-3 pt-2 pb-1.5 text-[14px] leading-snug text-[#111b21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] dark:bg-[#1f2c34] dark:text-[#e9edef]">
            {p.encabezado?.trim() && (
              <p className="mb-1 font-semibold">{p.encabezado}</p>
            )}
            <p className="whitespace-pre-line">
              {cuerpo || (
                <span className="text-[#667781]">Escribe el mensaje.</span>
              )}
            </p>
            {p.pie?.trim() && (
              <p className="mt-1.5 text-[12.5px] text-[#667781] dark:text-[#8696a0]">
                {p.pie}
              </p>
            )}
            <p className="num mt-0.5 text-right text-[11px] text-[#667781] dark:text-[#8696a0]">
              14:05
            </p>
          </div>
          {p.botones.length > 0 && (
            <div className="mt-0.5 flex flex-col gap-0.5">
              {p.botones.map((b, i) => (
                <span
                  key={i}
                  className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-white text-[13.5px] text-[#027eb5] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] dark:bg-[#1f2c34] dark:text-[#53bdeb]"
                >
                  {ICONO_BOTON[b.tipo]}
                  {b.texto || "Botón"}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
