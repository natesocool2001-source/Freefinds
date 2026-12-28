const CACHE = "freefinds-v14";

const ASSETS = [
  "./",
  "./index.html",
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
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE)
            .map(key => caches.delete(key))
        )
      )
    ])
  );
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(response => {
      return response || fetch(event.request);
    })
  );
});