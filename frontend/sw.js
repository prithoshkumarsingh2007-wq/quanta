/* Quanta service worker — app shell only.
   Never caches API, Gemini, or Google auth traffic.
   Update policy: new versions activate immediately (skipWaiting +
   clients.claim), old caches are deleted, and page/index.html requests
   are network-first so the installed app always picks up the latest
   version, falling back to cache only when offline. */
var CACHE = "quanta-shell-v5";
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
  /* Take over as soon as the new worker is installed. */
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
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

function isPageRequest(req, url) {
  if (req.mode === "navigate") return true;
  /* index.html fetched any other way (reload, TWA launch, prefetch)
     must also be network-first so updates are never masked by cache. */
  var path = url.pathname;
  return path === "/" || /\/index\.html$/.test(path);
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return; /* POSTs (chat/deploy) go straight to network */
  var url = new URL(req.url);
  if (isNeverCache(url)) return; /* Gemini / Google auth / backend: network only */

  if (url.origin === self.location.origin && isPageRequest(req, url)) {
    /* Network-first for the page; cache only as offline fallback. */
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
    /* Stale-while-revalidate for manifest/icons: instant from cache,
       refreshed in the background so changes land on next launch. */
    event.respondWith(
      caches.match(req).then(function (hit) {
        var network = fetch(req).then(function (res) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
          return res;
        }).catch(function () { return hit; });
        return hit || network;
      })
    );
  }
  /* Cross-origin GETs (fonts etc.): default network behaviour. */
});
