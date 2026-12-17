// Fechas y montos formateados a mano para que servidor y navegador den
// exactamente el mismo texto (Saltillo: UTC-6 todo el año).

/** "Hoy" de la demo. Cambia esta fecha si la demo se presenta otro día. */
export const AHORA = Date.parse("2026-12-17T14:05:00-06:00");

const OFFSET_MS = -6 * 3600_000;
const DIA_MS = 86_400_000;

const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];
const MESES_LARGOS = [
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
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const DIAS_LARGOS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

export function partes(ms: number) {
  const d = new Date(ms + OFFSET_MS);
  return {
    anio: d.getUTCFullYear(),
    mes: d.getUTCMonth(),
    dia: d.getUTCDate(),
    semana: d.getUTCDay(),
    hora: d.getUTCHours(),
    minuto: d.getUTCMinutes(),
  };
}

/** Milisegundos de una fecha/hora local de Saltillo. */
export function local(
  anio: number,
  mes: number,
  dia: number,
  hora = 12,
  minuto = 0,
) {
  return Date.UTC(anio, mes, dia, hora, minuto) - OFFSET_MS;
}

export const dias = (n: number, desde = AHORA) => desde + n * DIA_MS;
export const minutos = (n: number, desde = AHORA) => desde + n * 60_000;

export function inicioDelDia(ms: number) {
  const p = partes(ms);
  return local(p.anio, p.mes, p.dia, 0, 0);
}

export function diasEntre(a: number, b: number) {
  return Math.round((inicioDelDia(b) - inicioDelDia(a)) / DIA_MS);
}

/** "12 oct" */
export function fechaCorta(ms: number) {
  const p = partes(ms);
  return `${p.dia} ${MESES[p.mes]}`;
}

/** "12 oct 2025" */
export function fechaConAnio(ms: number) {
  const p = partes(ms);
  return `${p.dia} ${MESES[p.mes]} ${p.anio}`;
}

/** "lun 14 dic" */
export function diaCorto(ms: number) {
  const p = partes(ms);
  return `${DIAS[p.semana]} ${p.dia} ${MESES[p.mes]}`;
}

/** "lunes 14 de diciembre de 2026" */
export function fechaLarga(ms: number) {
  const p = partes(ms);
  return `${DIAS_LARGOS[p.semana]} ${p.dia} de ${MESES_LARGOS[p.mes]} de ${p.anio}`;
}

/** "Jueves 17 de diciembre", para encabezar el día */
export function diaLargo(ms: number) {
  const p = partes(ms);
  const dia = DIAS_LARGOS[p.semana];
  return `${dia[0].toUpperCase()}${dia.slice(1)} ${p.dia} de ${MESES_LARGOS[p.mes]}`;
}

export const mesCorto = (mes: number) => MESES[mes];
export const mesLargo = (mes: number) => MESES_LARGOS[mes];

/** "14:05" */
export function hora(ms: number) {
  const p = partes(ms);
  return `${String(p.hora).padStart(2, "0")}:${String(p.minuto).padStart(2, "0")}`;
}

/** "hoy", "ayer", "hace 3 días", "hace 2 meses" */
export function hace(ms: number, ahora = AHORA) {
  const d = diasEntre(ms, ahora);
  if (d <= 0) return "hoy";
  if (d === 1) return "ayer";
  if (d < 30) return `hace ${d} días`;
  const m = Math.round(d / 30);
  if (m < 12) return m === 1 ? "hace un mes" : `hace ${m} meses`;
  const a = Math.round(d / 365);
  return a === 1 ? "hace un año" : `hace ${a} años`;
}

/** "en 4 días", "mañana", "hoy" */
export function faltan(ms: number, ahora = AHORA) {
  const d = diasEntre(ahora, ms);
  if (d <= 0) return "hoy";
  if (d === 1) return "mañana";
  return `en ${d} días`;
}

export function minutosDesde(ms: number, ahora = AHORA) {
  return Math.max(0, Math.round((ahora - ms) / 60_000));
}

function agrupar(n: number) {
  const s = Math.round(Math.abs(n)).toString();
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** "$12,480" */
export function dinero(n: number) {
  return `${n < 0 ? "-" : ""}$${agrupar(n)}`;
}

/** "$2.18 M", "$486 mil" */
export function dineroCorto(n: number) {
  const a = Math.abs(n);
  if (a >= 1_000_000)
    return `$${(n / 1_000_000).toFixed(a >= 10_000_000 ? 1 : 2)} M`;
  if (a >= 10_000) return `$${Math.round(n / 1000)} mil`;
  return dinero(n);
}

export function numero(n: number) {
  return agrupar(n);
}

export function pct(n: number, decimales = 0) {
  return `${(n * 100).toFixed(decimales)}%`;
}

/** "844 555 0142" a partir de dígitos */
export function telefono(digitos: string) {
  const d = digitos.replace(/\D/g, "");
  // La hostess puede dar de alta a alguien solo con su nombre.
  if (!d) return "Sin teléfono";
  if (d.length !== 10) return digitos;
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
}

/** "844 ••• 01 42" */
export function telefonoOculto(digitos: string) {
  const d = digitos.replace(/\D/g, "");
  if (!d) return "Sin teléfono";
  if (d.length !== 10) return digitos;
  return `${d.slice(0, 3)} ••• ${d.slice(6, 8)} ${d.slice(8)}`;
}

export function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function plural(n: number, uno: string, varios: string) {
  return `${numero(n)} ${n === 1 ? uno : varios}`;
}
