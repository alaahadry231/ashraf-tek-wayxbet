self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // تمرير الطلبات مباشرة للشبكة حتى تبقى المباريات والبكجات محدّثة دائماً
});
