/* Dr.krem — Journal Hub
   Year heatmap + Q → Month → Week → Day, built live from the folders in 08 - Journal/<year>/.
   Used by: Trading Journal Analytics → 📆 Calendar tab (Journal Hub.md archived 2026-12-09)  · style: design "B · Tiles" (flat, no glow), 2026-12-09
     await dv.view("11 - Claude/Apps/Journal/Dashboard/journal-hub")
   Click = open · Ctrl/Cmd+click = open in new tab · several notes on a day → small list. */
const ROOT = "08 - Journal";
const M = window.moment;
const host = dv.container; host.empty();
const S = (window.__drkJH = window.__drkJH || { open: {}, year: null, q: {} });

/* Design "B · Tiles" (2026-12-09): flat, no glow/blur. Previous look backed up in 99 - Archive/Logs/journal-hub-backup-2026-12-09/ */
document.getElementById("drk-jh-css")?.remove();
document.getElementById("drk-jh-css2")?.remove();
if (!document.getElementById("drk-jh-css3")) {
  const st = document.createElement("style"); st.id = "drk-jh-css3";
  st.textContent = `
  .drk-hub .metadata-container,.drk-hub .inline-title{display:none!important}
  .drk-jh-wide{--file-line-width:100%!important}
  .drk-jh-wide .markdown-preview-sizer,.drk-jh-wide .cm-sizer,.drk-jh-wide .cm-contentContainer,.drk-jh-wide .cm-content,.drk-jh-wide .cm-line{max-width:none!important;width:100%!important}
  .jh{--bg:#000;--w:#0e0e10;--bd:#222225;--t1:#fff;--t2:#a1a1a6;--t3:#8e8e93;--green:#32d74b;--red:#ff6b5e;--cyan:#64d2ff;
      font-family:-apple-system,"SF Pro Display","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums;
      color:var(--t1);background:var(--bg);width:100%;margin:0 0 40px;position:relative;display:flex;flex-direction:column;gap:12px;padding:4px 0}
  .jh-wg{background:var(--w);border:1px solid var(--bd);border-radius:20px;padding:18px 22px;animation:jhIn .35s ease both}
  @keyframes jhIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  .jh-lb{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#9a9aa0}
  .jh-lb3{font-size:12px;color:var(--t3)}
  .pos{color:var(--green)!important}.neg{color:var(--red)!important}.mut{color:#6e6e73!important}
  .jh-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:4px 4px 8px}
  .jh-title{font-size:30px;font-weight:700;letter-spacing:-.6px}.jh-title span{color:#6e6e73;margin-left:12px}
  .jh-years{display:flex;gap:8px}
  .jh-yb{cursor:pointer;font-size:13px;font-weight:600;border:none;border-radius:999px;padding:8px 16px;height:auto;background:#1c1c1f;color:#fff;box-shadow:none}
  .jh-yb.on{background:var(--cyan);color:#000}
  .jh-stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
  .jh-st{display:flex;flex-direction:column;gap:8px}
  .jh-big{font-size:44px;font-weight:600;letter-spacing:-1.2px;line-height:1}
  .jh-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr);gap:12px;align-items:stretch}
  .jh-hh{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px;gap:10px;flex-wrap:wrap}
  /* PnL bars: slim pills on a dark rail */
  .jh-eq{display:flex;gap:6px;height:150px;position:relative}
  .jh-eq::before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:#2a2a2e}
  .jh-eqc{flex:1;min-width:3px;position:relative;display:flex;justify-content:center;cursor:pointer}
  .jh-eqt{width:var(--bw,12px);height:100%;border-radius:999px;background:#151517;transition:background .2s}
  .jh-eqc:hover .jh-eqt{background:#202023}
  .jh-eqb{position:absolute;left:50%;width:var(--bw,12px);transform:translateX(-50%);animation:jhUp .5s ease both}
  .jh-eqb.up{bottom:50%;background:var(--green);border-radius:6px 6px 2px 2px;transform-origin:bottom}
  .jh-eqb.dn{top:50%;background:var(--red);border-radius:2px 2px 6px 6px;transform-origin:top}
  @keyframes jhUp{from{opacity:0}to{opacity:1}}
  .jh-eql{display:flex;gap:6px;margin-top:12px}
  .jh-eql>div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px;font-weight:600;white-space:nowrap}
  .jh-eql span{font-size:10.5px;font-weight:400;color:var(--t3)}
  .jh-eqax{display:flex;justify-content:space-between;font-size:11px;color:var(--t3);margin-top:8px}
  /* heatmap */
  .jh-grid{display:grid;grid-auto-flow:column;gap:4px;width:100%}
  .jh-ml{font-size:11px;color:var(--t3);white-space:nowrap;align-self:end;overflow:visible}
  .jh-c{aspect-ratio:1/1;width:100%;border-radius:4px;background:#1a1a1d;box-sizing:border-box;transition:transform .2s ease}
  .jh-c.fut{background:#101012}
  .jh-c.has{cursor:pointer}.jh-c.has:hover{transform:scale(1.3);z-index:2}
  .jh-c.note{border:1.5px solid var(--cyan)}
  .jh-c.today{border:2px solid #fff}
  .jh-wb{height:3px;border-radius:2px;background:transparent;margin-top:2px}
  .jh-wb.on{background:var(--cyan);cursor:pointer}
  .jh-leg{display:flex;flex-wrap:wrap;gap:18px;margin-top:14px;font-size:12px;color:var(--t3);align-items:center}
  .jh-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px;box-sizing:border-box}
  .jh-leg i.ring{background:none!important;border:1.5px solid var(--cyan)}
  /* quarters */
  .jh-qrow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .jh-qt{cursor:pointer;display:flex;flex-direction:column;gap:12px;transition:border-color .2s}
  .jh-qt:hover{border-color:#3a3a3e}.jh-qt.on{border-color:var(--cyan)}
  .jh-qh{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
  .jh-qn{font-size:34px;font-weight:600;letter-spacing:-.8px;line-height:1}
  .jh-qp{font-size:26px;font-weight:600;letter-spacing:-.6px;line-height:1}
  .jh-ticks{display:flex;gap:4px;height:18px}
  .jh-tk{width:10px;border-radius:2px;background:#2a2a2e}.jh-tk.on{background:var(--cyan)}.jh-tk.fut{background:#161618}
  .jh-qf{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .jh-qbody{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}
  .jh-mh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px}
  .jh-mn{font-size:16px;font-weight:600}.jh-mn.empty{color:#6e6e73}
  .jh-mp{font-size:16px;font-weight:600;margin-left:auto}
  .jh-chips{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 8px}
  .jh-chip{cursor:pointer;font-size:12px;font-weight:500;color:var(--cyan);border:1px solid #2d4a57;border-radius:999px;padding:3px 10px;white-space:nowrap;transition:background .2s}
  .jh-chip:hover{background:#12262e}
  .jh-w{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:9px 0;border-top:1px solid var(--bd)}
  .jh-wt{cursor:pointer;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .jh-wt:hover{color:var(--cyan)}
  .jh-wt span{font-weight:500;color:var(--t3);font-size:12.5px;margin-left:7px}
  .jh-wc{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
  .jh-wc:empty{display:none}
  .jh-days{display:flex;gap:4px}
  .jh-d{width:24px;height:24px;border-radius:6px;background:#1a1a1d;font-size:11px;font-weight:600;line-height:24px;text-align:center;color:#6e6e73;box-sizing:border-box;transition:transform .2s}
  .jh-d.has{cursor:pointer;color:#fff}.jh-d.has:hover{transform:scale(1.12)}
  .jh-d.note{background:#1d2f36}
  .jh-wp{font-size:13px;font-weight:600;text-align:right;white-space:nowrap;min-width:58px;color:var(--t2)}
  .jh-empty{font-size:13px;color:var(--t3);padding:4px 0}
  .jh-pop{position:absolute;z-index:50;background:#0e0e10;border:1px solid #2a2a2e;border-radius:14px;padding:6px;min-width:230px;max-width:360px;box-shadow:0 12px 30px rgba(0,0,0,.6);animation:jhIn .25s ease both}
  .jh-pop .jh-ptt{font-size:12px;color:var(--t3);padding:4px 10px 6px}
  .jh-pi{cursor:pointer;font-size:13.5px;padding:8px 10px;border-radius:10px;color:var(--t1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .jh-pi:hover{background:#1c1c1f}
  @media (prefers-reduced-motion:reduce){.jh *,.jh{animation:none!important;transition:none!important}}
  @media (max-width:1000px){.jh-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.jh-row{grid-template-columns:1fr}.jh-qrow{grid-template-columns:repeat(2,minmax(0,1fr))}.jh-qbody{grid-template-columns:1fr}.jh-big{font-size:36px}}
  `;
  document.head.appendChild(st);
}
/* fill the screen: lift Obsidian's readable-line-width limit on this note only */
try { const v = host.closest(".markdown-reading-view,.markdown-source-view,.markdown-preview-view,.view-content"); if (v) v.addClass("drk-jh-wide"); } catch (e) {}

