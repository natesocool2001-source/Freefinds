const CACHE = "freefinds-v24";

const ASSETS = [
  "./",
  "./index.html",
  "./deal-calculator.html",
  "./refrigerator-cost.html",
  "./calculator.js",
  "./shoe-math.js",
  "./shoe-picks.js",
  "./shoe-deals-us.html",
  "./shoe-deals-canada.html",
  "./earn-rewards-without-spending.html",
  "./faq.html",
  "./rewards-apps.html",
  "./cash-back-apps.html",
  "./coupon-savings.html",
  "./about.html",
  "./privacy.html",
  "./contact.html",
  "./offer-safety.html",
  "./partners.html",
  "./choose-rewards-app.html",
  "./disclosure.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(path => new Request(new URL(path, self.location.href), {cache: "reload"}))))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then(keys =>
        Promise.all(
          keys
            .filter(key => /^freefinds-v[0-9]+$/.test(key) && key !== CACHE)
            .map(key => caches.delete(key))
        )
      )
    ])
  );
});

const localFiles = new Set(ASSETS.map(path => new URL(path, self.location.href).href));
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  if (!localFiles.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url.href);
    return cached || fetch(request);
  })());
});
