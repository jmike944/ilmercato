// Series mensuales ficticias para el tablero. En la plataforma real vendrían de
// OneSoft, nómina, cotizaciones y analítica web.

import { UNIDADES, type UnidadId } from "./grupo";

export type MetricaId =
  "ventas" | "ticket" | "regresaron" | "rotacion" | "eventos" | "web";

export interface Metrica {
  id: MetricaId;
  nombre: string;
  /** Cómo se lee dentro de la frase "Muéstrame …" */
  enFrase: string;
  formato: "dinero" | "pct" | "numero";
  agregacion: "suma" | "promedio";
  fuente: string;
  /** Menos es mejor (rotación) */
  invertida?: boolean;
  sin2025?: string;
  conPresupuesto?: boolean;
}

export const METRICAS: Metrica[] = [
  {
    id: "ventas",
    nombre: "Ventas",
    enFrase: "las ventas",
    formato: "dinero",
    agregacion: "suma",
    fuente: "OneSoft, archivo semanal",
    conPresupuesto: true,
  },
  {
    id: "ticket",
    nombre: "Ticket promedio por persona",
    enFrase: "el ticket promedio",
    formato: "dinero",
    agregacion: "promedio",
    fuente: "OneSoft, archivo semanal",
  },
  {
    id: "regresaron",
    nombre: "Clientes que regresaron",
    enFrase: "los clientes que regresaron",
    formato: "pct",
    agregacion: "promedio",
    fuente: "Plataforma, en vivo",
    sin2025:
      "En 2025 no se registraba quién regresaba, así que no hay contra qué comparar.",
  },
  {
    id: "rotacion",
    nombre: "Rotación de personal",
    enFrase: "la rotación de personal",
    formato: "pct",
    agregacion: "promedio",
    fuente: "Nómina, archivo mensual",
    invertida: true,
  },
  {
    id: "eventos",
    nombre: "Ingreso por eventos",
    enFrase: "el ingreso por eventos",
    formato: "dinero",
    agregacion: "suma",
    fuente: "Plataforma, cotizaciones",
  },
  {
    id: "web",
    nombre: "Visitas a los sitios",
    enFrase: "las visitas a los sitios",
    formato: "numero",
    agregacion: "suma",
    fuente: "Analítica web (etapa 3)",
  },
];

export const METRICA = Object.fromEntries(
  METRICAS.map((m) => [m.id, m]),
) as Record<MetricaId, Metrica>;

/** Meses con datos completos de 2026 (enero a noviembre). */
export const MESES_DATOS = 11;

const ESTACION = [
  0.86, 0.9, 0.95, 0.98, 1.08, 0.96, 0.94, 0.95, 0.97, 1.0, 1.05, 1.36,
];

const VENTA_BASE: Record<UnidadId, number> = {
  "terrazza-romana": 3_400_000,
  "il-giardino": 1_650_000,
  "il-conde": 1_900_000,
  "il-bacco": 1_250_000,
  "el-alamo": 1_300_000,
  "hugos-la-juerta": 1_150_000,
  "la-cantina": 980_000,
  cafeteria: 420_000,
  "terrazza-romana-centro": 1_200_000,
  "il-conde-centro": 860_000,
  "barrica-de-fuego": 1_050_000,
  silveri: 2_100_000,
};

const CRECIMIENTO: Record<UnidadId, number> = {
  "terrazza-romana": 0.07,
  "il-giardino": 0.04,
  "il-conde": 0.09,
  "il-bacco": -0.03,
  "el-alamo": 0.02,
  "hugos-la-juerta": 0.05,
  "la-cantina": 0.11,
  cafeteria: 0.06,
  "terrazza-romana-centro": 0.14,
  "il-conde-centro": 0.08,
  "barrica-de-fuego": 0.03,
  silveri: 0.12,
};

const TICKET: Record<UnidadId, number> = {
  "terrazza-romana": 690,
  "il-giardino": 540,
  "il-conde": 610,
  "il-bacco": 720,
  "el-alamo": 480,
  "hugos-la-juerta": 450,
  "la-cantina": 380,
  cafeteria: 190,
  "terrazza-romana-centro": 620,
  "il-conde-centro": 560,
  "barrica-de-fuego": 820,
  silveri: 0,
};

function ruido(semilla: number) {
  const x = Math.sin(semilla * 9301 + 49297) * 233280;
  return x - Math.floor(x); // 0..1, determinista
}

