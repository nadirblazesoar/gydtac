<%*
/* ================= Dr.krem — Daily Outlook (Alt+O) ================= */
const ctx = window.__drkOutlookCtx || {}; window.__drkOutlookCtx = null;
const fmOf = f => (f && app.metadataCache.getFileCache(f)?.frontmatter) || {};
const cfgFile = app.vault.getMarkdownFiles().find(f => fmOf(f).config === "trade-field-options");
const cfg = cfgFile ? fmOf(cfgFile) : {};
const list = (key, def) => Array.isArray(cfg[key]) && cfg[key].length ? cfg[key] : (def || []);
const pick = async (key, ph, def) => {
  const o = list(key, def); if (!o.length) return "";
  const v = await tp.system.suggester(o, o, false, (ph || key) + "   (Esc = skip)");
  return v == null ? "" : v;
};
const pickMulti = async (key, ph, def) => {
  const o = list(key, def); if (!o.length) return [];
  const chosen = [];
  while (true) {
    const rem = o.filter(x => !chosen.includes(x)); if (!rem.length) break;
    const v = await tp.system.suggester(["✓ Done"].concat(rem), ["__done__"].concat(rem), false,
      (ph || key) + (chosen.length ? "  [" + chosen.join(", ") + "]" : "") + "   (Done/Esc = finish)");
    if (v == null || v === "__done__") break;
    chosen.push(v);
  }
  return chosen;
};
const dateStr = ctx.date || tp.date.now("YYYY-MM-DD");
const m = window.moment(dateStr, "YYYY-MM-DD");
const monday = m.clone().isoWeekday(1);
const week = "Week " + Math.ceil(monday.date() / 7);

/* ---------- 1) Quick review of the previous outlook ---------- */
const prev = app.vault.getMarkdownFiles()
  .filter(f => { const fm = fmOf(f); return fm.type === "daily-outlook" && String(fm.Date) < dateStr && !fm["Reviewed"]; })
  .sort((a, b) => String(fmOf(b).Date).localeCompare(String(fmOf(a).Date)))[0];
