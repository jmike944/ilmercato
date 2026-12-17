// Meta (Facebook e Instagram): la demo abre sin cuenta conectada. Al conectar,
// la plataforma lee los anuncios que la agencia ya hizo en Meta Ads Manager.

import { local } from "../formato";
import type { AnuncioMeta, EstadoMeta } from "./tipos";

export function metaInicial(): EstadoMeta {
  return { cuenta: null, publicos: [], anuncios: [] };
}

/** Lo que Meta deja elegir al conectar. Nombres de ejemplo. */
export const OPCIONES_META = {
  negocio: "Grupo Il Mercato",
  cuentasAnuncios: ["Il Mercato Gentiloni (MXN)", "Silveri Catering (MXN)"],
  paginas: ["Il Mercato Gentiloni", "Silveri Catering"],
  instagram: ["@ilmercatogentiloni", "@silvericatering"],
  agencia: "Agencia de marketing",
};

/** Gente de Saltillo y alrededores a la que Meta le puede mostrar anuncios */
export const POTENCIAL_SALTILLO = 420_000;

/** Anuncios que ya existían en la cuenta de Meta antes de conectarla */
export function anunciosDeLaCuenta(): AnuncioMeta[] {
  return [
    {
      id: "ad-navidad-2026",
      nombre: "Cena de Navidad y Año Nuevo",
      uso: "nuevos",
      publico:
        "Personas de 25 a 60 años en Saltillo, Ramos Arizpe y Arteaga a las que les gusta salir a cenar",
      personas: 186_000,
      objetivo: "reservaciones",
      presupuestoDiario: 400,
      inicio: local(2026, 11, 1, 0, 0),
      fin: local(2026, 11, 31, 0, 0),
      texto:
        "Este 24 y 31 cena con los tuyos en Il Mercato. Menú de temporada y mesa lista para brindar.",
      titulo: "Reserva tu mesa para Navidad",
      imagen: "mesa",
      publicado: local(2026, 10, 28, 11, 20),
      origen: "ads-manager",
    },
    {
      id: "ad-posadas-2026",
      nombre: "Posadas 2026 con Silveri",
      uso: "nuevos",
      publico:
        "Personas de 28 a 55 años en Saltillo y Ramos Arizpe interesadas en organizar eventos",
      personas: 64_000,
      objetivo: "mensajes",
      presupuestoDiario: 250,
      inicio: local(2026, 8, 15, 0, 0),
      fin: local(2026, 9, 31, 0, 0),
      texto:
        "¿Ya tienes lugar para la posada de tu equipo? Silveri lleva el banquete, la bebida y el servicio. Escríbenos y te cotizamos hoy.",
      titulo: "Cotiza tu posada por WhatsApp",
      imagen: "evento",
      publicado: local(2026, 8, 12, 10, 0),
      origen: "ads-manager",
    },
  ];
}
