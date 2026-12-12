// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Outlooks dashboard (all weekly + daily outlooks) */
const CORE = "11 - Claude/Apps/Journal/Outlook/drk-journal.js";
if (!window.DrkJournal || !window.DrkJournal.exportOutlook) { try { (new Function("Notice", await app.vault.adapter.read(CORE)))(window.__drkNotice); } catch (e) {} }
const J = window.DrkJournal; const host = dv.container; host.empty();
const fm = f => (f && app.metadataCache.getFileCache(f)?.frontmatter) || {};
const A = v => v == null || v === "" ? [] : (Array.isArray(v) ? v : [v]).map(String).filter(Boolean);
const one = v => A(v)[0] || "";
const open = f => f && app.workspace.getLeaf(false).openFile(f);
const run = id => app.commands.executeCommandById(id);
const M = s => window.moment(String(s).slice(0, 10), "YYYY-MM-DD");

document.getElementById("drk-ol-css")?.remove();
const st = document.createElement("style"); st.id = "drk-ol-css";
st.textContent = `
.drk-home .metadata-container,.drk-home .inline-title,.drk-home .embedded-backlinks{display:none!important}
.drk-home .markdown-preview-sizer{max-width:100%!important;padding-top:4vh!important}
.ol{--up:#4ade80;--dn:#f87171;--t1:rgba(255,255,255,.94);--t2:rgba(255,255,255,.55);--t3:rgba(255,255,255,.28);--ln:rgba(255,255,255,.075);
  font-family:var(--font-interface);font-size:14px;max-width:880px;margin:0 auto;color:var(--t1);user-select:none}
.ol *{box-sizing:border-box}
@keyframes olIn{from{opacity:0;transform:translateY(12px);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
.ol>section{opacity:0;animation:olIn .8s cubic-bezier(.16,1,.3,1) forwards}
.ol-top{display:flex;justify-content:space-between;font-size:.68em;letter-spacing:.28em;text-transform:uppercase;color:var(--t3)}
.ol-top b{color:var(--t2);font-weight:600}.ol-top a{cursor:pointer;color:var(--t3)}.ol-top a:hover{color:var(--t1)}
.ol-h1{font-size:3.4em;font-weight:200;letter-spacing:-.04em;line-height:1;margin:5vh 0 10px;background:linear-gradient(180deg,#fff 30%,rgba(255,255,255,.45));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.ol-sub{color:var(--t2);font-size:.9em}
.ol-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:4vh}
.ol-c{padding:16px 18px;border:1px solid var(--ln);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0))}
.ol-k{font-size:.6em;letter-spacing:.24em;text-transform:uppercase;color:var(--t3)}
.ol-v{font-size:1.6em;font-weight:500;letter-spacing:-.02em;margin-top:9px}
.ol-s{font-size:.74em;color:var(--t2);margin-top:5px}
.ol-act{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.ol-b{font-size:.8em;color:var(--t2);border:1px solid var(--ln);border-radius:999px;padding:7px 15px;cursor:pointer;transition:all .2s}
.ol-b:hover{color:#000;background:#fff;border-color:#fff}
.ol-wk{margin-top:34px}
.ol-wh{display:flex;align-items:center;gap:14px;padding:14px 18px;border:1px solid var(--ln);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.01));cursor:pointer;transition:border-color .2s}
.ol-wh:hover{border-color:rgba(255,255,255,.22)}
.ol-wt{font-size:1.05em;font-weight:500;white-space:nowrap}
.ol-wm{font-size:.8em;color:var(--t2);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ol-wp{font-size:.76em;color:var(--t3);white-space:nowrap}
.ol-row{display:grid;grid-template-columns:118px 10px minmax(0,1.4fr) minmax(0,1fr) 92px 74px;gap:14px;align-items:center;padding:11px 18px;margin-left:18px;border-left:1px solid var(--ln);cursor:pointer;transition:background .2s}
.ol-row:hover{background:rgba(255,255,255,.03)}
.ol-d{font-size:.86em;color:var(--t2);white-space:nowrap}.ol-d b{color:var(--t1);font-weight:500}
.ol-dot{width:8px;height:8px;border-radius:50%;background:var(--t3)}
.ol-dot.up{background:var(--up);box-shadow:0 0 8px var(--up)}.ol-dot.dn{background:var(--dn);box-shadow:0 0 8px var(--dn)}
.ol-p{font-size:.88em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ol-dol{font-size:.78em;color:var(--t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ol-st{font-size:.74em;color:var(--t3);white-space:nowrap;text-align:right}
.ol-pnl{font-size:.82em;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.ol-legacy{font-size:.72em;color:var(--t3);font-style:italic}
.up{color:var(--up)}.dn{color:var(--dn)}
.ol-empty{color:var(--t3);font-size:.85em;padding:10px 18px 0 36px}
@media(max-width:700px){.ol-cards{grid-template-columns:1fr 1fr}.ol-row{grid-template-columns:90px 10px 1fr 70px}.ol-dol,.ol-st{display:none}}`;
document.head.appendChild(st);

