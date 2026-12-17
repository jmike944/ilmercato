// Plantillas de ejemplo para campañas por correo y por WhatsApp.
// Los enlaces y datos son ficticios; nada se envía.

import { dias } from "../formato";
import type { Plantilla } from "./tipos";

export function plantillasSemilla(): Plantilla[] {
  return [
    // ─── Correo ──────────────────────────────────────────────────────────────
    {
      id: "pl-c-extranamos",
      canal: "correo",
      nombre: "Te extrañamos",
      para: "comensales",
      actualizada: dias(-12),
      asunto: "{nombre}, te guardamos tu mesa",
      preencabezado: "Hace {tiempo} que no vienes a {restaurante}",
      marca: "grupo",
      titulo: "Hace {tiempo} que no te vemos",
      cuerpo:
        "Hola {nombre}, en {restaurante} seguimos con la mesa lista y el menú de temporada recién salido de la cocina.\n\nSi vienes esta semana, el postre va por nuestra cuenta. Solo menciona este correo al llegar.",
      boton: {
        texto: "Reservar mesa",
        enlace: "ilmercato.ejemplo.mx/reservar",
      },
      firma: "El equipo de {restaurante}",
    },
    {
      id: "pl-c-cumple",
      canal: "correo",
      nombre: "Cumpleaños",
      para: "comensales",
      actualizada: dias(-30),
      asunto: "Tu cumpleaños se celebra en {restaurante}",
      preencabezado: "El postre y el brindis van por nuestra cuenta",
      marca: "terrazza-romana",
      titulo: "Feliz cumpleaños, {nombre}",
      cuerpo:
        "Queremos celebrarte. Reserva para la semana de tu cumpleaños y te esperamos con postre y brindis de la casa para tu mesa.\n\nVálido presentando este correo, para mesas de hasta 8 personas.",
      boton: {
        texto: "Apartar mi mesa",
        enlace: "ilmercato.ejemplo.mx/reservar",
      },
      firma: "Con cariño, {restaurante}",
    },
    {
      id: "pl-c-temporada",
      canal: "correo",
      nombre: "Menú de temporada",
      para: "todos",
      actualizada: dias(-6),
      asunto: "Llegó el menú de invierno",
      preencabezado: "Platillos nuevos en todos los restaurantes del grupo",
      marca: "grupo",
      titulo: "Sabores de invierno",
      cuerpo:
        "Hola {nombre}, esta temporada la cocina preparó platillos para los días fríos: sopas, guisos de olla y postres calientes.\n\nLos encuentras en todos nuestros restaurantes hasta finales de febrero.",
      boton: { texto: "Ver el menú", enlace: "ilmercato.ejemplo.mx/menu" },
      firma: "Grupo Il Mercato",
    },
    {
      id: "pl-c-posada",
      canal: "correo",
      nombre: "Temporada de posadas",
      para: "empresas",
      actualizada: dias(-40),
      asunto: "La posada de {empresa}, otra vez con nosotros",
      preencabezado: "Quedan pocas fechas de diciembre",
      marca: "grupo",
      titulo: "¿Repetimos la posada?",
      cuerpo:
        "Hola {nombre}, el año pasado celebramos con {empresa} en {lugar} y nos encantaría repetirlo.\n\nTe apartamos fecha con menú, barra y montaje a la medida del equipo. Respóndenos este correo y te mandamos la cotización en un día.",
      boton: {
        texto: "Pedir cotización",
        enlace: "ilmercato.ejemplo.mx/eventos",
      },
      firma: "Eventos Il Mercato",
    },
    {
      id: "pl-c-siguiente",
      canal: "correo",
      nombre: "Siguiente evento",
      para: "eventos",
      actualizada: dias(-21),
      asunto: "¿Qué celebramos ahora, {nombre}?",
      preencabezado: "Bautizos, cumpleaños y aniversarios con Silveri",
      marca: "silveri",
      titulo: "Tu próxima celebración",
      cuerpo:
        "Hola {nombre}, nos dio mucho gusto ser parte de tu {evento}. Cuando quieras celebrar otra vez, ya conocemos tus gustos y armamos la propuesta en un día.\n\nCatering, bebidas, coctelería y postres, en tu casa o en nuestros espacios.",
      boton: {
        texto: "Cotizar mi evento",
        enlace: "ilmercato.ejemplo.mx/eventos",
      },
      firma: "Silveri, catering para eventos",
    },
    {
      id: "pl-c-gracias",
      canal: "correo",
      nombre: "Gracias por tu evento",
      para: "eventos",
      actualizada: dias(-55),
      asunto: "Gracias por celebrar con nosotros",
      preencabezado: "¿Nos cuentas cómo te fue?",
      marca: "grupo",
      titulo: "Gracias, {nombre}",
      cuerpo:
        "Fue un gusto atender tu {evento} en {lugar}. Si tienes un minuto, cuéntanos cómo te fue: tu opinión le ayuda a otras familias a decidirse.",
      boton: {
        texto: "Dejar una reseña",
        enlace: "ilmercato.ejemplo.mx/resena",
      },
      firma: "El equipo de eventos",
    },

    // ─── WhatsApp ────────────────────────────────────────────────────────────
    {
      id: "pl-w-regreso",
      canal: "whatsapp",
      nombre: "Regreso de comensal",
      para: "comensales",
      actualizada: dias(-15),
      categoria: "marketing",
      encabezado: "Te guardamos tu mesa",
      cuerpo:
        "Hola {nombre}, hace {tiempo} que no te vemos en {restaurante}. Si vienes esta semana, el postre va por nuestra cuenta. ¿Te apartamos mesa?",
      pie: "Responde BAJA para no recibir promociones",
      botones: [
        { tipo: "respuesta", texto: "Apartar mesa" },
        { tipo: "respuesta", texto: "Ahora no" },
      ],
      estado: "aprobada",
    },
    {
      id: "pl-w-cumple",
      canal: "whatsapp",
      nombre: "Cumpleaños",
      para: "comensales",
      actualizada: dias(-33),
      categoria: "marketing",
      cuerpo:
        "¡Hola {nombre}! Tu cumpleaños se acerca y en {restaurante} queremos celebrarte con postre y brindis de la casa. ¿Te apartamos mesa para ese día?",
      pie: "Responde BAJA para no recibir promociones",
      botones: [
        { tipo: "respuesta", texto: "Sí, apartar" },
        { tipo: "enlace", texto: "Ver el menú" },
      ],
      estado: "aprobada",
    },
    {
      id: "pl-w-posada",
      canal: "whatsapp",
      nombre: "Posada de empresa",
      para: "empresas",
      actualizada: dias(-42),
      categoria: "marketing",
      encabezado: "Posadas Il Mercato",
      cuerpo:
        "Hola {nombre}, ¿repetimos la posada de {empresa}? Todavía hay fechas en diciembre y te mandamos la cotización en un día.",
      pie: "Responde BAJA para no recibir promociones",
      botones: [
        { tipo: "respuesta", texto: "Quiero cotizar" },
        { tipo: "llamar", texto: "Llamar a eventos" },
      ],
      estado: "aprobada",
    },
    {
      id: "pl-w-saldo",
      canal: "whatsapp",
      nombre: "Recordatorio de saldo",
      para: "eventos",
      actualizada: dias(-70),
      categoria: "utilidad",
      cuerpo:
        "Hola {nombre}, te recordamos que el saldo de tu {evento} en {lugar} vence pronto. Si ya lo pagaste, ignora este mensaje.",
      botones: [{ tipo: "llamar", texto: "Llamar a eventos" }],
      estado: "aprobada",
    },
    {
      id: "pl-w-no-llego",
      canal: "whatsapp",
      nombre: "No llegó a su reservación",
      para: "comensales",
      actualizada: dias(-1),
      categoria: "marketing",
      cuerpo:
        "Hola {nombre}, te esperábamos en {restaurante} y no pudimos verte. ¿Te gustaría reprogramar tu mesa para otro día?",
      pie: "Responde BAJA para no recibir promociones",
      botones: [
        { tipo: "respuesta", texto: "Reprogramar" },
        { tipo: "respuesta", texto: "No, gracias" },
      ],
      estado: "revision",
    },
    {
      id: "pl-w-2x1",
      canal: "whatsapp",
      nombre: "Promoción 2x1",
      para: "todos",
      actualizada: dias(-4),
      categoria: "utilidad",
      cuerpo:
        "Hola {nombre}, ¡2x1 en toda la carta! Ven a {restaurante} y aprovecha.",
      botones: [],
      estado: "rechazada",
      motivoRechazo:
        "Meta la rechazó porque es una promoción registrada como utilidad. Cámbiala a marketing y di hasta cuándo es válida.",
    },
  ];
}