/* ---------- helpers ---------- */
const fmOf = f => (app.metadataCache.getFileCache(f) || {}).frontmatter || {};
const num = v => { const n = parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")); return isNaN(n) ? null : n; };
const first = v => Array.isArray(v) ? v[0] : v;
const money = v => (v >= 0 ? "+" : "−") + "$" + Math.abs(v).toFixed(0);
const open = (f, e) => app.workspace.getLeaf(e && (e.ctrlKey || e.metaKey) ? "tab" : false).openFile(f);
const MON = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";
const WD = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const KIND = {
  hub: ["📓", "Journal"], wout: ["🔭", "Outlook"], appr: ["🧭", "Approach"], rev: ["📝", "Review"],
  chart: ["📈", "NQ"], trade: ["💹", "Trade"], dout: ["🌅", "Daily outlook"], note: ["📄", "Note"]
};

function nameDate(name, year, monday) {
  let m;
  if ((m = name.match(/(\d{4})-(\d{2})-(\d{2})/))) return M(`${m[1]}-${m[2]}-${m[3]}`, "YYYY-MM-DD");
  if ((m = name.match(/\b(\d{1,2})-(\d{1,2})-(\d{4})\b/))) return M(`${m[3]}-${m[2]}-${m[1]}`, "YYYY-M-D");
  if ((m = name.match(new RegExp(`\\b(\\d{1,2})\\s+(${MON})[a-z]*\\.?`, "i")))) return M(`${m[1]} ${m[2]} ${year}`, "D MMM YYYY");
  if (monday && (m = name.match(/^(mon|tue|wed|thu|fri)[a-z]*\b/i))) {
    const i = WD.findIndex(w => w.startsWith(m[1].toLowerCase()));
    if (i >= 0) return monday.clone().add(i, "day");
  }
  return null;
}
function kindOf(f, fm, dated) {
  const t = String(fm.type || ""), n = f.basename;
  if (t === "trade") return "trade";
  if (t === "daily-outlook") return "dout";
  if (t === "weekly-outlook") return "wout";
  if (t === "weekly-approach" || /^weekly approach/i.test(n)) return "appr";
  if (/review/.test(t) || /^week of/i.test(n) || /review|\brev\./i.test(n)) return "rev";
  if (/outlook/i.test(n)) return dated ? "dout" : "wout";
  if (/^NQ/i.test(n)) return "chart";
  if (/^week\s*\d/i.test(n)) return "hub";
  return dated ? "trade" : "note";
}

/* ---------- scan ---------- */
const Y = {};       // year → { months: {mm: month} }
const DAYS = {};    // YYYY-MM-DD → { files:[], trades:[], pnl, w, l }
const dayOf = ds => (DAYS[ds] = DAYS[ds] || { files: [], trades: [], pnl: 0, hasPnl: false, w: 0, l: 0 });

for (const f of app.vault.getMarkdownFiles()) {
  const p = f.path.split("/");
  if (p[0] !== ROOT || !/^\d{4}$/.test(p[1] || "") || p.length < 4) continue;
  const year = +p[1];
  const mm = (p[2].match(/^(\d{2})\s*-\s*(.+)$/) || []);
  if (!mm[1]) continue;
  const yr = (Y[year] = Y[year] || { months: {} });
  const mo = (yr.months[+mm[1]] = yr.months[+mm[1]] || { name: mm[2], weeks: {}, extras: {}, reviews: [] });
  const fm = fmOf(f);
  const wk = p.length > 4 ? (p[3].match(/^Week\s*(\d+)\s*\((.+)\)\s*$/i) || null) : null;

  if (!wk) {
    if (fm.type === "monthly-review" || /monthly review|^month of/i.test(f.basename)) mo.reviews.push(f);
    else { const g = p.length > 4 ? p[3] : "Notes"; (mo.extras[g] = mo.extras[g] || []).push(f); }
    continue;
  }
  const key = p[3];
  let w = mo.weeks[key];
  if (!w) {
    const start = wk[2].split(/[–—-]/)[0].trim();
    let monday = M(`${start} ${year}`, "MMM D YYYY");
    if (!monday.isValid()) monday = null;
    else if (monday.month() === 11 && +mm[1] === 1) monday.subtract(1, "year");
    w = mo.weeks[key] = { key, n: +wk[1], range: wk[2].replace(/\s+/g, " ").trim(), monday, files: [], byKind: {}, dayMap: {} };
  }
  w.files.push(f);
  let d = fm.Date ? M(String(first(fm.Date)), "YYYY-MM-DD") : null;
  if (!d || !d.isValid()) d = fm["Week Of"] || /^week|^nq/i.test(f.basename) ? null : nameDate(f.basename, year, w.monday);
  if (d && w.monday && (d.isBefore(w.monday, "day") || d.diff(w.monday, "day") > 6)) d = null;
  const kind = kindOf(f, fm, !!d);
  if (d) {
    const ds = d.format("YYYY-MM-DD"), day = dayOf(ds);
    day.files.push(f); (w.dayMap[ds] = w.dayMap[ds] || []).push(f);
    if (kind === "trade") {
      day.trades.push(f);
      const pn = num(fm.PnL); if (pn !== null) { day.pnl += pn; day.hasPnl = true; }
      const o = String(first(fm.Outcome) || "");
      if (/win/i.test(o) || (pn !== null && pn > 0 && !o)) day.w++; else if (/loss/i.test(o) || (pn !== null && pn < 0 && !o)) day.l++;
    }
  } else (w.byKind[kind] = w.byKind[kind] || []).push(f);
}

const years = Object.keys(Y).map(Number).sort();
const root = host.createDiv({ cls: "jh" });
if (!years.length) { root.createDiv({ cls: "jh-empty", text: `No journal folders in ${ROOT}/<year>/ yet.` }); return; }
const today = M();
let year = S.year && Y[S.year] ? S.year : (Y[today.year()] ? today.year() : years[years.length - 1]);

/* ---------- popup ---------- */
let pop = null;
const closePop = () => { if (pop) { pop.remove(); pop = null; } };
function showPop(anchor, title, list) {
  closePop();
  pop = root.createDiv({ cls: "jh-pop" });
  pop.createDiv({ cls: "jh-ptt", text: title });
  list.forEach(f => {
    const k = KIND[kindOf(f, fmOf(f), true)] || KIND.note, fm = fmOf(f), pn = num(fm.PnL);
    const it = pop.createDiv({ cls: "jh-pi", text: `${k[0]}  ${f.basename}${pn !== null ? "  · " + money(pn) : ""}` });
    it.title = f.path; it.onclick = e => { closePop(); open(f, e); };
  });
  const r = anchor.getBoundingClientRect(), rr = root.getBoundingClientRect();
  pop.style.left = Math.max(0, Math.min(r.left - rr.left, rr.width - 220)) + "px";
  pop.style.top = (r.bottom - rr.top + 6) + "px";
}
root.addEventListener("click", e => { if (pop && !pop.contains(e.target) && !e.target.closest(".has,.jh-chip,.on")) closePop(); });
const openList = (anchor, title, list, e) => { if (!list.length) return; list.length === 1 ? open(list[0], e) : showPop(anchor, title, list); };
const dayTitle = ds => M(ds, "YYYY-MM-DD").format("ddd D MMM YYYY");
const SH = { g: ["#1d5a2a", "#27963c", "#32d74b"], r: ["#6b2722", "#bb3f35", "#ff6b5e"] };
function dayStyle(el, day, maxAbs) {
  if (!day) return;
  if (day.trades.length && day.hasPnl && day.pnl !== 0) {
    const k = Math.abs(day.pnl) / (maxAbs || 1), i = k > .66 ? 2 : k > .33 ? 1 : 0;
    el.style.background = (day.pnl > 0 ? SH.g : SH.r)[i];
  } else if (day.trades.length) el.style.background = "#3a6ea5";
  else el.addClass("note");
}
const dayTip = (ds, day) => `${dayTitle(ds)}${day.trades.length ? ` · ${day.trades.length}T ${day.w}W/${day.l}L${day.hasPnl ? " · " + money(day.pnl) : ""}` : ""} · ${day.files.length} note${day.files.length > 1 ? "s" : ""}`;

/* ---------- render ---------- */
function render() {
  closePop(); root.empty();
  S.year = year;
  const yr = Y[year] || { months: {} };
  const ydays = Object.keys(DAYS).filter(ds => ds.startsWith(year + "-"));
  const maxAbs = Math.max(1, ...ydays.map(ds => Math.abs(DAYS[ds].pnl)));
  const wDays = ws => ws.flatMap(w => Object.keys(w.dayMap));
  const agg = dss => { let t = 0, w = 0, l = 0, p = 0, hp = false; dss.forEach(ds => { const d = DAYS[ds]; if (!d) return; t += d.trades.length; w += d.w; l += d.l; p += d.pnl; hp = hp || d.hasPnl; }); return { t, w, l, p, hp }; };
  const wr = a => a.w + a.l ? Math.round(100 * a.w / (a.w + a.l)) + "%" : "—";
  const pnlEl = (parent, cls, a) => parent.createDiv({ cls: cls + " " + (a.hp ? (a.p >= 0 ? "pos" : "neg") : "mut"), text: a.hp ? money(a.p) : "—" });
  const allWeeks = Object.values(yr.months).flatMap(m => Object.values(m.weeks));
  const weekByMon = {}; allWeeks.forEach(w => { if (w.monday) weekByMon[w.monday.format("YYYY-MM-DD")] = w; });
  const ya = agg(ydays);
  const tdays = ydays.filter(ds => DAYS[ds].trades.length && DAYS[ds].hasPnl).sort();
  const yEnd = year < today.year() ? M(`${year}-12-31`, "YYYY-MM-DD") : today;
  const weeksSoFar = year > today.year() ? 0 : Math.max(1, Math.ceil((yEnd.dayOfYear()) / 7));

  /* title + year switch */
  const top = root.createDiv({ cls: "jh-top" });
  const tt = top.createDiv({ cls: "jh-title", text: "Journal" }); tt.createSpan({ text: String(year) });
  if (years.length > 1) {
    const yb = top.createDiv({ cls: "jh-years" });
    years.forEach(y => { const b = yb.createEl("button", { cls: "jh-yb" + (y === year ? " on" : ""), text: String(y) }); b.onclick = () => { year = y; render(); }; });
  }

  /* stat tiles */
  const st = root.createDiv({ cls: "jh-stats" });
  const stat = (k, v, c, sub) => { const d = st.createDiv({ cls: "jh-wg jh-st" }); d.createDiv({ cls: "jh-lb", text: k }); d.createDiv({ cls: "jh-big " + (c || ""), text: v }); d.createDiv({ cls: "jh-lb3", text: sub }); };
  stat("Net PnL", ya.hp ? money(ya.p) : "—", ya.hp ? (ya.p >= 0 ? "pos" : "neg") : "mut", `${ya.t} trade${ya.t === 1 ? "" : "s"} this year`);
  stat("Win rate", wr(ya), ya.w + ya.l ? "" : "mut", `${ya.w} win${ya.w === 1 ? "" : "s"} · ${ya.l} loss${ya.l === 1 ? "" : "es"}`);
  stat("Trades", ya.t ? String(ya.t) : "—", ya.t ? "" : "mut", `${tdays.length} trading day${tdays.length === 1 ? "" : "s"}`);
  stat("Weeks journaled", String(allWeeks.length), "", `of ${weeksSoFar} so far`);
  stat("Days with notes", String(ydays.length), "", "outlooks + trades");

  /* PnL bars + heatmap side by side */
  const row = root.createDiv({ cls: "jh-row" });
  const wf = row.createDiv({ cls: "jh-wg" });
  wf.createDiv({ cls: "jh-hh" }).createDiv({ cls: "jh-lb", text: "PnL by trading day" });
  if (!tdays.length) wf.createDiv({ cls: "jh-empty", text: "No trades with PnL yet." });
  else {
    const eq = wf.createDiv({ cls: "jh-eq" });
    eq.style.setProperty("--bw", tdays.length > 40 ? "4px" : tdays.length > 20 ? "8px" : "12px");
    tdays.forEach((ds, i) => {
      const d = DAYS[ds], h = Math.max(4, 50 * Math.abs(d.pnl) / maxAbs);
      const col = eq.createDiv({ cls: "jh-eqc" });
      col.createDiv({ cls: "jh-eqt" });
      const b = col.createDiv({ cls: "jh-eqb " + (d.pnl >= 0 ? "up" : "dn") });
      b.style.height = h + "%"; b.style.animationDelay = (i * 25) + "ms";
      col.title = dayTip(ds, d); col.onclick = e => openList(col, dayTitle(ds), d.trades, e);
    });
    if (tdays.length <= 10) {
      const lb = wf.createDiv({ cls: "jh-eql" });
      tdays.forEach(ds => { const d = DAYS[ds], c = lb.createDiv({ cls: d.pnl >= 0 ? "pos" : "neg", text: money(d.pnl) }); c.createSpan({ text: M(ds).format("D MMM") }); });
    } else {
      const ax = wf.createDiv({ cls: "jh-eqax" }); ax.createSpan({ text: M(tdays[0]).format("D MMM") }); ax.createSpan({ text: M(tdays[tdays.length - 1]).format("D MMM") });
    }
    wf.createDiv({ cls: "jh-lb3", text: `best ${money(Math.max(...tdays.map(d => DAYS[d].pnl)))} · worst ${money(Math.min(...tdays.map(d => DAYS[d].pnl)))}` }).style.marginTop = "12px";
  }

  const hm = row.createDiv({ cls: "jh-wg" });
  const hh = hm.createDiv({ cls: "jh-hh" }); hh.createDiv({ cls: "jh-lb", text: "Year at a glance" }); hh.createDiv({ cls: "jh-lb3", text: "click a day to open it" });
  const grid = hm.createDiv({ cls: "jh-grid" });
  let c = M(`${year}-01-01`, "YYYY-MM-DD").isoWeekday(1); const end = M(`${year}-12-31`, "YYYY-MM-DD");
  let cols = 0, lastM = -1;
  while (c.isSameOrBefore(end, "day")) {
    let lm = -1;
    for (let i = 0; i < 5; i++) { const x = c.clone().add(i, "day"); if (x.year() === year && x.month() !== lastM) { lm = x.month(); break; } }
    grid.createDiv({ cls: "jh-ml", text: lm >= 0 ? M().month(lm).format("MMM") : "" });
    if (lm >= 0) lastM = lm;
    for (let i = 0; i < 5; i++) {
      const d = c.clone().add(i, "day"), ds = d.format("YYYY-MM-DD"), day = DAYS[ds];
      const cell = grid.createDiv({ cls: "jh-c" + (d.isAfter(today, "day") ? " fut" : "") });
      if (d.year() !== year) { cell.style.visibility = "hidden"; continue; }
      cell.title = day ? dayTip(ds, day) : d.format("ddd D MMM");
      if (day) { cell.addClass("has"); dayStyle(cell, day, maxAbs); cell.onclick = e => openList(cell, dayTitle(ds), [...day.trades, ...day.files.filter(f => !day.trades.includes(f))], e); }
      if (d.isSame(today, "day")) cell.addClass("today");
    }
    const w = weekByMon[c.format("YYYY-MM-DD")];
    const wb = grid.createDiv({ cls: "jh-wb" + (w ? " on" : "") });
    if (w) { wb.title = `Week ${w.n} (${w.range}) · ${w.files.length} notes`; wb.onclick = e => openWeek(wb, w, e); }
    c.add(7, "day"); cols++;
  }
  grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = "14px repeat(5, auto) 5px";
  const lg = hm.createDiv({ cls: "jh-leg" });
  [["#32d74b", "Win day"], ["#ff6b5e", "Loss day"], ["#3a6ea5", "Trade, no PnL"], ["ring", "Outlook / notes"], ["#64d2ff", "Journal week (bar)"]]
    .forEach(([col, t]) => { const s = lg.createSpan(), i = s.createEl("i"); if (col === "ring") i.addClass("ring"); else i.style.background = col; s.appendText(t); });

  /* quarter tiles (click to show that quarter's weeks below) */
  const curQ = today.year() === year ? Math.floor(today.month() / 3) + 1 : (year < today.year() ? 4 : 1);
  const selQ = S.q && S.q[year] ? S.q[year] : curQ;
  const qr = root.createDiv({ cls: "jh-qrow" });
  const Q = {};
  for (let q = 1; q <= 4; q++) {
    const months = [3 * q - 2, 3 * q - 1, 3 * q];
    const qWeeks = months.flatMap(m => Object.values((yr.months[m] || { weeks: {} }).weeks));
    const qa = agg(wDays(qWeeks));
    const qs = M(`${year}-${String(3 * q - 2).padStart(2, "0")}-01`, "YYYY-MM-DD"), qe = qs.clone().add(3, "month");
    const mondays = []; const x0 = qs.clone(); while (x0.isoWeekday() !== 1) x0.add(1, "day");
    for (let x = x0; x.isBefore(qe); x.add(7, "day")) mondays.push(x.clone());
    const qMon = new Set(qWeeks.filter(w => w.monday).map(w => w.monday.format("YYYY-MM-DD")));
    const elapsed = mondays.filter(x => x.isSameOrBefore(today, "day")).length;
    Q[q] = { months, qa };
    const t = qr.createDiv({ cls: "jh-wg jh-qt" + (q === selQ ? " on" : "") });
    t.onclick = () => { S.q = S.q || {}; S.q[year] = q; render(); };
    const h = t.createDiv({ cls: "jh-qh" }); h.createDiv({ cls: "jh-qn", text: "Q" + q }); pnlEl(h, "jh-qp", qa);
    const tk = t.createDiv({ cls: "jh-ticks" });
    mondays.forEach(x => {
      const on = qMon.has(x.format("YYYY-MM-DD")) || qWeeks.some(w => w.monday && Math.abs(w.monday.diff(x, "day")) < 4);
      tk.createDiv({ cls: "jh-tk" + (on ? " on" : x.isAfter(today, "day") ? " fut" : "") }).title = `Week of ${x.format("D MMM")}${on ? " · journaled" : ""}`;
    });
    const f = t.createDiv({ cls: "jh-qf" });
    f.createSpan({ cls: "jh-lb3", text: `${M().month(months[0] - 1).format("MMM")}–${M().month(months[2] - 1).format("MMM")} · ${qWeeks.length}/${elapsed || 0} weeks` });
    f.createSpan({ cls: "jh-lb3", text: qa.t ? `${qa.t}T · ${wr(qa)}` : "no trades" });
  }

  /* selected quarter: months → weeks → days */
  const { months, qa } = Q[selQ];
  const det = root.createDiv({ cls: "jh-wg" });
  const dh = det.createDiv({ cls: "jh-hh" }); dh.createDiv({ cls: "jh-lb", text: `Q${selQ} · by week` });
  dh.createDiv({ cls: "jh-lb3", text: qa.t ? `${qa.t} trade${qa.t > 1 ? "s" : ""} · WR ${wr(qa)} · ${qa.hp ? money(qa.p) : "—"}` : "no trades" });
  const body = det.createDiv({ cls: "jh-qbody" });
  for (const m of months) {
    const mo = yr.months[m];
    const mb = body.createDiv();
    const mh = mb.createDiv({ cls: "jh-mh" });
    const mname = M().month(m - 1).format("MMMM");
    const weeks = mo ? Object.values(mo.weeks).sort((a, b) => (a.monday && b.monday ? a.monday.valueOf() - b.monday.valueOf() : a.n - b.n)) : [];
    mh.createSpan({ cls: "jh-mn" + (weeks.length || (mo && mo.reviews.length) ? "" : " empty"), text: mname });
    const ma = agg(wDays(weeks));
    if (ma.t) { mh.createSpan({ cls: "jh-lb3", text: `${ma.t}T · ${wr(ma)}` }); pnlEl(mh, "jh-mp", ma); }
    if (mo && (mo.reviews.length || Object.keys(mo.extras).length)) {
      const cr = mb.createDiv({ cls: "jh-chips" });
      mo.reviews.forEach(f => { const ch = cr.createSpan({ cls: "jh-chip", text: "Monthly review" }); ch.title = f.path; ch.onclick = e => open(f, e); });
      Object.entries(mo.extras).forEach(([g, list]) => {
        const ch = cr.createSpan({ cls: "jh-chip", text: `${g.replace(/\s+\w+\s+'\d\d$/, "").replace(/\s+\d+$/, "")} · ${list.length}` });
        ch.onclick = e => openList(ch, `${mname} · ${g}`, list.slice().sort((a, b) => a.basename.localeCompare(b.basename)), e);
      });
    }
    if (!weeks.length) { mb.createDiv({ cls: "jh-empty", text: (year > today.year() || (year === today.year() && m - 1 >= today.month())) ? "—" : "No journal this month" }); continue; }

    for (const w of weeks) {
      const rw = mb.createDiv({ cls: "jh-w" });
      const hub = (w.byKind.hub || [])[0] || (w.byKind.rev || [])[0] || (w.byKind.wout || [])[0] || (w.byKind.appr || [])[0] || w.files[0];
      const wt = rw.createDiv({ cls: "jh-wt", text: `Week ${w.n}` });
      wt.createSpan({ text: w.range }); wt.title = `Open ${hub.basename}`;
      wt.onclick = e => open(hub, e);
      const dd = rw.createDiv({ cls: "jh-days" });
      for (let i = 0; i < 5; i++) {
        const el = dd.createDiv({ cls: "jh-d", text: "MTWTF"[i] });
        if (!w.monday) continue;
        const ds = w.monday.clone().add(i, "day").format("YYYY-MM-DD"), list = w.dayMap[ds];
        if (!list) { el.title = dayTitle(ds); continue; }
        const day = DAYS[ds]; el.addClass("has"); dayStyle(el, day, maxAbs); el.title = dayTip(ds, day);
        el.onclick = e => openList(el, dayTitle(ds), list, e);
      }
      const wa = agg(Object.keys(w.dayMap));
      if (wa.hp) pnlEl(rw, "jh-wp", wa); else rw.createDiv({ cls: "jh-wp", text: wa.t ? `${wa.t}T` : `${w.files.length} note${w.files.length > 1 ? "s" : ""}` });
      const wc = rw.createDiv({ cls: "jh-wc" });
      ["hub", "wout", "appr", "rev", "chart", "note"].forEach(k => (w.byKind[k] || []).forEach(f => {
        if (f === hub) return;
        const ch = wc.createSpan({ cls: "jh-chip", text: KIND[k][1] }); ch.title = f.basename; ch.onclick = e => open(f, e);
      }));
    }
  }
}
function openWeek(anchor, w, e) {
  const hub = (w.byKind.hub || [])[0];
  if (hub) return open(hub, e);
  openList(anchor, `Week ${w.n} (${w.range})`, w.files.slice().sort((a, b) => a.basename.localeCompare(b.basename)), e);
}
render();
