// Service worker file that makes that application available offline. This is a simple implementation that caches the main pages and assets of the application.

const VERSION = "mukto-v1";
const PAGES = ["/", "/history", "/settings"];

self.addEventListener("install", (ev) => {
  ev.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(PAGES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const save = (req, res) => {
  if (res.ok) {
    const copy = res.clone();
    caches.open(VERSION).then((c) => c.put(req, copy));
  }
  return res;
};

self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Page loads: network first (fresh deploys), cached copy when offline
  if (req.mode === "navigate") {
    ev.respondWith(
      fetch(req)
        .then((res) => save(req, res))
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/")))
    );
    return;
  }

  // JS, CSS, fonts, icons: cache first
  ev.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => save(req, res))));
});