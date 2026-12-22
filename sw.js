var CACHE = "fenix-retomada-v1.4";
var ARQ = ["./", "index.html", "manifest.json", "Icon/Fenix_Icone_192.png", "Icon/Fenix_Icone_512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQ); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("fenix-retomada-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || (u.origin !== location.origin && !/www\.gstatic\.com\/firebasejs/.test(u.href))) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(CACHE).then(function (x) { x.put(e.request, c); }); } return r; })
    .catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("index.html"); }); }));
});
