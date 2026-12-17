"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useDemo } from "@/lib/store";
import { UNIDAD, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import { LogoIlMercato } from "@/components/marca/logo";
import { Button } from "@/components/ui/button";
import { campo } from "@/components/clientes/editar-cliente";

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/**
 * Lo que ve el cliente al escanear el QR de su mesa en un restaurante sin
 * OpenTable. Deja sus datos a cambio de su factura y un detalle en su cumpleaños.
 */
export function QrMesa({ unidad }: { unidad: string }) {
  const { registrarCliente } = useDemo();
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [personas, setPersonas] = useState(2);
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [correo, setCorreo] = useState("");
  const [privacidad, setPrivacidad] = useState(false);
  const [mensajes, setMensajes] = useState(true);
  const [listo, setListo] = useState<string | null>(null);

  if (!(unidad in UNIDAD) || unidad === "silveri")
    return (
      <Marco>
        <p className="text-[15px]">Este código ya no es válido.</p>
      </Marco>
    );
  const u = unidad as UnidadId;
  const digitos = telefono.replace(/\D/g, "");
  const valido =
    nombre.trim().length > 2 && digitos.length === 10 && privacidad;

  if (listo)
    return (
      <Marco>
        <CheckCircle2 className="size-10 text-albahaca" aria-hidden />
        <h1 className="display mt-4 text-[30px] leading-tight">
          ¡Gracias, {listo}!
        </h1>
        <p className="mt-3 text-[15px] leading-snug text-muted-foreground">
          Ya quedaste registrado en {nombreUnidad(u)}.
          {correo && " Tu factura te llega a tu correo."}
          {dia && mes && " En tu cumpleaños te esperamos con un postre de la casa."}
        </p>
        <p className="mt-6 text-[13px] text-muted-foreground">
          Puedes cerrar esta página.
        </p>
      </Marco>
    );

  return (
    <Marco>
      <p className="text-[13px] text-muted-foreground">
        Bienvenido a {nombreUnidad(u)}
      </p>
      <h1 className="display mt-1 text-[28px] leading-tight">
        Déjanos tus datos
      </h1>
      <p className="mt-2 text-[14px] leading-snug text-muted-foreground">
        Para mandarte tu factura y consentirte en tu cumpleaños. Toma menos de
        un minuto.
      </p>

      <form
        className="mt-6 flex flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valido) return;
          const c = registrarCliente({
            unidad: u,
            via: "qr",
            nombre,
            telefono: digitos,
            personas,
            ocasion: "ninguna",
            acepta: mensajes,
            correo: correo.trim() || undefined,
            cumpleanos:
              dia && mes ? { dia: Number(dia), mes: Number(mes) } : undefined,
          });
          setListo(c.nombre.split(" ")[0]);
        }}
      >
        <label className="flex flex-col gap-1.5 text-[13px]">
          Nombre
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            autoComplete="name"
            className={campo}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px]">
          WhatsApp
          <input
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="10 dígitos"
            className={campo}
          />
        </label>
        <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-2.5">
          <label className="flex flex-col gap-1.5 text-[13px]">
            En la mesa
            <input
              type="number"
              min={1}
              max={30}
              value={personas}
              onChange={(e) => setPersonas(Math.max(1, Number(e.target.value)))}
              className={campo}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            Cumpleaños
            <select
              value={dia}
              onChange={(e) => setDia(e.target.value)}
              className={campo}
              aria-label="Día de tu cumpleaños"
            >
              <option value="">Día</option>
              {Array.from({ length: 31 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[13px]">
            <span aria-hidden>&nbsp;</span>
            <select
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              className={campo}
              aria-label="Mes de tu cumpleaños"
            >
              <option value="">Mes</option>
              {MESES.map((m, i) => (
                <option key={m} value={i}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-1.5 text-[13px]">
          Correo para tu factura
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            autoComplete="email"
            placeholder="Opcional"
            className={campo}
          />
        </label>
        <label className="flex items-start gap-2.5 text-[13px] leading-snug">
          <input
            type="checkbox"
            checked={privacidad}
            onChange={(e) => setPrivacidad(e.target.checked)}
            className="mt-0.5 size-4 accent-talavera"
          />
          <span>
            Leí el{" "}
            <span className="underline underline-offset-2">
              aviso de privacidad
            </span>{" "}
            de Il Mercato
          </span>
        </label>
        <label className="flex items-start gap-2.5 text-[13px] leading-snug">
          <input
            type="checkbox"
            checked={mensajes}
            onChange={(e) => setMensajes(e.target.checked)}
            className="mt-0.5 size-4 accent-talavera"
          />
          <span>Quiero recibir invitaciones y promociones por WhatsApp</span>
        </label>
        <Button
          type="submit"
          variant="talavera"
          size="lg"
          disabled={!valido}
          className="mt-2 h-12 rounded-full text-[15px]"
        >
          Enviar
        </Button>
      </form>
    </Marco>
  );
}

function Marco({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(env(safe-area-inset-top),28px)] pb-10">
      <LogoIlMercato className="h-11 w-auto self-start" />
      <div className="mt-8 flex flex-col">{children}</div>
    </main>
  );
}
