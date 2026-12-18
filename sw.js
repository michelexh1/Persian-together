// generato da build_telefono.py: non modificare a mano
const V = 'pt-20261218-183948';
const FILES = [
"./",
"app.js",
"corso_a1.js",
"corso_a2.js",
"corso_abc.js",
"corso_b1.js",
"corso_b1p.js",
"corso_b2.js",
"corso_b2p.js",
"corso_c1.js",
"extra.js",
"icon-180.png",
"icon-192.png",
"icon-512.png",
"icon-logo-192.png",
"icon-logo-512.png",
"icon.png",
"index.html",
"lingua.js",
"manifest.webmanifest",
"style.css"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pt-') && k !== V && k !== 'pt-share').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.pathname.endsWith('/share')) {   // "Condividi > Persian Together" su Android
    e.respondWith((async () => {
      const fd = await e.request.formData(); const f = fd.get('file');
      const txt = f && typeof f !== 'string' ? await f.text() : [fd.get('title'), fd.get('text')].filter(Boolean).join('\n');
      await (await caches.open('pt-share')).put('shared', new Response(txt));
      return Response.redirect(new URL('./index.html?shared=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => {
    // se un'altra app dello stesso sito ha svuotato la memoria, la riempie di nuovo: così funziona ancora senza internet
    if (!r && u.origin === location.origin && FILES.some(f => new URL(f, self.registration.scope).pathname === u.pathname)) e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).catch(() => {}));
    return r || fetch(e.request);
  }));
});
