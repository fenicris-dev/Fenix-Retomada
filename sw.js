var CACHE = "fenix-retomada-v1.7";
var ARQ = ["./", "index.html", "manifest.json", "Icon/Fenix_Icone_192.png", "Icon/Fenix_Icone_512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQ); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("fenix-retomada-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || (u.origin !== location.origin && !/www\.gstatic\.com\/firebasejs/.test(u.href))) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(CACHE).then(function (x) { x.put(e.request, c); }); } return r; })
    .catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("index.html"); }); }));
});

function kv(modo, fn) { return new Promise(function (ok, no) { var r = indexedDB.open("retomada-agenda", 1); r.onupgradeneeded = function () { r.result.createObjectStore("kv"); }; r.onerror = function () { no(r.error); };
  r.onsuccess = function () { var t = r.result.transaction("kv", modo), s = t.objectStore("kv"), q = fn(s); t.oncomplete = function () { r.result.close(); ok(q && q.result); }; t.onerror = function () { no(t.error); }; }; }); }
function verificar() {
  return kv("readonly", function (s) { return s.get("agenda"); }).then(function (ag) {
    return kv("readonly", function (s) { return s.get("mostrados"); }).then(function (m) {
      m = m || {}; var agora = Date.now(), jobs = [];
      (ag || []).forEach(function (a) {
        if (a.quando <= agora && agora - a.quando < 48 * 36e5 && !m[a.id]) { m[a.id] = agora; jobs.push(self.registration.showNotification(a.titulo, { body: a.corpo, tag: a.id, icon: "Icon/Fenix_Icone_192.png", badge: "Icon/Fenix_Icone_192.png" })); }
      });
      return Promise.all(jobs).then(function () { return kv("readwrite", function (s) { return s.put(m, "mostrados"); }); });
    });
  });
}
self.addEventListener("periodicsync", function (e) { if (e.tag === "retomada-lembretes") e.waitUntil(verificar().catch(function () {})); });
self.addEventListener("message", function (e) { if (e.data === "verificar") e.waitUntil(verificar().catch(function () {})); });
self.addEventListener("notificationclick", function (e) { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then(function (l) { return l.length ? l[0].focus() : self.clients.openWindow("./"); })); });
