<%*
const cfgFile = app.vault.getMarkdownFiles().find(f => app.metadataCache.getFileCache(f)?.frontmatter?.config === "trade-field-options");
const cfg = cfgFile ? (app.metadataCache.getFileCache(cfgFile).frontmatter || {}) : {};
const pick = async (key, ph) => {
  const o = Array.isArray(cfg[key]) ? cfg[key] : [];
  if (!o.length) return "";
  const v = await tp.system.suggester(o, o, false, (ph || key) + "   (Esc = skip)");
  return v == null ? "" : v;
};
const pickMulti = async (key, ph) => {
  const o = Array.isArray(cfg[key]) ? cfg[key] : [];
  if (!o.length) return [];
  const chosen = [];
  while (true) {
    const rem = o.filter(x => !chosen.includes(x));
    if (!rem.length) break;
    const disp = ["✓ Done"].concat(rem);
    const vals = ["__done__"].concat(rem);
    const lbl = (ph || key) + (chosen.length ? "  [" + chosen.join(", ") + "]" : "") + "   (Done/Esc = finish)";
    const v = await tp.system.suggester(disp, vals, false, lbl);
    if (v == null || v === "__done__") break;
    chosen.push(v);
  }
  return chosen;
};
/* ---- Dr.krem: when the trade is opened from a Daily Outlook (Add Trade / Alt+T) ---- */
const ctx = window.__drkTradeCtx || null; window.__drkTradeCtx = null;
const pfm = ctx ? (ctx.fm || {}) : {};
const parr = v => v == null || v === "" ? [] : (Array.isArray(v) ? v : [v]).map(x => String(x)).filter(Boolean);
const pickP = async (key, ph, planned) => {
  const pl = parr(planned);
  if (!ctx || !pl.length) return await pick(key, ph);
  const o = Array.isArray(cfg[key]) ? cfg[key] : [];
  const rest = o.filter(x => !pl.includes(x));
  const disp = pl.map(x => "✓ As planned: " + x).concat(rest);
  const vals = pl.concat(rest);
  const v = await tp.system.suggester(disp, vals, false, (ph || key) + "   (Esc = skip)");
  return v == null ? "" : v;
};
/* ---- Dr.krem: one-form trade entry — the form + maths live in 11 - Claude/Apps/Journal/Trade/trade-form.js (same form as "✎ Edit trade" on the card) ---- */
const TF = (0, eval)(await app.vault.adapter.read("11 - Claude/Apps/Journal/Trade/trade-form.js"));
const R = (await TF.open({ app, Modal: tp.obsidian.Modal, ctx })) || {};
const fields = TF.toFields(R);
const fv = k => { const x = fields.find(f => f[0] === k); return x ? x[1] : ""; };
const date = String(fv("Date") || "");
const direction = fv("Direction"), session = fv("Session"), macro = fv("Macro");
let fm = "---\n";
fm += "type: trade\n";
fm += "cssclasses:\n  - drk-trade\n";
fm += TF.yaml(fields);
if (ctx) {
  const ps = parr(pfm["Session"]), pm = parr(pfm["Macro"]), pb = parr(pfm["Daily Bias"])[0] || "";
  const A = v => [].concat(v || []).filter(Boolean);
  const okS = !ps.length || !A(session).length || A(session).some(x => ps.includes(x));
  const okM = !pm.length || !A(macro).length || A(macro).some(x => pm.includes(x));
  const okD = !pb || pb === "Neutral" || !direction || (pb === "Bullish" && direction === "Long") || (pb === "Bearish" && direction === "Short");
  fm += "Outlook: \"[[" + ctx.outlookName + "]]\"\n";
  fm += "In Plan: " + ((okS && okM && okD) ? "Yes" : "No") + "\n";
}
fm += "---\n";
tR += fm;
tR += "```dataviewjs\nawait dv.view(\"11 - Claude/Apps/Journal/Trade/trade-card\")\n```\n";

