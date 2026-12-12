// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Concept Hub (MOC) panel
   In a hub note (type: hub), right after the frontmatter:
   ```dataviewjs
   await dv.view("11 - Claude/Apps/Hubs/concept-hub")
   ```
   Frontmatter:  hub: FVG · accent: "#bf5af2" · concepts: ["[[Fair Value Gap]]", ...] · match: "FVG|Fair Value"
   Sources = every note that links to one of the concepts (X Spaces, TRU, videos, lectures, tweets, forum, journal).
   Trades  = type: trade notes whose `concepts` list a hub concept, or whose fields match `match`. */
const cur = dv.current();
const file = app.vault.getAbstractFileByPath(cur.file.path);
const fm = (app.metadataCache.getFileCache(file) || {}).frontmatter || {};
const host = dv.container; host.empty();
const ACC = fm.accent || "#bf5af2";

if (!document.getElementById("drk-tc-font")) {
  const l = document.createElement("link"); l.id = "drk-tc-font"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=swap";
  document.head.appendChild(l);
}
document.getElementById("drk-hub-css")?.remove();
const css = document.createElement("style"); css.id = "drk-hub-css";
css.textContent = `
.drk-hub-note .metadata-container{display:none!important}
.hb{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:6px 0 22px;font:14px/1.5 Inter,"Segoe UI",system-ui,sans-serif;color:#f2f2f5;animation:hbIn .6s cubic-bezier(.2,.9,.25,1.15) both}
@keyframes hbIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.hb{animation:none}}
.hb *{box-sizing:border-box;min-width:0}
.hb .bx{border-radius:26px;background:#0f0f11;border:1px solid rgba(255,255,255,.06);padding:16px 18px;position:relative;overflow:hidden}
.hb h4{margin:0 0 6px;font-size:12px;font-weight:600;color:rgba(255,255,255,.55)}
.hb .hero{grid-column:span 2;grid-row:span 2;display:flex;flex-direction:column;justify-content:space-between;min-height:230px;
  background:radial-gradient(120% 100% at 0% 100%,var(--gl),transparent 60%),radial-gradient(90% 80% at 100% 0%,rgba(94,92,230,.22),transparent 60%),#0d0b12}
.hb .big{font-size:clamp(44px,7vw,68px);font-weight:700;letter-spacing:-.04em;line-height:.95;font-variant-numeric:tabular-nums}
.hb .big small{font-size:.36em;opacity:.6;letter-spacing:0;font-weight:600}
.hb .sub{color:rgba(255,255,255,.65);font-size:13px}
.hb .n{font-size:34px;font-weight:700;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}
.hb .n.acc{color:var(--a);text-shadow:0 0 18px var(--gl)}
.hb .k{cursor:pointer;transition:transform .25s cubic-bezier(.2,.9,.25,1.15)}
.hb .k:hover{transform:translateY(-2px);border-color:rgba(255,255,255,.14)}
.hb .k.on{border-color:var(--a);box-shadow:0 0 0 1px var(--a) inset,0 0 24px -6px var(--gl)}
.hb .ticks{display:flex;gap:3px;margin-top:10px;height:18px;align-items:flex-end}
.hb .ticks i{flex:1;border-radius:2px;background:rgba(255,255,255,.1)}
.hb .ticks i.f{background:var(--a);box-shadow:0 0 8px var(--gl)}
.hb .chips{display:flex;gap:6px;flex-wrap:wrap}
.hb .chip{font-size:12px;font-weight:600;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.1);cursor:pointer;white-space:nowrap}
.hb .chip:hover{background:var(--a);color:#000}
.hb .chip b{opacity:.5;font-weight:600;margin-left:4px}
.hb .wide{grid-column:1/-1}
.hb .list{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));column-gap:26px;margin-top:6px}
.hb .row{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.05);break-inside:avoid;cursor:pointer}
.hb .row:hover .t{color:var(--a)}
.hb .row .t{flex:0 0 auto;max-width:60%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hb .row .m{flex:1 1 auto;min-width:0;text-align:right;color:rgba(255,255,255,.35);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.hb .more{margin-top:10px;font-size:12px;font-weight:600;color:var(--a);cursor:pointer}
.hb .g{color:#30d158}.hb .r{color:#ff453a}
@media (max-width:700px){.hb{grid-template-columns:repeat(2,minmax(0,1fr))}.hb .hero{grid-column:span 2}}
`;
document.head.appendChild(css);

const el = (tag, cls, txt, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (parent) parent.appendChild(e); return e; };
const open = (path) => { const f = app.vault.getAbstractFileByPath(path);
  if (f) app.workspace.getLeaf(false).openFile(f); else app.workspace.openLinkText(path, cur.file.path, false); };
const linkTarget = (v) => { const s = String(v ?? "").replace(/^\[\[|\]\]$/g, "").split("|")[0].split("#")[0].trim();
  if (!s) return null;
  // same name can exist in other folders (Models, Reviews…): prefer the ICT Concepts note
  const name = s.split("/").pop().toLowerCase();
  const pref = app.vault.getMarkdownFiles().find(f => f.path.startsWith("02 - ICT Concepts/") && !f.path.includes("/Old Stuff/") && f.basename.toLowerCase() === name);
  return pref || app.metadataCache.getFirstLinkpathDest(s, cur.file.path); };

