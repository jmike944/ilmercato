import { LogoIlMercato } from "@/components/marca/logo";
import type { Cliente, Cotizacion, OpcionMenu } from "@/lib/data/tipos";
import {
  SERVICIOS,
  TIPOS_EVENTO,
  organiza,
  DIAS_SALDO,
} from "@/lib/data/catalogo";
import {
  esLineaMenu,
  letra,
  opcionVigente,
  opcionesDe,
  porElegir,
  precioOpcion,
  serviciosCotizacion,
  totalesPorOpcion,
  versionActual,
} from "@/lib/cotizaciones";
import {
  dinero,
  fechaConAnio,
  fechaLarga,
  hora,
  numero,
  telefono,
} from "@/lib/formato";
import { totalCotizacion } from "@/lib/selectores";

/** Los tiempos del menú con sus platillos. */
function TiemposMenu({
  o,
  compacto = false,
}: {
  o: OpcionMenu;
  compacto?: boolean;
}) {
  const tiempos = o.tiempos.filter((t) => t.platillos.length);
  if (compacto)
    return (
      <dl className="mt-3 flex flex-col gap-2 text-[12.5px]">
        {tiempos.map((t, i) => (
          <div key={i}>
            <dt className="text-[11.5px] text-[#6b6e76]">{t.nombre}</dt>
            <dd>{t.platillos.map((p) => p.nombre).join(", ")}</dd>
          </div>
        ))}
      </dl>
    );
  return (
    <dl className="mt-3 grid grid-cols-[150px_1fr] gap-x-6 gap-y-2.5 text-[13px]">
      {tiempos.map((t, i) => (
        <div key={i} className="contents">
          <dt className="text-[12px] leading-5 text-[#6b6e76]">{t.nombre}</dt>
          <dd className="flex flex-col gap-1">
            {t.platillos.map((p, k) => (
              <span key={k}>
                {p.nombre}
                {p.descripcion && (
                  <span className="block text-[12px] text-[#6b6e76]">
                    {p.descripcion}
                  </span>
                )}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** La cotización como documento: igual en pantalla y en el PDF. */
export function DocumentoCotizacion({
  q,
  cliente,
  pagos,
}: {
  q: Cotizacion;
  cliente?: Cliente;
  /** Lo que ya pagó y lo que falta, si ya dejó anticipo */
  pagos?: { pagado: number; saldo: number };
}) {
  const t = totalCotizacion(q);
  const opciones = opcionesDe(q);
  const elegir = porElegir(q);
  const vigente = opcionVigente(opciones, q.menuElegido);
  const porOpcion = elegir ? totalesPorOpcion(q) : [];
  const version = versionActual(q);
  const pagado = pagos && pagos.pagado > 0 ? pagos : null;
  return (
    <article className="documento bg-white text-[#15171c]">
      <header className="flex items-start justify-between gap-6 border-b border-[#e6e6e1] pb-6">
        <div>
          {organiza(q.lugar) === "silveri" ? (
            <>
              <p
                className="display text-[30px] leading-none"
                style={{ color: "#8a6407" }}
              >
                Silveri
              </p>
              <p className="mt-1.5 text-[12px] text-[#6b6e76]">
                Catering para eventos de Grupo Il Mercato, Saltillo, Coahuila
              </p>
            </>
          ) : (
            <>
              <LogoIlMercato className="h-[52px] text-[#1f2a44]" />
              <p className="mt-2.5 text-[12px] text-[#6b6e76]">
                Eventos en los restaurantes de Grupo Il Mercato, Saltillo,
                Coahuila
              </p>
            </>
          )}
        </div>
        <div className="text-right text-[12.5px]">
          <p className="font-mono text-[13px]">{q.folio}</p>
          {version.n > 1 && <p className="mt-1">Versión {version.n}</p>}
          <p className={version.n > 1 ? "text-[#6b6e76]" : "mt-1 text-[#6b6e76]"}>
            Emitida el{" "}
            {fechaConAnio(
              version.n > 1 ? version.fecha : (q.historial[0]?.fecha ?? q.creada),
            )}
          </p>
          <p className="text-[#6b6e76]">Vigente 15 días</p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-6 py-6 text-[13px]">
        <div>
          <p className="text-[12px] text-[#6b6e76]">Para</p>
          <p className="mt-1 text-[15px]">{cliente?.nombre ?? "Cliente"}</p>
          {cliente && (
            <p className="num text-[#6b6e76]">{telefono(cliente.telefono)}</p>
          )}
          {cliente?.correo && (
            <p className="text-[#6b6e76]">{cliente.correo}</p>
          )}
        </div>
        <div>
          <p className="text-[12px] text-[#6b6e76]">Evento</p>
          <p className="mt-1 text-[15px]">
            {TIPOS_EVENTO[q.tipo]}, {numero(q.invitados)} invitados
          </p>
          <p className="text-[#6b6e76]">
            {fechaLarga(q.fechaEvento)}, {hora(q.fechaEvento)} h
          </p>
          <p className="text-[#6b6e76]">{q.lugar}</p>
          <p className="text-[#6b6e76]">
            Incluye{" "}
            {serviciosCotizacion(q)
              .filter((x) => x !== "montaje")
              .map((x) => SERVICIOS[x].toLowerCase())
              .join(", ")}
          </p>
        </div>
      </section>

      {opciones.length > 0 && (
        <section className="border-t border-[#e6e6e1] py-6">
          {elegir ? (
            <>
              <p className="text-[12px] text-[#6b6e76]">
                Opciones de menú: elige la que prefieras
              </p>
              <div
                className={
                  opciones.length === 3
                    ? "mt-3 grid grid-cols-3 gap-3"
                    : "mt-3 grid grid-cols-2 gap-4"
                }
              >
                {porOpcion.map((o) => (
                  <div
                    key={o.letra}
                    className="flex flex-col rounded-lg border border-[#e6e6e1] p-4"
                  >
                    <p className="text-[12px] text-[#1f45a8]">
                      Opción {o.letra}
                    </p>
                    <p className="mt-0.5 text-[14px] leading-snug">
                      {o.opcion.nombre}
                    </p>
                    <p className="num text-[12.5px] text-[#6b6e76]">
                      {dinero(o.precio)} por persona
                    </p>
                    <div className="flex-1">
                      <TiemposMenu o={o.opcion} compacto />
                    </div>
                    <p className="mt-3 flex justify-between border-t border-[#efefeb] pt-2 text-[12.5px]">
                      <span>Total con IVA</span>
                      <span className="num">{dinero(o.total)}</span>
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[12px] text-[#6b6e76]">
                    Menú
                    {opciones.length > 1
                      ? `, opción ${letra(vigente)} elegida`
                      : ""}
                  </p>
                  <p className="mt-0.5 text-[15px]">
                    {opciones[vigente].nombre}
                  </p>
                </div>
                <p className="num text-[12.5px] text-[#6b6e76]">
                  {dinero(precioOpcion(opciones[vigente]))} por persona
                </p>
              </div>
              <TiemposMenu o={opciones[vigente]} />
            </>
          )}
        </section>
      )}

      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-y border-[#e6e6e1] text-left text-[12px] text-[#6b6e76]">
            <th className="py-2.5 font-normal">Concepto</th>
            <th className="py-2.5 text-right font-normal">Cantidad</th>
            <th className="py-2.5 text-right font-normal">Precio</th>
            <th className="py-2.5 text-right font-normal">Importe</th>
          </tr>
        </thead>
        <tbody>
          {q.conceptos.map((c, i) =>
            elegir && esLineaMenu(c) ? (
              <tr key={i} className="border-b border-[#efefeb]">
                <td className="py-3 pr-4">Menú, según la opción que elijas</td>
                <td className="num py-3 text-right">{numero(c.cantidad)}</td>
                <td className="py-3 text-right text-[#6b6e76]">–</td>
                <td className="py-3 text-right text-[#6b6e76]">–</td>
              </tr>
            ) : (
              <tr key={i} className="border-b border-[#efefeb]">
                <td className="py-3 pr-4">{c.concepto}</td>
                <td className="num py-3 text-right">{numero(c.cantidad)}</td>
                <td className="num py-3 text-right">{dinero(c.precio)}</td>
                <td className="num py-3 text-right">
                  {dinero(c.cantidad * c.precio)}
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>

      <div className="mt-5 flex justify-end">
        {elegir ? (
          <dl className="w-80 text-[13px]">
            {porOpcion.map((o) => (
              <div
                key={o.letra}
                className="flex items-baseline justify-between border-b border-[#efefeb] py-2"
              >
                <dt>Total con la opción {o.letra}</dt>
                <dd className="display num text-[20px]">{dinero(o.total)}</dd>
              </div>
            ))}
            <p className="pt-2 text-[12px] text-[#1f45a8]">
              Anticipo del {Math.round(q.anticipoPct * 100)}% para apartar la
              fecha, sobre el total de la opción que elijas.
            </p>
          </dl>
        ) : (
          <dl className="w-72 text-[13px]">
            <div className="flex justify-between py-1">
              <dt className="text-[#6b6e76]">Subtotal</dt>
              <dd className="num">{dinero(t.subtotal)}</dd>
            </div>
            <div className="flex justify-between py-1">
              <dt className="text-[#6b6e76]">IVA 16%</dt>
              <dd className="num">{dinero(t.iva)}</dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between border-t border-[#e6e6e1] pt-2.5">
              <dt>Total</dt>
              <dd className="display num text-[26px]">{dinero(t.total)}</dd>
            </div>
            {pagado ? (
              <>
                <div className="flex justify-between py-1">
                  <dt className="text-[#6b6e76]">Pagado</dt>
                  <dd className="num">{dinero(pagado.pagado)}</dd>
                </div>
                <div className="flex justify-between py-1 text-[#1f45a8]">
                  <dt>Saldo por pagar</dt>
                  <dd className="num">{dinero(pagado.saldo)}</dd>
                </div>
              </>
            ) : (
              <div className="flex justify-between py-1 text-[#1f45a8]">
                <dt>
                  Anticipo para apartar la fecha (
                  {Math.round(q.anticipoPct * 100)}%)
                </dt>
                <dd className="num">{dinero(t.anticipo)}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <footer className="mt-8 border-t border-[#e6e6e1] pt-4 text-[11.5px] leading-relaxed text-[#6b6e76]">
        <p>
          La fecha queda apartada al recibir el anticipo. El resto se liquida a
          más tardar {DIAS_SALDO} días antes del evento.
        </p>
        {version.n > 1 && (
          <p>
            Esta versión sustituye a las anteriores de la cotización {q.folio}.
          </p>
        )}
        <p>
          Precios en pesos mexicanos. Documento de ejemplo generado por la demo
          de la plataforma Il Mercato con datos ficticios.
        </p>
      </footer>
    </article>
  );
}
