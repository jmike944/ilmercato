"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, Minus, Plus, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemo } from "@/lib/store";
import { UNIDAD, nombreUnidad, type UnidadId } from "@/lib/data/grupo";
import {
  CATEGORIAS,
  PRODUCTO,
  PRODUCTOS,
  sugerencias,
  type Producto,
  type Sugerencia,
} from "@/lib/data/almacen";
import { diaCorto, dinero, pct, plural } from "@/lib/formato";
import { gastoPeriodo, PERIODOS } from "@/lib/selectores";
import { Panel, PanelHeader, Pildoras, Recomendacion } from "@/components/kit";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { BarraPresupuesto } from "./comun";

const campo =
  "h-10 w-full rounded-xl border bg-card px-3 text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20";

/** Pedido al almacén: productos del almacén, cantidad sugerida y el saldo en vivo. */
export function NuevoPedidoVista({
  unidadInicial,
}: {
  unidadInicial?: string;
}) {
  const router = useRouter();
  const { estado, crearRequisicion } = useDemo();
  const conPresupuesto = estado.presupuestos.map((p) => p.unidad);
  const [unidad, setUnidad] = useState<UnidadId>(
    unidadInicial && conPresupuesto.includes(unidadInicial as UnidadId)
      ? (unidadInicial as UnidadId)
      : conPresupuesto[0],
  );
  const [cantidades, setCantidades] = useState<Record<string, number>>({});
  const [vista, setVista] = useState<"siempre" | "todo">("siempre");
  const [busca, setBusca] = useState("");

  const { eventos, invitados, lista } = useMemo(
    () => sugerencias(unidad, estado.cotizaciones),
    [unidad, estado.cotizaciones],
  );
  const porProducto = new Map(lista.map((s) => [s.producto.id, s]));
  const g = gastoPeriodo(estado).find((x) => x.unidad === unidad)!;
  const per = PERIODOS[g.periodo];
  const elegidos = Object.entries(cantidades)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => ({ producto: PRODUCTO[id], cantidad: n }));
  const total = elegidos.reduce(
    (s, x) => s + x.cantidad * x.producto.precio,
    0,
  );
  const despues = g.gastado + total;
  const pasa = despues > g.monto;
  const responsable = estado.responsables.find((r) => r.unidad === unidad);

  const poner = (id: string, n: number) =>
    setCantidades((c) => ({ ...c, [id]: Math.max(0, Math.round(n)) }));

  const texto = busca.trim().toLowerCase();
  const catalogo = PRODUCTOS.filter(
    (x) => !texto || x.nombre.toLowerCase().includes(texto),
  );

  const enviar = () => {
    const q = crearRequisicion({
      unidad,
      responsable: responsable
        ? `${responsable.nombre}, ${responsable.puesto.toLowerCase()}`
        : "Gerente en turno",
      articulos: elegidos.map(({ producto, cantidad }) => ({
        productoId: producto.id,
        nombre: producto.nombre,
        cantidad,
        medida: producto.medida,
        precio: producto.precio,
      })),
    });
    if (q.estado === "excede")
      toast.warning(`${q.folio} quedó por autorizar`, {
        description: "No cabe en lo que le queda; el almacén decide.",
      });
    else
      toast.success(`${q.folio} enviado al almacén`, {
        description: "Cabe en el presupuesto: lo surten sin preguntar.",
      });
    router.push(`/presupuestos/pedidos/${q.id}`);
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        migas={[
          { nombre: "Operación" },
          { nombre: "Presupuestos", href: "/presupuestos" },
          { nombre: "Pedidos", href: "/presupuestos/pedidos" },
          { nombre: "Nuevo" },
        ]}
        volver={
          unidadInicial ? `/presupuestos/${unidadInicial}` : "/presupuestos"
        }
        titulo="Pedido al almacén"
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel>
          <PanelHeader
            title="Productos del almacén"
            right={
              <Pildoras
                etiqueta="Qué productos ver"
                valor={vista}
                onChange={setVista}
                opciones={[
                  {
                    id: "siempre",
                    nombre: "Lo de siempre",
                    cuenta: lista.length,
                  },
                  {
                    id: "todo",
                    nombre: "Todo el almacén",
                    cuenta: PRODUCTOS.length,
                  },
                ]}
              />
            }
          />

          {eventos.length > 0 && (
            <Recomendacion icono={<CalendarDays />} className="mt-4">
              {nombreUnidad(unidad)} tiene{" "}
              {plural(eventos.length, "evento", "eventos")} en los próximos 7
              días, {invitados} invitados en total
              {eventos.length === 1
                ? ` (${eventos[0].titulo}, ${diaCorto(eventos[0].fechaEvento)})`
                : ""}
              . Las cantidades sugeridas ya los toman en cuenta.
            </Recomendacion>
          )}

          {vista === "siempre" ? (
            <>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-muted-foreground">
                  Lo que {nombreUnidad(unidad)} suele pedir, con la cantidad que
                  le sugerimos.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCantidades((c) => ({
                      ...c,
                      ...Object.fromEntries(
                        lista.map((s) => [s.producto.id, s.sugerido]),
                      ),
                    }))
                  }
                >
                  <Sparkles />
                  Pedir lo sugerido
                </Button>
              </div>
              <ul className="mt-3 flex flex-col divide-y rounded-xl border">
                {lista.map((s) => (
                  <Fila
                    key={s.producto.id}
                    producto={s.producto}
                    sugerencia={s}
                    cantidad={cantidades[s.producto.id] ?? 0}
                    onCambio={(n) => poner(s.producto.id, n)}
                  />
                ))}
              </ul>
            </>
          ) : (
            <>
              <label className="relative mt-4 block">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <span className="sr-only">Buscar producto</span>
                <input
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar producto"
                  className={cn(campo, "pl-9")}
                />
              </label>
              <div className="mt-4 flex flex-col gap-4">
                {CATEGORIAS.map((cat) => {
                  const de = catalogo.filter((x) => x.categoria === cat.id);
                  if (!de.length) return null;
                  return (
                    <section key={cat.id}>
                      <h3 className="mb-2 text-[13px] text-muted-foreground">
                        {cat.nombre}
                      </h3>
                      <ul className="flex flex-col divide-y rounded-xl border">
                        {de.map((x) => (
                          <Fila
                            key={x.id}
                            producto={x}
                            sugerencia={porProducto.get(x.id)}
                            cantidad={cantidades[x.id] ?? 0}
                            onCambio={(n) => poner(x.id, n)}
                          />
                        ))}
                      </ul>
                    </section>
                  );
                })}
                {!catalogo.length && (
                  <p className="text-[13px] text-muted-foreground">
                    No hay ningún producto que se llame así en el almacén.
                  </p>
                )}
              </div>
            </>
          )}
        </Panel>

        <Panel className="xl:sticky xl:top-4">
          <label className="flex flex-col gap-1.5 text-[13px]">
            Restaurante
            <select
              value={unidad}
              onChange={(e) => {
                setUnidad(e.target.value as UnidadId);
                setCantidades({});
              }}
              className={campo}
            >
              {conPresupuesto.map((u) => (
                <option key={u} value={u}>
                  {nombreUnidad(u)}
                </option>
              ))}
            </select>
          </label>

          <h2 className="mt-5 text-[15px]">Tu pedido</h2>
          {elegidos.length ? (
            <ul className="mt-2 flex flex-col gap-1.5 text-[13px]">
              {elegidos.map(({ producto, cantidad }) => (
                <li key={producto.id} className="flex justify-between gap-3">
                  <span className="text-muted-foreground">
                    {producto.nombre}, {cantidad} {producto.medida}
                  </span>
                  <span className="num">
                    {dinero(cantidad * producto.precio)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-muted-foreground">
              Todavía no agregas productos.
            </p>
          )}
          <div className="mt-3 flex items-baseline justify-between border-t pt-3">
            <span className="text-[13px] text-muted-foreground">Total</span>
            <span className="display num text-[26px]">{dinero(total)}</span>
          </div>

          <div className="mt-4 rounded-xl border bg-tile p-3.5">
            <p className="text-[13px]">
              Presupuesto {per.adjetivo} de {nombreUnidad(unidad)}
              {UNIDAD[unidad].propiedad === "operada" ? ", operado" : ""}
            </p>
            <BarraPresupuesto g={g} extra={total} className="mt-3" />
            <p
              className={cn(
                "mt-2.5 text-[12.5px] leading-snug",
                pasa ? "text-chile" : "text-muted-foreground",
              )}
            >
              {pasa
                ? `Con este pedido se pasa por ${dinero(despues - g.monto)}. Llega al almacén como «Por autorizar»; o quita productos para que quepa.`
                : total > 0
                  ? `Con este pedido lleva ${pct(despues / g.monto)} y le quedan ${dinero(g.monto - despues)} para ${plural(g.faltan, "día", "días")}.`
                  : `Lleva ${pct(g.uso)} y le quedan ${dinero(g.restante)} para ${plural(g.faltan, "día", "días")}.`}
            </p>
          </div>

          <Button
            variant={pasa ? "outline" : "talavera"}
            className="mt-4 w-full"
            disabled={total === 0}
            onClick={enviar}
          >
            {pasa ? "Enviar para autorizar" : "Enviar al almacén"}
          </Button>
        </Panel>
      </div>
    </div>
  );
}

function Fila({
  producto,
  sugerencia,
  cantidad,
  onCambio,
}: {
  producto: Producto;
  sugerencia?: Sugerencia;
  cantidad: number;
  onCambio: (n: number) => void;
}) {
  const falta = cantidad > producto.existencia;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3.5 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[14px]">{producto.nombre}</p>
        <p className="text-[12px] text-muted-foreground">
          {dinero(producto.precio)} por {producto.medida.replace(/s$/, "")}, hay{" "}
          {producto.existencia} en almacén
        </p>
        {sugerencia && (
          <p className="text-[12px] text-muted-foreground">
            Suele pedir {sugerencia.habitual}
            {sugerencia.sugerido !== sugerencia.habitual && (
              <span className="text-talavera">
                , sugerido {sugerencia.sugerido} por los eventos
              </span>
            )}
          </p>
        )}
        {falta && (
          <p className="text-[12px] text-chile">
            Solo hay {producto.existencia} {producto.medida}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={`Quitar ${producto.nombre}`}
          onClick={() => onCambio(cantidad - 1)}
          disabled={cantidad === 0}
        >
          <Minus />
        </Button>
        <input
          type="number"
          min={0}
          inputMode="numeric"
          aria-label={`Cantidad de ${producto.nombre} en ${producto.medida}`}
          value={cantidad || ""}
          placeholder="0"
          onChange={(e) => onCambio(Number(e.target.value))}
          className="num h-8 w-16 rounded-lg border bg-card px-2 text-center text-[14px] outline-none focus-visible:border-talavera focus-visible:ring-3 focus-visible:ring-talavera/20"
        />
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={`Agregar ${producto.nombre}`}
          onClick={() =>
            onCambio(
              cantidad + (sugerencia && !cantidad ? sugerencia.sugerido : 1),
            )
          }
        >
          <Plus />
        </Button>
        <span className="w-16 text-[12px] text-muted-foreground">
          {producto.medida}
        </span>
      </div>
    </li>
  );
}
