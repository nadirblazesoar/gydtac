// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Analytics · Risk & Discipline section  v1 · 2026-12-09
   Adds to Trading Journal Analytics what it did not have: trailing MLL / losses to MLL / desk limits per account,
   consistency + discipline KPIs, and the cost of each mistake ($ and R).
   Called from "08 - Journal/00 - Dashboards/Trading Journal Analytics.md":  window.DrkAnalyticsDesk(root, selectedAccountNames | null)
   Numbers come from the shared spine 11 - Claude/Apps/Core/drk-data.js. Uses the dashboard's own tjx-* styles. */
(function (app) {
  window.DrkAnalyticsDesk = function (root, sel) {
    const DD = window.DrkData; if (!DD) return;
    const F = DD.fmt, M = window.moment, D = DD.load();
    const inSel = name => !sel || sel.includes(name);
    const list = D.trades.filter(t => inSel(t.account));
    const K = DD.kpis(list);
    const sg = v => v == null ? "tjx-mut" : v >= 0 ? "tjx-pos" : "tjx-neg";

    root.createDiv({ cls: "tjx-sec", text: "Risk & Discipline" });
    const k = root.createDiv({ cls: "tjx-kpis" });
    const tile = (accent, lbl, val, cls, sub) => { const c = k.createDiv({ cls: "tjx-kpi" }); if (accent) c.style.setProperty("--accent", accent); c.createDiv({ cls: "lbl", text: lbl }); c.createDiv({ cls: "val " + (cls || ""), text: val }); if (sub) c.createDiv({ cls: "sub", text: sub }); return c; };

    /* one tile per selected, active account: DD room vs trailing MLL */
    const live = D.accounts.filter(a => inSel(a.name) && !/blown|inactive|closed|failed|passed/i.test(a.status));
    const funded = live.filter(a => /fund/i.test(a.type));
    (funded.length ? funded : live).forEach(a => {
      const st = DD.account(a, D); if (st.room === null) return;
      const lo = st.lossesToMLL, cls = lo == null ? "" : lo < 2 ? "tjx-neg" : lo < 4 ? "" : "tjx-pos";
      tile(lo != null && lo < 2 ? "#fb7185" : "#34d399", "Risk · " + a.name.replace(/^50k Topstep /, ""), lo == null ? F.usd(st.room, 0) : lo.toFixed(1) + " losses", cls,
        `${F.usd(st.room, 0)} to MLL ${F.usd(st.mll, 0)} · at avg risk ${F.usd(st.riskUnit, 0)}`);
      tile("#38bdf8", "Desk limits · " + a.name.replace(/^50k Topstep /, ""), F.usd(st.room * .2, 0), "",
        `max risk / trade (20% of room) · day stop ${F.usd(st.room * .4, 0)}`);
    });
    tile("#fbbf24", "Consistency", F.pct(K.bestDayShare), K.bestDayShare > .5 ? "tjx-neg" : "",
      `best day ÷ net profit · green days ${F.pct(K.greenDays)} · σ day ${F.usd(K.daySD, 0)}`);
    tile("#22d3ee", "In plan", F.pct(K.inPlanPct), K.inPlanPct == null ? "tjx-mut" : K.inPlanPct >= .8 ? "tjx-pos" : "",
      K.nPlanKnown ? `in ${F.money(K.inPlanNet, 0)} · off ${F.money(K.offPlanNet, 0)} · bias ✓ ${F.pct(K.biasAcc)}` : "fill “In Plan” on trades");
    tile("#5e9bff", "Mgmt efficiency", F.pct(K.mgmtEff), K.mgmtEff == null ? "tjx-mut" : K.mgmtEff >= .8 ? "tjx-pos" : "",
      K.nMgmt ? `realised R ÷ planned R · ${K.nMgmt} trades` : "needs Stop + Target prices");
    tile("#8c87a0", "Trades / day", F.x(K.tradesPerDay, 1), K.tradesPerDay > 2 ? "tjx-neg" : "", `expectancy ${F.money(K.exp, 0)} · ${F.r(K.expR)} per trade`);

    /* cost of mistakes */
    const card = root.createDiv({ cls: "tjx-card wide" });
    card.createEl("h3").createSpan({ text: "Cost of mistakes" });
    const ms = DD.mistakes(list);
    if (!ms.length) { card.createDiv({ cls: "tjx-emptxt", text: "No mistakes logged for these accounts." }); return; }
    const tb = card.createEl("table", { cls: "tjx-tbl" }), hr = tb.createEl("thead").createEl("tr");
    ["Mistake", "Times", "$ lost", "R lost", "Last seen"].forEach((h, i) => { const th = hr.createEl("th", { text: h }); if (i) th.style.textAlign = "right"; });
    const bd = tb.createEl("tbody");
    ms.forEach(m => {
      const tr = bd.createEl("tr"); tr.style.cursor = "pointer"; tr.title = "Open the latest trade with this mistake";
      tr.onclick = () => app.workspace.getLeaf(false).openFile(m.trades[m.trades.length - 1].file);
      tr.createEl("td", { text: m.name });
      const td = (t, c) => { const e = tr.createEl("td", { text: t }); e.addClass("num"); if (c) e.addClass(c); };
      td(String(m.n)); td(m.cost ? "−$" + m.cost.toFixed(0) : "–", m.cost ? "tjx-neg" : "tjx-mut");
      td(m.costR ? "−" + m.costR.toFixed(1) + "R" : "–", m.costR ? "tjx-neg" : "tjx-mut"); td(M(m.last, "YYYY-MM-DD").format("D MMM YY"), "tjx-mut");
    });
    card.createDiv({ cls: "tjx-note", text: "$ and R lost count only losing trades that carry the mistake. Click a row to open the latest one." });
  };
})(app);
