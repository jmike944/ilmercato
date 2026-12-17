import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Il Mercato",
    short_name: "Il Mercato",
    description:
      "Clientes, cotizaciones y eventos del grupo Il Mercato. Demo con datos ficticios.",
    lang: "es-MX",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // Igual que el fondo de la app en el celular, para que el arranque no parpadee.
    background_color: "#f3f3f0",
    theme_color: "#f3f3f0",
    categories: ["business", "productivity"],
    icons: [
      { src: "/iconos/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/iconos/icono-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Resumen del grupo", url: "/grupo" },
      { name: "Clientes de hoy", url: "/hoy" },
      { name: "Clientes", url: "/clientes" },
      { name: "Cotizaciones", url: "/cotizaciones" },
    ],
  };
}