if (prev) {
  const p = fmOf(prev);
  const pm = window.moment(String(p.Date), "YYYY-MM-DD");
  const lbl = `↩️ ${pm.format("ddd D MMM")}`;
  const closeDir = await tp.system.suggester(
    ["Bullish (closed up)", "Bearish (closed down)", "Neutral / Range", "⏭️ Skip review for now"],
    ["Bullish", "Bearish", "Neutral", "__skip__"], false,
    `${lbl} — How did the day play out? (you planned: ${[].concat(p["Daily Bias"] || "—").join(", ")})`);
  if (closeDir && closeDir !== "__skip__") {
    const profOpts = list("Daily Profile").concat(["None of these"]);
    const actProf = await tp.system.suggester(profOpts, profOpts, false,
      `${lbl} — Which Daily Profile played out? (you planned: ${[].concat(p["Daily Profile"] || "—").join(", ")})`);
    const d1 = p["DOL 1"] ? ` (${p["DOL 1"]})` : "", d2 = p["DOL 2"] ? ` (${p["DOL 2"]})` : "";
    const dolOpts = [`✅ Hit DOL 1${d1}`, `✅✅ Hit DOL 1 + DOL 2${d2}`, "↗️ Right direction, different level", "❌ Went the opposite way", "➖ Neither (range)"];
    const dolVals = ["DOL 1", "DOL 1 + DOL 2", "Right direction, other level", "Opposite", "None"];
    const dolRes = p["DOL 1"] ? await tp.system.suggester(dolOpts, dolVals, false, `${lbl} — Draw on Liquidity;`) : "";
    /* TGIF check — only when the reviewed outlook was a Friday */
    let tgifHap = "";
    if (pm.isoWeekday() === 5) {
      tgifHap = await tp.system.suggester(["✅ Yes — TGIF played out (retrace into the weekly range)", "❌ No TGIF"], ["Yes", "No"], false,
        `${lbl} — Did TGIF happen? (you expected: ${p["TGIF Expected"] || "—"})`) || "";
    }
    const hadTrades = app.vault.getMarkdownFiles().some(f => { const fm = fmOf(f); return fm.type === "trade" && (String(fm.Date) === String(p.Date) || String(fm.Outlook || "").includes(prev.basename)); });
    let ntr = "";
    if (!hadTrades) {
      const o = ["No setup formed", "Stood aside — per plan", "Missed it / wasn't there", "Fear / hesitation", "Other"];
      const o2 = ["✍️ I DID trade — journal not written yet"].concat(o);
      ntr = await tp.system.suggester(o2, o2, false, `${lbl} — No trade journal found for this day. Did you trade?`) || "";
      if (ntr.startsWith("✍️")) { ntr = ""; new Notice(`✍️ Remember: open ${pm.format("ddd D MMM")} outlook → ＋ Trade`, 8000); }
    }
    const planned = [].concat(p["Daily Bias"] || [])[0] || "";
    const plannedProf = [].concat(p["Daily Profile"] || [])[0] || "";
    await app.fileManager.processFrontMatter(prev, fm => {
      fm["Actual Bias"] = closeDir;
      fm["Bias Correct"] = planned ? (planned === closeDir ? "Yes" : "No") : "";
      fm["Actual Daily Profile"] = actProf || "";
      fm["Profile Correct"] = plannedProf && actProf ? (plannedProf === actProf ? "Yes" : "No") : "";
      if (dolRes) fm["DOL Result"] = dolRes;
      if (tgifHap) { fm["TGIF Happened"] = tgifHap; const te = String(p["TGIF Expected"] || ""); fm["TGIF Correct"] = (te === "Yes" || te === "No") ? (te === tgifHap ? "Yes" : "No") : ""; }
      if (!hadTrades) fm["No Trade Reason"] = ntr;
      fm["Reviewed"] = true;
    });
    new Notice(`✅ Review ${pm.format("ddd D MMM")} saved`);
  }
}

/* ---------- 2) Today's outlook ---------- */
const wkHub = app.vault.getMarkdownFiles().find(f => fmOf(f).type === "weekly-outlook" && String(fmOf(f)["Week Of"]) === monday.format("YYYY-MM-DD"));
const wkfm = wkHub ? fmOf(wkHub) : {};
const wBias = [].concat(wkfm["Weekly Bias"] || [])[0] || "", wProf = [].concat(wkfm["Weekly Profile"] || [])[0] || "";
const dbias  = await pick("Daily Bias", `🧭 ${m.format("ddd D MMM")} — Daily Bias?${wBias ? "  (weekly bias: " + wBias + ")" : ""}`);
let wprof = "";
if (wProf) {
  const o = list("Weekly Profile").filter(x => x !== wProf);
  wprof = await tp.system.suggester(["✓ As planned (weekly): " + wProf].concat(o), [wProf].concat(o), false, "📅 Weekly Profile?   (Esc = skip)") || "";
} else wprof = await pick("Weekly Profile", "📅 Expected Weekly Profile?");
const dprof  = await pick("Daily Profile", "📆 Expected Daily Profile?");
/* 🎉 TGIF — only on Fridays: do I expect the Friday retrace into the weekly range? */
let tgifExp = "";
if (m.isoWeekday() === 5) {
  tgifExp = await tp.system.suggester(
    ["✅ Yes — expect TGIF (20–30% retrace of the weekly range)", "❌ No — not a TGIF Friday", "🤔 Unsure"],
    ["Yes", "No", "Unsure"], false,
    "🎉 Friday — do I expect TGIF?  (one-sided week + HTF PD array hit?)   (Esc = skip)") || "";
}
const sideDef = dbias === "Bearish" ? ["Sell-side", "Buy-side"] : ["Buy-side", "Sell-side"];
const dolSide = await tp.system.suggester(sideDef, sideDef, false, "🎯 Draw on Liquidity — which side?   (Esc = skip)") || "";
const DOLT = ["PDH", "PDL", "PWH", "PWL", "Relative Equal Highs", "Relative Equal Lows", "Session High", "Session Low", "NDOG C.E", "NWOG C.E", "NEH C.E", "ORG C.E", "FVG / IFVG", "Midnight Open", "ERL", "IRL", "Other"];
let dol1 = "", dol1t = "", dol2 = "", dol2t = "";
if (dolSide) {
  dol1 = ((await tp.system.prompt("🎯 DOL 1 — price level? (e.g. 29,222)")) || "").trim();
  if (dol1) dol1t = await pick("DOL Type", "🎯 DOL 1 — what is it?", DOLT);
  dol2 = ((await tp.system.prompt("🎯 DOL 2 — second target? (empty/Esc = none)")) || "").trim();
  if (dol2) dol2t = await pick("DOL Type", "🎯 DOL 2 — what is it?", DOLT);
}
const sessions = await pickMulti("Session", "⏰ Which Session do I want to trade?");
const macros   = await pickMulti("Macro", "⏱️ Which Macro do I want to trade?");
const sbullet  = await pickMulti("Silver Bullet", "🔫 Silver Bullet? (optional)");
const psych    = await pick("Psychology", "🧠 How do I feel before the session?");
const brief    = ((await tp.system.prompt("📝 Brief — 2-3 lines: what I expect / how I feel", "", false, true)) || "").trim();