const root = host.createDiv({ cls: "ol" });
let n = 0; const sec = c => { const s = root.createEl("section", { cls: c || "" }); s.style.animationDelay = (n++ * 0.06) + "s"; return s; };
const pn = t => { const v = parseFloat(String(fm(t).PnL ?? "").replace(/[^0-9.\-]/g, "")); return isNaN(v) ? 0 : v; };
const tone = v => /bull|buy/i.test(v) ? "up" : /bear|sell/i.test(v) ? "dn" : "";

/* ---- collect ---- */
const files = app.vault.getMarkdownFiles().filter(f => f.path.startsWith("08 - Journal/") && !f.path.includes("/backup/"));
const daily = files.filter(f => fm(f).type === "daily-outlook" || fm(f)["Outlook Date"]).map(f => ({ f, d: String(fm(f).Date || fm(f)["Outlook Date"]).slice(0, 10), legacy: fm(f).type !== "daily-outlook" }));
const weekly = files.filter(f => (fm(f).type === "weekly-outlook" && fm(f)["Week Of"]) || fm(f)["Outlook Week Of"]).map(f => ({ f, d: String(fm(f)["Week Of"] || fm(f)["Outlook Week Of"]).slice(0, 10), legacy: fm(f).type !== "weekly-outlook" }));
const trades = app.vault.getMarkdownFiles().filter(f => fm(f).type === "trade");
const monOf = d => M(d).isoWeekday(1).format("YYYY-MM-DD");

/* ---- stats ---- */
const typed = daily.filter(x => !x.legacy);
const rev = typed.filter(x => fm(x.f)["Bias Correct"]);
const bOK = rev.filter(x => /^y/i.test(String(fm(x.f)["Bias Correct"]))).length;
const pRev = typed.filter(x => fm(x.f)["Profile Correct"]);
const pOK = pRev.filter(x => /^y/i.test(String(fm(x.f)["Profile Correct"]))).length;
const locked = typed.filter(x => fm(x.f).Locked).length;

/* ---- header ---- */
const top = sec("ol-top"); top.createSpan().innerHTML = "<b>Dr.krem</b> · Outlooks";
const hm = top.createEl("a", { text: "← Home" }); hm.onclick = () => open(app.vault.getAbstractFileByPath("Home.md"));
const hd = sec(); hd.createDiv({ cls: "ol-h1", text: "Outlooks" });
hd.createDiv({ cls: "ol-sub", text: `${weekly.length} weekly · ${daily.length} daily — every plan, before the session` });

const cards = sec("ol-cards");
const card = (k, v, s, c) => { const d = cards.createDiv({ cls: "ol-c" }); d.createDiv({ cls: "ol-k", text: k }); d.createDiv({ cls: "ol-v " + (c || ""), text: v }); d.createDiv({ cls: "ol-s", text: s }); };
card("Daily outlooks", String(daily.length), `${typed.length} with the full system`);
card("Bias hit-rate", rev.length ? Math.round(bOK / rev.length * 100) + "%" : "—", rev.length ? `${bOK} / ${rev.length} reviewed` : "review next morning", rev.length ? (bOK / rev.length >= .6 ? "up" : "dn") : "");
card("Profile hit-rate", pRev.length ? Math.round(pOK / pRev.length * 100) + "%" : "—", pRev.length ? `${pOK} / ${pRev.length} reviewed` : "review next morning", pRev.length ? (pOK / pRev.length >= .5 ? "up" : "dn") : "");
card("Locked on time", typed.length ? Math.round(locked / typed.length * 100) + "%" : "—", `${locked} / ${typed.length} locked before trading`);

