// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Weekly Outlook hub panel (minimal) */
const CORE = "11 - Claude/Apps/Journal/Outlook/drk-journal.js";
if (!window.DrkJournal || !window.DrkJournal.alignment || !window.DrkJournal.earningsBetween) {
  try { const N = window.__drkNotice || (typeof Notice !== "undefined" ? Notice : undefined); (new Function("Notice", await app.vault.adapter.read(CORE)))(N); } catch (e) { dv.paragraph("❌ " + e.message); }
}
const J = window.DrkJournal;
const file = app.vault.getAbstractFileByPath(dv.current().file.path);
const fm = J ? J.fmOf(file) : {};
const A = v => J ? J.arr(v) : [].concat(v || []);
const host = dv.container;
/* reload-fix 2026-12-11: keep the panel height while Dataview re-renders, so the note does not jump while typing */
{ const PH = window.__drkPH || (window.__drkPH = {}); const pk = "weekly-panel:" + dv.current().file.path;
  if (PH[pk]) host.style.minHeight = PH[pk] + "px";
  if (!host.__drkRO) { host.__drkRO = new ResizeObserver(() => { const h = host.scrollHeight; if (h > 40 && !host.style.minHeight) PH[pk] = h; }); host.__drkRO.observe(host); }
  clearTimeout(host.__drkHT); host.__drkHT = setTimeout(() => { host.style.minHeight = ""; }, 2500); }
host.empty();

if (!document.getElementById("drk-wkhub-css")) {
  const st = document.createElement("style"); st.id = "drk-wkhub-css";
  st.textContent = `
  .drk-hub .metadata-container{display:none!important}
  .wk{font-family:var(--font-interface);max-width:760px;margin:2px 0 22px;color:#d8d8e2}
  .wk-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px}
  .wk-title{font-size:1.05em;font-weight:700;letter-spacing:.2px;color:#f0f0f6}
  .wk-sub{font-size:.78em;color:#6f6f7d;margin-left:8px;font-weight:500}
  .wk-edit{cursor:pointer;font-size:.75em;color:#8b8b9a;background:none;border:1px solid #23232d;border-radius:8px;padding:3px 10px}
  .wk-edit:hover{color:#fff;border-color:#4a4a5a}
  .wk-row{display:flex;flex-wrap:wrap;gap:18px;padding:10px 0;border-top:1px solid #16161d}
  .wk-f{min-width:110px}
  .wk-k{font-size:.62em;text-transform:uppercase;letter-spacing:1.1px;color:#5f5f6e;margin-bottom:3px}
  .wk-v{font-size:.9em;font-weight:600;color:#e6e6ee}
  .wk-muted{color:#4d4d58!important;font-weight:500}
  .bull{color:#4ade80!important}.bear{color:#f87171!important}.neu{color:#9ca3af!important}
  .wk-status{display:inline-block;font-size:.78em;font-weight:700;padding:3px 10px;border-radius:999px;border:1px solid #2a2a34}
  .wk-status.ok{color:#4ade80;border-color:#1d4d31}.wk-status.warn{color:#fbbf24;border-color:#5a4410}.wk-status.mixed{color:#9ca3af}
  .wk-votes{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:.8em}
  .wk-vote{display:flex;align-items:center;gap:5px;color:#a1a1ad}
  .wk-dot{width:7px;height:7px;border-radius:50%;background:#3a3a44;display:inline-block}
  .wk-dot.bull{background:#4ade80}.wk-dot.bear{background:#f87171}
  .wk details{margin-top:6px}.wk summary{cursor:pointer;font-size:.72em;color:#5f5f6e;list-style:none}
  .wk summary::-webkit-details-marker{display:none}
  .wk-why{font-size:.76em;color:#7b7b88;margin-top:4px;line-height:1.6}
  .wk-days{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;width:100%}
  .wk-day{border:1px solid #1b1b23;border-radius:10px;padding:7px 8px;cursor:default;min-height:52px}
  .wk-day.has{cursor:pointer}.wk-day.has:hover{border-color:#34343f}
  .wk-dn{font-size:.68em;color:#6f6f7d;font-weight:700;letter-spacing:.6px}
  .wk-dv{font-size:.82em;font-weight:700;margin-top:3px}
  .wk-dp{font-size:.72em;margin-top:2px;color:#8b8b98}
  .wk-ev{font-size:.8em;color:#b9b9c4;line-height:1.7}
  .wk-ev b{color:#f87171;font-weight:700}
  .wk-links a{font-size:.78em;color:#7f9cf5;margin-right:14px;text-decoration:none}
  `;
  document.head.appendChild(st);
}
if (!J) return;
const cls = v => /bull|buy/i.test(v) ? "bull" : /bear|sell/i.test(v) ? "bear" : "neu";
const mon = window.moment(String(fm["Week Of"]), "YYYY-MM-DD");
const root = host.createDiv({ cls: "wk" });
const open = (f) => app.workspace.getLeaf(false).openFile(f);

