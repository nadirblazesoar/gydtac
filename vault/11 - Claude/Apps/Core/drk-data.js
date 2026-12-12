// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Desk OS data spine (drk-data.js)  v1 · 2026-12-09
   ONE place that reads the journal and computes every KPI, so every hub shows the same numbers.
   Load in any dataviewjs / dv.view script:
     await (new Function("app", await app.vault.adapter.read("11 - Claude/Apps/Core/drk-data.js")))(app);
     const D = window.DrkData.load();          // { trades, outlooks, accounts, reviews }
     const k = window.DrkData.kpis(D.trades);  // performance / risk / discipline KPIs
   Reads only. Never writes to the vault. Ignores 99 - Archive and .bak files. */
(function (app) {
  const M = window.moment;
  const SKIP = p => p.startsWith("99 - Archive/") || /\.bak$/i.test(p) || /\/_?Templates?\//i.test(p) || p.startsWith("10 - Templates/");
  const A = v => v == null || v === "" ? [] : (Array.isArray(v) ? v : [v]).map(x => String(x).trim()).filter(Boolean);
  const first = v => A(v)[0] || "";
  const yes = v => { v = Array.isArray(v) ? v[0] : v; if (v === true) return true; if (v === false) return false; const s = String(v ?? "").trim(); return /^(y|yes|true|✅)/i.test(s) ? true : /^(n|no|false|❌)/i.test(s) ? false : null; };
  const fmOf = f => (f && app.metadataCache.getFileCache(f)?.frontmatter) || {};

  /* numbers: "+249.56", "130,50" (comma decimal), "29,840.00", "28,736.33 (avg …)" */
  function num(v) {
    if (v == null || v === "") return null;
    if (typeof v === "number") return isFinite(v) ? v : null;
    let s = String(Array.isArray(v) ? v[0] : v).trim();
    if (/^[+\-]?\d+,\d{1,2}\b/.test(s) && !/^[+\-]?\d+,\d{3}/.test(s)) s = s.replace(",", ".");
    s = s.replace(/,/g, "");
    const m = s.match(/[+\-]?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }
  /* dates: 2026-07-9, 2026-12-08, Date objects */
  function date(v) {
    v = first(v); if (!v) return null;
    const d = M(String(v).trim().slice(0, 10), ["YYYY-MM-DD", "YYYY-M-D"]);
    return d.isValid() ? d : null;
  }
  const linkFile = (v, from) => {
    const s = first(v).replace(/^\[\[|\]\]$/g, "").split("|")[0].trim();
    return s ? app.metadataCache.getFirstLinkpathDest(s, from || "") : null;
  };
  const isCOT = (f, fm) => /COT Reports/i.test(f.path) || /nasdaq-weekly-outlook/i.test(f.basename) || A(fm.tags).some(t => /data\/cot/i.test(t));

  /* ---------- trades ---------- */
  function toTrade(f) {
    const fm = fmOf(f), d = date(fm.Date);
    const pnl = num(fm.PnL), risk = num(fm["Risk Amount"]);
    const entry = num(fm["Entry Price"]), stop = num(fm["Stop Price"]), target = num(fm["Target Price"]), exit = num(fm["Exit Price"]);
    let r = num(fm["Risk Reward"]), rSrc = "journal";
    if (r === null && pnl !== null && risk) { r = pnl / risk; rSrc = "pnl/risk"; }
    if (r === null && entry !== null && stop !== null && exit !== null && entry !== stop) {
      const dir = /short/i.test(first(fm.Direction)) ? -1 : 1; r = dir * (exit - entry) / Math.abs(entry - stop); rSrc = "prices";
    }
    let pr = num(fm["Planned RR"]);
    if (pr === null && entry !== null && stop !== null && target !== null && entry !== stop) pr = Math.abs(target - entry) / Math.abs(entry - stop);
    const o = first(fm.Outcome);
    const outcome = /win/i.test(o) ? "Win" : /loss/i.test(o) ? "Loss" : /b\.?e|break/i.test(o) ? "BE" : (pnl > 0 ? "Win" : pnl < 0 ? "Loss" : pnl === 0 ? "BE" : "");
    const olf = linkFile(fm.Outlook, f.path);
    return {
      file: f, path: f.path, name: f.basename, fm,
      date: d, ds: d ? d.format("YYYY-MM-DD") : "", time: first(fm["Entry Time"]),
      account: first(fm.Account), dir: first(fm.Direction), outcome,
      pnl, fees: num(fm.Fees), contracts: num(fm.Contracts), risk, r, rSrc, plannedR: pr,
      inPlan: yes(fm["In Plan"]),
      outlook: olf, mistakes: A(fm.Mistakes), alignment: A(fm.Alignment), psychology: A(fm.Psychology),
      fields: fm
    };
  }

  /* ---------- outlooks / reviews / accounts ---------- */
  function toOutlook(f) {
    const fm = fmOf(f), d = date(fm.Date);
    return { file: f, path: f.path, name: f.basename, fm, date: d, ds: d ? d.format("YYYY-MM-DD") : "",
      bias: first(fm["Daily Bias"]), profile: first(fm["Daily Profile"]), weekly: first(fm["Weekly Profile"]),
      biasCorrect: yes(fm["Bias Correct"]), reviewed: fm.Reviewed === true || /true/i.test(String(fm.Reviewed)) };
  }
  function toAccount(f) {
    const fm = fmOf(f);
    return { file: f, path: f.path, name: String(fm.Account || f.basename), fm,
      type: String(fm["Account Type"] || ""), status: String(fm.Status || ""), broker: String(fm.Broker || ""),
      initial: num(fm["Initial Equity"]) ?? 0, maxDD: num(fm["Max Drawdown"]) ?? 0, target: num(fm["Profit Target"]),
      startPnl: num(fm["Start PnL"]) ?? 0, mult: num(fm.Multiplier) || 1,
      balanceTyped: num(fm.Balance), asOf: date(fm["As Of"]) };
  }

  /* ---------- load (cached, rebuilt when the vault metadata changes) ---------- */
  const C = (window.__drkDataCache = window.__drkDataCache || { data: null, dirty: true, hooked: false });
  if (!C.hooked) {
    C.hooked = true;
    app.metadataCache.on("changed", () => { C.dirty = true; });
    app.vault.on("rename", () => { C.dirty = true; });
    app.vault.on("delete", () => { C.dirty = true; });
  }
  function load(opt) {
    if (C.data && !C.dirty && !(opt && opt.force)) return C.data;
    const trades = [], outlooks = [], weekly = [], reviews = [], accounts = [], cot = [], glitcher = [];
    for (const f of app.vault.getMarkdownFiles()) {
      if (SKIP(f.path)) continue;
      const fm = fmOf(f), t = String(fm.type || "");
      if (!t) continue;
      if (t === "trade") trades.push(toTrade(f));
      else if (t === "daily-outlook") outlooks.push(toOutlook(f));
      else if (t === "weekly-outlook") (isCOT(f, fm) ? cot : weekly).push(f);
      else if (/review/.test(t)) reviews.push(f);
      else if (t === "account") accounts.push(toAccount(f));
      else if (t === "glitcher-2") glitcher.push(f);
    }
    const byDate = (a, b) => (a.ds + (a.time || "")).localeCompare(b.ds + (b.time || ""));
    trades.sort(byDate); outlooks.sort(byDate);
    const olByDs = {}; outlooks.forEach(o => { if (o.ds) olByDs[o.ds] = o; });
    trades.forEach(t => { if (!t.outlook && olByDs[t.ds]) t.outlookAuto = olByDs[t.ds]; t.ol = t.outlook ? outlooks.find(o => o.file === t.outlook) : t.outlookAuto || null; });
    cot.sort((a, b) => b.basename.localeCompare(a.basename));
    C.data = { trades, outlooks, weekly, cot, reviews, accounts, glitcher, olByDs, builtAt: M() };
    C.dirty = false;
    return C.data;
  }

  /* ---------- KPIs ---------- */
  const sum = a => a.reduce((s, x) => s + x, 0);
  function kpis(list) {
    const T = list.filter(t => t.pnl !== null);
    const W = T.filter(t => t.pnl > 0), L = T.filter(t => t.pnl < 0);
    const gw = sum(W.map(t => t.pnl)), gl = -sum(L.map(t => t.pnl)), net = gw - gl;
    const Rs = T.filter(t => t.r !== null).map(t => t.r);
    /* closed-trade equity curve + drawdown */
    let eq = 0, peak = 0, maxDD = 0; const curve = [];
    T.forEach(t => { eq += t.pnl; peak = Math.max(peak, eq); maxDD = Math.max(maxDD, peak - eq); curve.push({ ds: t.ds, eq, t }); });
    /* days */
    const days = {}; T.forEach(t => { days[t.ds] = (days[t.ds] || 0) + t.pnl; });
    const dv = Object.values(days), green = dv.filter(v => v > 0).length;
    const bestDay = dv.length ? Math.max(...dv) : null;
    const mean = dv.length ? sum(dv) / dv.length : 0, sd = dv.length > 1 ? Math.sqrt(sum(dv.map(v => (v - mean) ** 2)) / (dv.length - 1)) : null;
    /* streaks */
    let cur = 0, maxLS = 0, ls = 0;
    T.forEach(t => { if (t.pnl < 0) { ls++; maxLS = Math.max(maxLS, ls); } else if (t.pnl > 0) ls = 0; });
    for (let i = T.length - 1; i >= 0; i--) { const s = Math.sign(T[i].pnl); if (!s) continue; if (!cur) cur = s; else if (Math.sign(cur) !== s) break; else cur += s; }
    /* discipline */
    const ipK = T.filter(t => t.inPlan !== null), ip = ipK.filter(t => t.inPlan);
    const ol = T.map(t => t.ol).filter(Boolean), olU = [...new Set(ol)], bcK = olU.filter(o => o.biasCorrect !== null);
    const both = T.filter(t => t.r !== null && t.plannedR);
    return {
      n: T.length, w: W.length, l: L.length, be: T.length - W.length - L.length,
      wr: W.length + L.length ? W.length / (W.length + L.length) : null,
      net, gw, gl, pf: gl ? gw / gl : (gw ? Infinity : null),
      avgW: W.length ? gw / W.length : null, avgL: L.length ? gl / L.length : null,
      payoff: W.length && L.length ? (gw / W.length) / (gl / L.length) : null,
      exp: T.length ? net / T.length : null,
      expR: Rs.length ? sum(Rs) / Rs.length : null, nR: Rs.length, sumR: sum(Rs),
      maxDD, curDD: peak - eq, curve,
      best: T.length ? T.reduce((a, b) => b.pnl > a.pnl ? b : a) : null,
      worst: T.length ? T.reduce((a, b) => b.pnl < a.pnl ? b : a) : null,
      tdays: dv.length, greenDays: dv.length ? green / dv.length : null, bestDay,
      bestDayShare: net > 0 && bestDay > 0 ? bestDay / net : null, daySD: sd,
      tradesPerDay: dv.length ? T.length / dv.length : null,
      streak: cur, maxLossStreak: maxLS,
      inPlanPct: ipK.length ? ip.length / ipK.length : null, nPlanKnown: ipK.length,
      inPlanNet: sum(ip.map(t => t.pnl)), offPlanNet: sum(ipK.filter(t => !t.inPlan).map(t => t.pnl)),
      biasAcc: bcK.length ? bcK.filter(o => o.biasCorrect).length / bcK.length : null, nBias: bcK.length,
      mgmtEff: both.length ? sum(both.map(t => t.r)) / sum(both.map(t => t.plannedR)) : null, nMgmt: both.length
    };
  }

  /* stats grouped by any field (edge tables): by(trades, "Daily Profile") */
  function by(list, field, fn) {
    const g = {};
    list.forEach(t => { const keys = fn ? A(fn(t)) : A(t.fields[field]); (keys.length ? keys : ["—"]).forEach(k => (g[k] = g[k] || []).push(t)); });
    return Object.entries(g).map(([key, ts]) => ({ key, trades: ts, ...kpis(ts) })).sort((a, b) => b.n - a.n || b.net - a.net);
  }
  /* mistake ledger: count, $ and R cost, last seen */
  function mistakes(list) {
    const g = {};
    list.forEach(t => t.mistakes.forEach(m => { const o = (g[m] = g[m] || { name: m, n: 0, cost: 0, costR: 0, last: null, trades: [] }); o.n++; o.trades.push(t); if (t.pnl < 0) o.cost += -t.pnl; if (t.r !== null && t.r < 0) o.costR += -t.r; if (!o.last || t.ds > o.last) o.last = t.ds; }));
    return Object.values(g).sort((a, b) => b.cost - a.cost || b.n - a.n);
  }

  /* account state: balance, trailing MLL, DD room, payout progress (rules as written in his account notes) */
  function account(acc, data) {
    data = data || load();
    const ts = data.trades.filter(t => t.account === acc.name && t.pnl !== null);
    const days = {}; ts.forEach(t => { days[t.ds] = (days[t.ds] || 0) + t.pnl; });
    const dss = Object.keys(days).sort();
    const start0 = acc.initial - (acc.startPnl || 0);        // original account size (e.g. 50,000) when carried over with Start PnL
    let bal = acc.initial, peak = Math.max(acc.initial, start0); const eod = [];
    dss.forEach(ds => { bal += days[ds]; peak = Math.max(peak, bal); eod.push({ ds, bal, pnl: days[ds] }); });
    let anchor = 0, anchored = false;
    if (acc.balanceTyped !== null && acc.asOf) {           // align with the broker balance he typed (As Of)
      let atAsOf = acc.initial; eod.forEach(e => { if (e.ds <= acc.asOf.format("YYYY-MM-DD")) atAsOf = e.bal; });
      anchor = acc.balanceTyped - atAsOf; anchored = true;
    }
    const balance = bal + anchor, peakEOD = peak + (anchored ? anchor : 0);
    /* trailing max loss limit: follows the highest end-of-day balance, locks at the original account size */
    const mll = acc.maxDD ? Math.min(peakEOD - acc.maxDD, start0) : null;
    const room = mll !== null ? balance - mll : null;
    const L = ts.filter(t => t.pnl < 0).slice(-20), avgLoss = L.length ? sum(L.map(t => -t.pnl)) / L.length : null;
    const riskUnit = (() => { const r = ts.slice(-20).map(t => t.risk).filter(Boolean); return r.length ? sum(r) / r.length : avgLoss; })();
    const profit = balance - acc.initial;
    const winDays150 = eod.filter(e => e.pnl >= 150).length;
    return { acc, trades: ts, eod, balance, peakEOD, mll, room, roomUsed: acc.maxDD && room !== null ? 1 - room / acc.maxDD : null,
      riskUnit, lossesToMLL: room !== null && riskUnit ? room / riskUnit : null, profit, winDays150, anchored, anchor,
      lastDs: dss[dss.length - 1] || null, k: kpis(ts) };
  }

  const fmt = {
    money: (v, d = 0) => v == null || !isFinite(v) ? "—" : (v >= 0 ? "+" : "−") + "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }),
    usd: (v, d = 0) => v == null || !isFinite(v) ? "—" : "$" + v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }),
    pct: v => v == null || !isFinite(v) ? "—" : Math.round(v * 100) + "%",
    r: v => v == null || !isFinite(v) ? "—" : (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2) + "R",
    x: (v, d = 2) => v == null ? "—" : !isFinite(v) ? "∞" : v.toFixed(d)
  };

  window.DrkData = { v: 1, load, kpis, by, mistakes, account, num, date, A, first, yes, fmt, isCOT };
})(app);
