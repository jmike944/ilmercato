"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Check,
  CheckCheck,
  ExternalLink,
  FileText,
  MessageCircle,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  ESTADO_ENVIO,
  enlaceWhatsApp,
  mensajeCotizacion,
  versionActual,
} from "@/lib/cotizaciones";
import { controlDe, pagosDe } from "@/lib/eventos";
import type { Cotizacion, EnvioCotizacion, EstadoEnvio } from "@/lib/data/tipos";
import { hora, telefono } from "@/lib/formato";
import { NotaDemo } from "@/components/kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Via = EnvioCotizacion["via"];

/** Palomitas de WhatsApp: una enviado, dos entregado, dos azules leído. */
export function Palomitas({
  estado,
  className,
}: {
  estado: EstadoEnvio;
  className?: string;
}) {
  const Icono = estado === "enviado" ? Check : CheckCheck;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[12px]",
        estado === "leido" ? "text-[#2c9ad8]" : "text-muted-foreground",
        className,
      )}
    >
      <Icono className="size-3.5" aria-hidden />
      {ESTADO_ENVIO[estado].nombre}
    </span>
  );
}

const nombrePdf = (q: Cotizacion) => {
  const v = versionActual(q).n;
  return `${q.folio}${v > 1 ? ` v${v}` : ""}.pdf`;
};

