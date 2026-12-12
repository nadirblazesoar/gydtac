// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Trade card (design "B · Widget stack")
   In a trade note, right after the frontmatter:
   ```dataviewjs
   await dv.view("11 - Claude/Apps/Journal/Trade/trade-card")
   ```
   Add  cssclasses: [drk-trade]  to the frontmatter to hide the raw Properties list. */
const file = app.vault.getAbstractFileByPath(dv.current().file.path);
const fm = (app.metadataCache.getFileCache(file) || {}).frontmatter || {};
const host = dv.container; host.empty();

if (!document.getElementById("drk-tc-font")) {
  const l = document.createElement("link"); l.id = "drk-tc-font"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=swap";
  document.head.appendChild(l);
}
document.getElementById("drk-tc-css")?.remove();
const css = document.createElement("style"); css.id = "drk-tc-css";
css.textContent = `
.drk-trade .metadata-container{display:none!important}
.bn{--g:#30d158;--gl:rgba(48,209,88,.45);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:6px 0 26px;font:15px/1.5 Inter,"Segoe UI",system-ui,sans-serif;color:#f2f2f5;animation:bnIn .6s cubic-bezier(.2,.9,.25,1.15) both}
@keyframes bnIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.bn{animation:none}}
.bn *{box-sizing:border-box;min-width:0}
.bn .bx{border-radius:26px;background:#111113;border:1px solid rgba(255,255,255,.06);padding:16px 18px;position:relative;overflow:hidden;background-clip:padding-box;isolation:isolate}
.bn h4{margin:0 0 8px;font-size:12px;font-weight:600;color:rgba(255,255,255,.55);letter-spacing:0;text-transform:none}
.bn .b-pnl{grid-column:span 2;grid-row:span 2;display:flex;flex-direction:column;justify-content:space-between;min-height:250px;
  border:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07);
  background:radial-gradient(120% 100% at 0% 100%,var(--gl),transparent 60%),radial-gradient(90% 80% at 100% 0%,rgba(10,200,170,.16),transparent 55%),#0c120e}
.bn .b-big{font-size:clamp(46px,7vw,70px);font-weight:700;letter-spacing:-.04em;line-height:.95;font-variant-numeric:tabular-nums}
.bn .b-big small{font-size:.4em;opacity:.65;letter-spacing:0}
.bn .b-sub{color:rgba(255,255,255,.7);font-size:13px}
.bn .b-tags{display:flex;gap:6px;flex-wrap:wrap}
.bn .b-tag{font-size:12px;font-weight:600;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.12);white-space:nowrap}
.bn .b-tag.g{background:var(--g);color:#000}
.bn .b-tag.lnk{cursor:pointer}.bn .b-tag.lnk:hover{background:rgba(255,255,255,.2)}
.bn .b-n{font-size:34px;font-weight:700;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}
.bn .b-n small{font-size:.5em;color:rgba(255,255,255,.55);font-weight:600}
.bn .ring{position:absolute;right:14px;top:14px;width:40px;height:40px}
.bn .b-mini{margin-top:10px;display:flex;flex-direction:column;gap:2px;font-size:12px;color:rgba(255,255,255,.5);font-variant-numeric:tabular-nums}
.bn .b-mini b{color:rgba(255,255,255,.85);font-weight:600}
.bn .b-wide{grid-column:span 2}.bn .b-full{grid-column:1/-1}
.bn .tl{position:relative;height:30px;margin-top:10px}
.bn .tl-bar{position:absolute;top:12px;left:0;right:0;height:6px;border-radius:9px;background:rgba(255,255,255,.08)}
.bn .tl-z{position:absolute;top:12px;height:6px;border-radius:9px;background:rgba(191,90,242,.55)}
.bn .tl-e{position:absolute;top:5px;width:3px;height:20px;border-radius:2px;background:var(--g);box-shadow:0 0 10px var(--g)}
.bn .tl-l{position:relative;height:16px;font-size:11px;color:rgba(255,255,255,.32)}
.bn .tl-l span{position:absolute;white-space:nowrap}
.bn .lamps{display:flex;gap:8px;margin-top:4px}
.bn .lamp{flex:1;text-align:center;padding:8px 0;border-radius:14px;font-size:12px;font-weight:600;background:rgba(255,255,255,.06);color:rgba(255,255,255,.32)}
.bn .lamp.on{background:rgba(48,209,88,.16);color:var(--g)}
.bn .kv{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:4px 0}
.bn .kv span{color:rgba(255,255,255,.55);white-space:nowrap}.bn .kv b{font-weight:600;text-align:right}
@media (max-width:600px){.bn{grid-template-columns:repeat(2,minmax(0,1fr))}.bn .b-wide,.bn .b-pnl{grid-column:1/-1}.bn .b-pnl{grid-row:auto}}
`;
document.head.appendChild(css);

