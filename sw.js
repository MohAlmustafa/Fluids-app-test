/* Offline use. build.js writes sw.js from this file; VERSION changes with every change of the page. */
const PRE = 'dfnew-', CACHE = PRE + 'd3f169ab31cb', FONTS = PRE + 'font';
const CORE = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'], MORE = ['videos/lesson1.jpg', 'videos/lesson2.jpg', 'videos/lesson3.jpg', 'videos/lesson4.jpg', 'videos/lesson5.jpg', 'videos/lesson6.jpg', 'videos/lesson7.jpg', 'videos/lesson8.jpg', 'videos/lesson9.jpg', 'videos/lesson10.jpg', 'videos/lesson11.jpg', 'videos/lesson12.jpg', 'videos/lesson13.jpg', 'videos/lesson14.jpg', 'videos/lesson15.jpg', 'videos/lesson16.jpg', 'videos/lesson17.jpg', 'videos/nonaq.jpg', 'videos/nonaqtest.jpg', 'videos/brines.jpg'];
const FONT = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;700&display=swap';
const here = (f) => new URL(f, self.registration.scope).href;
/* 'reload': never take an old copy that the browser or the host still holds */
const get1 = async (c, f) => { const r = await fetch(new Request(here(f), { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(here(f), r); };
const missing = async (c, l) => { const o = []; for (const f of l) if (!(await c.match(here(f)))) o.push(f); return o; };
/* pictures and letters are wanted, but the app works without them */
const extra = async () => {
  const c = await caches.open(CACHE); await Promise.all((await missing(c, MORE)).map((f) => get1(c, f).catch(() => {})));
  try { const d = await caches.open(FONTS); if (!(await d.match(FONT))) { const r = await fetch(FONT); if (r.ok) { const t = await r.clone().text(); await Promise.all([...t.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(async (m) => { if (!(await d.match(m[1]))) { const q = await fetch(m[1]); if (q.ok) await d.put(m[1], q); } })); await d.put(FONT, r); } } } catch (e) { /* no letters: the device's own are used */ }
};
/* the whole page must be there before a new version takes over; if not, the old version stays */
self.addEventListener('install', (e) => { e.waitUntil((async () => { const c = await caches.open(CACHE); await Promise.all(CORE.map((f) => get1(c, f))); await self.skipWaiting(); })()); });
/* only this app's own old files are deleted, never those of another app at the same address */
self.addEventListener('activate', (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== CACHE && k !== FONTS) await caches.delete(k); await self.clients.claim(); })()); });
/* sent by the page at every start: put back what is missing (another app at this address may have cleared it) */
self.addEventListener('message', (e) => { if (e.data !== 'check') return; e.waitUntil((async () => { const c = await caches.open(CACHE); await Promise.all((await missing(c, CORE)).map((f) => get1(c, f).catch(() => {}))); await extra(); })()); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.pathname.endsWith('.mp4')) return; /* videos are streamed, never stored */
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') { e.respondWith((async () => (await (await caches.open(FONTS)).match(r.url)) || fetch(r))()); return; }
  if (!u.href.startsWith(self.registration.scope)) return;
  const key = u.pathname === new URL(self.registration.scope).pathname ? here('index.html') : u.origin + u.pathname;
  e.respondWith((async () => { const hit = await (await caches.open(CACHE)).match(key); if (hit) return hit; try { return await fetch(r); } catch (x) { return new Response('Offline, and this file is not stored yet. Open the app once with internet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); } })());
});
