// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Daily Outlook panel (minimal, same style as the weekly hub) */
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
{ const PH = window.__drkPH || (window.__drkPH = {}); const pk = "outlook-panel:" + dv.current().file.path;
  if (PH[pk]) host.style.minHeight = PH[pk] + "px";
  if (!host.__drkRO) { host.__drkRO = new ResizeObserver(() => { const h = host.scrollHeight; if (h > 40 && !host.style.minHeight) PH[pk] = h; }); host.__drkRO.observe(host); }
  clearTimeout(host.__drkHT); host.__drkHT = setTimeout(() => { host.style.minHeight = ""; }, 2500); }
host.empty();

if (!document.getElementById("drk-daybase-css")) {
  /* shared minimal CSS (same as weekly panel) */
  const st = document.createElement("style"); st.id = "drk-daybase-css";
  st.textContent = `
  .drk-hub .metadata-container{display:none!important}
  .wk{font-family:var(--font-interface);max-width:760px;margin:2px 0 22px;color:#d8d8e2}
  .wk-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px;gap:8px;flex-wrap:wrap}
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
  .wk-dp{font-size:.72em;margin-top:2px;color:#8b8b98}
  .wk-links a{font-size:.78em;color:#7f9cf5;margin-right:14px;text-decoration:none}
  `;
  document.head.appendChild(st);
}
if (!document.getElementById("drk-day-css")) {
  const st = document.createElement("style"); st.id = "drk-day-css";
  st.textContent = `
  .wk-brief{font-size:.85em;color:#a9a9b6;font-style:italic;line-height:1.5;width:100%}
  .wk-pill{font-size:.72em;font-weight:700;padding:2px 9px;border-radius:999px;border:1px solid #2a2a34;color:#8b8b9a}
  .wk-pill.ok{color:#93c5fd;border-color:#1e3a5f}.wk-pill.warn{color:#fbbf24;border-color:#5a4410}
  .wk-act{cursor:pointer;font-size:.75em;font-weight:700;color:#e6e6ee;background:#14141c;border:1px solid #2a2a38;border-radius:8px;padding:3px 10px}
  .wk-act:hover{border-color:#7f6bff}
  .wk-tr{display:grid;grid-template-columns:1.6fr 1fr .7fr .8fr .7fr .7fr;gap:6px;font-size:.8em;padding:5px 0;border-bottom:1px solid #121218;width:100%}
  .wk-tr.h{color:#5f5f6e;font-size:.65em;text-transform:uppercase;letter-spacing:1px}
  .wk-tr a{color:#e6e6ee;text-decoration:none}
  `;
  document.head.appendChild(st);
}
if (!J) return;
const cls = v => /bull|buy/i.test(v) ? "bull" : /bear|sell/i.test(v) ? "bear" : "neu";
const m = window.moment(String(fm.Date), "YYYY-MM-DD");
const open = f => app.workspace.getLeaf(false).openFile(f);
const root = host.createDiv({ cls: "wk" });

/* header */
const hd = root.createDiv({ cls: "wk-head" });
const tl = hd.createDiv(); tl.createSpan({ cls: "wk-title", text: m.isValid() ? m.format("dddd D MMM") : String(fm.Date) });
tl.createSpan({ cls: "wk-sub", text: A(fm.Week).join("") });
const right = hd.createDiv(); right.style.display = "flex"; right.style.gap = "8px"; right.style.alignItems = "center";
const locked = fm["Locked"];
const changed = locked && fm["Plan Hash"] && J.planHash(fm) !== String(fm["Plan Hash"]);
if (locked) right.createSpan({ cls: "wk-pill " + (changed ? "warn" : "ok"), text: changed ? "⚠ changed after lock" : "🔒 " + String(locked).replace(/^\d{4}-\d\d-\d\d /, "") });
else {
  if (J.editPlan) { const eb = right.createEl("button", { cls: "wk-edit", text: "✎ Edit plan" }); eb.onclick = () => J.editPlan(file); }
  const lb = right.createEl("button", { cls: "wk-edit", text: "🔒 Lock" }); lb.onclick = () => J.lock(file);
}
if (J.exportOutlook) { const xb = right.createEl("button", { cls: "wk-edit", text: "⇪ Export" }); xb.title = "One .html file with all charts — send it on Telegram"; xb.onclick = () => J.exportOutlook(file); }
const ab = right.createEl("button", { cls: "wk-act", text: "＋ Trade" }); ab.onclick = () => J.addTrade(file);