// ---- concepts of this hub
const cList = [].concat(fm.concepts || []).map(v => (v && v.path) ? app.vault.getAbstractFileByPath(v.path) : linkTarget(v)).filter(Boolean);
const cPaths = new Set(cList.map(f => f.path));

// ---- sources: notes that link to any hub concept
const CATS = [
  ["X Spaces", p => p.includes("/01 - ICT X Spaces/")],
  ["TRU",      p => p.includes("/02 - Trader Round Up/")],
  ["Videos",   p => p.startsWith("05 - ICT Videos/") || p.startsWith("11 - Claude/Video Notes/")],
  ["Lectures", p => p.startsWith("01 - Study Notes/01 - ICT Mentorships/") || p.startsWith("01 - Study Notes/02 - ICT Courses")],
  ["Tweets",   p => p.startsWith("01 - Study Notes/04 - ICT Twitter/")],
  ["Forum",    p => p.startsWith("04 - ICT Forum/")],
  ["Models",   p => p.startsWith("03 - Models/")],
  ["Journal",  p => p.startsWith("08 - Journal/")],
  ["📝 Reviews", p => p.startsWith("06 - Reviews/")],
];
const rl = app.metadataCache.resolvedLinks;
const perConcept = new Map(cList.map(f => [f.path, 0]));
const src = new Map(); // path -> Set(concept basenames)
for (const [from, tos] of Object.entries(rl)) {
  if (from === cur.file.path || cPaths.has(from) || from.startsWith("99 - Archive/") || from.startsWith("10 - Templates/")) continue;
  if (((app.metadataCache.getCache(from) || {}).frontmatter || {}).type === "trade") continue;
  for (const c of cPaths) if (tos[c]) {
    if (!src.has(from)) src.set(from, new Set());
    src.get(from).add(c.split("/").pop().replace(/\.md$/, ""));
    perConcept.set(c, perConcept.get(c) + 1);
  }
}
const buckets = Object.fromEntries(CATS.map(([k]) => [k, []]));
for (const [p, set] of src) { const c = CATS.find(([, t]) => t(p)); if (c) buckets[c[0]].push({ p, set }); }
// daily reviews: the review PDFs each concept note links to (its "📝 Mentions in Daily Reviews" block)
const rv = new Map();
for (const c of cPaths) for (const to of Object.keys(rl[c] || {})) if (to.startsWith("06 - Reviews/")) {
  if (!rv.has(to)) rv.set(to, new Set()); rv.get(to).add(c.split("/").pop().replace(/\.md$/, ""));
}
for (const [p, set] of rv) buckets["📝 Reviews"].push({ p, set, label: p.split("/")[1] + " · " + p.split("/").pop().replace(/\.pdf$/i, "") });
for (const k in buckets) buckets[k].sort((a, b) => b.set.size - a.set.size || b.p.localeCompare(a.p, undefined, { numeric: true }));

// ---- trade → concepts sync (rules in trade-concepts.json). Writes only the `concepts:` block of type: trade notes, only when it changed.
try {
  const W = window.__drkTradeSync || (window.__drkTradeSync = { t: 0 });
  if (Date.now() - W.t > 60000) {
    W.t = Date.now();
    const rf = "11 - Claude/Apps/Hubs/trade-concepts.json";
    const rules = JSON.parse(await app.vault.adapter.read(rf)).rules || [];
    const fl = (v) => [].concat(v ?? []).map(x => String(x ?? "")).join(" | ");
    for (const f of app.vault.getMarkdownFiles()) {
      if (!(f.path.startsWith("08 - Journal/") || f.path.startsWith("03 - Models/"))) continue;
      const fm0 = (app.metadataCache.getFileCache(f) || {}).frontmatter;
      if (!fm0 || fm0.type !== "trade") continue;
      const want = [];
      for (const [k, rx, cs] of rules) { const v = fl(fm0[k]); if (v.replace(/[\s|]/g, "") && new RegExp(rx, "i").test(v)) for (const c of cs) if (!want.includes(c)) want.push(c); }
      const have = [].concat(fm0.concepts || []).map(x => String(x).replace(/^\[\[|\]\]$/g, ""));
      if (want.length === have.length && want.every((c, i) => c === have[i])) continue;
      const block = "concepts:\n" + want.map(c => `  - "[[${c}]]"`).join("\n") + "\n";
      await app.vault.process(f, (t) => {
        const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---/); if (!m) return t;
        let y = m[1] + "\n";
        if (/^concepts:/m.test(y)) y = y.replace(/^concepts:.*\n(?:[ \t]+-.*\n)*/m, want.length ? block : "");
        else if (want.length) y += block;
        return "---\n" + y.replace(/\n$/, "") + "\n---" + t.slice(m[0].length);
      });
    }
  }
} catch (e) { console.warn("drk trade-concepts sync", e); }