const act = sec("ol-act");
[["Daily outlook  Alt O", "drkrem:new-daily-outlook"], ["Weekly outlook", "drkrem:new-weekly-outlook"], ["Trading menu  Alt T", "drkrem:add-trade"]].forEach(([t, id]) => { act.createDiv({ cls: "ol-b", text: t }).onclick = () => run(id); });

/* ---- weeks (newest first) ---- */
const weeks = [...new Set(weekly.map(w => w.d).concat(daily.map(x => monOf(x.d))))].sort().reverse();
for (const wk of weeks) {
  const s = sec("ol-wk");
  const W = weekly.find(w => w.d === wk); const wf = W ? fm(W.f) : {};
  const mon = M(wk);
  const h = s.createDiv({ cls: "ol-wh" }); if (W) h.onclick = () => open(W.f); else h.style.cursor = "default";
  h.createSpan({ cls: "ol-wt", text: `Week of ${mon.format("D MMM")}` });
  const wb = one(wf["Weekly Bias"]);
  const meta = h.createSpan({ cls: "ol-wm" });
  if (W && !W.legacy) { const b = meta.createSpan({ cls: tone(wb), text: wb || "—" }); meta.createSpan({ text: `  ·  ${one(wf["Weekly Profile"]) || "no profile"}${wf["Weekly DOL"] ? "  ·  DOL " + wf["Weekly DOL"] : ""}` }); }
  else if (W) meta.createSpan({ text: W.f.basename });
  else meta.createSpan({ cls: "ol-legacy", text: "no weekly outlook" });
  const wt = trades.filter(t => monOf(String(fm(t).Date)) === wk); const wp = wt.reduce((a, t) => a + pn(t), 0);
  h.createSpan({ cls: "ol-wp", text: wt.length ? `${wt.length} trades · ${(wp >= 0 ? "+" : "−") + "$" + Math.abs(wp).toFixed(0)}` : "" });

  const days = daily.filter(x => monOf(x.d) === wk).sort((a, b) => b.d.localeCompare(a.d));
  if (!days.length) { s.createDiv({ cls: "ol-empty", text: "No daily outlooks this week" }); continue; }
  for (const x of days) {
    const o = fm(x.f); const r = s.createDiv({ cls: "ol-row" }); r.onclick = () => open(x.f);
    const md = M(x.d); r.createSpan({ cls: "ol-d" }).innerHTML = `<b>${md.format("ddd")}</b> ${md.format("D MMM")}`;
    const bias = one(o["Daily Bias"]); r.createSpan({ cls: "ol-dot " + tone(bias) });
    const pr = r.createSpan({ cls: "ol-p" });
    if (x.legacy) { pr.setText(x.f.basename); pr.addClass("ol-legacy"); }
    else pr.setText(`${bias || "—"} · ${one(o["Daily Profile"]) || "no profile"}`);
    r.createSpan({ cls: "ol-dol", text: o["DOL 1"] ? `${/sell/i.test(o["DOL Side"]) ? "↓" : "↑"} ${o["DOL 1"]}${o["DOL 2"] ? " → " + o["DOL 2"] : ""}` : "" });
    const bc = String(o["Bias Correct"] || ""); const pc = String(o["Profile Correct"] || "");
    r.createSpan({ cls: "ol-st", text: x.legacy ? "legacy" : [o.Locked ? "🔒" : "unlocked", bc ? (/^y/i.test(bc) ? "bias ✓" : "bias ✗") : "", pc ? (/^y/i.test(pc) ? "prof ✓" : "prof ✗") : ""].filter(Boolean).join(" · ") });
    const dt = trades.filter(t => String(fm(t).Date).slice(0, 10) === x.d); const p = dt.reduce((a, t) => a + pn(t), 0);
    r.createSpan({ cls: "ol-pnl " + (dt.length ? (p >= 0 ? "up" : "dn") : ""), text: dt.length ? `${(p >= 0 ? "+" : "−") + "$" + Math.abs(p).toFixed(0)}` : "—" });
  }
}