/* focus loop — the Focus I set in last week's review */
try {
  const _m = window.moment(String(fm.Date), "YYYY-MM-DD"); const _pm = _m.clone().isoWeekday(1).subtract(7, "day").format("YYYY-MM-DD");
  const _rf = window.DrkJournal && window.DrkJournal.reviewFile ? window.DrkJournal.reviewFile("week", _pm) : null;
  const _fo = _rf ? (app.metadataCache.getFileCache(_rf)?.frontmatter || {}).Focus : "";
  if (_fo) { const fx = root.createDiv(); fx.style.cssText = "border:1px solid rgba(251,191,36,.28);background:rgba(251,191,36,.05);border-radius:12px;padding:9px 14px;margin:0 0 12px;font-size:.84em;line-height:1.45;color:#e6e6ee"; fx.createEl("b", { text: "🎯 This week's focus — " }).style.color = "#fbbf24"; fx.appendText(String(_fo)); fx.style.cursor = "pointer"; fx.onclick = () => app.workspace.getLeaf(false).openFile(_rf); }
} catch (e) {}
/* Desk brief (Desk OS, 2026-12-09): risk · costliest leak · edge for today's plan · COT · my rules — 11 - Claude/Apps/Desk/desk-brief.js */
try { (new Function("app", await app.vault.adapter.read("11 - Claude/Apps/Desk/desk-brief.js")))(app); await window.DrkDeskBrief(root, fm, file); } catch (e) { console.warn("Desk brief:", e); }
/* market calendar warning for this day (holiday / early close / roll) */
if (J.marketCalendar && m.isValid()) {
  const cal = J.marketCalendar(m.format("YYYY-MM-DD"), m.clone().add(1, "day").format("YYYY-MM-DD")).filter(c => c.date === m.format("YYYY-MM-DD") || c.kind === "holiday");
  cal.forEach(c => { const w = root.createDiv({ cls: "wk-status " + (c.kind === "roll" ? "mixed" : "warn"), text: "⚠ " + c.text }); w.style.marginBottom = "8px"; });
}
/* plan */
const r1 = root.createDiv({ cls: "wk-row" });
const f = (k, v, colored) => { const d = r1.createDiv({ cls: "wk-f" }); d.createDiv({ cls: "wk-k", text: k }); const x = d.createDiv({ cls: "wk-v" }); if (!v) { x.setText("—"); x.addClass("wk-muted"); } else { x.setText(v); if (colored) x.addClass(cls(v)); } };
f("Bias", J.first(fm["Daily Bias"]), true);
f("Daily profile", J.first(fm["Daily Profile"]));
if (m.isoWeekday() === 5 || fm["TGIF Expected"]) f("🎉 TGIF", fm["TGIF Expected"] ? ({ Yes: "Expected", No: "Not expected", Unsure: "Unsure" }[fm["TGIF Expected"]] || String(fm["TGIF Expected"])) : "");
const dolTxt = [fm["DOL 1"] ? `${fm["DOL Side"] === "Sell-side" ? "↓ " : fm["DOL Side"] ? "↑ " : ""}${fm["DOL 1"]}${fm["DOL 1 Type"] ? " · " + fm["DOL 1 Type"] : ""}` : "", fm["DOL 2"] ? `→ ${fm["DOL 2"]}${fm["DOL 2 Type"] ? " · " + fm["DOL 2 Type"] : ""}` : ""].filter(Boolean).join("  ");
f("DOL", dolTxt);
f("Session", A(fm.Session).join(", "));
if (A(fm.Macro).length) f("Macro", A(fm.Macro).join(", "));
if (A(fm["Silver Bullet"]).length) f("Silver bullet", A(fm["Silver Bullet"]).map(s => s.replace(/\s*\(.*\)/, "")).join(", "));
f("Mind", J.first(fm.Psychology));
if (fm.Brief) r1.createDiv({ cls: "wk-brief", text: "“" + fm.Brief + "”" });