/* header */
const hd = root.createDiv({ cls: "wk-head" });
const tl = hd.createDiv(); tl.createSpan({ cls: "wk-title", text: `Week of ${mon.isValid() ? mon.format("D MMM") : fm["Week Of"]}` });
tl.createSpan({ cls: "wk-sub", text: A(fm.Week).join("") + (fm["Data Updated"] ? ` · data ${window.moment(String(fm["Data Updated"])).format("D MMM")}` : "") });
const hb = hd.createDiv(); hb.style.display = "flex"; hb.style.gap = "6px";
const ub = hb.createEl("button", { cls: "wk-edit", text: "↻ Data" }); ub.onclick = () => J.updateMarketData && J.updateMarketData(file);
const eb = hb.createEl("button", { cls: "wk-edit", text: A(fm["Weekly Bias"]).length ? "Edit plan" : "Fill plan" }); eb.onclick = () => J.fillWeeklyPlan(file);
/* auto-refresh once per session when data is older than 2 days */
try {
  const du = fm["Data Updated"] ? window.moment(String(fm["Data Updated"])) : null;
  window.__drkAuto = window.__drkAuto || {};
  if (J.updateMarketData && (!du || window.moment().diff(du, "days") >= 1) && !window.__drkAuto[file.path] && window.moment().isBefore(window.moment(String(fm["Week Of"])).add(5, "day"))) { window.__drkAuto[file.path] = 1; setTimeout(() => J.updateMarketData(file, true), 800); }
} catch (e) {}


/* focus loop — the Focus I set in last week's review */
try {
  const _m = window.moment(String(fm["Week Of"]), "YYYY-MM-DD"); const _pm = _m.clone().isoWeekday(1).subtract(7, "day").format("YYYY-MM-DD");
  const _rf = window.DrkJournal && window.DrkJournal.reviewFile ? window.DrkJournal.reviewFile("week", _pm) : null;
  const _fo = _rf ? (app.metadataCache.getFileCache(_rf)?.frontmatter || {}).Focus : "";
  if (_fo) { const fx = root.createDiv(); fx.style.cssText = "border:1px solid rgba(251,191,36,.28);background:rgba(251,191,36,.05);border-radius:12px;padding:9px 14px;margin:0 0 12px;font-size:.84em;line-height:1.45;color:#e6e6ee"; fx.createEl("b", { text: "🎯 This week's focus — " }).style.color = "#fbbf24"; fx.appendText(String(_fo)); fx.style.cursor = "pointer"; fx.onclick = () => app.workspace.getLeaf(false).openFile(_rf); }
} catch (e) {}
/* plan */
const r1 = root.createDiv({ cls: "wk-row" });
const f = (k, v, colored) => { const d = r1.createDiv({ cls: "wk-f" }); d.createDiv({ cls: "wk-k", text: k }); const x = d.createDiv({ cls: "wk-v" }); if (!v) { x.setText("—"); x.addClass("wk-muted"); } else { x.setText(v); if (colored) x.addClass(cls(v)); } };
f("Bias", J.first(fm["Weekly Bias"]), true);
f("Profile", J.first(fm["Weekly Profile"]));
f("DOL", fm["Weekly DOL"] ? `${fm["Weekly DOL Side"] ? (fm["Weekly DOL Side"] === "Buy-side" ? "↑ " : "↓ ") : ""}${fm["Weekly DOL"]}${fm["Weekly DOL Type"] ? " · " + fm["Weekly DOL Type"] : ""}` : "");
f("COT", J.first(fm["COT Bias"]) ? `${J.first(fm["COT Bias"])}${fm["COT View"] ? " · you " + String(fm["COT View"]).toLowerCase() : ""}` : "", true);

