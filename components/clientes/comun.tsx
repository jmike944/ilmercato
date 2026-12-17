import {
  CalendarCheck,
  CalendarX,
  DoorOpen,
  FileText,
  MessageCircle,
  Send,
} from "lucide-react";
import type { Canal, TipoInteraccion } from "@/lib/data/tipos";
import type { EstadoCliente } from "@/lib/selectores";
import { ESTADO_CLIENTE } from "@/lib/selectores";
import { Pill } from "@/components/kit";

export const CANAL: Record<Canal, string> = {
  opentable: "OpenTable",
  espera: "Lista de espera de OpenTable",
  llamada: "Call center",
  qr: "QR de la mesa",
  recepcion: "Recepción",
  silveri: "Silveri",
  instagram: "Instagram",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  correo: "Correo",
};

export const ICONO_TIPO: Record<
  TipoInteraccion,
  React.ComponentType<{ className?: string }>
> = {
  reserva: CalendarCheck,
  "sin-reserva": DoorOpen,
  "no-llego": CalendarX,
  cotizacion: FileText,
  mensaje: MessageCircle,
  seguimiento: Send,
};

export const TEXTO_TIPO: Record<TipoInteraccion, string> = {
  reserva: "Reservó y llegó",
  "sin-reserva": "Llegó sin reservación",
  "no-llego": "No llegó a su reservación",
  cotizacion: "Pidió una cotización",
  mensaje: "Escribió",
  seguimiento: "Le escribimos",
};

const TONO_ESTADO: Record<
  EstadoCliente,
  "ok" | "neutral" | "alerta" | "talavera"
> = {
  frecuente: "ok",
  ocasional: "neutral",
  dejo: "alerta",
  nuevo: "talavera",
};

export function PillEstado({ estado }: { estado: EstadoCliente }) {
  return (
    <Pill tono={TONO_ESTADO[estado]} punto>
      {ESTADO_CLIENTE[estado]}
    </Pill>
  );
}