/* earnings that matter for THIS session: today (BMO/AMC) + yesterday after the close (→ today's gap) */
if (J.earningsBetween && m.isValid()) {
  const ds = m.format("YYYY-MM-DD"), prev = m.clone().subtract(m.isoWeekday() === 1 ? 3 : 1, "day").format("YYYY-MM-DD");
  const all = await J.earningsBetween(prev, ds);
  const rel = all.filter(x => x.d === ds || (x.d === prev && x.w === "AMC"));
  rel.forEach(x => {
    const today = x.d === ds; const big = x.tier === "mega";
    const e = root.createDiv(); e.style.cssText = `border:1px solid ${big ? "rgba(248,113,113,.35)" : "rgba(251,146,60,.3)"};background:${big ? "rgba(248,113,113,.06)" : "rgba(251,146,60,.05)"};border-radius:12px;padding:9px 14px;margin:0 0 10px;font-size:.84em;line-height:1.45;color:#e6e6ee`;
    const b = e.createEl("b", { text: `📊 ${x.t} earnings ${today ? (x.w === "AMC" ? "today after the close" : x.w === "BMO" ? "today before the open" : "today (time TBA)") : "last night after the close"} — ` }); b.style.color = big ? "#f87171" : "#fb923c";
    e.appendText(today ? J.earningsHint(x, ds) : (big ? "expect a gap / volatile 9:30 open — the overnight reaction sets today's NDOG" : "possible gap at the open"));
  });
}

/* my own news reminders — editable rules in "08 - Journal/News Reminders.md" (## name / match: / active: / - lines) */
try {
  const NR = app.vault.getAbstractFileByPath("08 - Journal/News Reminders.md");
  if (NR) {
    const txt = (await app.vault.cachedRead(file)).toLowerCase();
    (await app.vault.cachedRead(NR)).split(/^## /m).slice(1).forEach(r => {
      const lines = r.split("\n"); const name = lines[0].trim();
      const get = k => { const l = lines.find(x => x.trim().toLowerCase().startsWith(k + ":")); return l ? l.trim().slice(k.length + 1).trim() : ""; };
      if (/^(no|off|false|0)$/i.test(get("active"))) return;
      const keys = get("match").split(",").map(s => s.trim()).filter(Boolean);
      if (!keys.some(k => txt.includes(k.toLowerCase()))) return;
      const notes = lines.filter(l => /^\s*[-*] /.test(l)).map(l => l.replace(/^\s*[-*] /, "").replace(/\*\*|==|\[\[|\]\]/g, "").trim()).filter(Boolean);
      const e = root.createDiv(); e.style.cssText = "border:1px solid rgba(167,139,250,.32);background:rgba(167,139,250,.06);border-radius:12px;padding:9px 14px;margin:0 0 10px;font-size:.84em;line-height:1.5;color:#e6e6ee;cursor:pointer";
      e.title = "Click to edit your news reminders";
      e.createEl("b", { text: "🔔 " + name + " — my rule" }).style.color = "#a78bfa";
      notes.forEach(n => { const d = e.createDiv(); d.setText("· " + n); });
      e.onclick = () => app.workspace.getLeaf(false).openFile(NR);
    });
  }
} catch (e) {}