/* alignment */
const al = J.alignment(fm, J.first(fm["Weekly Bias"]));
const r2 = root.createDiv({ cls: "wk-row" }); r2.style.display = "block";
r2.createDiv({ cls: "wk-k", text: "Alignment" });
r2.createSpan({ cls: "wk-status " + al.level, text: al.status.replace(/^Market read: /, "Market reads ") });
const vs = r2.createDiv({ cls: "wk-votes" });
al.rows.forEach(x => {
  const v = vs.createDiv({ cls: "wk-vote" });
  v.createSpan({ cls: "wk-dot " + (x.vote === "Bullish" ? "bull" : x.vote === "Bearish" ? "bear" : "") });
  v.createSpan({ text: x.src.replace(/^\S+\s/, "").replace(" (20D trend)", "") });
});
const det = r2.createEl("details"); det.createEl("summary", { text: "why ›" });
const why = det.createDiv({ cls: "wk-why" });
al.rows.forEach(x => why.createDiv({ text: `${x.src.replace(/^\S+\s/, "")}: ${x.raw}${x.vote ? " → " + x.vote : ""}${x.note ? " — " + x.note : ""}` }));

/* the week */
const r3 = root.createDiv({ cls: "wk-row" }); r3.style.display = "block";
r3.createDiv({ cls: "wk-k", text: "The week" });
const days = r3.createDiv({ cls: "wk-days" });
let wpnl = 0, wtr = 0;
for (let i = 0; i < 5; i++) {
  const d = mon.clone().add(i, "day"); const ds = d.format("YYYY-MM-DD");
  const o = J.outlookFor(ds); const ofm = o ? J.fmOf(o) : {};
  const tr = J.tradesFor(ds, o);
  let p = 0; tr.forEach(t => { const v = parseFloat(String(J.fmOf(t).PnL ?? "").replace(/[^0-9.\-]/g, "")); if (!isNaN(v)) p += v; });
  wpnl += p; wtr += tr.length;
  const c = days.createDiv({ cls: "wk-day" + (o ? " has" : "") });
  if (o) c.onclick = () => open(o);
  c.createDiv({ cls: "wk-dn", text: d.format("ddd D").toUpperCase() });
  const b = J.first(ofm["Daily Bias"]);
  const mark = ofm["Reviewed"] ? (ofm["Bias Correct"] === "Yes" ? " ✓" : ofm["Bias Correct"] === "No" ? " ✗" : "") : "";
  c.createDiv({ cls: "wk-dv " + (b ? cls(b) : "wk-muted"), text: b ? b + mark : (o ? "—" : "") });
  if (tr.length) c.createDiv({ cls: "wk-dp " + (p >= 0 ? "bull" : "bear"), text: `${tr.length}T · ${(p >= 0 ? "+" : "") + p.toFixed(0)}$` });
}
if (wtr) r3.createDiv({ cls: "wk-dp", text: `${wtr} trades · ${(wpnl >= 0 ? "+" : "") + wpnl.toFixed(2)} $` }).style.marginTop = "6px";

