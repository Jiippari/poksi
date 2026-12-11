// Poksin service worker: asennettava sovellus ja sivu myös katveessa (viimeksi ladattu versio).
// Verkko ensin: uusi versio tulee käyttöön heti, kun yhteys on; välimuisti on vain varalla.
// Rajapinnan kutsut (script.google.com) eivät kulje tämän kautta – tiedot välimuistittaa sivu itse.
var VALIMUISTI = 'poksi-v1';
var TIEDOSTOT = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VALIMUISTI).then(function (c) { return c.addAll(TIEDOSTOT); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (avaimet) {
    return Promise.all(avaimet.filter(function (k) { return k !== VALIMUISTI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok) {
      var kopio = res.clone();
      caches.open(VALIMUISTI).then(function (c) { c.put(req, kopio); });
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (r) {
      if (r) return r;
      if (req.mode !== 'navigate') return Response.error();
      return caches.match('./').then(function (etusivu) { return etusivu || Response.error(); });
    });
  }));
});
