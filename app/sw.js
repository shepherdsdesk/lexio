// 렉시오 오프라인 지원 — 한 번 연 뒤에는 인터넷 없이도 열립니다
const CACHE = 'lexio-1.8.2';
const CORE = ['./', 'index.html', 'muksang.js?v=8', 'tools.js?v=9', 'geomap.js?v=4','macula.js?v=2','ubsdict.js?v=2','bpvideo.js?v=2','refs.js?v=1','store.js?v=1','manage.js?v=2','pulpit2.js?v=1','devices.js?v=1','ui.js?v=4','study2.js?v=2','nav.js?v=1','fam.json?v=1','prompter.html','vendor/hwpx-tpl.json','i18n.js?v=1','i18n-en.json', 'geo.json', 'vendor/leaflet.js', 'vendor/leaflet.css', 'vendor/levant-land.json', 'lex-ko.json', 'remote.html', 'vendor/peerjs.min.js', 'vendor/qrcode.js', 'bible/krvs-join.json', 'sql-wasm.js', 'sql-wasm.wasm', 'sql-asm-memory-growth.js', 'lex-heb.json', 'lex-grk.json', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;                       // 자료실(외부 자료)은 앱이 직접 기기에 저장합니다
  if (same && url.pathname.includes('/bible/')) return; // 성경 파일은 앱이 기기에 저장하므로 따로 담지 않습니다
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html')) {
    // 화면은 새 버전을 먼저, 인터넷이 없으면 담아 둔 것으로
    e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; })));
});
