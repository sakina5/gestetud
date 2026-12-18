// sw.js – service worker de GestÉtu
const VERSION = "v6"; // à changer à chaque modification de la coquille
const CACHE = `gestetu-${VERSION}`;
const COQUILLE = [
  "./",
  "index.html",
  "css/style.css",
  "js/app.js",
  "js/etudiants.js",
  "js/stockage.js",
  "donnees.json",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "js/db.js",
  "hors-ligne.html",
  "js/db.js",
  "js/config.js",
  "js/sync.js",
  "js/natif.js",
  "js/routeur.js",
];
self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(COQUILLE)));
});
self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches
      .keys()
      .then((cles) =>
        Promise.all(
          cles
            .filter((cle) => cle.startsWith("gestetu-") && cle !== CACHE)
            .map((cle) => caches.delete(cle)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (ev) => {
  if (ev.request.method !== "GET") return;
  ev.respondWith(
    caches.match(ev.request).then((rep) => rep ?? fetch(ev.request)),
  );
});
self.addEventListener("message", (ev) => {
  if (ev.data === "activer") self.skipWaiting();
});

// Fichiers de la coquille : rapides et disponibles hors ligne
async function cacheDabord(req) {
  return (await caches.match(req)) ?? mettreEnCache(req, await fetch(req));
}
// Pages HTML : version la plus récente si possible, sinon le cache, sinon la page de secours
async function reseauDabord(req) {
  try {
    return await mettreEnCache(req, await fetch(req));
  } catch {
    return (
      (await caches.match(req, { ignoreSearch: true })) ??
      caches.match("hors-ligne.html")
    );
  }
}
// Images : réponse immédiate du cache, mise à jour en arrière-plan
async function perimeRevalide(req) {
  const enCache = await caches.match(req);
  const reseau = fetch(req)
    .then((rep) => mettreEnCache(req, rep))
    .catch(() => enCache);
  return enCache ?? reseau;
}