/* helpers */
const arr = v => v == null || v === "" ? [] : (Array.isArray(v) ? v : [v]).map(x => String(x).replace(/^\[\[|\]\]$/g, "")).filter(Boolean);
const one = k => arr(fm[k])[0] || "";
const all = k => arr(fm[k]).join(", ");
const N = v => {
  let t = String(v == null ? "" : v).trim().replace(/[\s$€'’]/g, "").replace(/[−–]/g, "-");
  if (!t) return null;
  const hasD = t.includes("."), hasC = t.includes(",");
  if (hasD && hasC) { const dec = t.lastIndexOf(".") > t.lastIndexOf(",") ? "." : ","; t = t.split(dec === "." ? "," : ".").join("").replace(",", "."); }
  else if (hasD || hasC) { const sp = hasD ? "." : ","; const parts = t.split(sp);
    if (parts.length > 2 || /^-?[1-9]\d{0,2}$/.test(parts[0]) && /^\d{3}$/.test(parts[1])) t = parts.join(""); else t = parts.join("."); }
  const n = parseFloat(t); return isFinite(n) ? n : null; };
const num = v => typeof v === "number" ? v : N(v);
const esc = x => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f2 = n => Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hm = x => Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0");
const toMin = v => { if (v == null || v === "") return null; if (typeof v === "number") return v >= 60 ? v : null; const m = String(v).match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };

const outcome = one("Outcome"), dir = one("Direction");
const win = /win/i.test(outcome), loss = /loss/i.test(outcome);
const G = win ? ["#30d158", "rgba(48,209,88,.45)"] : loss ? ["#ff453a", "rgba(255,69,58,.45)"] : ["#0a84ff", "rgba(10,132,255,.4)"];
const pnl = num(fm["PnL"]), rr = num(fm["Risk Reward"]), prr = num(fm["Planned RR"]), pts = num(fm["Points"]), riskA = num(fm["Risk Amount"]), qty = num(fm["Contracts"]);
const xT0 = toMin(fm["Exit Time"]);
const exitsN = arr(fm.Exits).length;
const m = fm.Date ? window.moment(String(fm.Date).slice(0, 10), "YYYY-MM-DD") : null;
const eT = toMin(fm["Entry Time"]);
const dur = num(fm["Duration"]) != null ? num(fm["Duration"]) : (eT != null && xT0 != null && xT0 >= eT ? xT0 - eT : null);
const bT = toMin(fm["Best Entry Time"]);

const bn = host.createDiv({ cls: "bn" });
bn.style.setProperty("--g", G[0]); bn.style.setProperty("--gl", G[1]);
let h = "";

/* 1 · PnL hero */
const inPlan = fm["In Plan"] != null && fm["In Plan"] !== "" ? /yes|true/i.test(String(fm["In Plan"])) : null;
const outl = arr(fm.Outlook)[0];
h += `<div class="bx b-pnl"><div class="b-tags">`;
if (dir) h += `<span class="b-tag g" style="background:${/short/i.test(dir) ? "#ff453a" : "#30d158"};color:#000">${/short/i.test(dir) ? "▼" : "▲"} ${esc(dir)}</span>`;
if (all("Ticker")) h += `<span class="b-tag">${esc(all("Ticker"))}</span>`;
if (inPlan !== null) h += `<span class="b-tag">${inPlan ? "✓ In plan" : "✕ Off plan"}</span>`;
if (outl) h += `<span class="b-tag lnk" data-link="${esc(outl)}">↗ Outlook</span>`;
h += `<span class="b-tag lnk" data-edit="1" title="Fix numbers or picks: opens the same trade form, filled in">✎ Edit trade</span>`;
h += `</div><div>`;
if (pnl != null) { const s = (pnl < 0 ? "−$" : "+$") + f2(pnl), i = s.lastIndexOf("."); h += `<div class="b-big">${s.slice(0, i)}<small>${s.slice(i)}</small></div>`; }
else h += `<div class="b-big">${esc(outcome || "—")}</div>`;
const sub = [outcome, arr(fm["Entry Model"]).join(" + "), m && m.isValid() ? m.format("ddd D MMM 'YY") + (eT != null ? ", " + hm(eT) + " ET" : "") : ""].filter(Boolean);
h += `<div class="b-sub">${esc(sub.join(" · "))}</div></div></div>`;

/* 2 · RR + 3 · Points */
const C = 2 * Math.PI * 24;
h += `<div class="bx"><h4>Risk : Reward</h4><div class="b-n">${rr != null ? (loss ? "−" : "") + Math.abs(rr).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}<small>R</small></div>`;
if (rr != null) h += `<svg class="ring" viewBox="0 0 58 58"><circle cx="29" cy="29" r="24" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/><circle cx="29" cy="29" r="24" fill="none" stroke="${G[0]}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C * Math.min(Math.abs(rr) / 3, 1)} ${C}" transform="rotate(-90 29 29)"/></svg>`;
const rsub = [prr != null ? `<span>Planned <b>${prr.toLocaleString("en-US", { maximumFractionDigits: 2 })}R</b></span>` : "", riskA != null ? `<span>Risk <b>$${f2(riskA)}</b></span>` : ""].filter(Boolean).join("");
if (rsub) h += `<div class="b-mini">${rsub}</div>`;
h += `</div>`;
h += `<div class="bx"><h4>Points</h4><div class="b-n">${pts != null ? (pts > 0 ? "+" : pts < 0 ? "−" : "") + Math.abs(pts).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}</div>${dur != null || qty != null ? `<div class="b-mini">${[dur != null ? `<span>Held <b>${dur} min</b></span>` : "", qty != null ? `<span>Size <b>${qty} ct${exitsN > 1 ? " · " + exitsN + " exits" : ""}</b></span>` : ""].filter(Boolean).join("")}</div>` : ""}</div>`;

/* 4 · NY AM timeline 8:00–12:00 */
const S0 = 480, S1 = 720, P = x => Math.max(0, Math.min(100, (x - S0) / (S1 - S0) * 100));
const bGap = eT != null && bT != null ? eT - bT : null;
h += `<div class="bx b-wide"><h4>NY AM session${eT != null ? ` · entry ${hm(eT)}${dur != null ? " → " + hm(eT + dur) : ""}` : ""}${bT != null ? ` · best ${hm(bT)}${bGap ? ` <span style="color:${bGap < 0 ? "#ff9f0a" : "#64d2ff"}">(${Math.abs(bGap)} min ${bGap < 0 ? "early" : "late"})</span>` : " ✓"}` : ""}</h4><div class="tl"><div class="tl-bar"></div>`;
[[590, 610], [650, 670]].forEach(z => { h += `<div class="tl-z" style="left:${P(z[0])}%;width:${P(z[1]) - P(z[0])}%"></div>`; });
if (bT != null && bT !== eT) h += `<div class="tl-e" title="Best entry ${hm(bT)}" style="left:${P(bT)}%;background:#64d2ff;box-shadow:0 0 10px #64d2ff;opacity:.85"></div>`;
if (eT != null) h += `<div class="tl-e" style="left:${P(eT)}%"></div>`;
h += `</div><div class="tl-l">${[480, 570, 600, 660, 720].map(t => `<span style="left:${P(t)}%;transform:translateX(-${P(t)}%)">${hm(t)}</span>`).join("")}</div></div>`;

/* 5 · Context + 6 · Mind & setup */
const kv = rows => rows.filter(r => r[1]).map(r => `<div class="kv"><span>${r[0]}</span><b>${r[1]}</b></div>`).join("");
const ctx = kv([["Daily bias", esc(one("Daily Bias"))], ["Daily profile", esc(all("Daily Profile"))], ["Weekly profile", esc(all("Weekly Profile"))], ["Order flow", esc(all("Order Flow"))]]);
if (ctx) h += `<div class="bx b-wide"><h4>Context</h4>${ctx}</div>`;
const mis = arr(fm.Mistakes);
const mind = kv([["Psychology", esc(all("Psychology"))], ["Mistakes", mis.length ? esc(mis.join(", ")) : "None ✓"], ["MMXM", esc(all("Market Maker Model"))], ["Account", esc(arr(fm.Account).join(", "))]]);
h += `<div class="bx b-wide"><h4>Mind & setup</h4>${mind}</div>`;

/* 7 · Alignment */
const cfgF = app.vault.getMarkdownFiles().find(f => (app.metadataCache.getFileCache(f) || {}).frontmatter?.config === "trade-field-options");
const cfg = cfgF ? (app.metadataCache.getFileCache(cfgF).frontmatter || {}) : {};
const al = arr(fm.Alignment);
const opts = ["Bias", "Timing", "Narrative"].filter(x => !Array.isArray(cfg.Alignment) || cfg.Alignment.map(String).includes(x));
al.forEach(a => { if (!opts.includes(a)) opts.push(a); });
h += `<div class="bx b-full"><h4>Alignment</h4><div class="lamps">${opts.map(a => `<div class="lamp${al.includes(a) ? " on" : ""}">${esc(a)}</div>`).join("")}</div></div>`;

bn.innerHTML = h;
bn.querySelector("[data-edit]")?.addEventListener("click", async () => {
  try {
    const TF = (0, eval)(await app.vault.adapter.read("11 - Claude/Apps/Journal/Trade/trade-form.js"));
    const O = window.__drkObs || require("obsidian");
    const cur = (app.metadataCache.getFileCache(file) || {}).frontmatter || {};
    const R = await TF.open({ app, Modal: O.Modal, fm: cur, edit: true });
    if (!R) return;
    await TF.apply(app, file, TF.toFields(R));
    new O.Notice("Trade updated ✓");
  } catch (e) { console.error(e); new (window.__drkObs || require("obsidian")).Notice("Edit trade failed: " + e.message); }
});
bn.querySelectorAll("[data-link]").forEach(el => el.addEventListener("click", () => app.workspace.openLinkText(el.dataset.link, file.path, false)));
