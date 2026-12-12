// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Desk Brief  v1 · 2026-12-09
   The block at the top of every Daily Outlook that feeds the past into today's plan:
   risk (from the spine) · active rules (your "Rule for next time" callouts) · costliest leak · edge for today's plan · COT line.
   Uses ONLY data from before the outlook's date, so old outlooks show what you knew that morning.
   Called from outlook-panel.js:  await window.DrkDeskBrief(root, fm, file)
   Spine: 11 - Claude/Apps/Core/drk-data.js */
(function (app) {
  const css = `
  .db{border:1px solid #222225;border-radius:14px;padding:12px 16px;margin:0 0 12px;background:#0b0b0d}
  .db-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}
  .db-t{font-size:.62em;text-transform:uppercase;letter-spacing:1.1px;color:#9a9aa0;font-weight:700}
  .db-a{font-size:.7em;color:#6e6e73;cursor:pointer}.db-a:hover{color:#64d2ff}
  .db-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  .db-k{font-size:.6em;text-transform:uppercase;letter-spacing:1px;color:#5f5f6e;margin-bottom:3px}
  .db-v{font-size:.88em;font-weight:600;color:#e6e6ee;line-height:1.35}
  .db-s{font-size:.74em;color:#8b8b98;line-height:1.45;margin-top:2px}
  .db-rules{margin-top:10px;padding-top:10px;border-top:1px solid #18181c}
  .db-r{font-size:.82em;color:#e6e6ee;line-height:1.5;padding:3px 0;cursor:pointer}
  .db-r:hover{color:#fff}.db-r span{color:#6e6e73;font-size:.88em;margin-left:6px}
  .db .pos{color:#32d74b}.db .neg{color:#ff6b5e}.db .amb{color:#ffb340}.db .mut{color:#6e6e73}
  @media (max-width:700px){.db-g{grid-template-columns:1fr}}`;

  /* "Rule for next time" callouts → [{text, trade}] newest first (cached per file mtime) */
  const RC = (window.__drkRulesCache = window.__drkRulesCache || {});
  async function rules(trades) {
    const out = [];
    for (const t of trades.slice().reverse()) {
      const f = t.file, k = f.path + "@" + (f.stat ? f.stat.mtime : 0);
      if (!(k in RC)) {
        let txt = ""; try { txt = await app.vault.cachedRead(f); } catch (e) {}
        const m = txt.match(/^>\s*\[![^\]]*\][^\n]*rule for next time[^\n]*\n((?:>[^\n]*\n?)+)/im);
        RC[k] = m ? m[1].split("\n").map(l => l.replace(/^>\s?/, "")).join("\n").split(/\n\s*\n/)
          .map(p => p.replace(/\*\*|==|__/g, "").replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2").replace(/\s+/g, " ").trim())
          .filter(p => p.length > 8 && !/^(write|e\.g\.|…|\.\.\.)/i.test(p)) : [];
      }
      RC[k].forEach(text => out.push({ text, trade: t }));
    }
    return out;
  }

  window.DrkDeskBrief = async function (root, fm, file) {
    await (new Function("app", await app.vault.adapter.read("11 - Claude/Apps/Core/drk-data.js")))(app);
    const DD = window.DrkData, F = DD.fmt, M = window.moment;
    if (!document.getElementById("drk-db-css")) { const st = document.createElement("style"); st.id = "drk-db-css"; st.textContent = css; document.head.appendChild(st); }
    const D = DD.load();
    const day = DD.date(fm.Date); if (!day) return;
    const ds = day.format("YYYY-MM-DD");
    const past = D.trades.filter(t => t.ds && t.ds < ds);
    const box = root.createDiv({ cls: "db" });
    const h = box.createDiv({ cls: "db-h" });
    h.createSpan({ cls: "db-t", text: "Desk brief · before " + day.format("ddd D MMM") });
    const rd = app.vault.getAbstractFileByPath("08 - Journal/00 - Dashboards/Trading Journal Analytics.md");
    if (rd) { const a = h.createSpan({ cls: "db-a", text: "Analytics ↗" }); a.onclick = () => app.workspace.getLeaf(false).openFile(rd); }
    const g = box.createDiv({ cls: "db-g" });
    const cell = (k, v, cls, sub) => { const c = g.createDiv(); c.createDiv({ cls: "db-k", text: k }); c.createDiv({ cls: "db-v " + (cls || ""), text: v }); if (sub) c.createDiv({ cls: "db-s", text: sub }); return c; };

    /* 1 · risk: the active funded account(s) as of the start of this day */
    const acc = D.accounts.filter(a => /active/i.test(a.status || "Active")).sort((a, b) => (/funded/i.test(b.type) ? 1 : 0) - (/funded/i.test(a.type) ? 1 : 0))[0];
    if (acc) {
      const st = DD.account(acc, D);
      const before = st.eod.filter(e => e.ds < ds), bal = (before.length ? before[before.length - 1].bal : acc.initial) + st.anchor;
      let pk = Math.max(acc.initial, acc.initial - (acc.startPnl || 0)); const start0 = pk; before.forEach(e => { pk = Math.max(pk, e.bal + st.anchor); });
      const mll = acc.maxDD ? Math.min(pk - acc.maxDD, start0) : null, room = mll !== null ? bal - mll : null;
      const losses = room !== null && st.riskUnit ? room / st.riskUnit : null;
      cell("Risk · " + acc.name.replace(/^50k Topstep /, ""), room === null ? "—" : F.usd(room, 0) + " DD room",
        losses === null ? "" : losses < 2 ? "neg" : losses < 4 ? "amb" : "pos",
        `${losses === null ? "" : losses.toFixed(1) + " losses to MLL · "}max risk/trade ${F.usd(room * .2, 0)} · day stop ${F.usd(room * .4, 0)}`);
    } else cell("Risk", "—", "mut", "no active account");

    /* 2 · costliest leak in the last 20 trades */
    const leaks = DD.mistakes(past.slice(-20));
    const lk = leaks[0];
    cell("Costliest leak · last 20", lk ? lk.name : "none logged", lk ? "neg" : "mut", lk ? `×${lk.n} · −$${lk.cost.toFixed(0)}${lk.costR ? " · −" + lk.costR.toFixed(1) + "R" : ""} · last ${M(lk.last, "YYYY-MM-DD").format("D MMM")}` : "");

    /* 3 · edge for today's plan: history of the same profile / macro / silver bullet */
    const A = DD.A, prof = A(fm["Daily Profile"])[0], mac = A(fm.Macro), sb = A(fm["Silver Bullet"]);
    const parts = [];
    const ln = (label, ts) => { if (!ts.length) return; const k = DD.kpis(ts); parts.push({ label, k }); };
    if (prof) ln(prof, past.filter(t => A(t.fields["Daily Profile"]).includes(prof)));
    mac.forEach(x => ln(x + " macro", past.filter(t => A(t.fields.Macro).map(String).includes(String(x)))));
    sb.forEach(x => ln(x.replace(/\s*\(.*\)/, ""), past.filter(t => A(t.fields["Silver Bullet"]).includes(x))));
    const c = cell("Edge for today's plan", parts.length ? "" : "no history yet", parts.length ? "" : "mut");
    parts.slice(0, 3).forEach(p => {
      const d = c.createDiv({ cls: "db-s" });
      d.createSpan({ text: `${p.label}: n${p.k.n} · ${F.pct(p.k.wr)} · ` });
      d.createSpan({ cls: p.k.expR == null ? "mut" : p.k.expR >= 0 ? "pos" : "neg", text: p.k.expR == null ? F.money(p.k.exp, 0) : F.r(p.k.expR) });
      if (p.k.n < 5) d.createSpan({ cls: "mut", text: " · small n" });
    });

    /* COT line (latest report on or before this day) */
    const cot = D.cot.map(f => ({ f, d: (f.basename.match(/\d{4}-\d{2}-\d{2}/) || [""])[0], fm: app.metadataCache.getFileCache(f)?.frontmatter || {} }))
      .filter(x => x.d && x.d <= ds).sort((a, b) => b.d.localeCompare(a.d))[0];
    if (cot && cot.fm.bias) {
      const s = box.createDiv({ cls: "db-s" }); s.style.marginTop = "8px"; s.style.cursor = "pointer";
      s.setText(`COT (${M(cot.d, "YYYY-MM-DD").format("D MMM")}): ${cot.fm.bias}${cot.fm.conviction ? " · conviction " + cot.fm.conviction : ""}`);
      s.onclick = () => app.workspace.getLeaf(false).openFile(cot.f);
    }

    /* active rules: newest 3 "Rule for next time" */
    const R = (await rules(past)).slice(0, 3);
    const rb = box.createDiv({ cls: "db-rules" });
    rb.createDiv({ cls: "db-k", text: R.length ? "My rules · newest first" : "My rules" });
    if (!R.length) rb.createDiv({ cls: "db-s", text: "Your “Rule for next time” callouts in trade notes will show here." });
    R.forEach(r => { const d = rb.createDiv({ cls: "db-r", text: "· " + r.text }); d.createSpan({ text: M(r.trade.ds, "YYYY-MM-DD").format("D MMM") }); d.onclick = () => app.workspace.getLeaf(false).openFile(r.trade.file); });
  };
})(app);
