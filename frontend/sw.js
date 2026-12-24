/* Quanta service worker — app shell only.
   Never caches API, Gemini, or Google auth traffic. */
var CACHE = "quanta-shell-v2";
var SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isNeverCache(url) {
  return url.hostname.indexOf("googleapis.com") !== -1 ||
    url.hostname.indexOf("google.com") !== -1 ||
    url.hostname.indexOf("gstatic.com") !== -1 ||
    url.hostname.indexOf("onrender.com") !== -1 ||
    url.pathname.indexOf("/api/") !== -1;
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return; /* POSTs (chat/deploy) go straight to network */
  var url = new URL(req.url);
  if (isNeverCache(url)) return; /* Gemini / Google auth / backend: network only */

  if (req.mode === "navigate") {
    /* Network-first for page loads so updates arrive; cache fallback offline. */
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
        return res;
      }).catch(function () {
        return caches.match("./index.html");
      })
    );
    return;
  }

  if (url.origin === self.location.origin) {
    /* Cache-first for the app shell (manifest, icons). */
    event.respondWith(
      caches.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
          return res;
        });
      })
    );
  }
  /* Cross-origin GETs (fonts etc.): default network behaviour. */
});
