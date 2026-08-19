/* ============================================================
   tabubank · Manajemen Keluarga — Service Worker
   Naikkan VERSI setiap kali index.html diubah, supaya perangkat
   yang sudah memasang aplikasi ini menarik berkas terbarunya.
   ============================================================ */
const VERSI = "keluarga-v17";
const CACHE_INTI = "inti-" + VERSI;      /* berkas aplikasi sendiri */
const CACHE_FONT = "font-" + VERSI;      /* font Google, diambil saat online */

/* Semua yang dibutuhkan agar aplikasi jalan tanpa internet. */
const BERKAS_INTI = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.ico",
  "./ikon/favicon-16.png",
  "./ikon/favicon-32.png",
  "./ikon/ikon-192.png",
  "./ikon/ikon-512.png",
  "./ikon/ikon-maskable-192.png",
  "./ikon/ikon-maskable-512.png",
  "./ikon/apple-touch-icon.png",
];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE_INTI);
    /* satu per satu: kalau satu berkas gagal, sisanya tetap tersimpan */
    await Promise.all(BERKAS_INTI.map(u =>
      c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const nama = await caches.keys();
    await Promise.all(nama
      .filter(n => n !== CACHE_INTI && n !== CACHE_FONT)
      .map(n => caches.delete(n)));
    if(self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.enable(); } catch(e2){}
    }
    await self.clients.claim();
  })());
});

/* Pesan dari halaman: paksa pakai versi baru sekarang juga. */
self.addEventListener("message", e => {
  if(e.data === "pakai-versi-baru") self.skipWaiting();
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET") return;
  const url = new URL(req.url);

  /* 1 · Navigasi: coba jaringan dulu supaya pembaruan cepat terasa,
        jatuh ke salinan tersimpan bila sedang tanpa internet. */
  if(req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const pre = await e.preloadResponse;
        if(pre) { (await caches.open(CACHE_INTI)).put("./index.html", pre.clone()); return pre; }
        const jar = await fetch(req);
        (await caches.open(CACHE_INTI)).put("./index.html", jar.clone());
        return jar;
      } catch(e2) {
        const c = await caches.open(CACHE_INTI);
        return (await c.match("./index.html")) || (await c.match("./")) ||
               new Response("<h1>Sedang tanpa internet</h1><p>Buka sekali saat online agar aplikasi tersimpan di perangkat ini.</p>",
                            { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
    })());
    return;
  }

  /* 2 · Font Google: pakai salinan lalu perbarui diam-diam di belakang. */
  if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE_FONT);
      const simpan = await c.match(req);
      const ambil = fetch(req).then(r => { if(r.ok) c.put(req, r.clone()); return r; })
                              .catch(() => null);
      return simpan || (await ambil) ||
             new Response("", { status: 504, statusText: "font tidak tersedia" });
    })());
    return;
  }

  /* 3 · Berkas milik aplikasi sendiri: salinan dulu, baru jaringan. */
  if(url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE_INTI);
      const simpan = await c.match(req, { ignoreSearch: true });
      if(simpan) return simpan;
      try {
        const r = await fetch(req);
        if(r.ok && r.type === "basic") c.put(req, r.clone());
        return r;
      } catch(e2) {
        return new Response("", { status: 504, statusText: "tidak tersedia luring" });
      }
    })());
  }
});
