// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Trade form (one form for New trade + Edit / re-log trade)
   Used by: 10 - Templates/Journal Template.md (new trade) and trade-card.js (✎ Edit trade button).
   Load:  const TF = await window.drkLoadTradeForm(app);   (or eval of this file, see loader at the bottom)
   API:   TF.open({ app, Modal, fm, ctx, edit })  -> result R or null
          TF.toFields(R)                          -> ordered [key, value] list for the frontmatter
          TF.yaml(fields)                         -> YAML lines
   Numbers: "26.624" / "26,624" / "26,624.25" / "26.624,25" / "$50" all read right
   (a separator followed by exactly 3 digits = thousands separator). */
(() => {
const N = v => {
  let t = String(v == null ? "" : v).trim().replace(/[\s$€'’]/g, "").replace(/[−–]/g, "-");
  if (!t) return null;
  const hasD = t.includes("."), hasC = t.includes(",");
  if (hasD && hasC) { const dec = t.lastIndexOf(".") > t.lastIndexOf(",") ? "." : ","; t = t.split(dec === "." ? "," : ".").join("").replace(",", "."); }
  else if (hasD || hasC) { const sp = hasD ? "." : ","; const parts = t.split(sp);
    if (parts.length > 2 || /^-?[1-9]\d{0,2}$/.test(parts[0]) && /^\d{3}$/.test(parts[1])) t = parts.join(""); else t = parts.join("."); }
  const n = parseFloat(t); return isFinite(n) ? n : null; };
const MULT = { MNQ: 2, NQ: 20, MES: 5, ES: 50, MYM: 0.5, YM: 5, M2K: 5, RTY: 50, MGC: 10, GC: 100, MCL: 100, CL: 1000 };
/* Topstep cost per contract, round trip = fees + commissions (TopstepX, checked Dec 8 '26: MNQ 0.72 + 0.50 = 1.22; 2 ct, $58 gross -> $55.56 net).
   Minis are an estimate (4x micro) until a real mini trade confirms it. */
const FEE = { MNQ: 1.22, MES: 1.22, MYM: 1.22, M2K: 1.22, MGC: 1.22, MCL: 1.22, NQ: 4.88, ES: 4.88, YM: 4.88, RTY: 4.88, GC: 4.88, CL: 4.88 };
const PN = v => { const m = String(v == null ? "" : v).match(/^\s*1\s*:\s*(.+)$/); return m ? N(m[1]) : N(v); };  /* "1:3" -> 3 */
const mins = v => { const m = String(v || "").match(/(\d{1,2})[:.](\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
const r2 = n => Math.round(n * 100) / 100;
const parr = v => v == null || v === "" ? [] : (Array.isArray(v) ? v : [v]).map(x => String(x).replace(/^\[\[|\]\]$/g, "")).filter(Boolean);
/* every chip field is multi-select, except the ones that can only be one thing */
const SINGLE = ["Direction", "Outcome", "Daily Bias", "Week"];
const MULTI = ["Account", "Market", "Ticker", "Trade Type", "Timeframe", "Entry Model", "Market Maker Model", "Session", "Macro", "Opening Range", "Silver Bullet", "Equities", "Daily Profile", "Weekly Profile", "Order Flow", "Condition", "News Impact", "Psychology", "Alignment", "Mistakes"];
const SECTIONS = [
  ["Trade", ["Account", "Direction", "Ticker", "Market", "Trade Type", "Timeframe", "Entry Model", "Market Maker Model", "Session", "Macro", "Opening Range", "Silver Bullet", "Equities"]],
  ["Context", ["Week", "Daily Bias", "Daily Profile", "Weekly Profile", "Order Flow", "Condition", "News Impact"]],
  ["Mind", ["Psychology", "Alignment", "Mistakes"]]
];
const REMEMBER = ["Account", "Ticker", "Market", "Trade Type", "Timeframe", "Entry Model", "Session"];
const LASTK = "drk-trade-last";
const AUTO = ["points", "rr", "prr", "pnl", "fees", "risk", "dur"];
const AUTO_FM = { points: "Points", rr: "Risk Reward", prr: "Planned RR", pnl: "PnL", fees: "Fees", risk: "Risk Amount", dur: "Duration" };

/* exits: "1 @ 26619.75 @ 10:10" (qty @ price [@ time]) */
const parseExit = s => { const p = String(s).split("@").map(x => x.trim()); return p.length >= 2 ? { q: p[0], p: p[1], t: p[2] || "" } : { q: "", p: p[0] || "", t: "" }; };

/* the maths, shared by the form and anyone else */
const compute = ({ entry, stop, target, exits, qty, ticker, direction, etime }) => {
  const e = N(entry), s = N(stop), tg = N(target), mult = MULT[ticker] || null;
  const long = !/short/i.test(direction || "");
  let xs = (exits || []).map(x => ({ q: Math.abs(N(x.q) || 0), p: N(x.p), t: x.t })).filter(x => x.p != null);
  let Q = Math.abs(N(qty) || 0);
  if (xs.length === 1 && !xs[0].q) xs[0].q = Q || 1;
  xs = xs.filter(x => x.q > 0);
  const xq = xs.reduce((a, x) => a + x.q, 0);
  if (!Q) Q = xq || 1;
  const out = { qty: Q, exitsQty: xq };
  if (e != null && xs.length) {
    const ptc = xs.reduce((a, x) => a + x.q * (long ? x.p - e : e - x.p), 0);  /* point·contracts */
    out.avgExit = r2(xs.reduce((a, x) => a + x.q * x.p, 0) / xq);
    out.points = r2(ptc / xq);                                            /* average points per contract */
    if (mult) out.gross = r2(ptc * mult);
  }
  const rp = e != null && s != null ? Math.abs(e - s) : null;
  if (rp && mult) out.risk = r2(rp * mult * Q);
  if (FEE[ticker] != null) out.fees = r2(FEE[ticker] * Math.max(Q, xq));
  if (out.gross != null) out.net = r2(out.gross - (out.fees || 0));
  /* R result on the WHOLE position, before fees: gross $ / risk $  (1 BE + 1 runner = half the runner's R; full stop = exactly -1R) */
  if (out.gross != null && out.risk) out.rr = r2(out.gross / out.risk);
  else if (out.points != null && rp) out.rr = r2(out.points / rp);
  if (e != null && tg != null && rp) out.prr = r2(Math.abs(tg - e) / rp);
  const a = mins(etime), lastT = xs.map(x => mins(x.t)).filter(x => x != null);
  out.lastExitTime = lastT.length ? Math.max(...lastT) : null;
  return out;
};

const open = ({ app, Modal, fm = {}, ctx = null, edit = false }) => new Promise(resolve => {
  const cfgFile = app.vault.getMarkdownFiles().find(f => app.metadataCache.getFileCache(f)?.frontmatter?.config === "trade-field-options");
  const cfg = cfgFile ? (app.metadataCache.getFileCache(cfgFile).frontmatter || {}) : {};
  const accts = app.vault.getMarkdownFiles()
    .filter(f => app.metadataCache.getFileCache(f)?.frontmatter?.type === "account")
    .map(f => { const a = app.metadataCache.getFileCache(f).frontmatter || {}; return String(a.Account || f.basename); });
  const tsIds = {}; app.vault.getMarkdownFiles().forEach(f => { const a = app.metadataCache.getFileCache(f)?.frontmatter; if (a && a.type === "account" && a["TopstepX ID"]) tsIds[String(a.Account || f.basename)] = String(a["TopstepX ID"]); });
  const opts = k => k === "Account" ? accts : (Array.isArray(cfg[k]) ? cfg[k].map(String) : []);
  let last = {}; try { last = JSON.parse(localStorage.getItem(LASTK) || "{}"); } catch (e) {}
  const pfm = edit ? fm : ((ctx && ctx.fm) || {});
  const sel = {};
  for (const [, keys] of SECTIONS.concat([["", ["Outcome"]]])) for (const k of keys) {
    const o = opts(k); let v = parr(pfm[k]); if (!edit) v = v.filter(x => o.includes(x));
    if (!edit) {
      if (!v.length && REMEMBER.includes(k) && last[k]) v = [].concat(last[k]).filter(x => o.includes(x));
      if (!v.length && k === "Ticker" && o.includes("MNQ")) v = ["MNQ"];
      if (!v.length && k === "Market" && o.includes("Indices")) v = ["Indices"];
      if (!v.length && k === "Account" && o.length === 1) v = [o[0]];
    }
    sel[k] = MULTI.includes(k) ? v : v.slice(0, 1);
  }
  const fmv = k => fm[k] == null ? "" : String(fm[k]);
  let done = false, outR = null;
  const M = class extends Modal {
    onOpen() {
      const el = this.contentEl; el.empty(); this.modalEl.addClass("drk-tf-modal");
      const st = el.createEl("style"); st.textContent = `
        .drk-tf-modal{width:min(860px,94vw);max-width:94vw}
        .tf h3{margin:34px 0 10px;padding-top:16px;border-top:1px solid var(--background-modifier-border);font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#30d158}
        .tf h3:first-of-type{margin-top:14px}
        .tf .row{display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px;align-items:start;padding:11px 0}
        .tf .row + .row{border-top:1px solid rgba(255,255,255,.045)}
        .tf h3{border-top-color:rgba(255,255,255,.12)!important}
        .tf .lb{font-size:12.5px;color:var(--text-muted);padding-top:6px}
        .tf .chips{display:flex;flex-wrap:wrap;gap:12px 8px!important;row-gap:12px!important}
        .tf .chip{font-size:12px;padding:5px 12px;border-radius:999px;border:1px solid var(--background-modifier-border);background:transparent;cursor:pointer;color:var(--text-normal);box-shadow:none;height:auto;line-height:1.35;margin:0}
        .tf .chip.on{background:#30d158;border-color:#30d158;color:#000;font-weight:600}
        .tf .chip.on[data-v="Short"]{background:#ff453a;border-color:#ff453a}
        .tf .nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
        .tf .nums label{display:flex;flex-direction:column;font-size:11.5px;color:var(--text-muted);gap:3px;position:relative}
        .tf .nums input{width:100%}
        .tf .nums input.auto{color:#30d158}
        .tf .nums .rs{position:absolute;right:0;top:0;font-size:10.5px;color:var(--text-faint);cursor:pointer;display:none}
        .tf .nums label.man .rs{display:inline}
        .tf .nums label.man input{color:#ffd60a}
        .tf .ex{display:flex;flex-direction:column;gap:6px}
        .tf .exr{display:grid;grid-template-columns:90px minmax(0,1fr) 110px 28px;gap:8px;align-items:center}
        .tf .exr input{width:100%}
        .tf .exr .x{cursor:pointer;color:var(--text-faint);text-align:center}
        .tf .exh{display:grid;grid-template-columns:90px minmax(0,1fr) 110px 28px;gap:8px;font-size:11px;color:var(--text-faint)}
        .tf .add{align-self:flex-start;font-size:12px;padding:3px 10px;height:auto}
        .tf .sum{font-size:12px;color:var(--text-muted);margin-top:4px}
        .tf .sum b{color:var(--text-normal)}
        .tf .warn{color:#ff9f0a}
        .tf .bar{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:18px}
        .tf .hint{font-size:12px;color:var(--text-faint)}
        .tf .nh{display:flex;justify-content:space-between;align-items:center;gap:10px}
        .tf .tsb{font-size:12px;padding:4px 12px;height:auto;border-radius:999px;border:1px solid #5ac8fa;color:#5ac8fa;background:transparent;box-shadow:none;cursor:pointer;margin-top:10px}
        .tf .tsm{font-size:12px;color:var(--text-muted);margin:0 0 6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
        .tf .tsm .ok{color:#30d158}.tf .tsm .bad{color:#ff9f0a}
        .tf .tsm button{font-size:12px;padding:3px 10px;height:auto;border-radius:999px}
        .tf .sg{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px;min-height:0}
        .tf .sg .chip{font-size:10.5px;padding:1px 8px;line-height:1.4}`;
      const tf = el.createDiv({ cls: "tf" });
      tf.createEl("h2", { text: edit ? "Edit trade · re-log" : "New trade" + (ctx ? " · from Outlook" : "") });
      let calc = () => {};
      const PAINT = {};
      const chipRow = (parent, k) => {
        const o = opts(k).slice(); sel[k].forEach(v => { if (!o.includes(v)) o.push(v); }); if (!o.length) return;
        const row = parent.createDiv({ cls: "row" }); row.createDiv({ cls: "lb", text: k });
        const box = row.createDiv({ cls: "chips" });
        const paint = () => box.querySelectorAll(".chip").forEach(b => b.toggleClass("on", sel[k].includes(b.dataset.v)));
        o.forEach(v => { const b = box.createEl("button", { cls: "chip", text: v }); b.dataset.v = v;
          b.onclick = () => { if (k === "Outcome") outTouched = true;
            if (MULTI.includes(k)) sel[k] = sel[k].includes(v) ? sel[k].filter(x => x !== v) : sel[k].concat(v);
            else sel[k] = sel[k][0] === v ? [] : [v];
            paint(); calc(); }; });
        paint(); PAINT[k] = paint; return paint;
      };
      /* numbers */
      const nh = tf.createDiv({ cls: "nh" }); nh.createEl("h3", { text: "Numbers · times NY" });
      const tsBtn = nh.createEl("button", { cls: "tsb", text: "⬇ Import from TopstepX" });
      tsBtn.title = "Reads this day's fills from your TopstepX account (Date + Account above/below) and fills prices, times, contracts, exits and fees";
      const tsMsg = tf.createDiv({ cls: "tsm" });
      const nums = tf.createDiv({ cls: "nums" });
      const F = {}, touched = {}, L = {};
      const inp = (key, label, val, ph) => { const l = nums.createEl("label", { text: label }); L[key] = l; const i = l.createEl("input", { type: "text" }); i.value = val || ""; if (ph) i.placeholder = ph; F[key] = i;
        if (AUTO.includes(key)) { const rs = l.createEl("span", { cls: "rs", text: "↺ auto" }); rs.title = "Back to the calculated value"; rs.onclick = () => { touched[key] = false; l.removeClass("man"); calc(); }; }
        i.oninput = () => { if (AUTO.includes(key)) { touched[key] = true; l.addClass("man"); i.removeClass("auto"); } calc(); }; return i; };
      const today = window.moment().format("YYYY-MM-DD");
      inp("date", "Date", edit ? fmv("Date").slice(0, 10) : ((ctx && pfm.Date) ? String(pfm.Date) : today));
      inp("qty", "Contracts", edit ? fmv("Contracts") : (last.qty || "1"));
      inp("etime", "Entry time", edit ? fmv("Entry Time") : "", "10:38");
      inp("entry", "Entry price", edit ? fmv("Entry Price") : "");
      inp("stop", "Stop price", edit ? fmv("Stop Price") : "");
      inp("target", "Target price", edit ? fmv("Target Price") : "");
      inp("betime", "Best entry time", edit ? fmv("Best Entry Time") : "", "10:15");
      inp("beprice", "Best entry price", edit ? fmv("Best Entry Price") : "");
      /* exits: one row per partial */
      tf.createEl("h3", { text: "Exits · one row per partial (scale-out)" });
      const exBox = tf.createDiv({ cls: "ex" });
      const exh = exBox.createDiv({ cls: "exh" }); ["Contracts", "Exit price", "Exit time", ""].forEach(t => exh.createSpan({ text: t }));
      const exRows = [];
      const addExit = (q, p, t) => { const r = exBox.createDiv({ cls: "exr" });
        const iq = r.createEl("input", { type: "text" }); iq.value = q || ""; iq.placeholder = "1";
        const ip = r.createEl("input", { type: "text" }); ip.value = p || ""; ip.placeholder = "26600.75";
        const it = r.createEl("input", { type: "text" }); it.value = t || ""; it.placeholder = "10:50";
        const x = r.createSpan({ cls: "x", text: "✕" }); x.title = "Remove this exit";
        const row = { r, iq, ip, it }; exRows.push(row);
        [iq, ip, it].forEach(i => i.oninput = () => calc());
        x.onclick = () => { if (exRows.length === 1) { iq.value = ip.value = it.value = ""; } else { exRows.splice(exRows.indexOf(row), 1); r.remove(); } calc(); };
        exBox.insertBefore(r, addBtn); return row; };
      const addBtn = exBox.createEl("button", { cls: "add", text: "+ Add partial exit" });
      addBtn.onclick = () => { addExit("", "", ""); calc(); };
      const sum = exBox.createDiv({ cls: "sum" });
      const oldEx = parr(fm.Exits).map(parseExit);
      if (edit && oldEx.length) oldEx.forEach(x => addExit(x.q, x.p, x.t));
      else if (edit && fmv("Exit Price")) addExit(fmv("Contracts"), fmv("Exit Price"), fmv("Exit Time"));
      else addExit("", "", "");
      /* results */
      tf.createEl("h3", { text: "Results · green = calculated, yellow = yours" });
      const nums2 = tf.createDiv({ cls: "nums" });
      const inp2 = (k, lbl) => { const l = nums2.createEl("label", { text: lbl }); L[k] = l; const i = l.createEl("input", { type: "text" }); F[k] = i;
        const rs = l.createEl("span", { cls: "rs", text: "↺ auto" }); rs.title = "Back to the calculated value"; rs.onclick = () => { touched[k] = false; l.removeClass("man"); calc(); };
        i.oninput = () => { touched[k] = true; l.addClass("man"); i.removeClass("auto"); calc(); }; };
      inp2("points", "Points (avg / contract)"); inp2("rr", "R result"); inp2("prr", "Planned R:R"); inp2("risk", "Risk $");
      inp2("pnl", "PnL $ (net)"); inp2("fees", "Fees + comm $"); inp2("dur", "Duration (min)");
      let outTouched = edit, paintOutcome = null;
      /* suggestion chips under some fields: one click = use it, or just type your own */
      let tsStop = null, A = {};
      const SG = {}; ["stop", "target", "betime", "beprice", "rr", "prr", "risk"].forEach(k => { SG[k] = L[k].createDiv({ cls: "sg" }); });
      const pickV = (k, v) => { F[k].value = String(v);
        if (AUTO.includes(k)) { if (A[k] != null && Math.abs(PN(v) - A[k]) < 0.005) { touched[k] = false; L[k].removeClass("man"); }
          else { touched[k] = true; L[k].addClass("man"); F[k].removeClass("auto"); } }
        calc(); };
      const sug = c => {
        const e = N(F.entry.value), tk = (sel["Ticker"] || [])[0], m = MULT[tk], q = Math.abs(N(F.qty.value) || c.qty || 1);
        const long = !/short/i.test((sel["Direction"] || [])[0] || ""), et = F.etime.value.trim();
        const S = { stop: [], target: [], betime: [], beprice: [], rr: [], prr: [], risk: [] };
        if (tsStop != null) S.stop.push([tsStop, "TopstepX stop " + tsStop]);
        const rk = touched.risk ? Math.abs(N(F.risk.value) || 0) : 0;
        if (rk && e != null && m) { const sp = r2(long ? e - rk / (m * q) : e + rk / (m * q)); if (sp !== tsStop) S.stop.push([sp, "from Risk $ " + sp]); }
        /* target = entry ± N × risk in points (from the stop, or from your Risk $ if there is no stop) */
        const sv = N(F.stop.value), rpt = e != null && sv != null && sv !== e ? Math.abs(e - sv) : (rk && m ? rk / (m * q) : null);
        if (e != null && rpt) [1, 2, 3, 4].forEach(n => { const tp = r2(long ? e + n * rpt : e - n * rpt); S.target.push([tp, n + "R " + tp]); });
        if (et) S.betime.push([et, "= my entry " + et]);
        if (e != null) S.beprice.push([e, "= my entry " + e]);
        const loss = c.gross != null ? c.gross < 0 : null;
        S.rr = (loss === true ? [-1, -0.5, 0] : loss === false ? [1, 2, 3, 0] : [-1, 0, 1, 2, 3])
          .map(v => [v, (v > 0 ? "+" : "") + v + "R" + (v === -1 ? " · full stop" : v === 0 ? " · BE" : "")]);
        S.prr = [2, 3, 4, 5].map(v => ["1:" + v, "1:" + v]);
        if (loss === true) S.risk.push([r2(-c.gross), "$" + r2(-c.gross) + " · the loss"]);
        if (last.risk && !S.risk.some(([v]) => Math.abs(v - last.risk) < 0.005)) S.risk.push([last.risk, "$" + last.risk + " · last"]);
        for (const k in SG) { SG[k].empty(); const cur = F[k].value.trim();
          S[k].forEach(([v, t]) => { const b = SG[k].createEl("button", { cls: "chip", text: t });
            b.toggleClass("on", k === "betime" ? cur === String(v) : (PN(cur) != null && Math.abs(PN(cur) - PN(v)) < 0.005));
            b.title = "Click = use this value. Or type your own."; b.onclick = () => pickV(k, v); }); }
      };
      const exits = () => exRows.map(r => ({ q: r.iq.value.trim(), p: r.ip.value.trim(), t: r.it.value.trim() }));
      calc = () => {
        const tk = (sel["Ticker"] || [])[0], dir = (sel["Direction"] || [])[0] || "";
        const c = compute({ entry: F.entry.value, stop: F.stop.value, target: F.target.value, exits: exits(), qty: F.qty.value, ticker: tk, direction: dir, etime: F.etime.value });
        const set = (k, v) => { if (touched[k]) return; F[k].value = v == null ? "" : String(v); F[k].toggleClass("auto", v != null); };
        /* if you typed Risk $ yourself (no stop), R result and Planned R:R use your Risk $ */
        const rk = touched.risk ? Math.abs(N(F.risk.value) || 0) : 0, m = MULT[tk], tg = N(F.target.value), ev = N(F.entry.value);
        const qq = Math.abs(N(F.qty.value) || c.qty || 1);
        A = { points: c.points, risk: c.risk, fees: c.fees,
          rr: rk && c.gross != null ? r2(c.gross / rk) : c.rr,
          prr: rk && tg != null && ev != null && m ? r2(Math.abs(tg - ev) * m * qq / rk) : c.prr };
        set("points", A.points); set("rr", A.rr); set("prr", A.prr); set("risk", A.risk); set("fees", A.fees);
        /* PnL: if you typed your own fees, use them */
        const fee = touched.fees ? (N(F.fees.value) || 0) : (c.fees || 0);
        set("pnl", c.gross != null ? r2(c.gross - fee) : null);
        const a = mins(F.etime.value), b = c.lastExitTime;
        set("dur", a != null && b != null && b >= a ? b - a : null);
        const nq = N(F.qty.value);
        sum.empty();
        if (c.avgExit != null) { sum.createSpan({ text: "Avg exit " }); sum.createEl("b", { text: String(c.avgExit) }); sum.createSpan({ text: ` · ${c.exitsQty} of ${nq || c.exitsQty} contracts closed` + (c.gross != null ? ` · gross $${c.gross}` : "") }); }
        if (nq && c.exitsQty && c.exitsQty !== nq) sum.createSpan({ cls: "warn", text: " · exits ≠ contracts" });
        if (!outTouched && opts("Outcome").length) { const p = N(F.points.value) != null ? N(F.points.value) : N(F.pnl.value);
          if (p != null) sel["Outcome"] = [p > 0 ? "Win" : p < 0 ? "Loss" : "Breakeven"].filter(v => opts("Outcome").includes(v));
          paintOutcome && paintOutcome(); }
        sug(c);
      };
      /* in edit mode: stored numbers that differ from the maths stay yours (yellow) */
      tf.createEl("h3", { text: "Result" });
      paintOutcome = chipRow(tf, "Outcome");
      for (const [title, keys] of SECTIONS) { tf.createEl("h3", { text: title }); keys.forEach(k => chipRow(tf, k)); }
      /* ---- TopstepX import: fills of one day -> grouped by entry fill -> one trade with partial exits ---- */
      const nyT = iso => new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
      const say = (t, cls) => { tsMsg.empty(); tsMsg.createSpan({ cls: cls || "", text: t }); };
      const fillTrade = t => {
        F.qty.value = String(t.qty); F.etime.value = t.etime; F.entry.value = String(t.entry);
        /* TopstepX has no "stop price" field: a stop-loss shows up as an exit fill on the wrong side of the entry.
           The worst such exit = your stop. Fills the Stop price only if it is empty (your own value wins). */
        const adv = t.exits.map(x => x.p).filter(p => t.dir === "short" ? p > t.entry : t.dir === "long" ? p < t.entry : false);
        tsStop = adv.length ? (t.dir === "short" ? Math.max(...adv) : Math.min(...adv)) : null;
        if (tsStop != null && !F.stop.value.trim()) F.stop.value = String(tsStop);
        exRows.slice().forEach(r => r.r.remove()); exRows.length = 0;
        t.exits.forEach(x => addExit(String(x.q), String(x.p), x.t));
        const od = opts("Direction").find(v => v.toLowerCase() === t.dir); if (od) { sel["Direction"] = [od]; PAINT["Direction"] && PAINT["Direction"](); }
        const ot = opts("Ticker").find(v => v === t.ticker); if (ot) { sel["Ticker"] = [ot]; PAINT["Ticker"] && PAINT["Ticker"](); }
        touched.fees = false; L.fees.removeClass("man"); calc();
        if (Math.abs((N(F.fees.value) || 0) - t.fees) > 0.005) { F.fees.value = String(r2(t.fees)); touched.fees = true; L.fees.addClass("man"); F.fees.removeClass("auto"); calc(); }
        const net = r2(t.pnl - t.fees), mine = N(F.pnl.value);
        say(`✓ TopstepX: ${t.dir || "?"} ${t.qty} ct @ ${t.entry} · ${t.etime}→${t.exits[t.exits.length - 1].t} · Topstep net $${net}` + (mine != null && Math.abs(mine - net) > 0.01 ? ` · ⚠ form says $${mine}` : " · matches ✓"), mine != null && Math.abs(mine - net) > 0.01 ? "bad" : "ok");
        if (tsStop != null) tsMsg.createSpan({ cls: "ok", text: ` · stop ${tsStop} (stopped exit)` });
        else if (t.dir) tsMsg.createSpan({ text: " · no stop-out in fills, type the Stop price" });
        if (!t.dir) say("✓ Filled, but pick Long/Short yourself (BE trade, direction unclear)", "bad");
        setTimeout(() => (F.stop.value.trim() ? F.target : F.stop).focus(), 30);
      };
      tsBtn.onclick = async () => {
        const acct = (sel["Account"] || [])[0];
        const ids = Object.values(tsIds);
        const id = tsIds[acct] || (ids.length === 1 ? ids[0] : null);
        if (!id) return say(acct ? `No "TopstepX ID" in the account note of ${acct}` : "Pick the Account first", "bad");
        const day = (F.date.value || "").slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return say("Date must be YYYY-MM-DD", "bad");
        say("Reading TopstepX…");
        let rows;
        try {
          const url = "https://userapi.topstepx.com/Statistics/daytrades", body = JSON.stringify({ tradingAccountId: +id, tradeDay: day + "T00:00:00" });
          const RQ = window.__drkObs && window.__drkObs.requestUrl;
          if (RQ) { const r = await RQ({ url, method: "POST", contentType: "application/json", body, throw: false }); if (r.status !== 200) throw new Error("HTTP " + r.status); rows = r.json; }
          else { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body }); if (!r.ok) throw new Error("HTTP " + r.status); rows = await r.json(); }
        } catch (e) { return say("TopstepX not reachable: " + e.message, "bad"); }
        rows = (Array.isArray(rows) ? rows : []).filter(x => x && x.entryPrice && x.exitPrice != null);
        if (!rows.length) return say(`No trades on TopstepX for ${day}`, "bad");
        const G = {}; rows.forEach(x => { const k = x.enteredAt + "|" + x.entryPrice; (G[k] = G[k] || []).push(x); });
        const trades = Object.values(G).map(g => {
          g.sort((a, b) => a.createdAt < b.createdAt ? -1 : 1);
          const x0 = g[0], d = x0.exitPrice - x0.entryPrice, pl = x0.profitAndLoss;
          const dir = pl && d ? ((pl > 0) === (d > 0) ? "long" : "short") : (g.find(x => x.profitAndLoss && x.exitPrice !== x.entryPrice) ? (((y => (y.profitAndLoss > 0) === (y.exitPrice > y.entryPrice))(g.find(x => x.profitAndLoss && x.exitPrice !== x.entryPrice))) ? "long" : "short") : "");
          return { ticker: String(x0.symbolId || "").split(".").pop(), dir, entry: x0.entryPrice, etime: nyT(x0.enteredAt),
            qty: g.reduce((a, x) => a + Math.abs(x.positionSize || 0), 0),
            exits: g.map(x => ({ q: Math.abs(x.positionSize || 0), p: x.exitPrice, t: nyT(x.createdAt) })),
            pnl: g.reduce((a, x) => a + (x.profitAndLoss || 0), 0), fees: r2(g.reduce((a, x) => a + (x.fees || 0) + (x.commissions || 0), 0)) };
        }).sort((a, b) => a.etime < b.etime ? -1 : 1);
        if (trades.length === 1) return fillTrade(trades[0]);
        tsMsg.empty(); tsMsg.createSpan({ text: `${trades.length} trades on ${day}, pick one:` });
        trades.forEach(t => { const b = tsMsg.createEl("button", { text: `${t.etime} ${t.dir || ""} ${t.qty}ct ${t.pnl - t.fees >= 0 ? "+" : ""}$${r2(t.pnl - t.fees)}` }); b.onclick = () => fillTrade(t); });
      };
      calc();
      if (edit) for (const k of AUTO) { const sv = N(fm[AUTO_FM[k]]); const cv = N(F[k].value);
        if (sv != null && (cv == null || Math.abs(sv - cv) > 0.005)) { F[k].value = String(fm[AUTO_FM[k]]); touched[k] = true; L[k].addClass("man"); F[k].removeClass("auto"); } }
      if (edit) calc();
      const bar = tf.createDiv({ cls: "bar" });
      bar.createDiv({ cls: "hint", text: "Type over any number and it stays (↺ auto = back). 26.624 or 26,624 = 26624. PnL is net of fees, like Topstep. Ctrl+Enter = save" });
      const save = bar.createEl("button", { cls: "mod-cta", text: edit ? "Save changes" : "Save trade" });
      const finish = () => {
        const out = {}; for (const k in sel) out[k] = sel[k];
        for (const k in F) out["#" + k] = F[k].value.trim();
        out.exits = exits().filter(x => x.p);
        outR = out; done = true; this.close();
      };
      save.onclick = finish;
      this.scope.register(["Mod"], "Enter", () => { finish(); return false; });
      setTimeout(() => (edit ? F.entry : F.etime).focus(), 50);
    }
    onClose() {
      if (done && !edit) { try { const keep = { qty: outR["#qty"] || "1" }; const rk = Math.abs(N(outR["#risk"]) || 0); if (rk) keep.risk = r2(rk); else if (last.risk) keep.risk = last.risk; REMEMBER.forEach(k => { if (outR[k] && outR[k].length) keep[k] = MULTI.includes(k) ? outR[k] : outR[k][0]; }); localStorage.setItem(LASTK, JSON.stringify(keep)); } catch (e) {} }
      resolve(done ? outR : null);
    }
  };
  new M(app).open();
});

/* result -> ordered frontmatter fields (values: string | number | array) */
const toFields = R => {
  const s1 = k => (R[k] || [])[0] || "", sm = k => R[k] || [], g = k => R["#" + k] || "";
  const nv = k => { const n = N(g(k)); return n == null ? "" : n; };
  const prr = PN(g("prr")) == null ? "" : PN(g("prr"));
  const risk = nv("risk") === "" ? "" : Math.abs(nv("risk"));
  const ex = (R.exits || []).map(x => ({ q: N(x.q), p: N(x.p), t: x.t }));
  const qty = nv("qty") || ex.reduce((a, x) => a + (x.q || 0), 0) || "";
  if (ex.length === 1 && ex[0].q == null) ex[0].q = qty || 1;
  const xq = ex.reduce((a, x) => a + (x.q || 0), 0);
  const avgX = ex.length && xq ? r2(ex.reduce((a, x) => a + (x.q || 0) * x.p, 0) / xq) : (ex[0] ? ex[0].p : "");
  const times = ex.map(x => x.t).filter(Boolean).sort((a, b) => mins(a) - mins(b));
  return [
    ["Account", sm("Account")], ["Date", g("date")], ["Week", s1("Week")], ["Market", sm("Market")], ["Ticker", sm("Ticker")],
    ["Direction", s1("Direction")], ["Outcome", s1("Outcome")], ["Trade Type", sm("Trade Type")], ["Timeframe", sm("Timeframe")],
    ["Entry Model", sm("Entry Model")], ["Market Maker Model", sm("Market Maker Model")], ["Session", sm("Session")], ["Macro", sm("Macro")],
    ["Opening Range", sm("Opening Range")], ["Silver Bullet", sm("Silver Bullet")], ["Equities", sm("Equities")],
    ["Daily Bias", s1("Daily Bias")], ["Daily Profile", sm("Daily Profile")], ["Weekly Profile", sm("Weekly Profile")],
    ["Order Flow", sm("Order Flow")], ["Condition", sm("Condition")], ["News Impact", sm("News Impact")],
    ["Psychology", sm("Psychology")], ["Alignment", sm("Alignment")], ["Mistakes", sm("Mistakes")],
    ["Points", nv("points")], ["Risk Reward", nv("rr")], ["Planned RR", prr], ["PnL", nv("pnl")], ["Fees", nv("fees")],
    ["Contracts", qty], ["Risk Amount", risk], ["Duration", nv("dur")],
    ["Entry Time", g("etime")], ["Exit Time", times.length ? times[times.length - 1] : ""],
    ["Entry Price", nv("entry")], ["Exit Price", avgX], ["Exits", ex.length > 1 ? ex.map(x => `${x.q} @ ${x.p}` + (x.t ? ` @ ${x.t}` : "")) : []],
    ["Stop Price", nv("stop")], ["Target Price", nv("target")],
    ["Best Entry Time", g("betime")], ["Best Entry Price", nv("beprice")]
  ];
};
const LISTS = ["Account", "Week", "Market", "Ticker", "Direction", "Outcome", "Trade Type", "Timeframe", "Entry Model", "Market Maker Model", "Session", "Macro", "Opening Range", "Silver Bullet", "Equities", "Daily Bias", "Daily Profile", "Weekly Profile", "Order Flow", "Condition", "News Impact", "Psychology", "Alignment", "Mistakes", "Exits"];
const q = v => /[:@#]/.test(String(v)) ? "\"" + String(v).replace(/"/g, '\\"') + "\"" : v;
const yaml = fields => fields.map(([k, v]) => {
  if (LISTS.includes(k)) { const a = (Array.isArray(v) ? v : [v]).filter(x => x !== "" && x != null); return k + ":" + a.map(x => "\n  - " + q(x)).join(""); }
  return k + ":" + (v === "" || v == null ? "" : " " + q(v));
}).join("\n") + "\n";
/* write fields into an existing note (keeps everything else: Outlook, In Plan, cssclasses, body) */
const apply = async (app, file, fields) => app.fileManager.processFrontMatter(file, f => {
  for (const [k, v] of fields) {
    if (LISTS.includes(k)) { const a = (Array.isArray(v) ? v : [v]).filter(x => x !== "" && x != null); if (a.length) f[k] = a; else if (k === "Exits") delete f[k]; else f[k] = null; }
    else f[k] = v === "" ? null : v;
  }
});
const TF = { N, MULT, FEE, compute, open, toFields, yaml, apply, version: 4 };
window.drkTradeForm = TF;
return TF;
})();
