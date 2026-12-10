const CACHE_NAME = "mueller-v2";
const PRECACHE = [
  "./",
  "index.html",
  "evaluate.html",
  "manifest.webmanifest",
  "ui/app.css",
  "ui/app.js",
  "ui/classes.js",
  "ui/logo.svg",
  "ui/can.webp",
  "ui/fonts/archivoblack.woff2",
  "ui/fonts/dmsans.woff2",
  "vendor/tf.min.js",
  "vendor/teachablemachine-image.min.js",
  "vendor/ort.min.js",
  "models/a/model.json",
  "models/a/metadata.json",
  "models/a/model.weights.bin",
  "models/b/model.onnx",
  "data/test/index.json"
];

const IMMUTABLE_PREFIXES = ["/models/", "/vendor/", "/ui/fonts/", "/data/test/"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isImmutable = IMMUTABLE_PREFIXES.some(p => url.pathname.includes(p)) && !url.pathname.endsWith("/index.json");

  if (isImmutable) {
    event.respondWith(
      caches.match(req).then(cached => cached || fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(err => caches.match(req).then(cached => cached || (req.mode === "navigate" ? caches.match("index.html") : Promise.reject(err))))
  );
});
