"use client";

import { ClipboardList, Receipt } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PRESUPUESTO_ANUAL } from "@/lib/data/semilla";
import { dinero, dineroCorto, mesCorto, pct } from "@/lib/formato";
import {
  Cifra,
  IconoCaja,
  Nota,
  Panel,
  PanelHeader,
  Pill,
} from "@/components/kit";
import { EncabezadoPresupuestos } from "./comun";

/** Compras del año contra el presupuesto anual del grupo. */
export function AnualVista() {
  const datos = PRESUPUESTO_ANUAL.plan.map((p, m) => ({
    mes: mesCorto(m),
    plan: p,
    real: PRESUPUESTO_ANUAL.real[m],
  }));
  const plan = PRESUPUESTO_ANUAL.plan.reduce((a, b) => a + b, 0);
  const real = PRESUPUESTO_ANUAL.real.reduce((a, b) => a + b, 0);
  const meses = PRESUPUESTO_ANUAL.real.filter(
    (r, m) => r > PRESUPUESTO_ANUAL.plan[m],
  ).length;
  return (
    <div className="flex flex-col gap-5">
      <EncabezadoPresupuestos actual="/presupuestos/anual" />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel>
          <PanelHeader
            title="Compras del año contra presupuesto"
            count="2026, diciembre al día 17"
          />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Cifra>{dineroCorto(real)}</Cifra>
            <span className="text-[13.5px] text-muted-foreground">
              de {dineroCorto(plan)} presupuestados
            </span>
            <Pill tono={real / plan > 0.95 ? "revisar" : "ok"}>
              {pct(real / plan)} usado
            </Pill>
          </div>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={datos}
                margin={{ top: 12, right: 4, left: 4, bottom: 0 }}
                barGap={2}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="mes"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={76}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  tickFormatter={(v: number) => dineroCorto(v)}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)" }}
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12.5,
                  }}
                  formatter={(v, n) => [
                    dinero(Number(v)),
                    n === "plan" ? "Presupuesto" : "Real",
                  ]}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => (
                    <span className="text-[12.5px] text-muted-foreground">
                      {v === "plan" ? "Presupuesto" : "Real"}
                    </span>
                  )}
                />
                <Bar
                  dataKey="plan"
                  fill="var(--muted-foreground)"
                  fillOpacity={0.25}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="real"
                  fill="var(--foreground)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Lo que dice el año" />
          <ul className="mt-4 flex flex-col gap-2 text-[13px]">
            <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5">
              <IconoCaja>
                <ClipboardList />
              </IconoCaja>
              {meses} de 12 meses se pasaron del presupuesto
            </li>
            <li className="flex items-center gap-3 rounded-xl border bg-tile px-3 py-2.5">
              <IconoCaja>
                <Receipt />
              </IconoCaja>
              Para cerrar en plan, diciembre puede gastar{" "}
              {dineroCorto(plan - real)} más
            </li>
          </ul>
          <Nota className="mt-4">
            Cifras de ejemplo. Las reales salen de los pedidos al almacén y, si
            OneSoft lo permite, de sus compras.
          </Nota>
        </Panel>
      </div>
    </div>
  );
}
