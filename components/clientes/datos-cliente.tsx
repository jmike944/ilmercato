"use client";

import Link from "next/link";
import { toast } from "sonner";
import {
  AtSign,
  BriefcaseBusiness,
  Cake,
  Check,
  Copy,
  Heart,
  Mail,
  MapPin,
  Pencil,
  Phone,
  UtensilsCrossed,
  Wine,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import {
  AHORA,
  diasEntre,
  fechaConAnio,
  mesLargo,
  partes,
  telefono,
} from "@/lib/formato";
import { siguienteVez, type ResumenCliente } from "@/lib/selectores";
import type { Cliente, FechaDelAnio } from "@/lib/data/tipos";
import { Avance, Panel, PanelHeader, Pill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { CANAL } from "./comun";

/** "18 de diciembre, cumple 41 el jueves" según el tipo de fecha. */
export function textoFecha(
  f: FechaDelAnio,
  tipo: "cumpleanos" | "aniversario",
) {
  const base = `${f.dia} de ${mesLargo(f.mes)}`;
  const proxima = siguienteVez(f);
  const dias = diasEntre(AHORA, proxima);
  const cuando =
    dias === 0
      ? "hoy"
      : dias === 1
        ? "mañana"
        : dias <= 30
          ? `en ${dias} días`
          : null;
  if (!f.anio) return cuando ? `${base}, ${cuando}` : base;
  const anios = partes(proxima).anio - f.anio;
  const cuantos =
    tipo === "cumpleanos" ? `cumple ${anios}` : `cumplen ${anios} años`;
  return `${base}${cuando ? `, ${cuantos} ${cuando}` : `, ${cuantos}`}`;
}

/** Lo que falta saber de un cliente, en el orden en que más ayuda. */
export function faltantes(c: Cliente) {
  return [
    !c.telefono && "teléfono",
    !c.cumpleanos && "cumpleaños",
    !c.correo && "correo",
    !c.instagram && !c.facebook && !c.tiktok && "redes sociales",
    !c.ciudad && "dónde vive",
    !c.ocupacion && "a qué se dedica",
    !c.preferencias?.mesa && !c.preferencias?.bebida && "qué prefiere",
  ].filter((x): x is string => !!x);
}
const TOTAL_DATOS = 7; // los siete de arriba

function copiar(texto: string, que: string) {
  navigator.clipboard?.writeText(texto).catch(() => {});
  toast.success(`${que} copiado`);
}

function Fila({
  icono,
  etiqueta,
  children,
  accion,
}: {
  icono: React.ReactNode;
  etiqueta: string;
  children: React.ReactNode;
  accion?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="text-muted-foreground [&_svg]:size-4" aria-hidden>
        {icono}
      </span>
      <dt className="sr-only">{etiqueta}</dt>
      <dd className="min-w-0 flex-1 truncate">{children}</dd>
      {accion}
    </div>
  );
}

/** Resumen en la columna lateral del perfil. */
export function ContactoBreve({
  r,
  onVerTodo,
}: {
  r: ResumenCliente;
  onVerTodo: () => void;
}) {
  const c = r.cliente;
  const falta = faltantes(c);
  const hechos = TOTAL_DATOS - falta.length;
  const redes = [c.instagram, c.facebook && `fb/${c.facebook}`, c.tiktok]
    .filter(Boolean)
    .join(", ");
  return (
    <Panel>
      <PanelHeader
        title="Datos del cliente"
        right={
          <button
            type="button"
            onClick={onVerTodo}
            className="text-[13px] text-talavera-ink hover:underline"
          >
            Ver todos
          </button>
        }
      />
      <dl className="mt-3 flex flex-col divide-y text-[13.5px]">
        <Fila
          icono={<Phone />}
          etiqueta="Teléfono"
          accion={
            c.telefono && (
              <button
                type="button"
                onClick={() => copiar(c.telefono, "Teléfono")}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Copiar teléfono"
              >
                <Copy className="size-3.5" />
              </button>
            )
          }
        >
          {c.telefono ? (
            <span className="num">{telefono(c.telefono)}</span>
          ) : (
            <span className="text-muted-foreground">Sin teléfono</span>
          )}
        </Fila>
        <Fila icono={<Mail />} etiqueta="Correo">
          {c.correo ?? (
            <span className="text-muted-foreground">Sin correo</span>
          )}
        </Fila>
        {redes && (
          <Fila icono={<AtSign />} etiqueta="Redes sociales">
            {redes}
          </Fila>
        )}
        <Fila icono={<Cake />} etiqueta="Cumpleaños">
          {c.cumpleanos ? (
            textoFecha(c.cumpleanos, "cumpleanos")
          ) : (
            <span className="text-muted-foreground">Sin cumpleaños</span>
          )}
        </Fila>
        {c.aniversario && (
          <Fila icono={<Heart />} etiqueta="Aniversario">
            {textoFecha(c.aniversario, "aniversario")}
          </Fila>
        )}
      </dl>
      {c.preferencias?.alergias && (
        <p className="mt-2 flex items-center gap-2 rounded-xl border border-chile/30 bg-chile-soft px-3 py-2 text-[13px] text-chile">
          <UtensilsCrossed className="size-4 shrink-0" aria-hidden />
          Avisar a cocina: {c.preferencias.alergias}
        </p>
      )}
      <div className="mt-4">
        <div className="flex items-baseline justify-between text-[12.5px]">
          <span>
            Sabemos {hechos} de {TOTAL_DATOS} datos
          </span>
          <Link
            href={`/clientes/${c.id}/editar`}
            className="text-talavera-ink hover:underline"
          >
            {falta.length ? "Completar" : "Editar"}
          </Link>
        </div>
        <Avance
          className="mt-2"
          valor={hechos / TOTAL_DATOS}
          tono={hechos >= 6 ? "ok" : hechos >= 4 ? "talavera" : "revisar"}
        />
        {falta.length > 0 && (
          <p className="mt-2 text-[12.5px] text-muted-foreground">
            Falta: {falta.join(", ")}.
          </p>
        )}
      </div>
    </Panel>
  );
}

/** Todos los datos, en la pestaña Datos del perfil. */
export function DatosCompletos({ r }: { r: ResumenCliente }) {
  const { estado } = useDemo();
  const c = r.cliente;
  const empresa = estado.empresas.find((e) => e.contactoId === c.id);
  const falta = faltantes(c);
  const sin = (t: string) => <span className="text-muted-foreground">{t}</span>;

  return (
    <div className="flex flex-col gap-4">
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px]">
              {falta.length
                ? `${falta.length === 1 ? "Falta 1 dato" : `Faltan ${falta.length} datos`} de ${TOTAL_DATOS}`
                : "Tenemos todos sus datos"}
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {!falta.length
                ? "Revísalos de vez en cuando: la gente cambia de correo y de colonia."
                : !c.cumpleanos
                  ? `Pregúntale ${falta.join(", ")} la próxima vez que venga. Para el cumpleaños también sirve la lista «No tenemos su cumpleaños».`
                  : `Pregúntale ${falta.join(", ")} la próxima vez que venga.`}
            </p>
          </div>
          <Button
            variant="outline"
            render={<Link href={`/clientes/${c.id}/editar`} />}
            nativeButton={false}
          >
            <Pencil />
            Editar datos
          </Button>
        </div>
        <Avance
          className="mt-4"
          valor={(TOTAL_DATOS - falta.length) / TOTAL_DATOS}
          tono="talavera"
        />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Contacto" />
          <dl className="mt-3 flex flex-col divide-y text-[13.5px]">
            <Fila
              icono={<Phone />}
              etiqueta="Teléfono"
              accion={
                c.telefono && (
                  <button
                    type="button"
                    onClick={() => copiar(c.telefono, "Teléfono")}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Copiar teléfono"
                  >
                    <Copy className="size-3.5" />
                  </button>
                )
              }
            >
              {c.telefono ? (
                <span className="num">{telefono(c.telefono)}</span>
              ) : (
                sin("Sin teléfono")
              )}
            </Fila>
            <Fila icono={<Mail />} etiqueta="Correo">
              {c.correo ?? sin("Sin correo")}
            </Fila>
          </dl>
          <div className="mt-3 flex flex-col gap-2">
            <Permiso
              ok={c.consentimiento.whatsapp}
              canal="WhatsApp"
              detalle={
                c.consentimiento.whatsapp && c.consentimiento.fecha
                  ? `Aceptó el ${fechaConAnio(c.consentimiento.fecha)}${c.consentimiento.lugar ? `, en ${c.consentimiento.lugar}` : ""}`
                  : "No ha aceptado mensajes"
              }
            />
            <Permiso
              ok={c.consentimiento.correo}
              canal="Correo"
              detalle={
                c.consentimiento.correo
                  ? "Acepta promociones por correo"
                  : c.correo
                    ? "No aceptó promociones"
                    : "No dejó correo"
              }
            />
          </div>
          <p className="mt-3 text-[12.5px] text-muted-foreground">
            Llegó por primera vez por {CANAL[c.origen]} el{" "}
            {fechaConAnio(c.creado)}.
          </p>
        </Panel>

        <Panel>
          <PanelHeader title="Redes sociales" />
          <dl className="mt-3 flex flex-col divide-y text-[13.5px]">
            <Fila icono={<AtSign />} etiqueta="Instagram">
              <span className="text-muted-foreground">Instagram </span>
              {c.instagram ?? sin("sin dato")}
            </Fila>
            <Fila icono={<AtSign />} etiqueta="Facebook">
              <span className="text-muted-foreground">Facebook </span>
              {c.facebook ?? sin("sin dato")}
            </Fila>
            <Fila icono={<AtSign />} etiqueta="TikTok">
              <span className="text-muted-foreground">TikTok </span>
              {c.tiktok ?? sin("sin dato")}
            </Fila>
          </dl>
          <p className="mt-3 text-[12.5px] text-muted-foreground">
            Sirve para reconocerlo cuando etiqueta al restaurante en una
            publicación.
          </p>
        </Panel>

        <Panel>
          <PanelHeader title="Fechas que celebra" />
          <dl className="mt-3 flex flex-col divide-y text-[13.5px]">
            <Fila icono={<Cake />} etiqueta="Cumpleaños">
              <span className="text-muted-foreground">Cumpleaños </span>
              {c.cumpleanos
                ? textoFecha(c.cumpleanos, "cumpleanos")
                : sin("sin dato")}
            </Fila>
            <Fila icono={<Heart />} etiqueta="Aniversario">
              <span className="text-muted-foreground">Aniversario </span>
              {c.aniversario
                ? textoFecha(c.aniversario, "aniversario")
                : sin("sin dato")}
            </Fila>
          </dl>
          <p className="mt-3 text-[12.5px] text-muted-foreground">
            Con estas fechas entra solo a las listas de fechas especiales y de
            festejos.
          </p>
        </Panel>

        <Panel>
          <PanelHeader title="Dónde vive y a qué se dedica" />
          <dl className="mt-3 flex flex-col divide-y text-[13.5px]">
            <Fila icono={<MapPin />} etiqueta="Dónde vive">
              {c.ciudad
                ? [c.colonia && `Col. ${c.colonia}`, c.ciudad]
                    .filter(Boolean)
                    .join(", ")
                : sin("Sin dato de dónde vive")}
            </Fila>
            <Fila icono={<BriefcaseBusiness />} etiqueta="A qué se dedica">
              {empresa ? (
                <Link
                  href={`/clientes/empresas/${empresa.id}`}
                  className="hover:underline"
                >
                  {c.ocupacion ?? `Trabaja en ${empresa.nombre}`}
                </Link>
              ) : (
                (c.ocupacion ?? sin("Sin dato de a qué se dedica"))
              )}
            </Fila>
          </dl>
        </Panel>

        <Panel className="lg:col-span-2">
          <PanelHeader title="Lo que prefiere en el restaurante" />
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <Preferencia
              icono={<UtensilsCrossed />}
              titulo="Mesa"
              valor={c.preferencias?.mesa}
            />
            <Preferencia
              icono={<Wine />}
              titulo="Bebida"
              valor={c.preferencias?.bebida}
            />
            <Preferencia
              icono={<UtensilsCrossed />}
              titulo="Alergias o dieta"
              valor={c.preferencias?.alergias}
              alerta
            />
          </div>
          {c.notas && (
            <p className="mt-3 rounded-xl border bg-tile px-3.5 py-2.5 text-[13.5px] leading-relaxed">
              {c.notas}
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Preferencia({
  icono,
  titulo,
  valor,
  alerta,
}: {
  icono: React.ReactNode;
  titulo: string;
  valor?: string;
  alerta?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-tile p-3.5",
        alerta && valor && "border-chile/30 bg-chile-soft",
      )}
    >
      <p className="flex items-center gap-2 text-[12px] text-muted-foreground [&_svg]:size-3.5">
        {icono}
        {titulo}
      </p>
      <p
        className={cn(
          "mt-1.5 text-[14px]",
          !valor && "text-muted-foreground",
          alerta && valor && "text-chile",
        )}
      >
        {valor ?? "Sin dato"}
      </p>
      {alerta && valor && (
        <Pill tono="alerta" className="mt-2">
          Avisar a cocina
        </Pill>
      )}
    </div>
  );
}

export function Permiso({
  ok,
  canal,
  detalle,
}: {
  ok: boolean;
  canal: string;
  detalle: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-tile px-3 py-2.5">
      <span
        className={cn(
          "mt-0.5 grid size-5 place-items-center rounded-full",
          ok
            ? "bg-albahaca-soft text-albahaca"
            : "bg-muted text-muted-foreground",
        )}
      >
        {ok ? <Check className="size-3" /> : <X className="size-3" />}
      </span>
      <div className="text-[13px] leading-snug">
        <p>{canal}</p>
        <p className="text-muted-foreground">{detalle}</p>
      </div>
    </div>
  );
}
