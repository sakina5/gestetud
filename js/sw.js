// sw.js – service worker de GestÉtu
const VERSION = 'v1'; // à changer à chaque modification de la coquille
const CACHE = 'gestetu-${VERSION}';
const COQUILLE = ['./', 'index.html', "css/style.css", 'js/app.js', 'js/etudiants.js',
'js/stockage.js', 'donnees.json', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (ev) => {
ev.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(COQUILLE)));
});
self.addEventListener('activate', (ev) => {
ev.waitUntil(caches.keys()
.then((cles) => Promise.all(cles
.filter((cle) => cle.startsWith('gestetu-') && cle !== CACHE)
.map((cle) => caches.delete(cle))))
.then(() => self.clients.claim()));
});
self.addEventListener("fetch", (ev) => {
if (ev.request.method !== "GET") return;
ev.respondWith(caches.match(ev.request).then((rep) => rep ?? fetch(ev.request)));
});
self.addEventListener("message", (ev) => { if (ev.data === "activer") self.skipWaiting(); });