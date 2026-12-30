/* BUBU FOOD: oyunu bu cihazda saklar. İnternet varsa her zaman en yeni sayfa gelir; yoksa ya da çok yavaşsa saklanan açılır */
const KUTU = 'bubu-food-1', EK = ['manifest.webmanifest', 'simge-180.png', 'simge-192.png', 'simge-512.png', 'simge-maske-512.png'];
self.addEventListener('install', e => { e.waitUntil((async () => { const k = await caches.open(KUTU); await k.add(new Request('./', { cache: 'no-cache' })); await Promise.allSettled(EK.map(f => k.add(f))); await self.skipWaiting(); })()); });
self.addEventListener('activate', e => { e.waitUntil((async () => { for (const a of await caches.keys()) if (a.startsWith('bubu-food-') && a !== KUTU) await caches.delete(a); await self.clients.claim(); })()); });
const sakla = async (ad, r) => { try { await (await caches.open(KUTU)).put(ad, r); } catch (x) { } };
let sira = 0, yazan = 0; /* geç gelen eski yanıt yenisinin üstüne yazamaz */
async function sayfa(e) {
  const no = ++sira, ag = fetch(e.request).then(r => { if (r.ok && r.type === 'basic' && no > yazan) { yazan = no; const y = r.clone(); e.waitUntil(sakla('./', y)); } return r; }), sus = ag.catch(() => null);
  const r = await Promise.race([sus, new Promise(b => setTimeout(b, 4000))]); if (r && r.ok) return r;
  const q = await (await caches.open(KUTU)).match('./'); if (q) { e.waitUntil(sus); return q; } return r || ag;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), kok = new URL('./', self.location).pathname; if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') { if (u.pathname === kok || u.pathname === kok + 'index.html') e.respondWith(sayfa(e)); return; }
  const ad = u.pathname.startsWith(kok) ? u.pathname.slice(kok.length) : ''; if (EK.includes(ad)) e.respondWith(fetch(e.request).then(r => { if (r.ok) e.waitUntil(sakla(ad, r.clone())); return r; }).catch(async () => (await (await caches.open(KUTU)).match(ad)) || Response.error()));
});