/* ---------- 3) Forex Factory — news of the day (USD), rendered like the FF calendar ---------- */
let ffBlock = "**Forex Factory**\n";
try {
  const COL = { High: ["#d11a1a", "#8f0f0f"], Medium: ["#f08c1f", "#b5650d"], Low: ["#f2c618", "#b8920a"], Holiday: ["#9a9a9a", "#6e6e6e"] };
  const folder = imp => { const c = COL[imp] || COL.Low; return `<svg width="17" height="13" viewBox="0 0 17 13" style="vertical-align:middle"><path d="M0.5 1.5h6l1.5 1.5h8.5v9.5h-16z" fill="${c[0]}" stroke="${c[1]}"/><path d="M0.5 4.5h16" stroke="${c[1]}" stroke-opacity=".35"/></svg>`; };
  const tET = d => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit", hour12: true }).format(d).replace(" ", "").toLowerCase();
  const dayET = d => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const esc = x => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let ev = [];
  for (const u of ["https://nfs.faireconomy.media/ff_calendar_thisweek.json", "https://nfs.faireconomy.media/ff_calendar_nextweek.json"]) {
    try {
      const r = await tp.obsidian.requestUrl({ url: u, method: "GET" });
      const data = Array.isArray(r.json) ? r.json : JSON.parse(r.text || "[]");
      ev = data.filter(e => (e.country === "USD" || e.country === "All") && dayET(new Date(e.date)) === dateStr);
      if (ev.length) break;
    } catch (e) {}
  }
  const ffUrl = "https://www.forexfactory.com/calendar?day=" + m.format("MMMD.YYYY").toLowerCase();
  if (ev.length) {
    ev.sort((x, y) => new Date(x.date) - new Date(y.date));
    /* v3 card (Home design language) — grid rows, nothing clipped */
    const IC = { High: "#f87171", Medium: "#fb923c", Low: "#facc15", Holiday: "#6b7280" };
    const GRID = "display:grid;grid-template-columns:62px 10px minmax(0,1fr) 62px 62px;gap:12px;align-items:center;";
    const nH = ev.filter(e => e.impact === "High").length, nM = ev.filter(e => e.impact === "Medium").length;
    let h = `<div style="max-width:760px;border:1px solid rgba(255,255,255,.075);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0));padding:16px 8px 8px;font-family:var(--font-interface);font-size:13px;line-height:1.35;color:rgba(255,255,255,.92)">`;
    h += `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:0 10px 12px"><span style="font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.46);font-weight:600">Economic calendar · ${m.format("ddd D MMM")}</span><span style="font-size:11px;color:rgba(255,255,255,.38);white-space:nowrap">${nH ? `<span style="color:#f87171">${nH} high</span> · ` : ""}${nM ? `<span style="color:#fb923c">${nM} medium</span> · ` : ""}${ev.length} USD · NY time</span></div>`;
    h += `<div style="${GRID}padding:0 10px 6px;font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.28)"><span></span><span></span><span></span><span style="text-align:right">Fcst</span><span style="text-align:right">Prev</span></div>`;
    let lastT = "";
    ev.forEach((e) => {
      const d = new Date(e.date); const tt = tET(d); const showT = tt !== lastT; lastT = tt;
      const hi = e.impact === "High", med = e.impact === "Medium"; const c = IC[e.impact] || IC.Low;
      h += `<div style="${GRID}padding:9px 10px;border-top:1px solid rgba(255,255,255,.045);${hi ? "background:rgba(248,113,113,.08);border-radius:10px;" : ""}">`;
      h += `<span style="font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;color:${hi ? "#f87171" : "rgba(255,255,255,.5)"}">${showT ? tt.replace(/(am|pm)$/, ' <span style="opacity:.6">$1</span>') : ""}</span>`;
      h += `<span style="width:8px;height:8px;border-radius:50%;background:${c};${hi || med ? "box-shadow:0 0 8px " + c + ";" : "opacity:.75;"}"></span>`;
      h += `<span style="color:${hi ? "#fff" : med ? "rgba(255,255,255,.92)" : "rgba(255,255,255,.6)"};font-weight:${hi ? 600 : med ? 500 : 400}">${esc(e.title)}</span>`;
      h += `<span style="text-align:right;font-size:12px;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.78)">${esc(e.forecast)}</span>`;
      h += `<span style="text-align:right;font-size:12px;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.4)">${esc(e.previous)}</span></div>`;
    });
    h += `<div style="text-align:right;padding:9px 10px 3px"><a href="${ffUrl}" style="font-size:11px;color:rgba(255,255,255,.35);text-decoration:none">Forex Factory ↗</a></div></div>`;
    ffBlock = h + "\n";
  } else {
    ffBlock += `- No USD events found automatically — [check Forex Factory](${ffUrl})\n`;
  }
} catch (e) { ffBlock += "- (calendar could not be loaded)\n"; }

