"use client";

import {
  Bookmark,
  Globe,
  Heart,
  MessageCircle,
  PartyPopper,
  Send,
  Share2,
  ThumbsUp,
  Trees,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OBJETIVOS } from "@/lib/meta";
import type { ObjetivoAnuncio } from "@/lib/data/tipos";

/** Fotos de ejemplo: en la operación real se sube la foto del anuncio. */
export const IMAGENES = [
  {
    id: "platillo",
    nombre: "Platillo",
    icono: UtensilsCrossed,
    fondo: "linear-gradient(135deg, #f2c48d 0%, #d0643b 100%)",
  },
  {
    id: "mesa",
    nombre: "Mesa puesta",
    icono: Wine,
    fondo: "linear-gradient(135deg, #7a2f3f 0%, #2a1a2e 100%)",
  },
  {
    id: "terraza",
    nombre: "Terraza",
    icono: Trees,
    fondo: "linear-gradient(135deg, #9fd0a7 0%, #2e7d4f 100%)",
  },
  {
    id: "evento",
    nombre: "Evento",
    icono: PartyPopper,
    fondo: "linear-gradient(135deg, #f3dc8e 0%, #1f45a8 100%)",
  },
] as const;

const DESTINO: Record<ObjetivoAnuncio, string> = {
  mensajes: "WhatsApp",
  reservaciones: "Reservación en línea",
  sitio: "Sitio de Il Mercato",
};

export const imagenDe = (id: string) =>
  IMAGENES.find((x) => x.id === id) ?? IMAGENES[0];

function Foto({ imagen, className }: { imagen: string; className?: string }) {
  const img = imagenDe(imagen);
  const Icono = img.icono;
  return (
    <div
      className={cn(
        "relative grid place-items-center text-white/90",
        className,
      )}
      style={{ background: img.fondo }}
    >
      <Icono className="size-12" strokeWidth={1.4} aria-hidden />
      <span className="absolute bottom-2 left-2 rounded-full bg-black/35 px-2 py-0.5 text-[11px]">
        Foto de ejemplo: {img.nombre.toLowerCase()}
      </span>
    </div>
  );
}

function Logo() {
  return (
    <span
      aria-hidden
      className="grid size-9 shrink-0 place-items-center rounded-full bg-[#1f2a44] text-[12px] text-white"
    >
      IM
    </span>
  );
}

/**
 * El anuncio como se ve en el feed. Los anuncios se ven sobre blanco, también
 * en modo noche, como los correos.
 */
export function AnuncioPrevio({
  red,
  pagina,
  instagram,
  texto,
  titulo,
  imagen,
  objetivo,
  className,
}: {
  red: "facebook" | "instagram";
  pagina: string;
  instagram: string;
  texto: string;
  titulo: string;
  imagen: string;
  objetivo: ObjetivoAnuncio;
  className?: string;
}) {
  const boton = OBJETIVOS[objetivo].boton;
  const cuerpo = texto.trim() || "Escribe el texto del anuncio.";
  if (red === "instagram")
    return (
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-[#e2e2dc] bg-white text-[13px] text-[#1b1d22]",
          className,
        )}
      >
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <Logo />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-medium">
              {instagram.replace(/^@/, "")}
            </span>
            <span className="block text-[11.5px] text-[#6b6f78]">
              Publicidad
            </span>
          </span>
        </div>
        <Foto imagen={imagen} className="aspect-square" />
        <div className="flex items-center justify-between bg-[#1f45a8] px-3 py-2.5 text-[13px] text-white">
          <span>{boton}</span>
          <span aria-hidden>›</span>
        </div>
        <div className="flex items-center gap-3.5 px-3 pt-2.5 [&_svg]:size-5">
          <Heart aria-hidden />
          <MessageCircle aria-hidden />
          <Send aria-hidden />
          <Bookmark className="ml-auto" aria-hidden />
        </div>
        <p className="px-3 pt-2 pb-3 leading-snug whitespace-pre-line">
          <span className="font-medium">{instagram.replace(/^@/, "")}</span>{" "}
          {cuerpo}
        </p>
      </div>
    );
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#e2e2dc] bg-white text-[13px] text-[#1b1d22]",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 px-3 pt-3">
        <Logo />
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-medium">{pagina}</span>
          <span className="flex items-center gap-1 text-[11.5px] text-[#6b6f78]">
            Publicidad · <Globe className="size-3" aria-hidden />
          </span>
        </span>
      </div>
      <p className="px-3 pt-2.5 pb-3 leading-snug whitespace-pre-line">
        {cuerpo}
      </p>
      <Foto imagen={imagen} className="aspect-[4/3]" />
      <div className="flex items-center justify-between gap-3 bg-[#f0f2f5] px-3 py-2.5">
        <span className="min-w-0">
          <span className="block text-[11px] text-[#6b6f78] uppercase">
            {DESTINO[objetivo]}
          </span>
          <span className="block truncate font-medium">
            {titulo.trim() || "Título del anuncio"}
          </span>
        </span>
        <span className="shrink-0 rounded-md bg-[#e4e6eb] px-3 py-1.5 text-[12.5px] font-medium">
          {boton}
        </span>
      </div>
      <div className="flex justify-around border-t border-[#e2e2dc] py-2 text-[12px] text-[#6b6f78] [&_svg]:size-4">
        <span className="flex items-center gap-1.5">
          <ThumbsUp aria-hidden /> Me gusta
        </span>
        <span className="flex items-center gap-1.5">
          <MessageCircle aria-hidden /> Comentar
        </span>
        <span className="flex items-center gap-1.5">
          <Share2 aria-hidden /> Compartir
        </span>
      </div>
    </div>
  );
}
