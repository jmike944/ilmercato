"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  DoorOpen,
  Download,
  ExternalLink,
  PhoneCall,
  QrCode,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import { enAlcance, unidadesEnAlcance } from "@/lib/sedes";
import { useMontado } from "@/lib/montado";
import Cargando from "@/app/(app)/loading";
import { nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import { invitadosDeHoy } from "@/lib/hoy";
import { numero } from "@/lib/formato";
import {
  IconoCaja,
  NombreUnidad,
  Nota,
  NotaDemo,
  Panel,
  PanelHeader,
  Pill,
  Tile,
  Vacio,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import {
  RegistrarCliente,
  SIN_OPENTABLE,
} from "@/components/hoy/registrar-cliente";
import { EncabezadoClientes } from "./encabezado";

/** Cómo entra cada cliente al perfil único, con o sin OpenTable. */
export function RegistroVista() {
  const { estado } = useDemo();
  const conQr = SIN_OPENTABLE.filter((u) => enAlcance(estado.sede, u));
  const [eleccion, setQr] = useState<UnidadId>(SIN_OPENTABLE[0]);
  const qr = conQr.includes(eleccion) ? eleccion : conQr[0];
  const [registro, setRegistro] = useState(false);

  const filas = useMemo(
    () =>
      unidadesEnAlcance(estado.sede)
        .filter((u) => u.id !== "silveri")
        .map((u) => {
          const hoy = invitadosDeHoy(estado, u.id);
          return {
            u,
            reservas: hoy.filter((i) => !i.fuente.startsWith("Sin")).length,
            sinReserva: hoy.filter((i) => i.fuente.startsWith("Sin")).length,
            sinDatos: estado.sinDatos[u.id] ?? 0,
          };
        }),
    [estado],
  );
  const montado = useMontado();
  if (!montado) return <Cargando />;

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoClientes
        actual="/clientes/registro"
        acciones={
          qr && (
            <Button variant="outline" onClick={() => setRegistro(true)}>
              <PhoneCall />
              Registrar reserva por teléfono
            </Button>
          )
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel className="px-0 sm:px-0">
          <PanelHeader
            className="px-5 sm:px-6"
            title="Cómo entra cada cliente"
            right={
              <span className="text-[12.5px] text-muted-foreground">Hoy</span>
            }
          />
          {!filas.length && (
            <div className="mt-3 px-5 sm:px-6">
              <Vacio titulo="Esta sede no recibe comensales">
                Silveri es catering: sus clientes entran por Cotizaciones.
              </Vacio>
            </div>
          )}
          <ul className="mt-3">
            {filas.map(({ u, reservas, sinReserva, sinDatos }) => (
              <li
                key={u.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b px-5 py-3.5 last:border-0 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)_auto] sm:px-6"
              >
                <NombreUnidad unidad={u.id} className="text-[14px]" />
                <span className="sm:order-last">
                  {u.openTable ? (
                    <Pill tono="talavera">OpenTable</Pill>
                  ) : (
                    <Pill tono="contorno">Plataforma</Pill>
                  )}
                </span>
                <span className="col-span-2 text-[12.5px] leading-snug text-muted-foreground sm:col-span-1">
                  {u.openTable
                    ? `${numero(reservas)} reservas y ${numero(sinReserva)} en lista de espera, del archivo de OpenTable`
                    : `${numero(reservas)} reservas del call center y ${numero(sinReserva)} sin reservación, con la hostess o el QR`}
                  {sinDatos > 0 && `. ${numero(sinDatos)} sin dejar datos`}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="flex flex-col gap-4">
          {qr && (
            <Panel>
              <PanelHeader title="QR de la mesa" />
              <p className="mt-2 text-[13px] leading-snug text-muted-foreground">
                Va en cada mesa y en el ticket de los restaurantes sin
                OpenTable. El cliente lo escanea y deja nombre, WhatsApp y
                cumpleaños a cambio de su factura y un detalle.
              </p>
              <label className="mt-4 flex flex-col gap-1.5 text-[13px]">
                Restaurante
                <select
                  value={qr}
                  onChange={(e) => setQr(e.target.value as UnidadId)}
                  className="h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
                >
                  {conQr.map((u) => (
                    <option key={u} value={u}>
                      {nombreUnidad(u)}
                    </option>
                  ))}
                </select>
              </label>
              <CodigoQr unidad={qr} />
            </Panel>
          )}

          <Panel>
            <PanelHeader title="Otras fuentes" />
            <ul className="mt-4 flex flex-col gap-2">
              <li>
                <Tile className="flex items-start gap-3">
                  <IconoCaja>
                    <PhoneCall />
                  </IconoCaja>
                  <span className="text-[13px] leading-snug">
                    <span className="block text-[14px]">Call center</span>
                    <span className="text-muted-foreground">
                      Captura las reservas de esos restaurantes aquí, en menos
                      de un minuto, con el aviso de privacidad.
                    </span>
                  </span>
                </Tile>
              </li>
              <li>
                <Link
                  href="/recepcion"
                  className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                >
                  <Tile className="flex items-start gap-3 hover:bg-muted">
                    <IconoCaja>
                      <DoorOpen />
                    </IconoCaja>
                    <span className="text-[13px] leading-snug">
                      <span className="block text-[14px]">Recepción</span>
                      <span className="text-muted-foreground">
                        La hostess marca quién llegó y da de alta a quien llega
                        sin reservar, desde una tablet en la entrada.
                      </span>
                    </span>
                  </Tile>
                </Link>
              </li>
              <li>
                <Tile className="flex items-start gap-3">
                  <IconoCaja>
                    <QrCode />
                  </IconoCaja>
                  <span className="text-[13px] leading-snug">
                    <span className="flex items-center gap-2 text-[14px]">
                      Facturas de OneSoft
                      <Pill tono="revisar">Por confirmar</Pill>
                    </span>
                    <span className="text-muted-foreground">
                      Si OneSoft las exporta, quien pide factura suma nombre,
                      RFC y correo a su perfil.
                    </span>
                  </span>
                </Tile>
              </li>
            </ul>
            <Nota className="mt-4">
              Todo cae en el mismo perfil que los clientes de OpenTable: se
              juntan por teléfono.
            </Nota>
          </Panel>
        </div>
      </div>

      <RegistrarCliente
        abierto={registro}
        onCerrar={() => setRegistro(false)}
      />
    </div>
  );
}

function CodigoQr({ unidad }: { unidad: UnidadId }) {
  const [svg, setSvg] = useState("");
  const [url, setUrl] = useState(`/qr/${unidad}`);

  useEffect(() => {
    const destino = `${window.location.origin}/qr/${unidad}`;
    let vigente = true;
    QRCode.toString(destino, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#14161a", light: "#ffffff" },
    }).then((s) => {
      if (!vigente) return;
      setSvg(s);
      setUrl(destino);
    });
    return () => {
      vigente = false;
    };
  }, [unidad]);

  const descargar = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = `qr-mesa-${unidad}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mt-4 flex flex-col items-center gap-3 rounded-xl border bg-white p-5">
      <p className="display text-[18px]">{nombreUnidad(unidad)}</p>
      <div
        className="size-44 [&_svg]:size-full"
        role="img"
        aria-label={`Código QR que abre ${url}`}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <p className="text-center text-[12.5px] text-muted-foreground">
        Escanéame para tu factura y un regalo en tu cumpleaños
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          render={<a href={`/qr/${unidad}`} target="_blank" rel="noopener" />}
          nativeButton={false}
        >
          <ExternalLink />
          Ver lo que ve el cliente
        </Button>
        <Button variant="outline" size="sm" onClick={descargar} disabled={!svg}>
          <Download />
          Descargar
        </Button>
      </div>
      <NotaDemo className="w-full">
        Ábrelo en este mismo navegador para ver el registro llegar a Clientes de
        hoy. Desde otro celular, los datos se quedan en ese celular.
      </NotaDemo>
    </div>
  );
}