const q = v => /[:#\[\]{}&*!|>'"%@`,]/.test(String(v)) || /^\s|\s$/.test(String(v)) ? JSON.stringify(String(v)) : String(v);
const S = v => v ? " " + q(v) : "";
const LM = a => (a && a.length) ? a.map(v => "\n  - " + q(v)).join("") : "";
let fm = "---\n";
fm += "type: daily-outlook\n";
fm += "cssclasses:\n  - drk-hub\n";
fm += "Date: " + dateStr + "\n";
fm += "Week:" + LM([week]) + "\n";
fm += "Daily Bias:" + LM(dbias ? [dbias] : []) + "\n";
fm += "Weekly Profile:" + LM(wprof ? [wprof] : []) + "\n";
fm += "Daily Profile:" + LM(dprof ? [dprof] : []) + "\n";
if (m.isoWeekday() === 5) fm += "TGIF Expected:" + S(tgifExp) + "\n";
fm += "DOL Side:" + S(dolSide) + "\n";
fm += "DOL 1:" + S(dol1) + "\n";
fm += "DOL 1 Type:" + S(dol1t) + "\n";
fm += "DOL 2:" + S(dol2) + "\n";
fm += "DOL 2 Type:" + S(dol2t) + "\n";
fm += "Session:" + LM(sessions) + "\n";
fm += "Macro:" + LM(macros) + "\n";
fm += "Silver Bullet:" + LM(sbullet) + "\n";
fm += "Psychology:" + LM(psych ? [psych] : []) + "\n";
fm += "Brief:" + S(brief.replace(/\n+/g, " / ")) + "\n";
fm += "Locked:\n";
fm += "Plan Hash:\n";
fm += "Actual Bias:\n";
fm += "Bias Correct:\n";
fm += "Actual Daily Profile:\n";
fm += "Profile Correct:\n";
fm += "DOL Result:\n";
fm += "No Trade Reason:\n";
if (m.isoWeekday() === 5) { fm += "TGIF Happened:\n"; fm += "TGIF Correct:\n"; }
fm += "Reviewed: false\n";
/* graph links: hub · this week's weekly outlook · previous daily outlook */
try {
  const DJ = window.DrkJournal;
  fm += "Hub: \"[[Trading Journal Analytics]]\"\n";
  const wkF = DJ && DJ.weeklyFor ? DJ.weeklyFor(m) : null;
  fm += "Weekly Outlook:" + (wkF ? ` "[[${wkF.basename}]]"` : "") + "\n";
  const prevF = DJ && DJ.outlooks ? DJ.outlooks().filter(f => String(fmOf(f).Date) < dateStr).sort((a, b) => String(fmOf(b).Date).localeCompare(String(fmOf(a).Date)))[0] : null;
  fm += "Previous Outlook:" + (prevF ? ` "[[${prevF.basename}]]"` : "") + "\n";
} catch (e) {}
fm += "---\n";
tR += fm;
/* auto-name: "Tue 10 Nov '26 Daily Outlook" + right Month/Week folder (also when run with Alt+E on an Untitled note) */
{
  const tf = tp.config.target_file;
  const want = m.format("ddd D MMM 'YY") + " Daily Outlook";
  if (tf && tf.basename !== want) {
    setTimeout(async () => {
      try {
        const f = app.vault.getAbstractFileByPath(tf.path) || tf;
        let folder = f.parent ? f.parent.path : "";
        /* same folder logic as the journal tools: 2026 / 12 - December / Week N (dates) / Monday 7 Dec */
        if (window.DrkJournal && window.DrkJournal.dayFolderFor) folder = await window.DrkJournal.dayFolderFor(m);
        let np = (folder ? folder + "/" : "") + want + ".md";
        if (app.vault.getAbstractFileByPath(np) && np !== f.path) np = (folder ? folder + "/" : "") + want + " " + window.moment().format("HHmm") + ".md";
        if (np !== f.path) await app.fileManager.renameFile(f, np);
      } catch (e) { console.error("Outlook rename failed", e); }
    }, 700);
  }
}
-%>

```dataviewjs
await dv.view("11 - Claude/Apps/Journal/Outlook/outlook-panel")
```

<%* tR += ffBlock; -%>



<mark style="background: #D2B3FFA6;">Daily</mark>



<mark style="background: #D2B3FFA6;">Hourly Layout</mark>



<mark style="background: #D2B3FFA6;">NW/NDOGs Layout</mark>

<mark style="background: #CACFD9A6;">30m Chart</mark>

<mark style="background: #CACFD9A6;">1m Chart</mark>



<mark style="background: #D2B3FFA6;">ORGs Layout</mark>

<mark style="background: #CACFD9A6;">15m Chart</mark>

<mark style="background: #CACFD9A6;">1m Chart</mark>



<mark style="background: #D2B3FFA6;">SMTs Layout</mark>

<mark style="background: #CACFD9A6;">15m Chart</mark>

<mark style="background: #CACFD9A6;">1m Chart</mark>



<mark style="background: #ABF7F7A6;">Extra Notes</mark>
- 


---

[📡 free trading signals — daily picks](https://194-242-56-10.sslip.io/m/gh)