/* Forex Factory — only the day's USD orange (medium) + red (high) events; nothing if there are none */
try {
  const dayET = d => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const tET = d => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit", hour12: true }).format(d).replace(" ", "").toLowerCase();
  const esc = x => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let ev = [];
  for (const u of ["https://nfs.faireconomy.media/ff_calendar_thisweek.json", "https://nfs.faireconomy.media/ff_calendar_lastweek.json"]) {
    try { const r = await tp.obsidian.requestUrl({ url: u, method: "GET" }); const data = Array.isArray(r.json) ? r.json : JSON.parse(r.text || "[]");
      const d = data.filter(e => (e.country === "USD" || e.country === "All") && dayET(new Date(e.date)) === date); if (d.length) { ev = d; break; } } catch (e) {}
  }
  ev = ev.filter(e => e.impact === "High" || e.impact === "Medium").sort((a, b) => new Date(a.date) - new Date(b.date));
  if (ev.length) {
    const IC = { High: "#f87171", Medium: "#fb923c" };
    const GRID = "display:grid;grid-template-columns:62px 10px minmax(0,1fr) 62px 62px;gap:12px;align-items:center;";
    const nH = ev.filter(e => e.impact === "High").length, nM = ev.length - nH;
    const dl = window.moment(date, "YYYY-MM-DD").format("ddd D MMM");
    let h = `<div style="max-width:760px;border:1px solid rgba(255,255,255,.075);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0));padding:16px 8px 8px;font-family:var(--font-interface);font-size:13px;line-height:1.35;color:rgba(255,255,255,.92)">`;
    h += `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:0 10px 12px"><span style="font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.46);font-weight:600">News that mattered · ${dl}</span><span style="font-size:11px;color:rgba(255,255,255,.38);white-space:nowrap">${nH ? `<span style="color:#f87171">${nH} high</span>` : ""}${nH && nM ? " · " : ""}${nM ? `<span style="color:#fb923c">${nM} medium</span>` : ""} · NY time</span></div>`;
    h += `<div style="${GRID}padding:0 10px 6px;font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.28)"><span></span><span></span><span></span><span style="text-align:right">Fcst</span><span style="text-align:right">Prev</span></div>`;
    let lastT = "";
    ev.forEach(e => { const tt = tET(new Date(e.date)); const showT = tt !== lastT; lastT = tt; const hi = e.impact === "High"; const c = IC[e.impact];
      h += `<div style="${GRID}padding:9px 10px;border-top:1px solid rgba(255,255,255,.045);${hi ? "background:rgba(248,113,113,.08);border-radius:10px;" : ""}">`;
      h += `<span style="font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;color:${hi ? "#f87171" : "rgba(255,255,255,.5)"}">${showT ? tt.replace(/(am|pm)$/, ' <span style="opacity:.6">$1</span>') : ""}</span>`;
      h += `<span style="width:8px;height:8px;border-radius:50%;background:${c};box-shadow:0 0 8px ${c}"></span>`;
      h += `<span style="color:${hi ? "#fff" : "rgba(255,255,255,.92)"};font-weight:${hi ? 600 : 500}">${esc(e.title)}</span>`;
      h += `<span style="text-align:right;font-size:12px;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.78)">${esc(e.forecast)}</span>`;
      h += `<span style="text-align:right;font-size:12px;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.4)">${esc(e.previous)}</span></div>`; });
    h += `</div>`;
    tR += "\n" + h + "\n\n";
  }
} catch (e) {}
-%>



<mark style="background: #D2B3FFA6;">Psychology Section / Brief Recap</mark>


<mark style="background: #FF5582A6;">Negative Things!</mark>
- 

<mark style="background: #FF5582A6;">My entry vs best entry</mark> (chart: where I got in, where the clean entry was, why I didn't wait)


> [!warning] Rule for next time
> 


<mark style="background: #BBFABBA6;">Positive Things!</mark>
- 



==DXY Layout ->==



==Monthly Timeframe -> Roadmaps==



==Daily Timeframe ->==



==4h Timeframe ->==



==1h/1m Timeframes Weekly/Daily Hs&Ls ->==
<mark style="background: #CACFD9A6;">1h Chart</mark>

<mark style="background: #CACFD9A6;">1m Chart</mark>



==30m/1m Timeframes NW/DOGs Layout ->==
<mark style="background: #CACFD9A6;">30m Chart</mark>

<mark style="background: #CACFD9A6;">1m Chart</mark>



==15m/1m Timeframes ORGs Layout ->==
<mark style="background: #CACFD9A6;">15m Chart</mark>

<mark style="background: #CACFD9A6;">1m Chart</mark>



==15m/1m Timeframes SMTs Layout ->==
<mark style="background: #CACFD9A6;">15m Chart</mark>

<mark style="background: #CACFD9A6;">1m Chart</mark>



==15m Timeframe ->==



==5m Timeframe ->==



==1m Timeframes -> ==
<mark style="background: #BBFABBA6;">TopstepX Review</mark>



<mark style="background: #ABF7F7A6;">Extra RoadMap</mark>


---

[📡 free trading signals — daily picks](https://194-242-56-10.sslip.io/m/gh)
