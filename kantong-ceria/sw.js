/* Service worker Kantong CERIA: menyimpan tampilan aplikasi (bukan data) supaya terbuka instan & bisa offline.
   Data selalu diambil langsung dari Apps Script. Hanya mengurus cache miliknya sendiri (kantong-ceria-*). */
var CACHE = 'kantong-ceria-v3';
var SHELL = ['./', './index.html', './offline.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('kantong-ceria-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Tampil dari cache dulu (instan), lalu perbarui di latar: versi baru aktif pada pembukaan berikutnya.
  var key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      var net = fetch(req).then(function (r) { if (r.ok) c.put(key, r.clone()); return r; })
        .catch(function () { return hit || c.match('./offline.html'); });
      return hit || net;
    });
  }));
});