// ---- trades
const re = fm.match ? new RegExp(fm.match, "i") : null;
const flat = (v) => [].concat(v ?? []).map(x => (x && x.path) ? x.path : String(x ?? "")).join(" | ");
const trades = dv.pages('"08 - Journal" or "03 - Models"').where(p => p.type === "trade").array().filter(p => {
  const cc = [].concat(p.concepts || []).map(x => (x && x.path) ? x.path : (linkTarget(x)?.path)).filter(Boolean);
  if (cc.some(x => cPaths.has(x))) return true;
  if (!re) return false;
  return ["Entry Model", "Notes", "Alignment", "Market Maker Model", "Opening Range", "Silver Bullet", "Macro", "Daily Profile"].some(k => re.test(flat(p[k])));
});
const pnl = trades.reduce((s, t) => s + (Number(t.PnL) || 0), 0);
const wins = trades.filter(t => /win/i.test(flat(t.Outcome))).length;
const wr = trades.length ? Math.round(100 * wins / trades.length) : 0;

// ---- render
const root = el("div", "hb", null, host);
root.style.setProperty("--a", ACC);
const hx = ACC.replace("#", ""); const rgb = [0, 2, 4].map(i => parseInt(hx.slice(i, i + 2), 16));
root.style.setProperty("--gl", `rgba(${rgb.join(",")},.42)`);

const total = src.size;
const hero = el("div", "bx hero", null, root);
el("h4", null, "🧭 Concept Hub", hero);
const hb = el("div", null, null, hero);
const big = el("div", "big", fm.hub || cur.file.name, hb);
el("div", "sub", `${cList.length} concepts · ${total} notes link here` + (rv.size ? ` · ${rv.size} daily reviews` : ""), hb);
const chips = el("div", "chips", null, hero);
for (const f of cList) { const c = el("span", "chip", f.basename, chips); el("b", null, String(perConcept.get(f.path)), c); c.onclick = () => open(f.path); }

// trade tile (2 cols)
const tt = el("div", "bx", null, root); tt.style.gridColumn = "span 2";
el("h4", null, "📈 My trades with this", tt);
const tr = el("div", null, null, tt); tr.style.display = "flex"; tr.style.gap = "26px"; tr.style.alignItems = "flex-end";
const t1 = el("div", null, null, tr); el("div", "n acc", String(trades.length), t1); el("div", "sub", "trades", t1);
const t2 = el("div", null, null, tr); el("div", "n", trades.length ? wr + "%" : "–", t2); el("div", "sub", "win rate", t2);
const t3 = el("div", null, null, tr); el("div", "n " + (pnl >= 0 ? "g" : "r"), trades.length ? (pnl >= 0 ? "+$" : "−$") + Math.abs(Math.round(pnl)).toLocaleString() : "–", t3); el("div", "sub", "PnL", t3);
if (!trades.length) el("div", "sub", "No trade tagged yet. Add the concept to a trade's concepts list.", tt).style.marginTop = "8px";

// count tiles
const LIST = el("div", "bx wide", null, null);
let sel = null;
const showList = (k) => {
  LIST.empty?.(); LIST.innerHTML = "";
  const arr = k === "📈 Trades" ? trades.map(t => ({ p: t.file.path, m: `${flat(t.Outcome)} · ${Number(t.PnL) || 0}` }))
                               : buckets[k].map(x => ({ p: x.p, m: [...x.set].join(" · "), label: x.label }));
  el("h4", null, `${k} · ${arr.length}`, LIST);
  const L = el("div", "list", null, LIST); let n = 0;
  const draw = (lim) => { L.innerHTML = ""; for (const x of arr.slice(0, lim)) {
      const r = el("div", "row", null, L); r.title = x.p.split("/").pop().replace(/\.md$/, "") + (x.m ? "  ·  " + x.m : ""); el("span", "t", x.label || x.p.split("/").pop().replace(/\.md$/, ""), r); el("span", "m", x.m, r); r.onclick = () => open(x.p); } };
  draw(24);
  if (arr.length > 24) { const m = el("div", "more", `Show all ${arr.length} →`, LIST); m.onclick = () => { draw(9999); m.remove(); }; }
};
const keys = [...CATS.map(([k]) => k).filter(k => buckets[k].length), ...(trades.length ? ["📈 Trades"] : [])];
const top = Math.max(1, ...keys.map(k => k === "📈 Trades" ? trades.length : buckets[k].length));
const tiles = [];
for (const k of keys) {
  const n = k === "📈 Trades" ? trades.length : buckets[k].length;
  const b = el("div", "bx k", null, root); tiles.push(b);
  el("h4", null, k, b); el("div", "n", String(n), b);
  const ti = el("div", "ticks", null, b); const f = Math.max(1, Math.round(12 * n / top));
  for (let i = 0; i < 12; i++) { const t = el("i", i < f ? "f" : "", null, ti); t.style.height = (35 + 65 * ((i + 1) / 12)) + "%"; }
  b.onclick = () => { tiles.forEach(x => x.classList.remove("on")); b.classList.add("on"); showList(k); };
}
root.appendChild(LIST);
if (keys.length) { tiles[0].classList.add("on"); showList(keys[0]); } else el("div", "sub", "No notes link to these concepts yet.", LIST);
