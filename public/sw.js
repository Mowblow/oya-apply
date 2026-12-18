// Minimal service worker: makes the app installable. Network-only, no caching yet,
// so users never see stale data. Offline support can be added later.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
