/* 세종월드교회: 한 번 열어 두면 인터넷이 없어도 화면이 뜹니다. 내 기록은 IndexedDB에 있어 여기서 다루지 않습니다. */
const CACHE = 'sejongworld-v10';
const SHELL = ['./', './manifest.webmanifest', './icons/icon-32.png', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const CDN = 'https://cdn.jsdelivr.net/';
const LIBS = [
  CDN + 'npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  CDN + 'npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js',
  CDN + 'npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css',
  CDN + 'npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff2?dd67030699838ea613ee6dbda90effa6',
  CDN + 'gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css',
  CDN + 'gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.woff2',
  CDN + 'gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2'
];
const FEEDS = ['/recite/verses.json', '/captions/index.json'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
  await Promise.allSettled(LIBS.map(u => c.add(u)));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sejongworld-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

/* 새 내용을 먼저 받고, 안 되면 저장해 둔 것을 씁니다 */
async function fresh(req, key, ms) {
  const c = await caches.open(CACHE);
  const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
  net.catch(() => {});
  const slow = new Promise((_, no) => setTimeout(no, ms, new Error('slow')));
  try { return await Promise.race([net, slow]); }
  catch { return (await c.match(key)) || net; }
}
/* 버전이 고정된 파일은 저장해 둔 것을 먼저 씁니다 */
async function stored(req) {
  const c = await caches.open(CACHE), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req, r.clone());
  return r;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  /* 지난 주보를 찾는 질문: 한 번 본 답은 인터넷이 없어도 다시 보여 줍니다 */
  if (req.method === 'POST' && /^https:\/\/firestore\.googleapis\.com\/.*\/documents:run(Aggregation)?Query\?/.test(req.url) && !req.headers.has('authorization')) { const q = req.clone().text(); e.respondWith(q.then(t => fresh(req, `${req.url}&q=${encodeURIComponent(t)}`, 6000))); return; }
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url), here = new URL(self.registration.scope);
  if (req.mode === 'navigate') { if (u.pathname === here.pathname || u.pathname === here.pathname + 'index.html') e.respondWith(fresh(req, './', 4000)); return; }
  if (u.pathname.startsWith(here.pathname + 'admin/')) return; /* 관리자 화면은 저장하지 않습니다 */
  if (u.hostname === 'firestore.googleapis.com') { if (u.pathname.includes('/documents/') && !req.headers.has('authorization')) e.respondWith(u.pathname.includes('/pages/') ? stored(req) : fresh(req, req.url, 6000)); return; }
  if (FEEDS.some(f => u.pathname.endsWith(f))) { e.respondWith(fresh(req, req.url, 6000)); return; }
  if (u.origin === here.origin && u.pathname.startsWith(here.pathname)) { e.respondWith(fresh(req, req.url, 4000)); return; }
  if (u.href.startsWith(CDN) || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') e.respondWith(stored(req));
});
