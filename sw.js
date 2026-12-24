const CACHE = "aria-lab-c621e9d78392";
const FILES = ["./", "aria/aria-blink.png", "aria/aria.png", "fonts/SourceCodePro-Regular.woff2", "fonts/SourceSans3-Bold.woff2", "fonts/SourceSans3-Regular.woff2", "fonts/SourceSans3-Semibold.woff2", "icons/icon-192.png", "icons/icon-512.png", "index.html", "kb/calendar.json", "kb/guide.json", "kb/icon.svg", "kb/open.json", "kb/pack.json", "kb/w01.644797880e.bin", "kb/w02.c2f17e25fd.bin", "kb/w03.03662f3744.bin", "kb/w04.1239ca2604.bin", "kb/w05.bcef241509.bin", "kb/w06.39f7743d9b.bin", "kb/w07.96160ac020.bin", "kb/w08.d5c8e178eb.bin", "kb/w09.8f9bd7c21f.bin", "kb/w10.58cb154270.bin", "kb/w11.65f0225733.bin", "kb/w12.a36bd4695f.bin", "kb/w13.815c066431.bin", "manifest.webmanifest", "model/model.js", "model/model.json", "packs.js", "reader/reader.js", "reader/reader.json", "tools/python/LICENCES.txt", "tools/python/icon.svg", "tools/python/index.html", "tools/python/site.json", "tools/python/start.py", "tools/python/tool.json"];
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
  if (["time", "get"].some((x) => new URL(req.url).searchParams.has(x))) return;
  if (/\/reader\/lib-/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open("aria-reader").then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req)));
    return;
  }
  const big = /\/tools\/([\w-]+)\/site\//.exec(new URL(req.url).pathname);
  if (big) {
    const whole = new URL(`tools/${big[1]}/site/saved`, self.registration.scope).href;
    e.respondWith((async () => {
      for (const k of await caches.keys()) if (k.startsWith("aria-tool-" + big[1] + "-")) {
        const c = await caches.open(k);
        if (await c.match(whole)) return await c.match(req, { ignoreSearch: true }) || fetch(req);
      }
      return fetch(req);
    })());
    return;
  }
  if (/\/(voice|model\/runner)\//.test(new URL(req.url).pathname)) return;
  const fresh = req.mode === "navigate" || /\/(packs\.js|(kb|packs\/[\w-]+)\/(open|guide|staff|calendar)\.json|version\.json|index\.html|model\/model\.js(on)?)$/.test(new URL(req.url).pathname);
  const shell = req.mode === "navigate" && !/\/tools\//.test(new URL(req.url).pathname);
  if (fresh) {
    const ask = req.mode === "navigate" ? fetch(req.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(new Request(req, { cache: "no-cache" }));
    const net = ask.then(async (r) => {
      if (r.ok) (await caches.open(CACHE)).put(req, r.clone());
      else if (req.mode === "navigate" || /\/packs\.js$/.test(new URL(req.url).pathname)) return await caches.match(req, { ignoreSearch: true }) || r;
      return r;
    });
    const page = req.mode === "navigate" || /\/packs\.js$/.test(new URL(req.url).pathname) ? new Promise((ok) => setTimeout(async () => {
      const c = await caches.match(req, { ignoreSearch: true }) || shell && await caches.match("./index.html");
      if (c) ok(c);
    }, 400)) : null;
    if (page) e.waitUntil(net.catch(() => {
    }));
    e.respondWith((page ? Promise.race([net, page]) : net).catch(async () => await caches.match(req, { ignoreSearch: true }) || (shell ? caches.match("./index.html") : Response.error())));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then(async (r) => {
    if (r.ok) (await caches.open(CACHE)).put(req, r.clone());
    return r;
  })));
});