export interface Serie {
  /** 12 valores: enero a diciembre. null = sin dato. */
  y2025: (number | null)[];
  y2026: (number | null)[];
  plan2026?: (number | null)[];
}

function valor(
  m: MetricaId,
  u: UnidadId,
  anio: 2025 | 2026,
  mes: number,
): number | null {
  if (anio === 2026 && mes >= MESES_DATOS) return null;
  const idx = UNIDADES.findIndex((x) => x.id === u);
  const n = ruido(
    idx * 100 + mes * 7 + (anio === 2026 ? 3 : 0) + m.length * 13,
  );
  const crec = anio === 2026 ? 1 + CRECIMIENTO[u] : 1;
  const est = ESTACION[mes] * (u === "barrica-de-fuego" && mes === 7 ? 1.3 : 1);
  switch (m) {
    case "ventas":
      if (u === "silveri") return null;
      return (
        Math.round((VENTA_BASE[u] * est * crec * (0.96 + n * 0.08)) / 1000) *
        1000
      );
    case "ticket":
      if (u === "silveri") return null;
      return Math.round(
        TICKET[u] * (anio === 2026 ? 1.05 : 1) * (0.97 + n * 0.06),
      );
    case "regresaron":
      if (anio === 2025 || u === "silveri") return null;
      return (
        Math.round(
          (0.2 + mes * 0.012 + (CRECIMIENTO[u] + 0.03) * 0.6 + n * 0.04) * 1000,
        ) / 1000
      );
    case "rotacion":
      return (
        Math.round(
          ((anio === 2025 ? 0.078 : 0.064) +
            (n - 0.5) * 0.03 +
            (u === "la-cantina" ? 0.015 : 0)) *
            1000,
        ) / 1000
      );
    case "eventos": {
      const peso: Partial<Record<UnidadId, number>> = {
        silveri: 1,
        "terrazza-romana": 0.28,
        "il-conde": 0.12,
        "il-giardino": 0.16,
        "la-cantina": 0.08,
        "barrica-de-fuego": 0.1,
      };
      const p = peso[u];
      if (!p) return null;
      const temporada = [
        0.6, 0.7, 0.9, 1.1, 1.3, 1.1, 0.8, 0.8, 0.9, 1.0, 1.1, 1.6,
      ][mes];
      return (
        Math.round(
          (VENTA_BASE.silveri * p * temporada * crec * (0.9 + n * 0.2)) / 1000,
        ) * 1000
      );
    }
    case "web": {
      if (u === "silveri")
        return Math.round((anio === 2026 ? 4200 : 3100) * (0.85 + n * 0.3));
      return Math.round(
        (VENTA_BASE[u] / 900) *
          (anio === 2026 ? 1.18 : 1) *
          est *
          (0.85 + n * 0.3),
      );
    }
  }
}

export function serie(m: MetricaId, u: UnidadId): Serie {
  const meses = Array.from({ length: 12 }, (_, i) => i);
  const s: Serie = {
    y2025: meses.map((i) => valor(m, u, 2025, i)),
    y2026: meses.map((i) => valor(m, u, 2026, i)),
  };
  if (m === "ventas")
    s.plan2026 = s.y2025.map((v, i) =>
      v == null || i >= 12 ? null : Math.round((v * 1.08) / 1000) * 1000,
    );
  return s;
}

/** Combina varias unidades en una serie (suma o promedio, según la métrica). */
export function serieCombinada(m: MetricaId, unidades: UnidadId[]): Serie {
  const series = unidades.map((u) => serie(m, u));
  const combinar = (sel: (s: Serie) => (number | null)[] | undefined) =>
    Array.from({ length: 12 }, (_, i) => {
      const vals = series
        .map((s) => sel(s)?.[i])
        .filter((v): v is number => v != null);
      if (!vals.length) return null;
      const suma = vals.reduce((a, b) => a + b, 0);
      return METRICA[m].agregacion === "suma" ? suma : suma / vals.length;
    });
  return {
    y2025: combinar((s) => s.y2025),
    y2026: combinar((s) => s.y2026),
    plan2026: m === "ventas" ? combinar((s) => s.plan2026) : undefined,
  };
}

export function acumulado(
  valores: (number | null)[],
  m: MetricaId,
  hasta = MESES_DATOS,
) {
  const vals = valores.slice(0, hasta).filter((v): v is number => v != null);
  if (!vals.length) return null;
  const suma = vals.reduce((a, b) => a + b, 0);
  return METRICA[m].agregacion === "suma" ? suma : suma / vals.length;
}