/* earnings this week (NQ heavyweights) */
if (J.earningsBetween && mon.isValid()) {
  const ern = await J.earningsBetween(mon.format("YYYY-MM-DD"), mon.clone().add(4, "day").format("YYYY-MM-DD"));
  const re = root.createDiv({ cls: "wk-row" }); re.style.display = "block";
  re.createDiv({ cls: "wk-k", text: "Earnings this week" });
  if (!ern.length) re.createDiv({ cls: "wk-muted", text: "No big NQ earnings this week" }).style.fontSize = ".8em";
  ern.forEach(x => {
    const r = re.createDiv(); r.style.cssText = "display:grid;grid-template-columns:70px 10px 64px minmax(0,1fr) 46px;gap:10px;align-items:center;padding:6px 0;border-top:1px solid #121218;font-size:.82em";
    const d = window.moment(x.d, "YYYY-MM-DD");
    r.createSpan({ text: d.format("ddd D") }).style.color = "#8b8b9a";
    const dot = r.createSpan(); dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${x.tier === "mega" ? "#f87171" : "#fb923c"};box-shadow:0 0 8px ${x.tier === "mega" ? "#f87171" : "#fb923c"}`;
    const tk = r.createSpan({ text: x.t }); tk.style.cssText = "font-weight:700;color:#f0f0f6";
    const nm = r.createSpan({ text: `${x.n} — ${J.earningsHint(x, x.d)}` }); nm.style.cssText = "color:#9a9aa8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"; nm.title = nm.textContent;
    const w = r.createSpan({ text: x.w + (x.c ? "" : "?") }); w.style.cssText = "text-align:right;font-size:.85em;color:" + (x.w === "TBA" ? "#6f6f7d" : "#c9c9d6"); w.title = x.v || (x.c ? "confirmed" : "date/time not confirmed"); r.title = x.v || "";
  });
}

/* key events + sources */
const k = String(fm["Week Of"]);
const cotF = app.vault.getMarkdownFiles().find(x => x.basename === k + "-nasdaq-weekly-outlook");
const apF = app.vault.getMarkdownFiles().find(x => x.basename === "Weekly Approach " + k);
const r4 = root.createDiv({ cls: "wk-row" }); r4.style.display = "block";
r4.createDiv({ cls: "wk-k", text: "Key events" });
const ev = r4.createDiv({ cls: "wk-ev" });
if (J.marketCalendar) {
  const cal = J.marketCalendar(mon.format("YYYY-MM-DD"), mon.clone().add(7, "day").format("YYYY-MM-DD"));
  cal.forEach(c => { const l = ev.createDiv(); l.style.color = c.kind === "roll" ? "#93c5fd" : "#fbbf24"; l.setText("⚠ " + c.text); });
}
if (apF) {
  const txt = await app.vault.cachedRead(apF);
  const rows = txt.split("\n").filter(l => /^\|\s*\*\*/.test(l)).map(l => l.split("|").map(c => c.replace(/\*\*/g, "").trim()).filter(Boolean));
  if (rows.length) rows.forEach(c => { const line = ev.createDiv(); line.createEl("b", { text: (c[0] || "").replace(/\s\d+\s\w+$/, "") + " " }); line.createSpan({ text: `${(c[1] || "").split("/")[0].trim()} ET · ${c[2] || ""}` }); });
  else ev.createDiv({ cls: "wk-muted", text: "—" });
} else ev.createDiv({ cls: "wk-muted", text: "No Weekly Approach note this week" });
const ln = r4.createDiv({ cls: "wk-links" }); ln.style.marginTop = "8px";
const L = (t, f2) => { if (!f2) return; const a = ln.createEl("a", { text: t, href: f2.path }); a.onclick = e => { e.preventDefault(); open(f2); }; };
L("COT report ↗", cotF); L("Weekly approach ↗", apF);