/* weekly + alignment */
const wk = J.weeklyFor ? J.weeklyFor(m) : null;
const r2 = root.createDiv({ cls: "wk-row" }); r2.style.display = "block";
r2.createDiv({ cls: "wk-k", text: "Week & alignment" });
if (!wk) {
  r2.createDiv({ cls: "wk-dp", text: "No weekly outlook for this week — Alt+T → Weekly Outlook" });
} else {
  const wfm = J.fmOf(wk);
  try { /* keep the week's market data fresh: once per session, if older than 1 day */
    const du = wfm["Data Updated"] ? window.moment(String(wfm["Data Updated"])) : null;
    window.__drkAuto = window.__drkAuto || {};
    if (J.updateMarketData && (!du || window.moment().diff(du, "days") >= 1) && !window.__drkAuto[wk.path]) { window.__drkAuto[wk.path] = 1; setTimeout(() => J.updateMarketData(wk, true), 1200); }
  } catch (e) {}
  const line = r2.createDiv({ cls: "wk-dp" }); line.style.marginBottom = "8px";
  const a = line.createEl("a", { text: "Weekly ↗", href: wk.path }); a.style.cssText = "color:#7f9cf5;text-decoration:none;margin-right:10px"; a.onclick = e => { e.preventDefault(); open(wk); };
  const wb = J.first(wfm["Weekly Bias"]), wp = J.first(wfm["Weekly Profile"]);
  line.createSpan({ text: [wb, wp, wfm["Weekly DOL"] ? "DOL " + wfm["Weekly DOL"] : ""].filter(Boolean).join(" · ") || "weekly plan not filled" });
  const db = J.first(fm["Daily Bias"]);
  const al = J.alignment(wfm, db);
  let status = al.status, level = al.level;
  if (wb && db && wb !== "Neutral" && db !== "Neutral" && wb !== db) { status = `⚠️ Daily ${db} vs weekly ${wb}` + (level === "warn" ? " · market " + al.market : ""); level = "warn"; }
  r2.createSpan({ cls: "wk-status " + level, text: status.replace(/^Market read: /, "Market reads ") });
  const vs = r2.createDiv({ cls: "wk-votes" });
  al.rows.forEach(x => { const v = vs.createDiv({ cls: "wk-vote" }); v.createSpan({ cls: "wk-dot " + (x.vote === "Bullish" ? "bull" : x.vote === "Bearish" ? "bear" : "") }); v.createSpan({ text: x.src.replace(/^\S+\s/, "").replace(" (20D trend)", "") }); });
  const det = r2.createEl("details"); det.createEl("summary", { text: "why ›" });
  const why = det.createDiv({ cls: "wk-why" });
  al.rows.forEach(x => why.createDiv({ text: `${x.src.replace(/^\S+\s/, "")}: ${x.raw}${x.vote ? " → " + x.vote : ""}${x.note ? " — " + x.note : ""}` }));
  try {
    const txt = await app.vault.cachedRead(wk);
    const dn = m.format("dddd"), ds = m.format("ddd");
    const tline = txt.split("\n").find(l => new RegExp("^\\s*[-*]\\s*\\**\\s*(" + dn + "|" + ds + ")\\b", "i").test(l));
    const rest = tline ? tline.replace(/^\s*[-*]\s*\**\s*\w+\s*-?>?\s*/, "").trim() : "";
    if (rest) { const p = r2.createDiv({ cls: "wk-brief" }); p.style.marginTop = "8px"; p.setText("📌 " + rest.replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2")); }
  } catch (e) {}
}

/* risk card */
{
  const r = root.createDiv({ cls: "wk-row" }); r.style.display = "block";
  r.createDiv({ cls: "wk-k", text: "Risk today" });
  let accts = app.vault.getMarkdownFiles().filter(f2 => J.fmOf(f2).type === "account" && !/inactive|passed|failed|closed|blown/i.test(String(J.fmOf(f2).Status || "Active")));
  const funded = accts.filter(f2 => /funded/i.test(String(J.fmOf(f2)["Account Type"] || "")));
  if (funded.length) accts = funded;
  const allT = app.vault.getMarkdownFiles().filter(f2 => J.fmOf(f2).type === "trade");
  const pn = t => { const v = parseFloat(String(J.fmOf(t).PnL ?? "").replace(/[^0-9.\-]/g, "")); return isNaN(v) ? 0 : v; };
  const ds = String(fm.Date);
  const grid = r.createDiv(); grid.style.cssText = "display:flex;gap:18px;flex-wrap:wrap;margin-top:2px";
  let minRoom = null;
  accts.sort((a, b) => String(J.fmOf(a).Account).localeCompare(String(J.fmOf(b).Account), undefined, { numeric: true })).forEach(a => {
    const af = J.fmOf(a); const name = String(af.Account || a.basename); const mult = parseFloat(af.Multiplier) || 1;
    const mine = allT.filter(t => A(J.fmOf(t).Account).includes(name));
    const total = mine.reduce((x, t) => x + pn(t), 0);
    const today = mine.filter(t => String(J.fmOf(t).Date) === ds).reduce((x, t) => x + pn(t), 0);
    const ddr = parseFloat(af["DD Room"]); const maxdd = parseFloat(af["Max Drawdown"]) || 2000;
    const asOf = af["As Of"] ? String(af["As Of"]).slice(0, 10) : "";
    const after = asOf ? mine.filter(t => String(J.fmOf(t).Date) > asOf).reduce((x, t) => x + pn(t), 0) : total;
    let room = !isNaN(ddr) ? ddr * mult + after : maxdd + total;
    const dll = parseFloat(af["Daily Loss Limit"]);
    let left = room; if (!isNaN(dll)) left = Math.min(room, dll + Math.min(0, today));
    if (minRoom == null || left < minRoom) minRoom = left;
    const d = grid.createDiv({ cls: "wk-f" });
    d.createDiv({ cls: "wk-k", text: name.replace(/50k Topstep /, "") });
    const v = d.createDiv({ cls: "wk-v " + (left < 300 ? "bear" : left < 800 ? "" : "bull"), text: "$" + Math.max(0, left).toFixed(0) + " room" });
    if (today) d.createDiv({ cls: "wk-dp " + (today >= 0 ? "bull" : "bear"), text: `today ${(today >= 0 ? "+" : "") + today.toFixed(0)}$` });
  });
  /* contracts calculator */
  const LS = k => { try { return localStorage.getItem("drk-risk-" + k) || ""; } catch (e) { return ""; } };
  const SS = (k, v) => { try { localStorage.setItem("drk-risk-" + k, v); } catch (e) {} };
  const calc = r.createDiv(); calc.style.cssText = "display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px;font-size:.8em;color:#8b8b98";
  if (!document.getElementById("drk-risk-css")) { const st2 = document.createElement("style"); st2.id = "drk-risk-css"; st2.textContent = `.drk-rin{height:24px!important;font-size:12px!important;font-family:var(--font-interface)!important;color:#f0f0f6!important;background:#0f0f15!important;border:1px solid #2a2a36!important;border-radius:6px!important;padding:0 7px!important;box-shadow:none!important}.drk-rin::placeholder{color:#8b8b98!important;opacity:1!important;font-size:12px!important}.drk-rin:focus{border-color:#7f6bff!important}.drk-rl{font-size:11px;color:#8b8b98}`; document.head.appendChild(st2); }
  const inp = (ph, key, w) => { const i = calc.createEl("input", { cls: "drk-rin" }); i.type = "number"; i.placeholder = ph; i.value = LS(key); i.style.width = w + "px"; i.oninput = () => { SS(key, i.value); upd(); }; return i; };
  calc.createSpan({ cls: "drk-rl", text: "Risk $" }); const ri = inp("200", "risk", 64);
  calc.createSpan({ cls: "drk-rl", text: "Stop (pts)" }); const si = inp("40", "sl", 56);
  calc.createSpan({ cls: "drk-rl", text: "Max trades" }); const mi = inp("2", "max", 44);
  const outp = calc.createSpan({ cls: "wk-v" }); outp.style.fontSize = "1em";
  const upd = () => {
    const risk = parseFloat(ri.value), sl = parseFloat(si.value), mx = parseFloat(mi.value) || 2;
    const nT = trades.length;
    let txt = "";
    if (risk > 0 && sl > 0) { const mnq = Math.floor(risk / (sl * 2)), nq = Math.floor(risk / (sl * 20)); txt = `→ ${mnq} MNQ${nq ? " · " + nq + " NQ" : ""}`; if (minRoom != null && risk > minRoom) txt += "  ⚠ risk > room"; }
    txt += `   ·   trades ${nT}/${mx}` + (nT >= mx ? " ⛔ max reached" : "");
    outp.setText(txt); outp.className = "wk-v " + ((nT >= mx || (minRoom != null && risk > minRoom)) ? "bear" : "");
  };
  const trades = J.tradesFor(String(fm.Date), file);
  upd();
}

/* trades */
const trades = J.tradesFor(String(fm.Date), file);
const r3 = root.createDiv({ cls: "wk-row" }); r3.style.display = "block";
r3.createDiv({ cls: "wk-k", text: `Trades${trades.length ? " · " + trades.length : ""}` });
if (!trades.length) r3.createDiv({ cls: "wk-dp", text: "No trades — that's fine if nothing set up." });
else {
  const h = r3.createDiv({ cls: "wk-tr h" }); ["Trade", "Account", "Dir", "Result", "RR", "PnL"].forEach(t => h.createSpan({ text: t }));
  let tot = 0;
  trades.sort((a, b) => a.basename.localeCompare(b.basename, undefined, { numeric: true })).forEach(t => {
    const x = J.fmOf(t); const r = r3.createDiv({ cls: "wk-tr" });
    const a = r.createEl("a", { text: (x["In Plan"] === "No" ? "⚠ " : "") + t.basename.replace(/^.*? - /, "").replace(/^\w{3} \d+ \w{3} '\d\d$/, "Trade 1"), href: t.path }); a.onclick = e => { e.preventDefault(); open(t); };
    r.createSpan({ text: A(x.Account).map(s => s.replace(/50k Topstep /, "")).join(", ") || "—" });
    r.createSpan({ cls: cls(J.first(x.Direction) === "Long" ? "bull" : J.first(x.Direction) === "Short" ? "bear" : ""), text: J.first(x.Direction) || "—" });
    const o = J.first(x.Outcome); r.createSpan({ cls: o === "Win" ? "bull" : o === "Loss" ? "bear" : "neu", text: o || "—" });
    r.createSpan({ text: x["Risk Reward"] != null ? String(x["Risk Reward"]) : "—" });
    const p = parseFloat(String(x.PnL ?? "").replace(/[^0-9.\-]/g, "")); if (!isNaN(p)) tot += p;
    r.createSpan({ cls: isNaN(p) ? "" : p >= 0 ? "bull" : "bear", text: isNaN(p) ? "—" : (p >= 0 ? "+" : "") + p.toFixed(2) });
  });
  r3.createDiv({ cls: "wk-dp", text: `Total ${(tot >= 0 ? "+" : "") + tot.toFixed(2)} $ · in plan ${trades.filter(t => J.fmOf(t)["In Plan"] === "Yes").length}/${trades.length}` }).style.marginTop = "6px";
}

/* plan vs reality */
const r4 = root.createDiv({ cls: "wk-row" }); r4.style.display = "block";
r4.createDiv({ cls: "wk-k", text: "Plan vs reality" });
if (!fm["Reviewed"]) r4.createDiv({ cls: "wk-dp", text: "Filled tomorrow — Alt+T asks 2-3 quick questions about today." });
else {
  const yn = v => v === "Yes" ? "✓" : v === "No" ? "✗" : "—";
  const g = r4.createDiv(); g.style.cssText = "display:flex;gap:18px;flex-wrap:wrap";
  const it = (k, v, ok) => { const d = g.createDiv({ cls: "wk-f" }); d.createDiv({ cls: "wk-k", text: k }); d.createDiv({ cls: "wk-v " + (ok === "Yes" ? "bull" : ok === "No" ? "bear" : ""), text: v }); };
  it("Bias", `${yn(fm["Bias Correct"])} ${fm["Actual Bias"] || ""}`, fm["Bias Correct"]);
  it("Profile", `${yn(fm["Profile Correct"])} ${fm["Actual Daily Profile"] || ""}`, fm["Profile Correct"]);
  if (fm["TGIF Happened"]) it("TGIF", `${yn(fm["TGIF Correct"])} ${fm["TGIF Happened"] === "Yes" ? "happened" : "no TGIF"}`, fm["TGIF Correct"]);
  if (fm["DOL Result"]) it("DOL", fm["DOL Result"], /^DOL 1/.test(fm["DOL Result"]) ? "Yes" : /Opposite/.test(fm["DOL Result"]) ? "No" : "");
  if (!trades.length && fm["No Trade Reason"]) it("No trade", fm["No Trade Reason"]);
}
