import type { Cliente, Cotizacion } from "@/lib/data/tipos";
import {
  SERVICIOS,
  TIPOS_EVENTO,
  organiza,
  serviciosDe,
  DIAS_SALDO,
} from "@/lib/data/catalogo";
import {
  dinero,
  fechaConAnio,
  fechaLarga,
  hora,
  numero,
  telefono,
} from "@/lib/formato";
import { totalCotizacion } from "@/lib/selectores";

/** La cotización como documento: igual en pantalla y en el PDF. */
export function DocumentoCotizacion({
  q,
  cliente,
}: {
  q: Cotizacion;
  cliente?: Cliente;
}) {
  const t = totalCotizacion(q);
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
              <p
                className="display text-[30px] leading-none"
                style={{ color: "#2f4fb3" }}
              >
                Il Mercato
              </p>
              <p className="mt-1.5 text-[12px] text-[#6b6e76]">
                Eventos en los restaurantes de Grupo Il Mercato, Saltillo,
                Coahuila
              </p>
            </>
          )}
        </div>
        <div className="text-right text-[12.5px]">
          <p className="font-mono text-[13px]">{q.folio}</p>
          <p className="mt-1 text-[#6b6e76]">
            Emitida el {fechaConAnio(q.historial[0]?.fecha ?? q.creada)}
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
            {serviciosDe(q.conceptos)
              .filter((x) => x !== "montaje")
              .map((x) => SERVICIOS[x].toLowerCase())
              .join(", ")}
          </p>
        </div>
      </section>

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
          {q.conceptos.map((c, i) => (
            <tr key={i} className="border-b border-[#efefeb]">
              <td className="py-3 pr-4">{c.concepto}</td>
              <td className="num py-3 text-right">{numero(c.cantidad)}</td>
              <td className="num py-3 text-right">{dinero(c.precio)}</td>
              <td className="num py-3 text-right">
                {dinero(c.cantidad * c.precio)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-5 flex justify-end">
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
          <div className="flex justify-between py-1 text-[#1f45a8]">
            <dt>
              Anticipo para apartar la fecha ({Math.round(q.anticipoPct * 100)}
              %)
            </dt>
            <dd className="num">{dinero(t.anticipo)}</dd>
          </div>
        </dl>
      </div>

      <footer className="mt-8 border-t border-[#e6e6e1] pt-4 text-[11.5px] leading-relaxed text-[#6b6e76]">
        <p>
          La fecha queda apartada al recibir el anticipo. El resto se liquida a
          más tardar {DIAS_SALDO} días antes del evento.
        </p>
        <p>
          Precios en pesos mexicanos. Documento de ejemplo generado por la demo
          de la plataforma Il Mercato con datos ficticios.
        </p>
      </footer>
    </article>
  );
}
