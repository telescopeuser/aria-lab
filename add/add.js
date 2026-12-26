import { openZip, readExport, plan, make, b64u, dueFor, clash, inRun, opensAs, sgt, ANSWER, CLASS, SITE, IN, KEEP, OUT, MOST } from "./read.js";
import { sweep, openCourse, calFor, CODE, FORMAT } from "./open.js";
const monthOf = (d) => /^\d{4}-\d\d-\d\d$/.test(d || "") ? "January February March April May June July August September October November December".split(" ")[+d.slice(5, 7) - 1] + " " + d.slice(0, 4) : "", monthsOn = (d, n) => {
  if (!monthOf(d)) return "";
  const y = +d.slice(0, 4), m = +d.slice(5, 7) - 1 + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(+d.slice(8, 10), last))).toISOString().slice(0, 10);
};
const inUse = (V) => V.rows.filter((x) => !x.off);
const span = (V, o) => {
  if (!V.rows.length) return;
  for (const x of V.rows) x.off = !o.units.some((u) => u.on && u.no && rowName(u) === x.name);
  const L = inUse(V);
  Object.assign(V, { from: L.length ? L[0].date : "", to: L.length ? L[L.length - 1].date : "" });
};
const runOf = (V) => ({ name: V.run || monthOf(V.from), own: true, from: V.from, to: V.to, ...V.to ? { until: monthsOn(V.to, V.months) } : V.rows.length && V.end ? { until: V.end } : {}, ...inUse(V).some((x) => x.date) ? { days: inUse(V).filter((x) => x.date).map(({ name, date, from, to }) => ({ name, date, from, to })) } : {} });
const rowName = (u) => u.name.replace(/[<>]/g, "").slice(0, 40);
const CLASSDAY = /^(day|session|class|lesson|meeting) \d/i;
const ICONS = {
  Cap: ["Any course", '<path d="M24 11.500L7 19.500l17 8 17-8zM13.500 24v7.500c3 3 6.500 4.500 10.500 4.500s7.500-1.500 10.500-4.500V24M41 20v10.500"/>'],
  Calculator: ["Accounting", '<rect x="12" y="9" width="24" height="30" rx="3"/><path d="M18 16h12M18.500 24h.01M24 24h.01M29.500 24h.01M18.500 31.500h.01M24 31.500h.01M29.500 31.500h.01"/>'],
  Coins: ["Finance", '<path d="M9 19l15-9.500L39 19zM13.500 24.500v8.500M20.500 24.500v8.500M27.500 24.500v8.500M34.500 24.500v8.500M9 38.500h30"/>'],
  Trend: ["Economics", '<path d="M9 35l9.500-10.500 7 6L39 14M29.500 13H39v9.500"/>'],
  Briefcase: ["Business and management", '<rect x="9" y="16" width="30" height="22" rx="3"/><path d="M18 16v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M9 26h30"/>'],
  Megaphone: ["Marketing", '<path d="M9 19.500h7L30 12v23l-14-7H9zM15 28l2 10h4M36 19c1.500 1.300 2.200 2.700 2.200 4.500S37.500 26.700 36 28"/>'],
  Idea: ["Innovation and entrepreneurship", '<path d="M18 31c-4-2.500-6-6-6-10a12 12 0 0 1 24 0c0 4-2 7.500-6 10v3H18z"/><path d="M20 40h8"/>'],
  Shield: ["Risk and security", '<path d="M24 8l14 5v10c0 9-6 14-14 17-8-3-14-8-14-17V13z"/><path d="M18 24l4.500 4.500 8-9"/>'],
  Chart: ["Statistics and data", '<path d="M11 9v28h28"/><path d="M18 30v-7M25 30V17M32 30v-10"/>'],
  Sigma: ["Mathematics", '<path d="M34 15.500V10H13.500L25 24 13.500 38H34v-5.500"/>'],
  Code: ["Computing", '<path d="M16 16l-8 8 8 8M32 16l8 8-8 8M27 11l-6 26"/>'],
  Circuit: ["AI and electronics", '<rect x="15" y="15" width="18" height="18" rx="3"/><path d="M20 15V9M28 15V9M20 39v-6M28 39v-6M15 20H9M15 28H9M39 20h-6M39 28h-6"/>'],
  Gear: ["Engineering", '<circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3"/><path d="M34.5 24.0L39.0 24.0M31.4 31.4L34.6 34.6M24.0 34.5L24.0 39.0M16.6 31.4L13.4 34.6M13.5 24.0L9.0 24.0M16.6 16.6L13.4 13.4M24.0 13.5L24.0 9.0M31.4 16.6L34.6 13.4"/>'],
  Flask: ["Chemistry and physics", '<path d="M18.500 9h11M21 9v10l-9.500 16c-1.200 2 0 4 2.500 4h20c2.500 0 3.700-2 2.500-4L27 19V9M16.500 29h15"/>'],
  Helix: ["Biology", '<path d="M15.500 9c0 15 17 15 17 30M32.500 9c0 15-17 15-17 30M17.500 14.500h13M17.500 33.500h13"/>'],
  Heart: ["Medicine and health", '<path d="M24 38.500C14 31.500 9 26.500 9 19.500a7.800 7.800 0 0 1 15-3 7.800 7.800 0 0 1 15 3c0 7-5 12-15 19z"/><path d="M24 20.500v9M19.500 25h9"/>'],
  Leaf: ["Environment", '<path d="M38 10c-16 0-27 5-27 17 0 6 4 10 10 10 12 0 17-11 17-27zM9 40c3-8 9-14 17-18"/>'],
  Scales: ["Law", '<path d="M24 9v30M15 39h18M10 15h28"/><path d="M10 15l-4 12h9zM38 15l-5 12h9z"/>'],
  People: ["Society and politics", '<circle cx="18" cy="17" r="5.500"/><path d="M8 37c0-6 4-10 10-10s10 4 10 10"/><path d="M31 12a5.500 5.500 0 0 1 0 10M34 28c4 1 6 4.500 6 9"/>'],
  Psi: ["Psychology", '<path d="M24 9v30M12 11v5.500c0 7 5 11.500 12 11.500s12-4.500 12-11.500V11M18.500 39h11"/>'],
  Globe: ["International studies", '<circle cx="24" cy="24" r="15"/><path d="M9 24h30M24 9c4.500 4 6.500 9 6.500 15s-2 11-6.500 15c-4.500-4-6.500-9-6.500-15s2-11 6.500-15z"/>'],
  Book: ["Languages and literature", '<path d="M24 14.500c-3.500-3-8.500-4-14-3.500v24c5.500-.5 10.500.5 14 3.500 3.500-3 8.500-4 14-3.500V11c-5.500-.5-10.500.5-14 3.500z"/><path d="M24 14.500v24"/>'],
  Chat: ["Communication and media", '<path d="M12 11h24a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H24l-8 7v-7h-4a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3zM17 18h14M17 24h8"/>'],
  Palette: ["Art and design", '<path d="M24 9a15 15 0 1 0 0 30c2.500 0 3.500-1.800 2.800-3.800-1-2.800.7-5.200 3.700-5.200H34c3 0 5-2.200 5-5C39 15.500 32.500 9 24 9zM16.500 25h.01M19.500 17.500h.01M28 16.500h.01"/>']
};
const svg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><rect width="48" height="48" rx="12.5" fill="#181C62" stroke="none"/>${d}</svg>`, dataUrl = (d) => "data:image/svg+xml," + encodeURIComponent(svg(d));
const CRC = (() => {
  const T = new Uint32Array(256).map((_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    return n >>> 0;
  });
  return (b) => {
    let c = -1;
    for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ c >>> 8;
    return (c ^ -1) >>> 0;
  };
})();
function zipOf(L) {
  const parts = [], end = [];
  let at = 0;
  const e = new TextEncoder();
  for (const { name, crc, blob } of L) {
    const n = e.encode(name), h = (big) => {
      const v2 = new DataView(new ArrayBuffer(big ? 46 : 30));
      let p = 0;
      const s = (x) => {
        v2.setUint16(p, x, true);
        p += 2;
      }, l = (x) => {
        v2.setUint32(p, x, true);
        p += 4;
      };
      l(big ? 33639248 : 67324752);
      if (big) s(20);
      s(20);
      s(2048);
      s(0);
      s(0);
      s(33);
      l(crc);
      l(blob.size);
      l(blob.size);
      s(n.length);
      s(0);
      if (big) {
        s(0);
        s(0);
        s(0);
        l(0);
        l(at);
      }
      return v2.buffer;
    };
    end.push(h(true), n);
    parts.push(h(false), n, blob);
    at += 30 + n.length + blob.size;
  }
  const size = end.reduce((t, x) => t + x.byteLength, 0), v = new DataView(new ArrayBuffer(22));
  v.setUint32(0, 101010256, true);
  v.setUint16(8, L.length, true);
  v.setUint16(10, L.length, true);
  v.setUint32(12, size, true);
  v.setUint32(16, at, true);
  return new Blob([...parts, ...end, v.buffer], { type: "application/zip" });
}
const WHY = {
  nozip: "This is not a zip file I can read. Choose the export just as NTULearn gave it, without unpacking it.",
  noexport: "This zip is not a course export from NTULearn. Its name starts with ExportFile.",
  activity: "This export holds students' work and marks. I stopped, and read none of it. Please export the course again and answer <b>No</b> to student activity, then delete this file."
};
export async function show(el, A) {
  const { head, esc, store, MBS, PK, UNI, day, today } = A, top = head("Add a course", "From its course site's export", "", "h-add");
  sweep(store.get("aria-added", []));
  const how = `<ol><li>On NTULearn, open your course's <b>main module</b> as its instructor. Not a class module: submissions and class files stay on the class site. Beside <b>Course Content</b>, press <b>⋯</b>, then <b>Export Course Package</b>.</li><li>Student activity: choose <b>No</b>. Export, and save the zip when it is ready.</li><li>Choose the zip here.</li></ol>`;
  const first = (msg = "") => {
    el.innerHTML = top + `<p>Three steps. I read the export on this computer: nothing is sent anywhere.</p>${how}${msg ? `<p class="asklec" role="alert">${msg}</p>` : ""}<p><label class="tb fill" for="addf" tabindex="0">Choose the export</label><input type="file" id="addf" accept=".zip" class="sr"></p>` + mine();
    el.querySelector("#addf").onchange = (e) => {
      const f = e.target.files[0];
      if (f) read(f);
    };
    el.querySelector("label.tb").onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        el.querySelector("#addf").click();
      }
    };
  };
  const mine = () => {
    const L = PK.courses.filter((c) => c.mine && !c.file);
    return L.length ? `<h2>On trial on this device</h2><ul class="calx">${L.map((c) => `<li class="k-mod"><span><b>${esc(c.code)}</b> ${esc(c.title)}<small>Only you can see it.</small></span><button type="button" class="mini" data-drop="${esc(c.id)}" aria-label="Remove ${esc(c.code)}">Remove</button></li>`).join("")}</ul>` : "";
  };
  el.onclick = async (e) => {
    const b = e.target.closest("[data-drop]");
    if (!b) return;
    const c = PK.courses.find((x) => x.id === b.dataset.drop);
    if (!c) return;
    drop(c);
    if (store.get("aria-course", null) === c.id) store.del("aria-course");
    history.replaceState(null, "", location.pathname + "#v=add");
    location.reload();
  };
  const drop = (c) => {
    A.wipe(c.store);
    store.set("aria-added", store.get("aria-added", []).filter((x) => x.id !== c.id));
    caches.delete(c.box).catch(() => {
    });
  };
  const busy = (t) => {
    el.innerHTML = top + `<p role="status" id="addsay">${t}</p><p><i class="bar" id="addbar" style="--p:0%"></i></p>`;
    return (p, more) => {
      const b = el.querySelector("#addbar");
      if (b) {
        b.style.setProperty("--p", Math.round(100 * p) + "%");
        if (more) el.querySelector("#addsay").textContent = more;
      }
    };
  };
  async function read(f) {
    const say = busy("Reading the list of what is in it…");
    let zip, X, o, m1;
    const first1 = { first: async (b, type) => {
      if (type !== "pdf") return (await A.officeText(new Blob([b])) || {}).text || "";
      m1 = m1 || await A.reader();
      return (await m1.pdf(b, 4e3, () => {
      }, () => false, 8, 2)).text;
    } };
    try {
      zip = await openZip(f);
      X = await readExport(zip, (p) => say(p * 0.5));
      o = await plan(zip, X, UNI.semesters, (p, n) => say(0.5 + p * 0.5, n ? "Looking at " + n : ""), first1);
    } catch (e) {
      if (!WHY[e.message]) console.error(e);
      return first(WHY[e.message] || "I could not read this export. It may be damaged: please export the course again.");
    }
    if (!o.units.length && !o.tasks.length) return first("I found no page that students can see in this export.");
    if (CLASS(X.key)) {
      el.innerHTML = top + `<h2>Is this a class module?</h2><p><b>${esc(o.from)}</b> has the ID <b>${esc(X.key)}</b>, as one class's own site has. Hey Aria takes one course file for the whole course, from its main module.</p><p><button type="button" class="tb fill" id="aother">Choose the main module's export</button> <button type="button" class="tb" id="ago">Go on with this one</button></p>`;
      el.querySelector("#aother").onclick = () => first();
      el.querySelector("#ago").onclick = () => report(f, zip, o);
      el.querySelector("#aother").focus();
      return;
    }
    report(f, zip, o);
  }
  function report(f, zip, o, patch) {
    const KN = "aria-add:" + (o.code || o.from), again = !!o.view, was = again ? {} : store.get(KN, {}), S = UNI.semesters.filter((s) => day(s.examEnd) > today), next = S.find((s) => day(s.w1) >= today - 21) || S[0];
    if (!again) o.view = { code: was.code || (o.codes.length > 1 ? "" : o.code), name: was.name || o.name, icon: was.icon || "", sem: was.own || was.own === void 0 && o.word === "Day" ? "own" : (o.sem0 && S.find((s) => s.w1 === o.sem0.w1) || next).w1, run: "", from: "", to: "", months: was.months ?? 3, end: "", open: "", rows: o.units.filter((u) => u.no && CLASSDAY.test(u.name)).sort((a, b) => a.no - b.no).filter((u, i, L) => !L.slice(0, i).some((x) => x.name === u.name)).slice(0, 60).map(rowName).map((n) => ({ name: n, date: "", from: "", to: "", ...(was.hours || {})[n] || {} })) };
    if (!again && o.view.rows.length < 2) o.view.rows = [];
    const V = o.view, own = V.sem === "own";
    if (own) span(V, o);
    const sem = own ? runOf(V) : S.find((s) => s.w1 === V.sem), asof = o.asof || new Date(today * 864e5).toISOString().slice(0, 10), fits = own ? !V.from || o.dates0.filter((d) => inRun(d, sem, asof)).length * 2 > o.dates0.length : !!o.sem0 && o.sem0.w1 === sem.w1, exact = (p) => /^\d/.test(p.opens);
    const pages = o.units.flatMap((u) => [u, ...u.later]);
    for (const p of [...pages, ...o.tasks]) {
      if (!("first" in p)) p.first = p.opens;
      p.opens = p.first;
      if (own && (p.far || p.old) && inRun(p.site, sem, asof)) p.opens = p.site;
    }
    const past = (p) => exact(p) && (!fits || own && p.opens <= asof && !(V.from ? p.opens >= V.from : sem.until && inRun(p.opens, sem, asof))), sols = (p) => p.blocks.map((b) => b.file && o.files.get(b.file)).filter((f2) => f2 && f2.late && [f2.name, ...f2.aka || []].some(ANSWER));
    {
      const L = new Set(o.units.filter(past).flatMap(sols));
      for (const f2 of o.used) if (L.has(f2) ? !f2.ask : f2.old) {
        f2.old = f2.ask = L.has(f2);
        if (f2.old) {
          f2.was = f2.go;
          f2.why = "Its name says it holds answers, and its date on NTULearn can't be used.";
          if (!f2.said) f2.go = SITE;
          o.asks.push(f2);
        } else {
          f2.why = "";
          if (!f2.said) f2.go = f2.was;
          o.asks = o.asks.filter((x) => x !== f2);
        }
      }
    }
    const held = o.hold.filter((p) => !(own && p.far && p.opens !== "?")).concat(own ? o.units.filter((u) => u.old && /^W/.test(u.opens)).map((u) => Object.assign(u, { why: `It opens on ${opensAs(u.site)} on NTULearn, which is not in this run.` })) : []);
    const hold = [...held, ...pages.filter((p) => !held.includes(p) && past(p) && (ANSWER(p.name + " " + (p.title || "")) || !o.units.includes(p) && sols(p).length)).map((p) => Object.assign(p, { why: `It holds answers, and its date on NTULearn (${opensAs(p.opens)}) is not from this ${own ? "run" : "semester"}.` }))];
    const until = () => V.to ? `, until ${esc(opensAs(monthsOn(V.to, V.months)).split(",")[0])}` : "";
    o.sem = sem;
    const due = (k) => dueFor(k, o);
    const once = (L, key) => {
      const c = {};
      for (const x of L) c[key(x)] = (c[key(x)] || 0) + 1;
      return (x) => c[key(x)] === 1;
    }, uk = (u) => u.key || (u.key = u.name + " | " + u.title), one = { f: once(o.used, (x) => x.name), u: once(o.units, uk), t: once(o.tasks, (k) => k.name) };
    if (!again) {
      for (const x of o.used) if (x.go !== OUT && one.f(x) && was.files && was.files[x.name] && (was.files[x.name] === SITE || x.ask || x.go === IN)) {
        x.go = was.files[x.name];
        x.said = true;
      }
      for (const u of o.units) if (was.off && one.u(u) && was.off.includes(uk(u))) {
        u.on = false;
        for (const k of u.tasks) if (!one.t(k)) k.yes = false;
      }
      for (const k of o.tasks) if (was.offT && one.t(k) && was.offT.includes(k.name)) k.yes = false;
      for (const k of o.tasks) {
        k.own = k.weight;
        const w = one.t(k) && was.w && was.w[k.name];
        if (Array.isArray(w) && w[1] === k.own) {
          k.weight = w[0];
          k.typed = true;
        }
      }
      for (const k of o.tasks) if (k.two && one.t(k) && was.due && was.due[k.name] === (k.titles ? "inner" : "alt") && k.alt) {
        k.due0 = k.due;
        k.due = k.alt;
        k.said = true;
      }
      for (const x of V.rows) x.off = !o.units.some((u) => u.on && u.no && rowName(u) === x.name);
      for (const x of o.used) if (x.said && x.go === SITE && !x.ask && o.tasks.some((k) => k.body.some((b) => b.file === x.id))) {
        x.ask = true;
        x.why = "It stayed on NTULearn last time.";
        o.asks.push(x);
      }
    }
    const files = o.used.filter((x) => x.go !== OUT), size = files.filter((x) => x.go === KEEP).reduce((t, x) => t + x.size, 0), dated = o.dated, ready = o.units.length, P = o.priv, taken = [[P.key, "secret key"], [P.meet, "meeting link"], [P.pass, "passcode"], [P.mail, "e-mail address", "es"], [P.phone, "phone number"], [P.matric, "student number"], [P.unseen, "hidden piece"]].filter((x) => x[0]).map(([k, w, s = "s"]) => `${k} ${w}${k > 1 ? s : ""}`);
    const learns = (x) => /^(pdf|word|slides)$/.test(x.type), pick = (x) => `<select data-f="${esc(x.id)}" aria-label="${esc(x.name)}">${[...learns(x) ? [[IN, "Its name and its words"], [SITE, "Only its name"]] : [[x.go === SITE ? SITE : IN, "Only its name"]], ...x.size <= MOST ? [[KEEP, "A copy in Aria too"]] : []].map(([v, t]) => `<option value="${v}"${x.go === v ? " selected" : ""}>${t}</option>`).join("")}</select>`;
    const row = (x) => `<div class="fl"><b>${esc(x.name)}<small>${MBS(x.size)}${x.why ? " · " + esc(x.why) : ""}</small></b>${x.ask || x.go !== SITE || !x.why ? pick(x) : `<small>Only its name</small>`}</div>`;
    const differ = own ? o.tasks.filter((k) => clash(k) && inRun(k.site, sem, asof)) : o.asks.filter((x) => x.two), siteDay = (k) => own ? dueFor({ ...k, words: "" }, o).text : k.two[1], asks = [...differ, ...o.asks.filter((x) => !x.two)].map((x) => differ.includes(x) ? `<div class="fl"><b>${esc(x.name)}<small>${x.titles && !own ? "Two of its titles on NTULearn give different dates" : "Its title and NTULearn's own date differ"}. Which one is right?</small></b><select data-t="${o.tasks.indexOf(x)}" aria-label="Due date of ${esc(x.name)}"><option value="title"${x.said ? "" : " selected"}>${esc(own ? x.words : x.two[0])}</option><option value="alt"${x.said ? " selected" : ""}>${esc(siteDay(x))}</option></select></div>` : row(x));
    const chosen = (p) => own && /^W/.test(p.choice || "") ? "?" : p.choice ?? "?";
    asks.push(...hold.map((p, i) => {
      return `<div class="fl"><b>${esc(p.name)}<small>${esc(p.why)} When may students see it?</small></b><select data-o="${i}" aria-label="When students see ${esc(p.name)}">${[["?", "Leave it out"], ["", "From the start"], ...p.site && (p.far || p.old) && p.site > asof ? [[p.site, opensAs(p.site) + ", as on NTULearn"]] : [], ...own ? [] : Array.from({ length: 13 }, (_, n) => ["W" + String(n + 1).padStart(2, "0"), "Monday of Week " + (n + 1)])].map(([v, t]) => `<option value="${v}"${v === chosen(p) ? " selected" : ""}>${t}</option>`).join("")}</select></div>`;
    }));
    const unit = (u, i) => {
      const F = [...new Set([u, ...u.later].flatMap((y) => y.blocks).filter((b) => b.file).map((b) => o.files.get(b.file)))].filter((x) => x && x.go !== OUT && !x.ask), g = F.filter((x) => x.go === KEEP).length;
      return `<li class="k-mod"><input type="checkbox" data-u="${i}" id="u${i}" ${u.on ? "checked" : ""} aria-label="${esc(u.name)}"><div><label for="u${i}"><b>${esc(u.name)}</b></label> <input type="text" data-n="${i}" value="${esc(u.title)}" aria-label="Title of ${esc(u.name)}" maxlength="90">${u.guess ? "<small>Title taken from its file.</small>" : ""}${u.odd.length ? `<small>Check: it holds “${esc(u.odd[0].slice(0, 60))}”.</small>` : ""}${u.note && !own ? `<small>${esc(u.note)}</small>` : ""}<span id="uo${i}" data-p>${fits && exact(u) ? `<small>On NTULearn it opens on ${opensAs(u.opens)}.</small>` : ""}${fits && u.later.some(exact) ? `<small>${u.later.filter(exact).map((l) => esc(l.name) + " opens later: " + opensAs(l.opens)).join("; ")}.</small>` : ""}</span><div id="uf${i}" data-p>${F.length ? `<details><summary>${F.length} file${F.length > 1 ? "s" : ""} on NTULearn${g ? `, ${g} with a copy in Aria` : ""}</summary>${F.map(row).join("")}</details>` : ""}</div></div></li>`;
    };
    const left = {};
    for (const x of o.out) (left[x.why] = left[x.why] || []).push(x);
    const icons = Object.keys(ICONS), T = () => {
      const t = Math.round(100 * o.tasks.reduce((t2, k) => t2 + (k.yes && k.weight || 0), 0)) / 100;
      return t && t !== 100 ? `The weights add up to ${t}%, not 100%.` : "";
    };
    const html = top + `<p>Read from <b>${esc(o.from)}</b>: ${MBS(f.size)} in the export${o.asof ? `, as it was on ${opensAs(o.asof)}` : ""}. About <b>${MBS(size + 5e5)}</b> in Aria.</p>
      <h2>The course</h2><div class="addid"><label>Code <input type="text" id="acode" value="${esc(V.code)}" placeholder="${esc(o.code)}" maxlength="24"></label><label>Name <input type="text" id="aname" value="${esc(V.name)}" maxlength="80"></label><label>Semester <select id="asem">${S.map((s) => `<option value="${s.w1}"${s.w1 === V.sem ? " selected" : ""}>${esc(s.name)}</option>`).join("")}<option value="own"${own ? " selected" : ""}>None: it has its own days</option></select></label></div>
      ${own ? `<div class="addid"><label>Name of this run <input type="text" id="arun" value="${esc(V.run)}" maxlength="40" placeholder="${esc(monthOf(V.from) || "e.g. February 2027")}"></label>${V.rows.length ? V.rows.map((x, i) => `<div class="adr" id="ar${i}"${x.off ? " hidden" : ""} role="group" aria-label="${esc(x.name)}"><b>${esc(x.name)}</b><span><input type="date" id="ad${i}" data-r="date" value="${esc(x.date)}" aria-label="Date"> <input type="time" id="as${i}" data-r="from" value="${esc(x.from)}" aria-label="Starts"> to <input type="time" id="ae${i}" data-r="to" value="${esc(x.to)}" aria-label="Ends"></span></div>`).join("") + `<label id="aendl"${V.from ? " hidden" : ""}>Last day <input type="date" id="aend" value="${esc(V.end)}"></label>` : `<label>First day <input type="date" id="afrom" value="${esc(V.from)}"></label><label>Last day <input type="date" id="ato" value="${esc(V.to)}"></label>`}<label id="amonl"${V.end && !V.from ? " hidden" : ""}>Pages stay <span><input type="number" id="amonths" min="0" max="24" step="1" value="${V.months}"> months after the last day<span id="auntil" data-p>${until()}</span></span></label></div><p class="muted">Not set yet? Leave the days empty, and make a new file when you know them.${V.rows.length ? " Is the run over, and its days are not needed? Give only the last day." : ""} No teaching weeks, recess or exam weeks are used for this course.</p>` : ""}${o.codes.length > 1 ? `<p class="muted">The title holds ${o.codes.length} codes: ${o.codes.map(esc).join(", ")}. Type the one students should see. If you type only one of them, I leave the others out where they stand beside it.</p>` : ""}
      <fieldset class="addic"><legend>Icon: <b id="aiconn">${ICONS[V.icon in ICONS ? V.icon : icons[0]][0]}</b></legend>${icons.map((k) => `<label title="${ICONS[k][0]}"><input type="radio" name="aicon" value="${k}" ${k === (V.icon in ICONS ? V.icon : icons[0]) ? "checked" : ""}><img src="${dataUrl(ICONS[k][1])}" alt="${ICONS[k][0]}" width="44" height="44"></label>`).join("")}</fieldset>
      <div id="aneed" data-p>${asks.length ? `<h2>Needs your decision (${asks.length})</h2>${asks.join("")}` : ""}</div>
      <h2>What students get</h2><p>${ready} page${ready > 1 ? "s" : ""}. Untick a page to leave it out.</p><p>The files stay on NTULearn. I name them, learn the words of the PDFs, slides and Word files, and send students there to open them. Choose <b>A copy in Aria too</b> only for a file that never changes, such as a formula sheet.</p><ul class="calx addu">${o.units.map(unit).join("")}</ul>
      <div id="aold" data-p>${dated && !fits ? `<p class="asklec">The dates on NTULearn are ${o.sem0 && !own ? `from ${esc(o.sem0.name)}` : `not from this ${own ? "run" : "semester"}`}, so I can't use them. Set the new dates there and export the course again, or choose here.</p>` : ""}</div>
      <p><b>When pages open:</b> <select id="aopen" data-p aria-label="When pages open">${[...dated && fits ? [["site", "On the day and time set on NTULearn"]] : [], ["all", "All at once"], ...o.word === "Week" && !own ? [["week", "Each week, one week ahead"]] : []].map(([v, t]) => `<option value="${v}"${v === V.open ? " selected" : ""}>${t}</option>`).join("")}</select></p>
      ${o.tasks.length ? `<h3>Assignments</h3><div class="tw"><table class="store"><thead><tr><th><span class="sr">In Aria</span></th><th>Name</th><th>Weight</th><th>Due</th></tr></thead><tbody>${o.tasks.map((k, i) => `<tr><td><input type="checkbox" data-k="${i}" ${k.yes ? "checked" : ""} aria-label="${esc(k.name)}"></td><td>${esc(k.name)}</td><td class="nw"><input type="number" min="0" max="100" step="any" data-w="${i}" value="${k.weight === null ? "" : k.weight}" aria-label="Weight of ${esc(k.name)}, in per cent"> %</td><td id="kd${i}" data-p>${due(k) ? esc(due(k).text) : own ? "no date yet" : k.lost ? `<b>Not used:</b> ${esc(k.lost)} is not in this semester. Set the date on NTULearn and export again, or students are sent there for it.` : k.many ? "several dates, in its text" : "no date given"}</td></tr>`).join("")}</tbody></table></div><p class="asklec" id="asum"${T() ? "" : " hidden"}>${T()}</p>` : ""}
      ${o.dates ? `<p>${o.dates} calendar date${o.dates > 1 ? "s stand" : " stands"} in the pages' text. A date that has passed misleads: look at them when you try the course.</p>` : ""}
      <h2>Left out</h2>${taken.length ? `<p>Taken out of the text: ${taken.join(", ")}. The files themselves are not changed.</p>` : ""}<p>Never opened: ${Object.entries(o.counted).map(([k, c]) => `${c} ${c === 1 ? k.replace(/s$/, "") : k}`).join(", ") || "nothing"}; test questions; marks.</p>
      ${Object.entries(left).map(([w, L]) => `<details class="mail"><summary>${esc(w)} (${L.length})</summary><ul>${L.map((x) => `<li>${esc(x.name)}${x.n > 1 ? ` <span class="muted">(${x.n} items)</span>` : ""}</li>`).join("")}</ul></details>`).join("")}
      <p><button type="button" class="tb fill" id="amake">Make the course</button> <button type="button" class="tb" id="aback">Another export</button></p><p id="asay" role="status"></p>`;
    const page = document.createElement("template");
    page.innerHTML = html;
    const parts = new Map([...page.content.querySelectorAll("[data-p]")].map((x) => [x.id, x.innerHTML]));
    if (!patch) el.innerHTML = html;
    else {
      for (const [id, h] of parts) if (h !== o.parts.get(id)) {
        const x = el.querySelector("#" + id), was2 = x.querySelector("details[open]");
        x.innerHTML = h;
        if (was2 && x.querySelector("details")) x.querySelector("details").open = true;
      }
      if (own) {
        el.querySelector("#arun").placeholder = monthOf(V.from) || "e.g. February 2027";
        for (const [i, x] of V.rows.entries()) el.querySelector("#ar" + i).hidden = x.off;
        if (el.querySelector("#aendl")) el.querySelector("#aendl").hidden = !!V.from;
        el.querySelector("#amonl").hidden = !!V.end && !V.from;
      }
    }
    o.parts = parts;
    if (!patch) o.asked = hold;
    const $ = (s) => el.querySelector(s);
    $("#aback").onclick = () => first();
    const typed = () => {
      const v = (q) => ($(q) || {}).value || "";
      for (const x of el.querySelectorAll("[data-u]")) o.units[+x.dataset.u].on = x.checked;
      for (const x of el.querySelectorAll("[data-n]")) o.units[+x.dataset.n].title = x.value.replace(/<(?=[a-z\/!])/gi, "< ").trim();
      Object.assign(V, { code: $("#acode").value, name: $("#aname").value, icon: $("[name=aicon]:checked").value, sem: $("#asem").value }, own ? { run: v("#arun").replace(/[<>&"]/g, "").replace(/\s+/g, " ").trim(), months: +v("#amonths"), end: v("#aend"), ...V.rows.length ? { rows: V.rows.map((x, i) => ({ name: x.name, date: v("#ad" + i), from: v("#as" + i), to: v("#ae" + i) })) } : { from: v("#afrom"), to: v("#ato") } } : {});
      if (own) span(V, o);
    };
    el.onchange = (e) => {
      const d = e.target.dataset, q = e.target.id;
      if (e.target.name === "aicon") $("#aiconn").textContent = ICONS[e.target.value][0];
      if (q === "aopen") V.open = e.target.value;
      if (/^a(from|to|end|d\d+)$/.test(q) && (e.target.value ? e.target.value < "2000" : e.target.validity.badInput)) return;
      if (q === "amonths" && !(e.target.value !== "" && +e.target.value >= 0 && +e.target.value <= 24 && +e.target.value % 1 === 0)) e.target.value = V.months;
      if (/^(afrom|ato|aend|ad\d+|amonths)$/.test(q)) {
        days();
        return;
      }
      if (/^a[se]\d+$/.test(q)) e.target.edited = e.target.touched = true;
      if (q === "asem") {
        typed();
        const y = scrollY;
        report(f, zip, o);
        scrollTo(0, y);
        el.querySelector("#asem").focus({ preventScroll: true });
        return;
      }
      if (d.f) {
        const x = o.files.get(d.f);
        x.go = e.target.value;
        x.said = true;
      }
      if (d.t) {
        const k = o.tasks[+d.t];
        if (e.target.value === "alt" && k.alt) {
          k.due0 = k.due0 || k.due;
          k.due = k.alt;
          k.said = true;
        } else {
          k.due = k.due0 || k.due;
          k.said = e.target.value === "alt";
        }
        typed();
        const y = scrollY, n = d.t;
        report(f, zip, o, true);
        scrollTo(0, y);
        const b = el.querySelector(`[data-t="${n}"]`);
        if (b) b.focus({ preventScroll: true });
        return;
      }
      if (d.o) hold[+d.o].choice = e.target.value;
      if (d.u) for (const k of o.units[+d.u].tasks) {
        k.yes = e.target.checked;
        const c = el.querySelector(`[data-k="${o.tasks.indexOf(k)}"]`);
        if (c) c.checked = k.yes;
      }
      if (d.k) o.tasks[+d.k].yes = e.target.checked;
      if (d.w) {
        const k = o.tasks[+d.w], v = e.target.value === "" ? null : Math.round(100 * e.target.value) / 100;
        if (v !== null && !(v >= 0 && v <= 100)) e.target.value = k.weight === null ? "" : k.weight;
        else {
          k.weight = v;
          k.typed = true;
        }
      }
      if (d.u && own) days();
      if (d.w || d.k || d.u) {
        const s = el.querySelector("#asum");
        if (s) {
          s.textContent = T();
          s.hidden = !T();
        }
      }
    };
    const days = () => {
      typed();
      report(f, zip, o, true);
    };
    if (!el.leave) el.addEventListener("focusout", (e) => el.leave(e));
    el.leave = ({ target: x }) => {
      if (/^a(from|to|d\d+)$/.test(x.id) && x.isConnected) {
        const k = x.id.slice(1), was2 = /^d/.test(k) ? (V.rows[+k.slice(1)] || {}).date : V[k];
        if (!x.validity.badInput && x.value !== was2 && !(x.value && x.value < "2000")) days();
        return;
      }
      if (!/^a[se]\d+$/.test(x.id) || !x.edited) return;
      x.edited = false;
      if (x.value) {
        for (const y of el.querySelectorAll(`[data-r="${x.dataset.r}"]`)) if (!y.value && !y.validity.badInput && !y.touched) y.value = x.value;
      }
    };
    $("#amake").onclick = async () => {
      const code = $("#acode").value.replace(/\s+/g, " ").trim(), name = $("#aname").value.replace(/<(?=[a-z\/!])/gi, "< ").replace(/\s+/g, " ").trim(), say = (t, x) => {
        $("#asay").textContent = t;
        if (x) {
          x.setCustomValidity(t);
          x.reportValidity();
          x.oninput = () => {
            x.setCustomValidity("");
            $("#asay").textContent = "";
          };
        }
      };
      if (!CODE.test(code)) return say(/[a-z]/i.test(code) ? 'Leave these signs out of the code: < > = | $ + " \\' : "Type the course's code first.", $("#acode"));
      if (!name) return say("Type the course's name first.", $("#aname"));
      typed();
      if (own && JSON.stringify(runOf(V)) !== JSON.stringify(sem)) {
        days();
        return void $("#amake").click();
      }
      if (!o.units.some((u) => u.on)) return say("Tick at least one page.");
      if (own) {
        for (const x of el.querySelectorAll("[type=date],[type=time]")) if (!x.closest("[hidden]") && (x.validity.badInput || x.type === "date" && x.value && (x.value < "2000" || x.value > "2100"))) return say(x.type === "date" ? "This date is not complete: day, month and a year such as 2027." : "This time is not complete.", x);
      }
      if (own && !V.rows.length && !V.from !== !V.to) return say(`Type the ${V.to ? "first" : "last"} day too.`, $(V.to ? "#afrom" : "#ato"));
      if (own && !V.rows.length && V.from && V.to && V.to < V.from) return say("The last day is before the first.", $("#ato"));
      if (own) for (const [i, x] of V.rows.entries()) {
        if (x.off) continue;
        const b = V.rows.slice(0, i).filter((y) => y.date && !y.off).pop();
        if (!x.date && inUse(V).some((y) => y.date)) return say(`Type the date of ${x.name} too, or untick its page.`, $("#ad" + i));
        if (x.date && b && x.date < b.date) return say(`${x.name} is before ${b.name}.`, $("#ad" + i));
        if (x.date && x.to && !x.from) return say(`When does ${x.name} start?`, $("#as" + i));
        if (x.date && x.to && x.to <= x.from) return say(`${x.name} ends before it starts.`, $("#ae" + i));
      }
      if (hold.some((p) => p.choice === void 0 && !o.asked.includes(p))) {
        o.asked = hold;
        const x = $("#aneed");
        if (x.firstChild) {
          x.scrollIntoView({ block: "center" });
          return say("With these days there are new questions above, under Needs your decision. Then press Make the course again.");
        }
      }
      const open = $("#aopen").value;
      for (const u of o.units) if (open !== "site" && !hold.includes(u) && !(u.opens && fits && (open === "week" && !u.no || ANSWER(u.name + " " + u.title)))) {
        u.opens = open === "week" && u.no ? "W" + String(Math.max(0, u.no - 1)).padStart(2, "0") : "";
      }
      const old = new Set(pages.filter(past));
      for (const p of hold) p.opens = chosen(p);
      for (const u of o.units) for (const l of u.later) if (!hold.includes(l) && exact(l) && (!fits || hold.includes(u) && old.has(l))) l.opens = u.opens;
      if (!fits) {
        for (const k of o.tasks) if (exact({ opens: k.opens || "" })) k.opens = "";
      }
      if (own) {
        for (const p of [...pages, ...o.tasks]) if (/^W/.test(p.opens || "")) p.opens = "";
      }
      Object.assign(o, { code, name, sem: own ? runOf(V) : sem, icon: svg(ICONS[$("[name=aicon]:checked").value][1]), today: sgt((/* @__PURE__ */ new Date()).toISOString().slice(0, 16) + " UTC").slice(0, 10) });
      store.set(KN, { code, name, own, months: V.months, hours: Object.fromEntries(V.rows.map((x) => [x.name, { from: x.from, to: x.to }])), icon: $("[name=aicon]:checked").value, off: o.units.filter((u) => !u.on && one.u(u)).map(uk), offT: o.tasks.filter((k) => !k.yes && one.t(k)).map((k) => k.name), w: Object.fromEntries(o.tasks.filter((k) => k.typed && one.t(k)).map((k) => [k.name, [k.weight, k.own]])), files: Object.fromEntries(files.filter((x) => one.f(x) && (x.said || x.ask)).map((x) => [x.name, x.go])), due: Object.fromEntries(o.tasks.filter((k) => k.two && one.t(k)).map((k) => [k.name, k.said ? k.titles ? "inner" : "alt" : "title"])) });
      await build(zip, o);
    };
  }
  async function build(zip, o) {
    el.onchange = null;
    const say = busy("Making the course…"), key = crypto.getRandomValues(new Uint8Array(32)), box = "aria-course-" + Date.now().toString(36), at = "packs/x-new/", list = [];
    let c, m;
    const undo = async (e) => {
      console.error(e);
      await caches.delete(box).catch(() => {
      });
      first(/quota/i.test(e.name + e.message) ? "This device has too little free space for the course." : "I could not make the course. Nothing was added.");
    };
    try {
      c = await caches.open(box);
      const m1 = await A.reader(), H = { pdf: (b) => m1.pdf(b, 2e6, () => {
      }, () => false), office: A.officeText };
      m = await make(zip, o, H, key, async (n, b) => {
        list.push({ name: n, crc: CRC(b), size: b.length });
        await c.put(new URL(at + n, location.href).href, new Response(b));
      }, (p, n) => say(p, n ? "Making the course: " + n : ""));
    } catch (e) {
      return undo(e);
    }
    const here = store.get("aria-added", []), id = ["", "-" + (o.sem.own ? o.sem.from || "own" : o.sem.w1), "-trial"].map((x) => "x-" + m.id + x).find((x) => !here.some((c2) => c2.id === x && c2.file)), home = `packs/${id}/`;
    try {
      for (const r of await c.keys()) {
        const n = r.url.split("/").pop();
        await c.put(new URL(home + n, location.href).href, await c.match(r));
        await c.delete(r);
      }
    } catch (e) {
      return undo(e);
    }
    const entry = { ...m.entry, id, of: m.id, at: home, store: `aria:${id}:`, box, asof: o.asof, icon: "data:image/svg+xml," + encodeURIComponent(o.icon) }, cal = calFor(o.sem), keys = { "00": b64u(key) };
    const old = store.get("aria-added", []).find((x) => x.id === id);
    if (old) drop(old);
    store.set("aria-added", [...store.get("aria-added", []), entry]);
    store.set(entry.store + "cal", cal);
    store.set(entry.store + "keys", keys);
    store.set(entry.store + "mods", [{ cal, keys, as: null, jump: null, at: null }]);
    if (!store.get("aria-added", []).some((x) => x.id === id) || !localStorage.getItem("aria-added")) {
      await caches.delete(box);
      return first("This browser does not let me save anything, so I can't add the course.");
    }
    const s = m.stats, say1 = (L, one, many) => L.length ? `<p class="asklec">${L.length === 1 ? one : many.replace("#", L.length)}: ${L.map(esc).join(", ")}.</p>` : "", look = [.../* @__PURE__ */ new Set([...m.dark, ...m.some])];
    el.innerHTML = top + `<h2>${esc(o.code)} is ready to try</h2><p>${s.units} pages, ${s.tasks} assignments, ${s.deadlines} deadlines in the calendar.${s.files ? ` A copy of ${s.files} file${s.files > 1 ? "s" : ""}.` : ""} Ask Aria knows ${s.passages} passages of it. It takes ${MBS(entry.bytes + entry.fbytes)}.</p>` + say1(m.unread, "I found no words in one file, so Ask Aria can't answer from it", "I found no words in # files, so Ask Aria can't answer from them") + say1(m.people, "I left out one file that lists students", "I left out # files that list students") + (m.keys.length ? `<p class="asklec">Something that looks like a secret key or token stands in ${m.keys.map((x) => `<b>${esc(x)}</b>`).join("; ")}. I left it out here. Anyone who opens the file or page on NTULearn can still use it: end that key where it was made, and take it off NTULearn.</p>` : "") + say1(m.damaged, "One file is damaged in the export. It is named on its page, and stays on NTULearn", "# files are damaged in the export. They are named on their pages, and stay on NTULearn") + say1(m.programs, "One file is a program. It stays on NTULearn", "# files are programs. They stay on NTULearn") + (o.sem.own ? say1(m.undated, "One due date has no day yet. It stands on the Course map in the course's own words", "# due dates have no day yet. They stand on the Course map in the course's own words") : say1(m.undated, "One due date is on the Course map but not in the calendar, which holds the dates in Weeks 1 to 13", "# due dates are on the Course map but not in the calendar, which holds the dates in Weeks 1 to 13")) + `
      <p>It is on this device only. Look through its pages, and ask me what a student would ask.</p><p><button type="button" class="tb fill" id="atry">Open the course</button></p>
      <h2>When you are happy with it</h2><p>Save the course file, and give it to Hey Aria's team. They check it and add it for students. <b>Keep the file private:</b> it holds the course's key.</p>
      <p>A file you replace on NTULearn needs nothing here. After you change a date, a weight or a page there, export the course again and make a new course file: whoever adds it sees what is new, and keeps everything of their own. Leave worked answers on NTULearn only.</p>` + (m.some.length ? `<p class="asklec">These files hold a student number or a student's e-mail address: ${m.some.map(esc).join(", ")}.</p>` : "") + (m.dark.length ? `<p class="asklec">I could not look inside these files: ${m.dark.map(esc).join(", ")}.</p>` : "") + (m.press.length ? `<p class="asklec">A publisher's copyright notice stands further in: ${m.press.map(esc).join(", ")}. If you may not share ${m.press.length === 1 ? "it" : "them"}, make the course again and choose <b>Only its name</b>.</p>` : "") + (look.length ? `<p><label><input type="checkbox" class="aok"> I have opened the ${look.length === 1 ? "file" : look.length + " files"} named above: no list of students, and no student's work.</label></p>` : "") + `
      <p><label><input type="checkbox" class="aok" id="aright"> I may share everything in it: it is my own work, or I have the right to use it. Nothing in it is about a student.</label></p><p><button type="button" class="tb" id="asave" disabled>Save the course file</button></p><p id="asaid" role="status"></p>`;
    const $ = (q) => el.querySelector(q);
    el.onchange = () => {
      $("#asave").disabled = [...el.querySelectorAll(".aok")].some((x) => !x.checked);
    };
    $("#atry").onclick = () => {
      store.set("aria-course", id);
      history.replaceState(null, "", location.pathname + "#c=" + id + "&v=content");
      location.reload();
    };
    $("#asave").onclick = async () => {
      const b = $("#asave"), L = [];
      b.disabled = true;
      b.textContent = "Reading it back…";
      $("#asaid").textContent = "";
      try {
        for (const x of list) L.push({ name: "pack/" + x.name, crc: x.crc, blob: await (await c.match(new URL(home + x.name, location.href).href)).blob() });
        const j = new TextEncoder().encode(JSON.stringify({ format: FORMAT, asof: o.asof, made: (/* @__PURE__ */ new Date()).toISOString(), entry: m.entry, semester: o.sem.own ? o.sem : { name: o.sem.name, w1: o.sem.w1, recess: o.sem.recess }, rights: true, looked: look, private: { key: keys["00"] }, stats: s }));
        L.unshift({ name: "course.json", crc: CRC(j), blob: new Blob([j]) });
        const f = zipOf(L);
        await openCourse(f, { dry: true, store, realDate: A.realDate, uat: true, here: [], weeks1: () => [], MBS });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(f);
        a.download = `${m.id}.aria`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
      } catch (e) {
        console.error(e);
        $("#asaid").textContent = `I could not read the finished file back, so I did not save it (${e.message}). Please tell Hey Aria's team.`;
      }
      b.disabled = false;
      b.textContent = "Save the course file";
    };
  }
  first();
}
