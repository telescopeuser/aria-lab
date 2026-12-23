const CACHE = "aria-lab-e7270b96f941";
const FILES = ["./", "aria/aria-blink.png", "aria/aria.png", "fonts/SourceCodePro-Regular.woff2", "fonts/SourceSans3-Bold.woff2", "fonts/SourceSans3-Regular.woff2", "fonts/SourceSans3-Semibold.woff2", "icons/icon-192.png", "icons/icon-512.png", "index.html", "kb/calendar.json", "kb/guide.json", "kb/open.json", "kb/w01.d228beba80.bin", "kb/w02.514b27ce2f.bin", "kb/w03.c0394ced86.bin", "kb/w04.75910be3ac.bin", "kb/w05.e22d20a958.bin", "kb/w06.d2ee8df698.bin", "kb/w07.bcae75917d.bin", "kb/w08.5c5925c57c.bin", "kb/w09.289dfb9af5.bin", "kb/w10.55b0aed489.bin", "kb/w11.5905de5080.bin", "kb/w12.66c22932fa.bin", "kb/w13.8f4dd66c3c.bin", "manifest.webmanifest", "model/model.js", "model/model.json", "reader/reader.js", "reader/reader.json"];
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
