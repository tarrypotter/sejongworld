/* 관리자 앱: 화면 파일만 저장합니다. 로그인과 주보 자료(Firebase)는 여기서 저장하지 않습니다. */
const CACHE = 'sejong-admin-v4';
const SHELL = ['./', './read.js', './manifest.webmanifest', './icons/icon-32.png', './icons/icon-192.png', './icons/apple-touch-icon.png', '../index.html'];
const FB = 'https://www.gstatic.com/firebasejs/', CDN = 'https://cdn.jsdelivr.net/';
const LIBS = [
  CDN + 'npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  CDN + 'npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css',
  CDN + 'npm/bootstrap-icons@1.11.3/font/fonts/bootstrap-icons.woff2?dd67030699838ea613ee6dbda90effa6',
  CDN + 'gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css',
  CDN + 'gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.woff2',
  CDN + 'gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2',
  FB + '12.6.0/firebase-app.js', FB + '12.6.0/firebase-auth.js', FB + '12.6.0/firebase-firestore-lite.js'
];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
  await Promise.allSettled(LIBS.map(u => c.add(u)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sejong-admin-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
/* 새 파일을 먼저 받고, 안 되면 저장해 둔 것을 씁니다 */
async function fresh(req, key) {
  const c = await caches.open(CACHE);
  const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
  net.catch(() => {});
  const slow = new Promise((_, no) => setTimeout(no, 5000, new Error('slow')));
  try { return await Promise.race([net, slow]); } catch { return (await c.match(key)) || net; }
}
async function stored(req) {
  const c = await caches.open(CACHE), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url), here = new URL(self.registration.scope);
  if (req.mode === 'navigate') { if (u.pathname === here.pathname || u.pathname === here.pathname + 'index.html') e.respondWith(fresh(req, './')); return; }
  if (u.href.startsWith(CDN) || u.href.startsWith(FB)) { e.respondWith(stored(req)); return; }
  if (u.origin === here.origin && (u.pathname.startsWith(here.pathname) || u.pathname === new URL('../index.html', here).pathname || /\/(QT\/captions\/index|recite\/verses)\.json$/.test(u.pathname))) e.respondWith(fresh(req, req.url));
});
