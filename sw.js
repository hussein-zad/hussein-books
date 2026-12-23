/* كتب حسين أيمن محمد — service worker */
const V = 'hb-v4';
const SHELL = [
  "index.html",
  "style.css",
  "app.js",
  "manifest.json",
  "fonts/Amiri-Bold.ttf",
  "fonts/Amiri-Regular.ttf",
  "fonts/Tajawal-Bold.ttf",
  "fonts/Tajawal-Regular.ttf",
  "img/author.jpg",
  "img/cover-tammi.jpg",
  "img/cover-khawatir.jpg",
  "img/cover-talaq.jpg",
  "img/cover-abrar.jpg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png"
];
const PAGES = [
  "pages/tammi/p-01.jpg",
  "pages/tammi/p-02.jpg",
  "pages/tammi/p-03.jpg",
  "pages/tammi/p-04.jpg",
  "pages/tammi/p-05.jpg",
  "pages/tammi/p-06.jpg",
  "pages/tammi/p-07.jpg",
  "pages/tammi/p-08.jpg",
  "pages/tammi/p-09.jpg",
  "pages/tammi/p-10.jpg",
  "pages/tammi/p-11.jpg",
  "pages/tammi/p-12.jpg",
  "pages/tammi/p-13.jpg",
  "pages/tammi/p-14.jpg",
  "pages/tammi/p-15.jpg",
  "pages/tammi/p-16.jpg",
  "pages/tammi/p-17.jpg",
  "pages/tammi/p-18.jpg",
  "pages/tammi/p-19.jpg",
  "pages/tammi/p-20.jpg",
  "pages/tammi/p-21.jpg",
  "pages/tammi/p-22.jpg",
  "pages/tammi/p-23.jpg",
  "pages/tammi/p-24.jpg",
  "pages/tammi/p-25.jpg",
  "pages/tammi/p-26.jpg",
  "pages/tammi/p-27.jpg",
  "pages/tammi/p-28.jpg",
  "pages/tammi/p-29.jpg",
  "pages/tammi/p-30.jpg",
  "pages/tammi/p-31.jpg",
  "pages/tammi/p-32.jpg",
  "pages/tammi/p-33.jpg",
  "pages/tammi/p-34.jpg",
  "pages/tammi/p-35.jpg",
  "pages/tammi/p-36.jpg",
  "pages/tammi/p-37.jpg",
  "pages/tammi/p-38.jpg",
  "pages/tammi/p-39.jpg",
  "pages/tammi/p-40.jpg",
  "pages/tammi/p-41.jpg",
  "pages/tammi/p-42.jpg",
  "pages/khawatir/p-01.jpg",
  "pages/khawatir/p-02.jpg",
  "pages/khawatir/p-03.jpg",
  "pages/khawatir/p-04.jpg",
  "pages/khawatir/p-05.jpg",
  "pages/khawatir/p-06.jpg",
  "pages/khawatir/p-07.jpg",
  "pages/khawatir/p-08.jpg",
  "pages/khawatir/p-09.jpg",
  "pages/khawatir/p-10.jpg",
  "pages/khawatir/p-11.jpg",
  "pages/khawatir/p-12.jpg",
  "pages/khawatir/p-13.jpg",
  "pages/khawatir/p-14.jpg",
  "pages/khawatir/p-15.jpg",
  "pages/khawatir/p-16.jpg",
  "pages/khawatir/p-17.jpg",
  "pages/khawatir/p-18.jpg",
  "pages/khawatir/p-19.jpg",
  "pages/khawatir/p-20.jpg",
  "pages/khawatir/p-21.jpg",
  "pages/khawatir/p-22.jpg",
  "pages/khawatir/p-23.jpg",
  "pages/talaq/p-01.jpg",
  "pages/talaq/p-02.jpg",
  "pages/talaq/p-03.jpg",
  "pages/talaq/p-04.jpg",
  "pages/talaq/p-05.jpg",
  "pages/talaq/p-06.jpg",
  "pages/talaq/p-07.jpg",
  "pages/talaq/p-08.jpg",
  "pages/talaq/p-09.jpg",
  "pages/talaq/p-10.jpg",
  "pages/talaq/p-11.jpg",
  "pages/talaq/p-12.jpg",
  "pages/talaq/p-13.jpg",
  "pages/talaq/p-14.jpg"
];
const SHELL_CACHE = V + '-shell';
const PAGE_CACHE = V + '-pages';

const REPORT_KEY = '__hb_report';

async function cacheList(cache, list, failed) {
  for (let i = 0; i < list.length; i++) {
    const url = new URL(list[i], self.registration.scope).href;
    try {
      if (await cache.match(url)) continue;
      const r = await fetch(url, { cache: 'reload' });
      if (r && r.ok) await cache.put(url, r);
      else failed.push(list[i]);
    } catch (err) { failed.push(list[i]); }
  }
}

async function writeReport(failed) {
  const report = { failed: failed, pages: PAGES.length, at: Date.now() };
  try {
    const c = await caches.open(SHELL_CACHE);
    await c.put(new URL(REPORT_KEY, self.registration.scope).href,
      new Response(JSON.stringify(report), { headers: { 'Content-Type': 'application/json' } }));
  } catch (err) { /* ignore */ }
  if (failed.length) console.warn('[كتب] لم تُحفظ للاستخدام بدون إنترنت: ' + failed.length + ' ملف', failed);
  const cls = await self.clients.matchAll({ includeUncontrolled: true });
  cls.forEach(function (cl) { cl.postMessage({ type: 'hb-cache-report', report: report }); });
  return report;
}

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    const failed = [];
    const shell = await caches.open(SHELL_CACHE);
    await cacheList(shell, SHELL, failed);
    const pages = await caches.open(PAGE_CACHE);
    await cacheList(pages, PAGES, failed);
    await writeReport(failed);
    self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k.indexOf(V) !== 0; }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
    precachePages();
  })());
});

async function precachePages() {
  const c = await caches.open(PAGE_CACHE);
  const failed = [];
  await cacheList(c, PAGES, failed);
  if (failed.length) await writeReport(failed);
}

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith((async function () {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') {
        const c = await caches.open(PAGE_CACHE);
        c.put(req, res.clone());
      }
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const shell = await caches.match(new URL('index.html', self.registration.scope).href);
        if (shell) return shell;
      }
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
