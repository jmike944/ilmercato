// Service worker de la demo de Il Mercato.
// Guarda lo que ya se abrió para que la app arranque sin red.
// Los datos de la demo viven en el navegador (localStorage), así que no hay nada más que sincronizar.

const VERSION = "il-mercato-v2";
const PAGINAS = `${VERSION}-paginas`;
const ESTATICOS = `${VERSION}-estaticos`;

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(PAGINAS)
      .then((cache) => cache.addAll(["/", "/grupo", "/hoy"]))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(
          claves
            .filter((c) => !c.startsWith(VERSION))
            .map((c) => caches.delete(c)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pedidos internos de navegación de Next: siempre a la red.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  // Archivos con huella en el nombre: no cambian nunca.
  if (url.pathname.startsWith("/_next/static/")) {
    evento.respondWith(primeroCache(request));
    return;
  }

  // Páginas: primero la red; sin red, la última copia guardada.
  if (request.mode === "navigate") {
    evento.respondWith(primeroRed(request));
    return;
  }

  // Íconos, manifiesto y demás: la copia guardada y se actualiza detrás.
  if (/\.(png|svg|ico|webmanifest|woff2?)$/.test(url.pathname)) {
    evento.respondWith(guardadoYActualiza(request));
  }
});

async function primeroCache(request) {
  const cache = await caches.open(ESTATICOS);
  const guardado = await cache.match(request);
  if (guardado) return guardado;
  const respuesta = await fetch(request);
  if (respuesta.ok) cache.put(request, respuesta.clone());
  return respuesta;
}

async function primeroRed(request) {
  const cache = await caches.open(PAGINAS);
  try {
    const respuesta = await fetch(request);
    if (respuesta.ok) cache.put(request, respuesta.clone());
    return respuesta;
  } catch {
    return (
      (await cache.match(request)) ??
      (await cache.match("/hoy")) ??
      new Response("Sin conexión. Abre la app de nuevo cuando tengas red.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  }
}

async function guardadoYActualiza(request) {
  const cache = await caches.open(ESTATICOS);
  const guardado = await cache.match(request);
  const red = fetch(request)
    .then((respuesta) => {
      if (respuesta.ok) cache.put(request, respuesta.clone());
      return respuesta;
    })
    .catch(() => guardado);
  return guardado ?? red;
}
