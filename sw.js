const CACHE = "aria-lab-67a631d456ce";
const FILES = ["./", "aria/aria-blink.png", "aria/aria.png", "fonts/SourceCodePro-Regular.woff2", "fonts/SourceSans3-Bold.woff2", "fonts/SourceSans3-Regular.woff2", "fonts/SourceSans3-Semibold.woff2", "icons/icon-192.png", "icons/icon-512.png", "index.html", "kb/calendar.json", "kb/guide.json", "kb/open.json", "kb/w01.2dd975b9cb.bin", "kb/w02.018f2eb39f.bin", "kb/w03.9d5d0f9dab.bin", "kb/w04.cd360aff3d.bin", "kb/w05.dd69abd66c.bin", "kb/w06.8cc63cd75f.bin", "kb/w07.eaab20ef7d.bin", "kb/w08.8bdab17027.bin", "kb/w09.99d13dd642.bin", "kb/w10.a4255c7ad2.bin", "kb/w11.2de0eb9a4e.bin", "kb/w12.b8a76bef53.bin", "kb/w13.5525aee8d9.bin", "manifest.webmanifest", "model/model.js", "model/model.json", "reader/reader.js", "reader/reader.json"];
const PREFIX = "aria-lab-";
async function precache() {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })));
}
self.addEventListener("install", (e) => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("message", (e) => {
  if (e.data && e.data.aria === "ensure") e.waitUntil(caches.has(CACHE).then((ok) => ok || precache()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  if (new URL(req.url).searchParams.has("time")) return;
  if (/\/reader\/lib-/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open("aria-reader").then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req)));
    return;
  }
  if (/\/(voice|model\/runner)\//.test(new URL(req.url).pathname)) return;
  const fresh = req.mode === "navigate" || /\/(kb\/(open|guide|staff|calendar)\.json|version\.json|index\.html|model\/model\.js(on)?)$/.test(new URL(req.url).pathname);
  if (fresh) {
    const ask = req.mode === "navigate" ? fetch(req.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(new Request(req, { cache: "no-cache" }));
    const net = ask.then(async (r) => {
      if (r.ok) (await caches.open(CACHE)).put(req, r.clone());
      return r;
    });
    const page = req.mode === "navigate" ? new Promise((ok) => setTimeout(async () => {
      const c = await caches.match(req, { ignoreSearch: true }) || await caches.match("./index.html");
      if (c) ok(c);
    }, 400)) : null;
    if (page) e.waitUntil(net.catch(() => {
    }));
    e.respondWith((page ? Promise.race([net, page]) : net).catch(async () => await caches.match(req, { ignoreSearch: true }) || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then(async (r) => {
    if (r.ok) (await caches.open(CACHE)).put(req, r.clone());
    return r;
  })));
});