/** Botón y cuadro para mandar la cotización al cliente por WhatsApp. */
export function EnviarWhatsApp({ q }: { q: Cotizacion }) {
  const { todo: estado, enviarCotizacion } = useDemo();
  const [abierto, setAbierto] = useState(false);
  const [via, setVia] = useState<Via>("negocio");
  const [origen, setOrigen] = useState("");
  const [texto, setTexto] = useState("");
  const [envioId, setEnvioId] = useState<string | null>(null);
  const c = estado.clientes.find((x) => x.id === q.clienteId);
  const pagos = pagosDe(q, controlDe(estado, q));
  const tel = c?.telefono.replace(/\D/g, "") ?? "";
  const sinTelefono = tel.length !== 10;
  const nombre = c?.nombre.split(/\s+/)[0] ?? "el cliente";
  const envio = q.envios?.find((w) => w.id === envioId);

  const mensaje = (v: Via, o = origen) =>
    mensajeCotizacion(q, c, {
      url: v === "personal" ? `${o}/cotizaciones/${q.id}/pdf` : undefined,
      pagado: pagos.pagado,
      saldo: pagos.saldo,
    });

  const abrir = () => {
    const o = window.location.origin;
    setOrigen(o);
    setVia("negocio");
    setTexto(mensaje("negocio", o));
    setEnvioId(null);
    setAbierto(true);
  };

  const elegir = (v: Via) => {
    setVia(v);
    setTexto(mensaje(v));
  };

  const enviarNegocio = () => {
    const id = enviarCotizacion(q.id, "negocio", texto);
    setEnvioId(id);
    toast.success(`${q.folio} enviada a ${nombre}`, {
      description:
        q.etapa === "solicitada"
          ? "Con el PDF adjunto. La cotización pasó a enviada."
          : "Con el PDF adjunto. Queda en los avisos de la cotización.",
    });
  };

  const abrirPersonal = () => {
    enviarCotizacion(q.id, "personal", texto);
    setAbierto(false);
    toast.success("Se abrió WhatsApp con el mensaje", {
      description: "Queda registrado en los avisos de la cotización.",
    });
  };

  return (
    <>
      <Button variant="outline" onClick={abrir}>
        <MessageCircle />
        Enviar por WhatsApp
      </Button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Enviar {q.folio} por WhatsApp</DialogTitle>
            <DialogDescription>
              A {c?.nombre ?? "el cliente"}
              {c ? `, ${telefono(c.telefono)}` : ""}.
              {q.etapa === "solicitada" && " Al enviarla pasa a enviada."}
            </DialogDescription>
          </DialogHeader>

          {envio ? (
            <div className="flex flex-col gap-3">
              <Burbuja
                texto={envio.mensaje}
                adjunto={nombrePdf(q)}
                hora={hora(envio.fecha)}
                estado={envio.estado ?? "enviado"}
              />
              <p className="text-[13px] text-muted-foreground">
                {envio.estado === "leido"
                  ? `${nombre} ya la leyó.`
                  : envio.estado === "entregado"
                    ? `Le llegó a ${nombre}; falta que la lea.`
                    : "Enviando…"}{" "}
                El estado queda en los avisos de la cotización.
              </p>
              <NotaDemo>
                En la demo no sale ningún mensaje y los estados se simulan. En
                la plataforma sale desde el número de WhatsApp que el grupo
                contrata para la plataforma.
              </NotaDemo>
              <DialogFooter>
                <Button variant="talavera" onClick={() => setAbierto(false)}>
                  Listo
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div
                role="radiogroup"
                aria-label="Desde dónde se envía"
                className="flex flex-col gap-2"
              >
                <OpcionVia
                  activa={via === "negocio"}
                  onClick={() => elegir("negocio")}
                  titulo="Desde el número de Il Mercato"
                  insignia="Recomendado"
                >
                  Sale de la plataforma con el PDF adjunto. Ves si le llegó y
                  si ya la leyó.
                </OpcionVia>
                <OpcionVia
                  activa={via === "personal"}
                  onClick={() => elegir("personal")}
                  titulo="Desde mi WhatsApp"
                  secundaria
                  deshabilitada={sinTelefono}
                >
                  {sinTelefono
                    ? "El cliente no tiene un teléfono de 10 dígitos."
                    : "Abre tu WhatsApp con el mensaje y el enlace al PDF; lo mandas tú."}
                </OpcionVia>
              </div>

              <label className="flex flex-col gap-1.5 text-[13px]">
                Mensaje
                <textarea
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  rows={7}
                  className="w-full rounded-xl border bg-card px-3.5 py-2.5 text-[14px] leading-snug outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
                />
              </label>
              {via === "negocio" && (
                <p className="flex items-center gap-2 rounded-xl border bg-tile px-3 py-2 text-[13px]">
                  <FileText className="size-4 text-chile" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">
                    {nombrePdf(q)}
                  </span>
                  <span className="text-[12px] text-muted-foreground">
                    Adjunto
                  </span>
                </p>
              )}

              <NotaDemo>
                {via === "negocio"
                  ? "En la demo no sale ningún mensaje. En la plataforma la cotización sale desde el número de WhatsApp que el grupo contrata para la plataforma, con el PDF adjunto."
                  : "Esto sí abre WhatsApp con el mensaje escrito. Los teléfonos de la demo son inventados: no lo envíes. Sale del número de quien lo manda y no se sabe si lo leyó; el enlace al PDF solo abre en este navegador, porque la demo guarda aquí sus datos."}
              </NotaDemo>

              <DialogFooter>
                <Button variant="outline" onClick={() => setAbierto(false)}>
                  Cancelar
                </Button>
                {via === "negocio" ? (
                  <Button
                    variant="talavera"
                    onClick={enviarNegocio}
                    disabled={!texto.trim()}
                  >
                    <Send />
                    Enviar con el PDF
                  </Button>
                ) : (
                  <Button
                    variant="talavera"
                    nativeButton={false}
                    onClick={abrirPersonal}
                    render={
                      <a
                        href={enlaceWhatsApp(tel, texto)}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <ExternalLink />
                    Abrir mi WhatsApp
                  </Button>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function OpcionVia({
  activa,
  onClick,
  titulo,
  insignia,
  secundaria = false,
  deshabilitada = false,
  children,
}: {
  activa: boolean;
  onClick: () => void;
  titulo: string;
  insignia?: string;
  secundaria?: boolean;
  deshabilitada?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activa}
      disabled={deshabilitada}
      onClick={onClick}
      className={cn(
        "flex items-start gap-3 rounded-xl border text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50",
        secundaria ? "px-3.5 py-2.5" : "p-3.5",
        activa ? "border-talavera bg-talavera-soft" : "bg-card hover:bg-muted",
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
          activa && "border-talavera bg-talavera",
        )}
      >
        {activa && <span className="size-1.5 rounded-full bg-white" />}
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "flex flex-wrap items-center gap-2",
            secundaria ? "text-[13.5px]" : "text-[14.5px]",
          )}
        >
          {titulo}
          {insignia && (
            <span className="rounded-full bg-albahaca-soft px-2 py-0.5 text-[11px] font-medium text-albahaca">
              {insignia}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">
          {children}
        </span>
      </span>
    </button>
  );
}

/** El mensaje como lo ve el cliente en WhatsApp, con el PDF y las palomitas. */
function Burbuja({
  texto,
  adjunto,
  hora: h,
  estado,
}: {
  texto: string;
  adjunto: string;
  hora: string;
  estado: EstadoEnvio;
}) {
  return (
    <div className="rounded-2xl border bg-[#efeae2] p-3 dark:bg-[#0b141a]">
      <div className="ml-auto max-w-[92%] rounded-xl rounded-tr-sm bg-[#d9fdd3] p-1.5 text-[13.5px] leading-snug text-[#111b21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] dark:bg-[#005c4b] dark:text-[#e9edef]">
        <p className="flex items-center gap-2 rounded-lg bg-black/5 px-2.5 py-2 dark:bg-white/10">
          <FileText className="size-5 shrink-0 text-[#e5484d]" aria-hidden />
          <span className="min-w-0 truncate">{adjunto}</span>
        </p>
        <p className="line-clamp-6 px-1.5 pt-1.5 whitespace-pre-line">
          {texto}
        </p>
        <p className="flex items-center justify-end gap-1 px-1.5 text-[11px] text-[#667781] dark:text-[#8696a0]">
          <span className="num">{h}</span>
          <Palomitas estado={estado} className="text-[11px]" />
        </p>
      </div>
    </div>
  );
}
