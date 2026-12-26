const CACHE = "aria-lab-35f1c58d4c56";
const FILES = ["./", "add/add.js", "add/open.js", "add/read.js", "addpack.js", "aria/aria-blink.png", "aria/aria.png", "calendar.json", "fonts/SourceCodePro-Regular.woff2", "fonts/SourceSans3-Bold.woff2", "fonts/SourceSans3-Regular.woff2", "fonts/SourceSans3-Semibold.woff2", "icons/icon-192.png", "icons/icon-512.png", "index.html", "manifest.webmanifest", "model/model.js", "model/model.json", "own/guide.json", "own/open.json", "packs.js", "packs/ab1202/guide.json", "packs/ab1202/icon.svg", "packs/ab1202/open.json", "packs/ab1202/p01.49f104e6d1.bin", "packs/ab1202/p02.41a249c38c.bin", "packs/ab1202/p03.993974a6c2.bin", "packs/ab1202/p04.80cc98e1cd.bin", "packs/ab1202/p05.d95f4f3d26.bin", "packs/ab1202/p06.af04eb54cc.bin", "packs/ab1202/p07.f510e86b5b.bin", "packs/ab1202/p08.9f67d5df66.bin", "packs/ab1202/p09.0b542f344f.bin", "packs/ab1202/p10.a383a4aaa1.bin", "packs/ab1202/p11.e6d63fc690.bin", "packs/ab1202/p12.18079d8898.bin", "packs/ab1202/p13.d830a42032.bin", "packs/ab1202/p20.b1559ff1c1.bin", "packs/ab1202/p21.31c9ae03fd.bin", "packs/ab1202/p50.0f878d3ba7.bin", "packs/ab1202/pack.json", "packs/ab1202/w01.60e9612ca7.bin", "packs/ab1202/w02.8b25f34575.bin", "packs/ab1202/w03.c29b0ec86d.bin", "packs/ab1202/w04.525fd31477.bin", "packs/ab1202/w05.beef4c67fb.bin", "packs/ab1202/w06.41ba888086.bin", "packs/ab1202/w07.ecba015890.bin", "packs/ab1202/w08.84dfcb57a4.bin", "packs/ab1202/w09.7beead2f4b.bin", "packs/ab1202/w10.84e4749669.bin", "packs/ab1202/w11.9cfbd21abc.bin", "packs/ab1202/w12.976a6b2503.bin", "packs/ab1202/w13.c5cfe20a9b.bin", "reader/reader.js", "reader/reader.json", "tools/console/LICENCES.txt", "tools/console/LICENSE-CodeMirror.txt", "tools/console/LICENSE-R.txt", "tools/console/LICENSE-webR.txt", "tools/console/icon.svg", "tools/console/index.html", "tools/console/site.json", "tools/console/tool.json", "tools/python/LICENCES.txt", "tools/python/icon.svg", "tools/python/index.html", "tools/python/site.json", "tools/python/start.py", "tools/python/tool.json"];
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
async function tool(req, id) {
  const whole = new URL(`tools/${id}/site/saved`, self.registration.scope).href;
  for (const k of await caches.keys()) if (k.startsWith("aria-tool-" + id + "-")) {
    const c = await caches.open(k);
    if (!await c.match(whole)) continue;
    const hit = await c.match(req.url, { ignoreSearch: true });
    if (!hit) break;
    if (req.method === "GET") return hit;
    const h = new Headers({ "Content-Length": String((await hit.blob()).size) }), t = hit.headers.get("Content-Type");
    if (t) h.set("Content-Type", t);
    return new Response(null, { status: 200, headers: h });
  }
  return fetch(req).catch(() => new Response("", { status: 404, statusText: "Not saved on this device" }));
}
async function pack(req, at) {
  const c = await caches.open("aria-packages"), hit = await c.match(at.href), file = at.hostname !== "pypi.org";
  if (file && hit) return hit;
  try {
    const r = await fetch(req);
    if (r.ok) c.put(at.href, r.clone()).catch(() => {
    });
    return r;
  } catch (e) {
    return hit || Response.error();
  }
}
async function shared(req) {
  let n = 0, say = "";
  try {
    const m = await (await caches.open(CACHE)).match(new URL("manifest.webmanifest", self.registration.scope).href);
    if (!m || !(await m.json()).share_target) return Response.redirect(new URL("index.html", self.registration.scope).href, 303);
    for (const f of (await req.formData()).getAll("file")) if (typeof f !== "string" && f.size) await (await caches.open("aria-shared")).put(new URL(`share/${Date.now()}-${n++}`, self.registration.scope).href, new Response(f, { headers: { "Content-Type": "application/octet-stream", "X-Name": encodeURIComponent(f.name) } }));
  } catch (e) {
    say = "full";
  }
  return Response.redirect(new URL(`index.html#shared=${say || n}`, self.registration.scope).href, 303);
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const at = new URL(req.url);
  if (req.method === "POST" && at.href === new URL("share", self.registration.scope).href) {
    e.respondWith(shared(req));
    return;
  }
  if (["repo.r-wasm.org", "webr.r-wasm.org"].includes(at.hostname) && !at.searchParams.has("aria")) {
    e.respondWith(new Response("", { status: 404, statusText: "Not used: R is part of the app" }));
    return;
  }
  if (req.method === "GET" && (/^files\.pythonhosted\.org$|^pypi\.org$/.test(at.hostname) || at.href.startsWith("https://cdn.jsdelivr.net/pyodide/"))) {
    e.respondWith(pack(req, at));
    return;
  }
  const big = req.url.startsWith(self.registration.scope) && /\/tools\/([\w-]+)\/site\//.exec(at.pathname);
  if (big && ["GET", "HEAD"].includes(req.method) && !at.searchParams.has("get")) {
    e.respondWith(tool(req, big[1]));
    return;
  }
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  if (["time", "get"].some((x) => new URL(req.url).searchParams.has(x))) return;
  if (/\/reader\/lib-/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open("aria-reader").then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req)));
    return;
  }
  if (/\/(voice|model\/runner)\//.test(new URL(req.url).pathname)) return;
  const fresh = req.mode === "navigate" || /\/(packs\.js|calendar\.json|(own|packs\/[\w-]+)\/(open|guide|staff)\.json|version\.json|index\.html|model\/model\.js(on)?)$/.test(new URL(req.url).pathname);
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
