/* Service Worker — Quản lý cưới (mẫu CCM, vòng 59).
   Trang chính và file code (JS/CSS) ưu tiên mạng, các file còn lại cache-first.
   Không cache dữ liệu IndexedDB (dữ liệu ở trên máy, không qua mạng). */
const CACHE = 'quan-ly-cuoi-v7';
const ASSETS = [
  './', './index.html', './style.css', './app.js', './db.js',
  './version.json',
  './manifest.json', './vendor/html2canvas.min.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Trang chính: có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã lưu.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }
  // version.json: luôn hỏi mạng trước để trang đang chạy biết có bản mới không;
  // chỉ dùng bản đã lưu khi mất mạng.
  const url = new URL(e.request.url);
  if (url.pathname.endsWith('/version.json')) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }
  // File code (JS/CSS): ưu tiên mạng để trang và code luôn cùng bản, tránh lệch bản gây nút bấm không được.
  // Mất mạng thì dùng bản đã lưu.
  if (url.pathname.endsWith('.js') || url.pathname.endsWith('.css')) {
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }
  // File tĩnh khác: dùng cache trước cho nhanh, chưa có thì tải mạng và lưu lại.
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => cached || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }))
  );
});
