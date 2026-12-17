import type { DemoState } from "@/lib/data/tipos";
import type { Rol } from "@/lib/data/grupo";
import { nombreUnidad } from "@/lib/data/grupo";
import { ETAPAS_ABIERTAS } from "@/lib/data/catalogo";
import { esUrgente } from "@/components/cotizaciones/comun";
import { diasEnEtapa, gastoPeriodo, PERIODOS } from "@/lib/selectores";
import { atrasados } from "@/lib/eventos";
import { porAtender } from "@/lib/mantenimiento";
import { pct, plural } from "@/lib/formato";
import { NAV } from "@/components/shell/navegacion";

export interface Pendiente {
  clave: string;
  href: string;
  tono: "revisar" | "alerta" | "talavera";
  titulo: string;
  detalle: string;
}

/** Lo que espera a alguien fuera de Clientes de hoy, solo de las secciones de su rol. */
export function pendientesDeRol(estado: DemoState, rol: Rol): Pendiente[] {
  const puede = (href: string) =>
    NAV.find((n) => n.href === href)?.roles.includes(rol) ?? false;
  const lista: Pendiente[] = [];

  if (puede("/cotizaciones")) {
    const urgentes = estado.cotizaciones
      .filter((q) => ETAPAS_ABIERTAS.includes(q.etapa) && esUrgente(q))
      .sort((a, b) => diasEnEtapa(b) - diasEnEtapa(a));
    const sinRespuesta = urgentes.find((q) => q.etapa === "enviada");
    if (urgentes.length)
      lista.push({
        clave: "cotizaciones",
        href: "/cotizaciones",
        tono: "revisar",
        titulo: plural(
          urgentes.length,
          "cotización por seguir",
          "cotizaciones por seguir",
        ),
        detalle: sinRespuesta
          ? `${sinRespuesta.folio} lleva ${diasEnEtapa(sinRespuesta)} días sin respuesta`
          : `${urgentes[0].folio}, ${urgentes[0].titulo}`,
      });
  }

  if (puede("/eventos")) {
    const n = atrasados(estado);
    if (n)
      lista.push({
        clave: "eventos",
        href: "/eventos",
        tono: "alerta",
        titulo: plural(
          n,
          "evento con pendientes atrasados",
          "eventos con pendientes atrasados",
        ),
        detalle: "Hay tareas que ya debían estar listas",
      });
  }

  if (puede("/presupuestos")) {
    const porAutorizar = estado.requisiciones.filter(
      (q) => q.estado === "excede",
    ).length;
    const apretado = gastoPeriodo(estado)
      .filter((g) => g.uso >= 0.9)
      .sort((a, b) => b.uso - a.uso)[0];
    if (porAutorizar || apretado)
      lista.push({
        clave: "presupuestos",
        href: apretado ? `/presupuestos/${apretado.unidad}` : "/presupuestos",
        tono: "revisar",
        titulo: porAutorizar
          ? plural(
              porAutorizar,
              "compra por autorizar",
              "compras por autorizar",
            )
          : "Presupuesto casi agotado",
        detalle: apretado
          ? `${nombreUnidad(apretado.unidad)} lleva ${pct(apretado.uso)} de su presupuesto ${PERIODOS[apretado.periodo].adjetivo}`
          : "Pasan del presupuesto del periodo",
      });
  }

  if (puede("/mantenimiento")) {
    const n = porAtender(estado);
    if (n)
      lista.push({
        clave: "mantenimiento",
        href: "/mantenimiento",
        tono: "alerta",
        titulo: plural(
          n,
          "orden de mantenimiento por atender",
          "órdenes de mantenimiento por atender",
        ),
        detalle: "Nuevas o esperando autorización",
      });
  }

  return lista;
}
