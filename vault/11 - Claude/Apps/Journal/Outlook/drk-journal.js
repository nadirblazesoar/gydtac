// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* ============================================================
   Dr.krem Journal core — Daily Outlook + Add Trade
   Loaded by: Startup template (commands Alt+O / Alt+T) and outlook-panel.js
   ============================================================ */
(function () {
  const _N = (typeof Notice !== "undefined" && Notice) || window.__drkNotice || class { constructor(m) { console.log("[Dr.krem]", m); } };
  if (typeof Notice !== "undefined" && Notice) window.__drkNotice = Notice;
  const obsidian = { Notice: _N };
  const JROOT = "08 - Journal";
  const OUTLOOK_TPL = "10 - Templates/Daily Outlook Template.md";
  const JOURNAL_TPL = "10 - Templates/Journal Template.md";

  const fmOf = f => (f && app.metadataCache.getFileCache(f)?.frontmatter) || {};
  const arr = v => v == null || v === "" ? [] : (Array.isArray(v) ? v : [v]).map(x => String(x)).filter(Boolean);
  const first = v => arr(v)[0] || "";

  /* ---------- dates / folders ---------- */
  function targetDay(m) {
    m = (m || window.moment()).clone().startOf("day");
    if (m.isoWeekday() === 6) m.add(2, "day");      // Sat -> Mon
    else if (m.isoWeekday() === 7) m.add(1, "day"); // Sun -> Mon
    return m;
  }
  /* folders: 08 - Journal / 2026 / 12 - December / Week 1 (Nov 30 – Dec 4) / Monday 30 Nov
     HIS RULE (Dec 8 2026): the NFP week is Week 1 of its month; the next weeks count from it until the next NFP week.
     NFP dates: official BLS schedule below, else the BLS rule (3rd Friday after the week holding the 12th of the
     previous month; Jan 1 moves a week). Add new official dates here when BLS publishes them. */
  const NFP_DATES = { "2026-11": "2026-11-06", "2026-12": "2026-12-04", "2027-01": "2027-01-08", "2027-02": "2027-02-05", "2027-03": "2027-03-05", "2027-04": "2027-04-02", "2027-05": "2027-05-07", "2027-06": "2027-06-04", "2027-07": "2027-07-02", "2027-08": "2027-08-06", "2027-09": "2027-09-03", "2027-10": "2027-10-08", "2027-11": "2027-11-05", "2027-12": "2027-12-03" };
  function nfpDate(y, mo) { /* mo: 0-11, month of the release */
    const k = `${y}-${String(mo + 1).padStart(2, "0")}`;
    if (NFP_DATES[k]) return window.moment(NFP_DATES[k], "YYYY-MM-DD");
    const sat = window.moment({ year: y, month: mo, date: 12 }).subtract(1, "month").day(6);
    const f = sat.clone().add(20, "day");
    if (f.month() === 0 && f.date() === 1) f.add(7, "day");
    return f;
  }
  const nfpMonday = (y, mo) => nfpDate(y, mo).isoWeekday(1).startOf("day");
  function weekInfo(m) {
    const mon = m.clone().startOf("day").isoWeekday(1), fri = mon.clone().add(4, "day");
    const base = fri.clone().startOf("month"); let nm = nfpMonday(base.year(), base.month());
    if (mon.isBefore(nm)) { base.subtract(1, "month"); nm = nfpMonday(base.year(), base.month()); }
    const n = Math.round(mon.diff(nm, "day") / 7) + 1;
    const range = mon.month() === fri.month() ? `${mon.format("MMM D")}–${fri.date()}` : `${mon.format("MMM D")} – ${fri.format("MMM D")}`;
    return { year: base.year(), monthNum: base.month() + 1, monthName: base.format("MMMM"), weekNum: n, week: `Week ${n} (${range})`, nfp: nfpDate(base.year(), base.month()).format("YYYY-MM-DD") };
  }
  /* an existing week folder for this Monday, found by its dates in any month of the year (old weeks keep their place) */
  function weekByDates(m) {
    const w = weekInfo(m), mon = m.clone().isoWeekday(1), tag = "(" + mon.format("MMM D"), yp = `${JROOT}/${w.year}`;
    const f0 = app.vault.getAbstractFileByPath(yp); if (!f0 || !f0.children) return null;
    for (const mf of f0.children.filter(c => c.children)) { const hit = mf.children.filter(c => c.children).find(c => c.name.includes(tag + "–") || c.name.includes(tag + " –") || c.name.endsWith(tag + ")")); if (hit) return hit.path; }
    return null;
  }
  async function ensureFolder(path) {
    if (app.vault.getAbstractFileByPath(path)) return;
    const parts = path.split("/"); let cur = "";
    for (const p of parts) { cur = cur ? cur + "/" + p : p; if (!app.vault.getAbstractFileByPath(cur)) await app.vault.createFolder(cur); }
  }
  async function folderFor(m) {
    const w = weekInfo(m), yearPath = `${JROOT}/${w.year}`;
    await ensureFolder(yearPath);
    const byDates = weekByDates(m); if (byDates) return byDates;
    const kids = p => { const f = app.vault.getAbstractFileByPath(p); return f && f.children ? f.children.filter(c => c.children) : []; };
    const mm = String(w.monthNum).padStart(2, "0");
    const monthFolder = kids(yearPath).find(c => new RegExp("^0?" + w.monthNum + "\\b").test(c.name));
    const monthPath = monthFolder ? monthFolder.path : `${yearPath}/${mm} - ${w.monthName}`;
    await ensureFolder(monthPath);
    /* reuse an existing "Week N…" folder (any suffix), otherwise create "Week N (dates)" */
    /* (dated week folders were matched above; here only a bare "Week N" folder without dates is reused) */
    const weekFolder = kids(monthPath).find(c => new RegExp("^week " + w.weekNum + "\\s*$", "i").test(c.name));
    const path = weekFolder ? weekFolder.path : `${monthPath}/${w.week}`;
    await ensureFolder(path);
    return path;
  }
  /* the same folders, found without creating anything (for look-ups) */
  const subDirs = p => { const f = app.vault.getAbstractFileByPath(p); return f && f.children ? f.children.filter(c => c.children) : []; };
  function monthDirSync(m) {
    const w = weekInfo(m), yp = `${JROOT}/${w.year}`;
    const mf = subDirs(yp).find(c => new RegExp("^0?" + w.monthNum + "\\b").test(c.name));
    return mf ? mf.path : `${yp}/${String(w.monthNum).padStart(2, "0")} - ${w.monthName}`;
  }
  function weekDirSync(m) {
    const w = weekInfo(m), mon = m.clone().isoWeekday(1), tag = "(" + mon.format("MMM D");
    /* a week may live in the next month's folder (e.g. Jun 29 → July Week 1): match by its dates first */
    for (const mf of subDirs(`${JROOT}/${w.year}`)) { const hit = subDirs(mf.path).find(c => c.name.includes(tag + "–") || c.name.includes(tag + " –") || c.name.endsWith(tag + ")")); if (hit) return hit.path; }
    const mp = monthDirSync(m), wf = subDirs(mp).find(c => new RegExp("^week " + w.weekNum + "\\s*$", "i").test(c.name));
    return wf ? wf.path : `${mp}/${w.week}`;
  }
  /* weekly / monthly reviews live inside their week / month folder */
  function reviewPath(kind, a) {
    const m = window.moment(a, "YYYY-MM-DD");
    return kind === "week" ? `${weekDirSync(m)}/Week of ${a}.md` : `${monthDirSync(m.clone().startOf("month").add(7, "day"))}/Month of ${a.slice(0, 7)}.md`;
  }
  function reviewFile(kind, a) {
    const name = kind === "week" ? `Week of ${a}` : `Month of ${a.slice(0, 7)}`;
    return app.vault.getAbstractFileByPath(reviewPath(kind, a)) || app.metadataCache.getFirstLinkpathDest(name, "") || null;
  }
  const dayName = m => m.format("ddd D MMM 'YY");
  /* every trading day gets its own folder: Month / Week N / Tuesday 10 Nov / (outlook + trades) */
  async function dayFolderFor(m) { const p = (await folderFor(m)) + "/" + m.format("dddd D MMM"); await ensureFolder(p); return p; }

  /* ---------- lookups ---------- */
  function outlooks() {
    return app.vault.getMarkdownFiles().filter(f => fmOf(f).type === "daily-outlook");
  }
  function outlookFor(dateStr) {
    return outlooks().find(f => String(fmOf(f).Date) === dateStr);
  }
  function tradesFor(dateStr, outlookFile) {
    return app.vault.getMarkdownFiles().filter(f => {
      const fm = fmOf(f); if (fm.type !== "trade") return false;
      if (outlookFile && String(fm.Outlook || "").includes(outlookFile.basename)) return true;
      return String(fm.Date) === dateStr;
    });
  }

  /* ---------- plan hash / lock ---------- */
  const PLAN_KEYS = ["Daily Bias", "Weekly Profile", "Daily Profile", "DOL Side", "DOL 1", "DOL 1 Type", "DOL 2", "DOL 2 Type", "Session", "Macro", "Silver Bullet"];
  function planHash(fm) {
    const s = JSON.stringify(PLAN_KEYS.map(k => arr(fm[k]).join("|")));
    let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function nyNow() {
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const g = t => p.find(x => x.type === t)?.value;
    return `${g("year")}-${g("month")}-${g("day")} ${g("hour")}:${g("minute")} NY`;
  }
  async function lock(file) {
    let snap = null;
    try {
      const f0 = fmOf(file); const md = window.moment(String(f0.Date), "YYYY-MM-DD");
      const wk = window.DrkJournal && window.DrkJournal.weeklyFor ? window.DrkJournal.weeklyFor(md) : null;
      if (wk) { const al = window.DrkJournal.alignment(fmOf(wk), first(f0["Daily Bias"])); snap = { a: al.level, m: al.market }; }
    } catch (e) {}
    await app.fileManager.processFrontMatter(file, fm => { fm["Locked"] = nyNow(); fm["Plan Hash"] = planHash(fm); if (snap) { fm["Alignment"] = snap.a; fm["Market Read"] = snap.m; } });
    new obsidian.Notice("🔒 Outlook locked — " + nyNow());
  }

  /* ---------- templater ---------- */
  function templater() {
    const t = app.plugins.plugins["templater-obsidian"];
    if (!t) { new obsidian.Notice("❌ Templater is not enabled"); return null; }
    return t.templater;
  }

  /* ---------- NEW OUTLOOK (Alt+O) ---------- */
  async function newOutlook() {
    const m = targetDay();
    const dateStr = m.format("YYYY-MM-DD");
    const existing = outlookFor(dateStr);
    if (existing) { await app.workspace.getLeaf(false).openFile(existing); new obsidian.Notice("📖 Outlook already exists for " + dayName(m)); return; }
    const tpl = app.vault.getAbstractFileByPath(OUTLOOK_TPL);
    if (!tpl) { new obsidian.Notice("❌ Missing: " + OUTLOOK_TPL); return; }
    const folderPath = await dayFolderFor(m);
    let name = dayName(m) + " Daily Outlook";
    if (app.vault.getAbstractFileByPath(`${folderPath}/${name}.md`)) name += " " + window.moment().format("HHmm");
    window.__drkOutlookCtx = { date: dateStr };
    const T = templater(); if (!T) return;
    await T.create_new_note_from_template(tpl, app.vault.getAbstractFileByPath(folderPath), name, true);
  }

  /* ---------- ADD TRADE (button / Alt+T) ---------- */
  async function addTrade(outlookFile) {
    if (!outlookFile) {
      const act = app.workspace.getActiveFile();
      if (act && fmOf(act).type === "daily-outlook") outlookFile = act;
      else outlookFile = outlookFor(targetDay().format("YYYY-MM-DD"))
        || outlooks().sort((a, b) => String(fmOf(b).Date).localeCompare(String(fmOf(a).Date)))[0];
    }
    if (!outlookFile) { new obsidian.Notice("❌ No outlook found — press Alt+O first"); return; }
    const ofm = fmOf(outlookFile);
    if (!ofm["Locked"]) await lock(outlookFile);           // auto-lock on first trade
    const m = window.moment(String(ofm.Date), "YYYY-MM-DD");
    const folderPath = await dayFolderFor(m);
    const base = dayName(m);
    let name = base, n = 1;
    while (app.vault.getAbstractFileByPath(`${folderPath}/${name}.md`)) { n++; name = `${base} - Trade ${n}`; }
    const tpl = app.vault.getAbstractFileByPath(JOURNAL_TPL);
    if (!tpl) { new obsidian.Notice("❌ Missing: " + JOURNAL_TPL); return; }
    window.__drkTradeCtx = { outlookPath: outlookFile.path, outlookName: outlookFile.basename, fm: Object.assign({}, fmOf(outlookFile)) };
    const T = templater(); if (!T) return;
    await T.create_new_note_from_template(tpl, app.vault.getAbstractFileByPath(folderPath), name, true);
  }


  /* =================== WEEKLY HUB + TRADING MENU =================== */
  const O = () => window.__drkObs || null;
  function ask(items, ph) {
    return new Promise(res => {
      const ob = O(); if (!ob) { new obsidian.Notice("❌ Menu not ready — reload Obsidian"); res(null); return; }
      class M extends ob.FuzzySuggestModal {
        constructor() { super(app); this.setPlaceholder(ph || "Choose…"); this.done = false; }
        getItems() { return items; }
        getItemText(i) { return i.label; }
        onChooseItem(i) { this.done = true; res(i.value); }
        onClose() { setTimeout(() => { if (!this.done) res(null); }, 60); }
      }
      new M().open();
    });
  }
  const opts = (arrv, extra) => (extra || []).concat(arrv.map(v => ({ label: v, value: v })));
  function askText(label, def) {
    return new Promise(res => {
      const ob = O(); if (!ob) { res(null); return; }
      class T extends ob.Modal {
        onOpen() {
          this.titleEl.setText(label);
          const i = this.contentEl.createEl("input", { type: "text" });
          i.style.width = "100%"; i.value = def || ""; setTimeout(() => i.focus(), 30);
          i.onkeydown = e => { if (e.key === "Enter") { this.v = i.value; this.close(); } };
          const hint = this.contentEl.createDiv({ text: "Enter = save · Esc = skip" }); hint.style.cssText = "opacity:.6;font-size:.8em;margin-top:6px";
        }
        onClose() { res(this.v == null ? null : this.v.trim()); }
      }
      new T(app).open();
    });
  }
  function cfg() {
    const f = app.vault.getMarkdownFiles().find(x => fmOf(x).config === "trade-field-options");
    return f ? fmOf(f) : {};
  }

  /* ---- Export a Daily Outlook as ONE shareable .html (charts embedded, no money/account data) ---- */
  function outlookBlocks(text) {
    const body = text.replace(/^---[\s\S]*?\n---\s*\n/, "").replace(/```[\s\S]*?```/g, "");
    const out = [];
    for (const raw of body.split(/\r?\n/)) {
      const l = raw.trim(); if (!l || l === "**Forex Factory**") continue;
      let m;
      if ((m = l.match(/^<mark[^>]*?(#[0-9A-Fa-f]{6})?[^>]*>(.*?)<\/mark>\s*$/))) { out.push({ t: /CACFD9/i.test(l) ? "h3" : "h2", v: m[2].replace(/<[^>]+>/g, "").trim() }); continue; }
      if (l.startsWith("<div")) { out.push({ t: "html", v: l }); continue; }
      const imgs = [...l.matchAll(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)];
      if (imgs.length) { imgs.forEach(x => out.push({ t: "img", v: x[1] })); continue; }
      const p = l.replace(/^[-*]\s*/, "").replace(/\*\*/g, "").trim(); if (p) out.push({ t: "p", v: p });
    }
    return out;
  }
  async function exportOutlook(file) {
    try {
      const build = (new Function(await app.vault.adapter.read("11 - Claude/Apps/Journal/Outlook/export-outlook.js")))();
      const fm = fmOf(file); const blocks = outlookBlocks(await app.vault.read(file));
      for (const b of blocks) if (b.t === "img") {
        const f = app.metadataCache.getFirstLinkpathDest(b.v, file.path);
        if (!f) { b.t = "p"; b.v = "(missing image: " + b.v + ")"; continue; }
        const buf = new Uint8Array(await app.vault.readBinary(f)); let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        const ext = (f.extension || "png").toLowerCase(); b.v = `data:image/${ext === "jpg" ? "jpeg" : ext};base64,` + btoa(s);
      }
      const m = window.moment(String(fm.Date), "YYYY-MM-DD");
      const html = build({ date: String(fm.Date), dayLabel: m.isValid() ? m.format("dddd D MMM YYYY") : file.basename, fm, blocks });
      const dir = "11 - Claude/Exports"; if (!(await app.vault.adapter.exists(dir))) await app.vault.createFolder(dir);
      let path = `${dir}/Dr.krem Outlook — ${m.isValid() ? m.format("ddd D MMM YYYY") : file.basename}.html`;
      for (let i = 2; await app.vault.adapter.exists(path); i++) path = path.replace(/( \(\d+\))?\.html$/, ` (${i}).html`);
      await app.vault.adapter.write(path, html);
      new Notice("⇪ Exported → " + path.split("/").pop() + " — folder opened, drag it to Telegram", 8000);
      try { app.showInFolder(path); } catch (e) {}
    } catch (e) { new Notice("❌ Export failed: " + e.message); console.error(e); }
  }

  /* ---- Review one daily outlook (the 2-3 morning-after questions), callable from Home ---- */
  async function reviewDaily(file) {
    const p = fmOf(file); const C = cfg();
    const pm = window.moment(String(p.Date), "YYYY-MM-DD"); const lbl = `↩️ ${pm.format("ddd D MMM")}`;
    const closeDir = await ask(opts(["Bullish", "Bearish", "Neutral"]), `${lbl} — How did the day play out? (planned: ${first(p["Daily Bias"]) || "—"})`);
    if (!closeDir) return false;
    const actProf = await ask(opts((C["Daily Profile"] || []).concat(["None of these"])), `${lbl} — Which Daily Profile played out? (planned: ${first(p["Daily Profile"]) || "—"})`) || "";
    let dolRes = "";
    if (p["DOL 1"]) dolRes = await ask([["✅ Hit DOL 1 (" + p["DOL 1"] + ")", "DOL 1"], ["✅✅ Hit DOL 1 + DOL 2", "DOL 1 + DOL 2"], ["↗️ Right direction, different level", "Right direction, other level"], ["❌ Went the opposite way", "Opposite"], ["➖ Neither (range)", "None"]].map(([l, v]) => ({ label: l, value: v })), `${lbl} — Draw on Liquidity?`) || "";
    let tgifHap = "";
    if (pm.isoWeekday() === 5) tgifHap = await ask([{ label: "✅ Yes — TGIF played out (retrace into the weekly range)", value: "Yes" }, { label: "❌ No TGIF", value: "No" }], `${lbl} — Did TGIF happen? (expected: ${p["TGIF Expected"] || "—"})`) || "";
    const had = tradesFor(String(p.Date), file).length > 0; let ntr = "";
    let openTrade = false;
    if (!had) { ntr = await ask([{ label: "✍️ I DID trade — journal not written yet (open it now)", value: "__traded" }].concat(opts(["No setup formed", "Stood aside — per plan", "Missed it / wasn't there", "Fear / hesitation", "Other"])), `${lbl} — No trade journal found for this day. Did you trade?`) || "";
      if (ntr === "__traded") { ntr = ""; openTrade = true; } }
    const pb = first(p["Daily Bias"]), pp = first(p["Daily Profile"]);
    await app.fileManager.processFrontMatter(file, f => {
      f["Actual Bias"] = closeDir; f["Bias Correct"] = pb ? (pb === closeDir ? "Yes" : "No") : "";
      f["Actual Daily Profile"] = actProf; f["Profile Correct"] = pp && actProf ? (pp === actProf ? "Yes" : "No") : "";
      if (dolRes) f["DOL Result"] = dolRes;
      if (tgifHap) { f["TGIF Happened"] = tgifHap; const te = String(p["TGIF Expected"] || ""); f["TGIF Correct"] = (te === "Yes" || te === "No") ? (te === tgifHap ? "Yes" : "No") : ""; }
      if (!had && !openTrade) f["No Trade Reason"] = ntr; f["Reviewed"] = true;
    });
    new Notice(`✅ Review ${pm.format("ddd D MMM")} saved`);
    if (openTrade) setTimeout(() => addTrade(file), 400);
    return true;
  }

  /* ---- Forex Factory: the WEEK's USD orange + red events as one card (for the Weekly Outlook) ---- */
  async function weekCalendarHTML(mon) {
    const from = mon.format("YYYY-MM-DD"), to = mon.clone().add(4, "day").format("YYYY-MM-DD");
    const dayET = d => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
    const tET = d => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit", hour12: true }).format(d).replace(" ", "").toLowerCase();
    const esc = x => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    let ev = [];
    for (const u of ["https://nfs.faireconomy.media/ff_calendar_thisweek.json", "https://nfs.faireconomy.media/ff_calendar_nextweek.json"]) {
      try { const data = await getJSON(u); const d = (data || []).filter(e => (e.country === "USD" || e.country === "All") && (e.impact === "High" || e.impact === "Medium") && dayET(new Date(e.date)) >= from && dayET(new Date(e.date)) <= to); if (d.length) { ev = d; break; } } catch (e) {}
    }
    if (!ev.length) return "";
    ev.sort((a, b) => new Date(a.date) - new Date(b.date));
    const IC = { High: "#f87171", Medium: "#fb923c" };
    const G = "display:grid;grid-template-columns:62px 10px minmax(0,1fr) 62px 62px;gap:12px;align-items:center;";
    const nH = ev.filter(e => e.impact === "High").length, nM = ev.length - nH;
    let h = `<div style="max-width:760px;border:1px solid rgba(255,255,255,.075);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0));padding:16px 8px 8px;font-family:var(--font-interface);font-size:13px;line-height:1.35;color:rgba(255,255,255,.92)">`;
    h += `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:0 10px 10px"><span style="font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.46);font-weight:600">Economic calendar · week of ${mon.format("D MMM")}</span><span style="font-size:11px;color:rgba(255,255,255,.38);white-space:nowrap">${nH ? `<span style="color:#f87171">${nH} high</span>` : ""}${nH && nM ? " · " : ""}${nM ? `<span style="color:#fb923c">${nM} medium</span>` : ""} · USD · NY time</span></div>`;
    let lastDay = "", lastT = "";
    ev.forEach(e => {
      const d = new Date(e.date); const day = dayET(d); const tt = tET(d); const hi = e.impact === "High"; const c = IC[e.impact];
      if (day !== lastDay) { lastDay = day; lastT = ""; h += `<div style="padding:12px 10px 6px;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.55);font-weight:600;border-top:1px solid rgba(255,255,255,.06)">${window.moment(day, "YYYY-MM-DD").format("dddd D MMM")}</div>`; }
      const showT = tt !== lastT; lastT = tt;
      h += `<div style="${G}padding:7px 10px;${hi ? "background:rgba(248,113,113,.08);border-radius:10px;" : ""}">`;
      h += `<span style="font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;color:${hi ? "#f87171" : "rgba(255,255,255,.5)"}">${showT ? tt.replace(/(am|pm)$/, ' <span style="opacity:.6">$1</span>') : ""}</span>`;
      h += `<span style="width:8px;height:8px;border-radius:50%;background:${c};box-shadow:0 0 8px ${c}"></span>`;
      h += `<span style="color:${hi ? "#fff" : "rgba(255,255,255,.92)"};font-weight:${hi ? 600 : 500}">${esc(e.title)}</span>`;
      h += `<span style="text-align:right;font-size:12px;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.78)">${esc(e.forecast)}</span>`;
      h += `<span style="text-align:right;font-size:12px;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.4)">${esc(e.previous)}</span></div>`;
    });
    return h + `</div>`;
  }

  /* ---- Earnings (NQ heavyweights) — from Tools/Outlook/earnings.json, refreshed by Claude each quarter ---- */
  const EARN_PATH = "11 - Claude/Apps/Journal/Outlook/earnings.json";
  let __earn = null;
  async function earningsData() {
    if (__earn && Date.now() - __earn.ts < 60000) return __earn.d;
    try { const d = JSON.parse(await app.vault.adapter.read(EARN_PATH)); __earn = { ts: Date.now(), d }; return d; } catch (e) { return { items: [] }; }
  }
  async function earningsBetween(from, to) { const d = await earningsData(); return (d.items || []).filter(x => x.d >= from && x.d <= to).sort((a, b) => a.d.localeCompare(b.d) || (a.w === "BMO" ? -1 : 1)); }
  /* what an earnings report means for the NQ session — short and practical */
  function earningsHint(x, dayStr) {
    const big = x.tier === "mega";
    if (x.d === dayStr && x.w === "AMC") return big ? "Reports after the close → AM can stay range-bound / consolidate; the real move comes tonight → tomorrow's NDOG" : "Reports after the close — small impact on the AM, watch tomorrow's open";
    if (x.d === dayStr && x.w === "BMO") return "Reported before the open → the move is in the pre-market; expect a gap / volatile 9:30 open";
    if (x.d === dayStr) return "Report time not confirmed — check before the session";
    return big ? "Big gap risk at the open (overnight reaction)" : "Possible gap at the open";
  }

  /* ---- Inbox: everything that is pending (from INBOX_START on), for the Home page ---- */
  const INBOX_START = "2026-11-09";
  function inbox() {
    const items = []; const ny = window.moment(nyNow().slice(0, 16), "YYYY-MM-DD HH:mm"); const today = ny.format("YYYY-MM-DD"); const wd = ny.isoWeekday(); const mins = ny.hours() * 60 + ny.minutes();
    const add = (lvl, title, sub, label, fn) => items.push({ lvl, title, sub, label, fn });
    const isTradingDay = d => d.isoWeekday() <= 5 && !(marketCalendar && marketCalendar(d.format("YYYY-MM-DD"), d.format("YYYY-MM-DD")).some(c => c.kind === "holiday" && c.date === d.format("YYYY-MM-DD")));
    // weekly outlook (this week Mon–Fri · next week on Fri evening / weekend)
    const wkMon = (wd >= 6 || (wd === 5 && mins >= 17 * 60)) ? ny.clone().isoWeekday(1).add(7, "day") : ny.clone().isoWeekday(1);
    if (!weeklyFor(wkMon)) add(wd >= 6 ? "info" : "due", `Weekly outlook — week of ${wkMon.format("D MMM")}`, "Bias, weekly profile, DOL, COT — before Monday's open", "Write it", () => newWeekly());
    // today's daily outlook + lock
    if (isTradingDay(ny) && mins < 16 * 60) {
      const o = outlookFor(today);
      if (!o) add(mins >= 9 * 60 + 30 ? "late" : "due", `Daily outlook — ${ny.format("ddd D MMM")}`, mins >= 9 * 60 + 30 ? "The session is open and there's no plan yet" : "Plan the day before 9:30 New York", "Alt O", () => newOutlook());
      else if (!fmOf(o).Locked && mins < 12 * 60) add("due", "Lock today's plan", "Locks bias, profile and DOL before the first trade", "Open", () => app.workspace.getLeaf(false).openFile(o));
    }
    // unreviewed daily outlooks (morning-after questions)
    outlooks().filter(f => { const d = String(fmOf(f).Date); return d >= INBOX_START && d < today && !fmOf(f).Reviewed; })
      .sort((a, b) => String(fmOf(a).Date).localeCompare(String(fmOf(b).Date)))
      .forEach(f => { const d = window.moment(String(fmOf(f).Date), "YYYY-MM-DD"); add(ny.diff(d, "days") > 2 ? "late" : "due", `Review ${d.format("ddd D MMM")}`, "3 quick questions — bias, profile, DOL", "Review", () => reviewDaily(f)); });
    // weekly review (after Friday 17:00 for the week, from INBOX_START)
    for (let m = window.moment(INBOX_START); m.isBefore(ny, "day"); m.add(7, "day")) {
      const fri = m.clone().add(4, "day").hour(17); if (ny.isBefore(fri)) break;
      const a = m.format("YYYY-MM-DD");
      const noTr = !tradesBetween(a, m.clone().add(6, "day").format("YYYY-MM-DD")).length;
      if (!reviewDone("week", a)) add(ny.diff(fri, "days") > 3 ? "late" : "due", `Weekly review — ${m.format("D MMM")}–${m.clone().add(4, "day").format("D MMM")}`, noTr ? "No trades this week — 1 click, just the reason" : "Summary + Well / Wrong / Focus — 3 minutes", "Review", () => weeklyReview(a));
    }
    // monthly review (from the month of INBOX_START)
    for (let m = window.moment(INBOX_START).startOf("month"); m.clone().endOf("month").isBefore(ny); m.add(1, "month")) {
      const a = m.format("YYYY-MM") + "-01";
      if (!reviewDone("month", a)) add("due", `Monthly review — ${m.format("MMMM")}`, "The month in numbers + what to fix next month", "Review", () => monthlyReview(m.format("YYYY-MM")));
    }
    // earnings calendar needs a refresh (ask Claude) — sync check from the cached copy
    if (__earn && __earn.d) { const up = window.moment(String(__earn.d.updated || "2000-01-01")); const fut = (__earn.d.items || []).filter(x => x.d >= today && x.d <= ny.clone().add(60, "day").format("YYYY-MM-DD")).length;
      if (ny.diff(up, "days") > 80 || !fut) add("info", "Refresh the earnings calendar", `Last updated ${up.format("D MMM")} — ask Claude: “refresh earnings”`, "Open", () => app.workspace.openLinkText(EARN_PATH, "", false)); }
    // account data from TopstepX older than 7 days
    app.vault.getMarkdownFiles().filter(f => fmOf(f).type === "account" && /funded/i.test(String(fmOf(f)["Account Type"] || "")) && !/blown|inactive|closed|passed|failed/i.test(String(fmOf(f).Status || ""))).forEach(f => {
      const as = fmOf(f)["As Of"]; if (as && ny.diff(window.moment(String(as).slice(0, 10)), "days") >= 7) add("info", `Update ${String(fmOf(f).Account || f.basename).replace(/50k Topstep /, "")} from TopstepX`, `Balance / drawdown room last set ${window.moment(String(as).slice(0, 10)).format("D MMM")}`, "Open", () => app.workspace.getLeaf(false).openFile(f));
    });
    return items;
  }
  async function pendingJournals() {
    const out = [];
    for (const f of app.vault.getMarkdownFiles().filter(f => fmOf(f).type === "trade" && String(fmOf(f).Date) >= INBOX_START && !f.path.includes("/backup/"))) {
      const t = await app.vault.cachedRead(f); const m = t.match(/Psychology Section[^\n]*<\/mark>\s*([\s\S]*?)<mark/);
      if (m && !m[1].replace(/[-\s]/g, "").length) out.push(f);
    }
    return out;
  }

  /* ---- Edit the daily plan (before lock) — pick a field, change it, repeat ---- */
  async function editPlan(file) {
    const C = cfg(); const L = k => Array.isArray(C[k]) ? C[k].map(String) : [];
    const DOLT = ["PDH", "PDL", "PWH", "PWL", "Relative Equal Highs", "Relative Equal Lows", "Session High", "Session Low", "NDOG C.E", "NWOG C.E", "NEH C.E", "ORG C.E", "FVG / IFVG", "Midnight Open", "ERL", "IRL", "Other"];
    const FIELDS = [
      { k: "Daily Bias", t: "one", o: () => L("Daily Bias") },
      { k: "Daily Profile", t: "one", o: () => L("Daily Profile") },
      { k: "Weekly Profile", t: "one", o: () => L("Weekly Profile") },
      { k: "DOL Side", t: "one", o: () => ["Buy-side", "Sell-side"] },
      { k: "DOL 1", t: "text" }, { k: "DOL 1 Type", t: "one", o: () => DOLT },
      { k: "DOL 2", t: "text" }, { k: "DOL 2 Type", t: "one", o: () => DOLT },
      { k: "Session", t: "multi", o: () => L("Session") },
      { k: "Macro", t: "multi", o: () => L("Macro") },
      { k: "Silver Bullet", t: "multi", o: () => L("Silver Bullet") },
      { k: "Psychology", t: "one", o: () => L("Psychology") },
      { k: "Brief", t: "text" },
    ];
    if (window.moment(String(fmOf(file).Date), "YYYY-MM-DD").isoWeekday() === 5) FIELDS.splice(3, 0, { k: "TGIF Expected", t: "one1", o: () => ["Yes", "No", "Unsure"] });
    const show = v => { const a = arr(v); return a.length ? a.join(", ") : "—"; };
    let changed = 0;
    while (true) {
      const fm = fmOf(file);
      const pickF = await ask([{ label: changed ? `✓ Done (${changed} changed)` : "✓ Done", value: "__done" }].concat(FIELDS.map(f => ({ label: `${f.k}:  ${show(fm[f.k])}`, value: f.k }))), "✎ Edit plan — which field?");
      if (!pickF || pickF === "__done") break;
      const F = FIELDS.find(f => f.k === pickF);
      let val;
      if (F.t === "text") { val = await askText(F.k, String(fm[F.k] ?? "")); if (val == null) continue; }
      else if (F.t === "one" || F.t === "one1") {
        const v = await ask([{ label: "∅ Clear", value: "__clear" }].concat(F.o().map(x => ({ label: x, value: x }))), `${F.k}  (now: ${show(fm[F.k])})`);
        if (v == null) continue; val = v === "__clear" ? [] : [v];
      } else {
        const chosen = [];
        while (true) {
          const rem = F.o().filter(x => !chosen.includes(x));
          const v = await ask([{ label: chosen.length ? `✓ Save: ${chosen.join(", ")}` : "∅ Clear / none", value: "__ok" }].concat(rem.map(x => ({ label: x, value: x }))), `${F.k}  (now: ${show(fm[F.k])})`);
          if (v == null) { val = undefined; break; }
          if (v === "__ok") { val = chosen.slice(); break; }
          chosen.push(v);
        }
        if (val === undefined) continue;
      }
      if (F.t === "one1") { val = Array.isArray(val) ? (val[0] || null) : val; await app.fileManager.processFrontMatter(file, p => { p[F.k] = val; }); changed++; await new Promise(r => setTimeout(r, 250)); continue; }
      await app.fileManager.processFrontMatter(file, p => { p[F.k] = (F.k === "DOL Side" || F.t === "text") ? (Array.isArray(val) ? (val[0] || null) : (val || null)) : val; });
      changed++;
      await new Promise(r => setTimeout(r, 250));
    }
    if (changed) new Notice(`✎ Plan updated (${changed})`);
  }
  const mondayOf = m => m.clone().startOf("day").isoWeekday(1);
  function weeklies() { return app.vault.getMarkdownFiles().filter(f => fmOf(f).type === "weekly-outlook"); }
  function weeklyFor(m) { const k = mondayOf(m).format("YYYY-MM-DD"); return weeklies().find(f => String(fmOf(f)["Week Of"]) === k); }
  function weeklyName(mon) {
    const fri = mon.clone().add(4, "day");
    return "Weekly Outlook " + mon.format("MMM D") + "–" + (fri.month() === mon.month() ? fri.format("D") : fri.format("MMM D")) + " '" + fri.format("YY");
  }

  /* ---- alignment: every source votes for NQ ---- */
  const inv = b => b === "Bullish" ? "Bearish" : b === "Bearish" ? "Bullish" : "Neutral";
  function alignment(wfm, userBias) {
    wfm = wfm || {};
    const num = v => { const n = parseFloat(v); return isNaN(n) ? null : n; };
    const rows = [];
    const cot = first(wfm["COT Bias"]);
    { const tl = String(wfm["TFF NQ"] || ""); const tb = (tl.match(/^(Bullish|Bearish|Neutral)/) || [])[1] || "";
      if (tl) rows.push({ src: "📊 COT NQ (TFF)", raw: tb || "—", vote: tb === "Neutral" ? "" : tb, note: tl + (wfm["TFF ES"] ? " | ES: " + wfm["TFF ES"] : "") + " | legacy: " + (cot || "—") + " — " + first(wfm["COT Note"]) });
      else rows.push({ src: "📊 COT NQ", raw: cot || "—", vote: cot || "", note: first(wfm["COT Note"]) + (wfm["COT ES"] ? " | ES: " + wfm["COT ES"] : "") + (wfm["COT YM"] ? " | YM: " + wfm["COT YM"] : "") }); }
    const corrVote = (name, trend, corr) => {
      const c = num(corr), t = first(trend);
      if (!t) return { src: name, raw: "—", vote: "", note: "no data" };
      if (c == null || Math.abs(c) < 0.3) return { src: name, raw: t, vote: "", note: `ignored — corr with NQ ${c == null ? "?" : c} (no relationship right now)` };
      return { src: name, raw: t, vote: c < 0 ? inv(t) : t, note: `corr ${c} → ${c < 0 ? "inverse" : "same direction"}` };
    };
    { const cd = String(wfm["COT DXY"] || ""); const b = (cd.match(/^(Bullish|Bearish|Neutral)/) || [])[1] || ""; const c = num(wfm["DXY Corr"]);
      if (cd) rows.push({ src: "📊 COT DXY", raw: b || "—", vote: (/stale/.test(cd) || !b || b === "Neutral" || c == null || Math.abs(c) < 0.3) ? "" : (c < 0 ? inv(b) : b), note: cd + (c == null || Math.abs(c) < 0.3 ? " — ignored (DXY not correlated with NQ now)" : "") }); }
    rows.push(corrVote("💵 DXY", wfm["DXY Trend"], wfm["DXY Corr"]));
    rows.push(corrVote("🏦 US10Y", wfm["US10Y Trend"], wfm["US10Y Corr"]));
    const nq = first(wfm["NQ Trend"]);
    rows.push({ src: "📈 NQ (20D trend)", raw: nq || "—", vote: nq || "", note: "" });
    for (const k of ["ES", "YM"]) {
      const t = first(wfm[k + " Trend"]);
      const smt = t && nq && t !== nq ? `⚠️ SMT: ${k} ${t} vs NQ ${nq}` : (t ? "confirms NQ" : "");
      rows.push({ src: (k === "ES" ? "🔗 ES" : "🔗 YM"), raw: t || "—", vote: t || "", note: smt });
    }
    const votes = rows.map(r => r.vote).filter(v => v === "Bullish" || v === "Bearish");
    const bull = votes.filter(v => v === "Bullish").length, bear = votes.filter(v => v === "Bearish").length;
    const market = bull > bear ? "Bullish" : bear > bull ? "Bearish" : "Neutral";
    let status = "🟡 Mixed signals", level = "mixed";
    if (userBias && (userBias === "Bullish" || userBias === "Bearish") && votes.length) {
      const agree = votes.filter(v => v === userBias).length, against = votes.length - agree;
      if (against === 0) { status = "✅ Full alignment"; level = "ok"; }
      else if (agree > against) { status = "🟢 Mostly aligned"; level = "ok"; }
      else if (against > agree) { status = `⚠️ Conflict — ${against}/${votes.length} sources say ${inv(userBias)}`; level = "warn"; }
    } else if (!userBias) { status = `Market read: ${market}`; }
    return { rows, bull, bear, market, status, level };
  }

  /* ---- weekly plan prompts ---- */
  async function fillWeeklyPlan(file) {
    const c = cfg();
    const bias = await ask(opts(c["Daily Bias"] || ["Bullish", "Bearish", "Neutral"]), "📅 Weekly Bias?");
    const prof = await ask(opts(c["Weekly Profile"] || []), "📅 Expected Weekly Profile?   (Esc = skip)");
    const sideL = bias === "Bearish" ? ["Sell-side", "Buy-side"] : ["Buy-side", "Sell-side"];
    const side = await ask(opts(sideL), "🎯 Weekly Draw on Liquidity — which side?   (Esc = skip)");
    let lvl = "", typ = "";
    if (side) {
      lvl = await askText("🎯 Weekly DOL — price level (e.g. 28,300)") || "";
      if (lvl) typ = await ask(opts(["PWH", "PWL", "PMH", "PML", "Relative Equal Highs", "Relative Equal Lows", "NWOG C.E", "NEH C.E", "Weekly FVG / IFVG", "Monthly Open", "ERL", "IRL", "Other"]), "🎯 Weekly DOL — what is it?") || "";
    }
    const fmw = fmOf(file);
    const cot = first(fmw["COT Bias"]);
    const cv = await ask(opts(["Agree", "Disagree", "Not sure"]), `📊 COT says ${cot || "—"} — do you agree?`);
    await app.fileManager.processFrontMatter(file, f => {
      if (bias) f["Weekly Bias"] = [bias];
      if (prof) f["Weekly Profile"] = [prof];
      f["Weekly DOL Side"] = side || ""; f["Weekly DOL"] = lvl; f["Weekly DOL Type"] = typ;
      if (cv) f["COT View"] = cv;
    });
    new obsidian.Notice("✅ Weekly plan saved");
  }
  async function reviewWeekly(file) {
    const p = fmOf(file); const c = cfg();
    const lbl = "↩️ " + String(p["Week Of"]);
    const dir = await ask(opts(["Bullish", "Bearish", "Neutral"]), `${lbl} — How did the week close? (you planned: ${first(p["Weekly Bias"]) || "—"})`);
    if (!dir) return false;
    const prof = await ask(opts((c["Weekly Profile"] || []).concat(["None of these"])), `${lbl} — Which Weekly Profile played out? (planned: ${first(p["Weekly Profile"]) || "—"})`);
    let dol = "";
    if (p["Weekly DOL"]) dol = await ask(opts(["Hit", "Right direction, different level", "Went the opposite way", "Neither (range)"]), `${lbl} — Weekly DOL ${p["Weekly DOL"]}?`) || "";
    const pb = first(p["Weekly Bias"]), pp = first(p["Weekly Profile"]), cot = first(p["COT Bias"]);
    await app.fileManager.processFrontMatter(file, f => {
      f["Actual Weekly Bias"] = dir;
      f["Weekly Bias Correct"] = pb ? (pb === dir ? "Yes" : "No") : "";
      f["Actual Weekly Profile"] = prof || "";
      f["Weekly Profile Correct"] = pp && prof ? (pp === prof ? "Yes" : "No") : "";
      if (dol) f["Weekly DOL Result"] = dol;
      f["COT Correct"] = cot && cot !== "Neutral" ? (cot === dir ? "Yes" : "No") : "";
      f["Reviewed"] = true;
    });
    new obsidian.Notice("✅ Weekly review saved");
    return true;
  }
  async function newWeekly() {
    const mon = mondayOf(targetDay());
    const ex = weeklyFor(mon);
    if (ex) { await app.workspace.getLeaf(false).openFile(ex); new obsidian.Notice("📖 Weekly Outlook already exists"); return ex; }
    const prev = weeklies().filter(f => String(fmOf(f)["Week Of"]) < mon.format("YYYY-MM-DD") && !fmOf(f)["Reviewed"])
      .sort((a, b) => String(fmOf(b)["Week Of"]).localeCompare(String(fmOf(a)["Week Of"])))[0];
    if (prev) await reviewWeekly(prev);
    const folder = await folderFor(mon);
    const k = mon.format("YYYY-MM-DD");
    const cotF = app.vault.getMarkdownFiles().find(f => f.basename === k + "-nasdaq-weekly-outlook");
    const appF = app.vault.getMarkdownFiles().find(f => f.basename === "Weekly Approach " + k);
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    let ffWeek = ""; try { ffWeek = await weekCalendarHTML(mon); } catch (e) {}
    const body = `---
type: weekly-outlook
cssclasses:
  - drk-hub
Week Of: ${k}
Hub: "[[Trading Journal Analytics]]"
Previous Weekly: ${(() => { const p = weeklies().filter(f => fmOf(f)["Week Of"] && String(fmOf(f)["Week Of"]) < k).sort((a, b) => String(fmOf(b)["Week Of"]).localeCompare(String(fmOf(a)["Week Of"])))[0]; return p ? '"[[' + p.basename + ']]"' : ''; })()}
Week:
  - Week ${weekInfo(mon).weekNum}
Weekly Bias:
Weekly Profile:
Weekly DOL Side:
Weekly DOL:
Weekly DOL Type:
COT View:
COT Bias:
COT Note:
NQ Trend:
DXY Trend:
DXY Corr:
US10Y Trend:
US10Y Corr:
ES Trend:
ES Corr:
YM Trend:
YM Corr:
Data Updated:
Actual Weekly Bias:
Weekly Bias Correct:
Actual Weekly Profile:
Weekly Profile Correct:
Weekly DOL Result:
COT Correct:
Reviewed: false
---

\`\`\`dataviewjs
await dv.view("11 - Claude/Apps/Journal/Outlook/weekly-panel")
\`\`\`


#### **Forex Factory**
${ffWeek}

#### Timings for the Week
${days.map(d => "- " + d + "-> ").join("\n")}


#### Monthly Timeframe


#### Weekly Timeframe


#### Daily Timeframe

`;
    let path = `${folder}/${weeklyName(mon)}.md`;
    if (app.vault.getAbstractFileByPath(path)) path = `${folder}/${weeklyName(mon)} ${window.moment().format("HHmm")}.md`;
    const f = await app.vault.create(path, body);
    await app.workspace.getLeaf(false).openFile(f);
    setTimeout(async () => { await updateMarketData(f, true); fillWeeklyPlan(f); }, 400);
    return f;
  }


  /* ---- market data: Yahoo (prices) + CFTC (COT), all inside Obsidian ---- */
  async function getJSON(url) {
    const ob = O();
    if (ob && ob.requestUrl) { const r = await ob.requestUrl({ url, method: "GET", headers: { "User-Agent": "Mozilla/5.0" } }); return r.json != null ? r.json : JSON.parse(r.text); }
    const r = await fetch(url); return await r.json();
  }
  const nyDate = ts => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts * 1000));
  async function yahoo(sym) {
    const j = await getJSON(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=3mo&interval=1d`);
    const r = j && j.chart && j.chart.result && j.chart.result[0]; if (!r) throw new Error("no data " + sym);
    const out = {}; const c = r.indicators.quote[0].close;
    r.timestamp.forEach((t, i) => { if (c[i] != null) out[nyDate(t)] = c[i]; });
    return out;
  }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  function trendOf(series) {
    const v = Object.keys(series).sort().map(k => series[k]); if (v.length < 26) return "";
    const s20 = mean(v.slice(-20)), sp = mean(v.slice(-25, -5)), last = v[v.length - 1];
    return last > s20 && s20 > sp ? "Bullish" : last < s20 && s20 < sp ? "Bearish" : "Neutral";
  }
  function corrOf(a, b, n = 20) {
    const ks = Object.keys(a).filter(k => k in b).sort();
    const ra = [], rb = [];
    for (let i = 1; i < ks.length; i++) { ra.push(a[ks[i]] / a[ks[i - 1]] - 1); rb.push(b[ks[i]] / b[ks[i - 1]] - 1); }
    const x = ra.slice(-n), y = rb.slice(-n); if (x.length < 10) return null;
    const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
    return Math.round(sxy / Math.sqrt(sxx * syy) * 100) / 100;
  }
  async function cot(code) {
    code = code || "209742";
    const url = `https://publicreporting.cftc.gov/resource/6dca-aqww.json?cftc_contract_market_code=${encodeURIComponent(code)}&$order=report_date_as_yyyy_mm_dd%20DESC&$limit=1`;
    const j = await getJSON(url); const r = j && j[0]; if (!r) throw new Error("no COT");
    const L = +r.noncomm_positions_long_all, S = +r.noncomm_positions_short_all, dL = +r.change_in_noncomm_long_all, dS = +r.change_in_noncomm_short_all, dOI = +r.change_in_open_interest_all;
    const net = L - S, dn = dL - dS, prev = net - dn;
    let bias = "Neutral";
    if (dn > 0 && dL > 0 && dOI > 0) bias = "Bullish";
    else if (dn < 0 && dS > 0 && dOI > 0) bias = "Bearish";
    const pct = prev ? Math.round(dn / Math.abs(prev) * 1000) / 10 : 0;
    const fmt = n => (n >= 0 ? "+" : "−") + Math.abs(n).toLocaleString("en-US");
    const mom = dn > 0 ? "bullish momentum" : dn < 0 ? "bearish momentum" : "flat";
    const asof = String(r.report_date_as_yyyy_mm_dd).slice(0, 10);
    const stale = window.moment().diff(window.moment(asof), "days") > 21;
    return { bias, asof, stale, short: `${bias} · net ${fmt(net)} (${dn >= 0 ? "+" : "−"}${Math.abs(dn).toLocaleString("en-US")}) · ${asof}${stale ? " (stale)" : ""}`, note: `${mom} · specs net ${fmt(net)} (${pct >= 0 ? "+" : "−"}${Math.abs(pct)}% w/w) · OI ${fmt(dOI)} · as of ${asof}` };
  }

  async function tff(code) {
    const url = `https://publicreporting.cftc.gov/resource/gpe5-46if.json?cftc_contract_market_code=${encodeURIComponent(code)}&$order=report_date_as_yyyy_mm_dd%20DESC&$limit=1`;
    const j = await getJSON(url); const r = j && j[0]; if (!r) throw new Error("no TFF");
    const n = k => +r[k] || 0;
    const am = n("asset_mgr_positions_long") - n("asset_mgr_positions_short"), dam = n("change_in_asset_mgr_long") - n("change_in_asset_mgr_short");
    const lf = n("lev_money_positions_long") - n("lev_money_positions_short"), dlf = n("change_in_lev_money_long") - n("change_in_lev_money_short");
    const dl = n("dealer_positions_long_all") - n("dealer_positions_short_all"), ddl = n("change_in_dealer_long_all") - n("change_in_dealer_short_all");
    const f = v => (v >= 0 ? "+" : "−") + Math.abs(v).toLocaleString("en-US");
    let bias = "Neutral";
    if (dam > 0 && dlf > 0) bias = "Bullish"; else if (dam < 0 && dlf < 0) bias = "Bearish";
    else if (Math.abs(dam) > 2 * Math.abs(dlf)) bias = dam > 0 ? "Bullish" : "Bearish";
    const asof = String(r.report_date_as_yyyy_mm_dd).slice(0, 10);
    return { bias, asof, line: `${bias} · Asset Mgrs ${f(am)} (${f(dam)}) · Lev Funds ${f(lf)} (${f(dlf)}) · Dealers ${f(dl)} (${f(ddl)}) · ${asof}` };
  }
  async function updateMarketData(file, quiet) {
    if (!quiet) new obsidian.Notice("🔄 Updating market data…");
    const res = {}; const errs = [];
    const syms = { NQ: "NQ=F", ES: "ES=F", YM: "YM=F", DXY: "DX-Y.NYB", US10Y: "^TNX" };
    const S = {};
    for (const [k, y] of Object.entries(syms)) { try { S[k] = await yahoo(y); } catch (e) { errs.push(k); } }
    if (S.NQ) {
      res["NQ Trend"] = trendOf(S.NQ);
      for (const k of ["ES", "YM", "DXY", "US10Y"]) if (S[k]) { res[k + " Trend"] = trendOf(S[k]); const c = corrOf(S.NQ, S[k]); if (c != null) res[k + " Corr"] = c; }
    }
    try {
      const c = await cot(); res["COT Bias"] = c.bias; res["COT Note"] = c.note;
      const wkOf = String(fmOf(file)["Week Of"] || "");
      const cn = app.vault.getMarkdownFiles().find(x => x.basename === wkOf + "-nasdaq-weekly-outlook");
      const nb = cn ? String(fmOf(cn).bias || "") : "";
      if (nb) { const w = (nb.match(/bullish|bearish|neutral/i) || [""])[0]; if (w) res["COT Bias"] = w[0].toUpperCase() + w.slice(1).toLowerCase(); res["COT Note"] = nb.replace(/^\w+\s*/, "").replace(/[()]/g, "") + " · " + c.note.replace(/^[^·]*·\s*/, ""); }
    } catch (e) { errs.push("COT"); }
    for (const [k, code] of [["TFF NQ", "209742"], ["TFF ES", "13874A"]]) {
      try { const t = await tff(code); res[k] = t.line; } catch (e) { errs.push(k); }
    }
    for (const [k, code] of [["COT ES", "13874A"], ["COT YM", "124603"], ["COT DXY", "098662"]]) {
      try { const c2 = await cot(code); res[k] = c2.short; } catch (e) { errs.push(k); }
    }
    if (!Object.keys(res).length) { new obsidian.Notice("❌ Market data unavailable right now — try again later"); return false; }
    res["Data Updated"] = window.moment().format("YYYY-MM-DD");
    await app.fileManager.processFrontMatter(file, f => { for (const [k, v] of Object.entries(res)) if (v !== "" && v != null) f[k] = v; });
    new obsidian.Notice("✅ Market data updated" + (errs.length ? " (missing: " + errs.join(", ") + ")" : ""));
    return true;
  }


  /* =================== AUTO WEEKLY / MONTHLY REVIEW (pop-up) =================== */
  const pnlOf = t => { const v = parseFloat(String(fmOf(t).PnL ?? "").replace(/[^0-9.\-]/g, "")); return isNaN(v) ? 0 : v; };
  const money = v => (v < 0 ? "−$" : "+$") + Math.abs(v).toFixed(0);
  function tradesBetween(a, b) { // a,b = YYYY-MM-DD inclusive
    return app.vault.getMarkdownFiles().filter(f => { const x = fmOf(f); if (x.type !== "trade") return false; const d = String(x.Date || ""); return d >= a && d <= b; });
  }
  function outlooksBetween(a, b) { return outlooks().filter(f => { const d = String(fmOf(f).Date || ""); return d >= a && d <= b; }); }
  function summarize(a, b) {
    const tr = tradesBetween(a, b); const outs = outlooksBetween(a, b);
    const W = tr.filter(t => first(fmOf(t).Outcome) === "Win"), L = tr.filter(t => first(fmOf(t).Outcome) === "Loss");
    const net = tr.reduce((x, t) => x + pnlOf(t), 0);
    const sorted = tr.slice().sort((x, y) => pnlOf(y) - pnlOf(x));
    const inP = tr.filter(t => fmOf(t)["In Plan"] === "Yes"), offP = tr.filter(t => fmOf(t)["In Plan"] === "No");
    const outFor = t => { const d = String(fmOf(t).Date); return outs.find(o => String(fmOf(o).Date) === d); };
    const against = tr.filter(t => { const o = outFor(t); if (!o) return false; const bi = first(fmOf(o)["Daily Bias"]), dir = first(fmOf(t).Direction); return (bi === "Bullish" && dir === "Short") || (bi === "Bearish" && dir === "Long"); });
    const mist = {}; tr.forEach(t => arr(fmOf(t).Mistakes).forEach(m => { mist[m] = mist[m] || { n: 0, pnl: 0 }; mist[m].n++; mist[m].pnl += pnlOf(t); }));
    const topM = Object.entries(mist).sort((x, y) => y[1].n - x[1].n || x[1].pnl - y[1].pnl)[0];
    const perDay = {}; tr.forEach(t => { const d = String(fmOf(t).Date); perDay[d] = (perDay[d] || 0) + 1; });
    const maxDay = Object.entries(perDay).sort((x, y) => y[1] - x[1])[0];
    const rev = outs.filter(o => fmOf(o)["Bias Correct"] === "Yes" || fmOf(o)["Bias Correct"] === "No");
    const biasOk = rev.filter(o => fmOf(o)["Bias Correct"] === "Yes").length;
    const accts = {}; tr.forEach(t => arr(fmOf(t).Account).forEach(a => { accts[a] = (accts[a] || 0) + pnlOf(t); }));
    const lines = [];
    lines.push(`Trades ${tr.length} · ${W.length}W / ${L.length}L${tr.length ? " · WR " + Math.round(W.length / Math.max(1, W.length + L.length) * 100) + "%" : ""} · Net ${money(net)}`);
    if (sorted.length) lines.push(`Best ${money(pnlOf(sorted[0]))} (${sorted[0].basename}) · Worst ${money(pnlOf(sorted[sorted.length - 1]))} (${sorted[sorted.length - 1].basename})`);
    if (inP.length || offP.length) lines.push(`In plan ${inP.length} (${money(inP.reduce((x, t) => x + pnlOf(t), 0))}) · Off plan ${offP.length} (${money(offP.reduce((x, t) => x + pnlOf(t), 0))})`);
    if (against.length) lines.push(`⚠ ${against.length} trade(s) against your daily bias → ${money(against.reduce((x, t) => x + pnlOf(t), 0))}`);
    if (topM) lines.push(`Most repeated mistake: ${topM[0]} ×${topM[1].n} (${money(topM[1].pnl)})`);
    if (maxDay && maxDay[1] >= 3) lines.push(`⚠ ${maxDay[1]} trades on ${maxDay[0]} — overtrading?`);
    if (rev.length) lines.push(`Daily bias correct ${biasOk}/${rev.length}`);
    const tradingDays = Object.keys(perDay).length; const outDays = outs.length;
    if (tradingDays) lines.push(`Outlooks written ${outDays} · days traded ${tradingDays}`);
    Object.entries(accts).forEach(([a, v]) => lines.push(`${a.replace(/50k Topstep /, "")}: ${money(v)}`));
    // suggestions
    const well = [], wrong = [];
    if (inP.length && inP.reduce((x, t) => x + pnlOf(t), 0) > 0) well.push("Trades inside my plan were profitable — keep waiting for the planned macro/session.");
    if (W.length) well.push(`Best trade: ${sorted[0].basename} (${money(pnlOf(sorted[0]))}).`);
    if (rev.length && biasOk / rev.length >= 0.6) well.push(`Read the daily bias well (${biasOk}/${rev.length}).`);
    if (against.length) wrong.push(`${against.length} trade(s) against my own bias (${money(against.reduce((x, t) => x + pnlOf(t), 0))}).`);
    if (offP.length && offP.reduce((x, t) => x + pnlOf(t), 0) < 0) wrong.push(`Off-plan trades cost ${money(offP.reduce((x, t) => x + pnlOf(t), 0))}.`);
    if (topM) wrong.push(`${topM[0]} ×${topM[1].n}.`);
    if (maxDay && maxDay[1] >= 3) wrong.push(`Overtraded on ${maxDay[0]} (${maxDay[1]} trades).`);
    let focus = "";
    if (against.length) focus = "Only take trades in the direction of my locked daily bias.";
    else if (topM) focus = `Fix "${topM[0]}" — write the rule on the outlook before the session.`;
    else if (maxDay && maxDay[1] >= 3) focus = "Max 2 trades per day — stop after the second.";
    else if (offP.length) focus = "Trade only the session/macro I wrote in the outlook.";
    return { lines, well: well.map(x => "- " + x).join("\n"), wrong: wrong.map(x => "- " + x).join("\n"), focus, n: tr.length };
  }
  function reviewModal(kind, a, b, label, hub) {
    return new Promise(res => {
      const ob = O(); if (!ob) { res(false); return; }
      const sm = summarize(a, b);
      const c = cfg();
      class R extends ob.Modal {
        onOpen() {
          const el = this.contentEl; this.modalEl.style.width = "min(640px,92vw)";
          this.titleEl.setText(`${kind === "week" ? "📓 Weekly" : "📅 Monthly"} review — ${label}`);
          const box = el.createDiv(); box.style.cssText = "font-size:.84em;line-height:1.7;color:#b9b9c4;border:1px solid #1e1e28;border-radius:10px;padding:10px 12px;margin-bottom:12px";
          if (!sm.n) box.createDiv({ text: "No trades logged in this period." });
          sm.lines.forEach(l => box.createDiv({ text: l }));
          const sel = {};
          if (hub && !fmOf(hub)["Reviewed"]) {
            const row = el.createDiv(); row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px";
            const dd = (key, label2, list) => { const w = row.createDiv(); w.createDiv({ text: label2 }).style.cssText = "font-size:.7em;opacity:.6;text-transform:uppercase"; const s2 = w.createEl("select"); s2.createEl("option", { text: "—", value: "" }); list.forEach(v => s2.createEl("option", { text: v, value: v })); s2.onchange = () => sel[key] = s2.value; };
            dd("dir", `Week closed (you said ${first(fmOf(hub)["Weekly Bias"]) || "—"})`, ["Bullish", "Bearish", "Neutral"]);
            dd("prof", `Profile played (you said ${first(fmOf(hub)["Weekly Profile"]) || "—"})`, (c["Weekly Profile"] || []).concat(["None of these"]));
            if (fmOf(hub)["Weekly DOL"]) dd("dol", `Weekly DOL ${fmOf(hub)["Weekly DOL"]}`, ["Hit", "Right direction, different level", "Went the opposite way", "Neither (range)"]);
          }
          /* ---- NO-TRADE WEEK: short version — reason + optional note, focus carried over ---- */
          const writeWeekly = async () => {
            if (hub && !fmOf(hub)["Reviewed"] && sel.dir) {
              const p = fmOf(hub); const pb = first(p["Weekly Bias"]), pp = first(p["Weekly Profile"]), cot = first(p["COT Bias"]);
              await app.fileManager.processFrontMatter(hub, x => {
                x["Actual Weekly Bias"] = sel.dir; x["Weekly Bias Correct"] = pb ? (pb === sel.dir ? "Yes" : "No") : "";
                if (sel.prof) { x["Actual Weekly Profile"] = sel.prof; x["Weekly Profile Correct"] = pp ? (pp === sel.prof ? "Yes" : "No") : ""; }
                if (sel.dol) x["Weekly DOL Result"] = sel.dol;
                x["COT Correct"] = cot && cot !== "Neutral" ? (cot === sel.dir ? "Yes" : "No") : "";
                x["Reviewed"] = true;
              });
            }
          };
          if (kind === "week" && !sm.n) {
            const prevF = reviewFile("week", window.moment(a).subtract(7, "day").format("YYYY-MM-DD"));
            const prevFocus = prevF ? String(fmOf(prevF).Focus || "") : "";
            el.createDiv({ text: "😴 No trades this week — no need for the full review. Why?" }).style.cssText = "font-weight:700;font-size:.9em;margin:6px 0 8px";
            const chips = el.createDiv(); chips.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
            let reason = "";
            ["Sick / health", "Travel / busy", "No A+ setups", "Holiday / news week", "Break on purpose", "Other"].forEach(r => {
              const b = chips.createEl("button", { text: r }); b.style.cssText = "border-radius:999px;padding:4px 12px;font-size:.82em";
              b.onclick = () => { reason = r; chips.querySelectorAll("button").forEach(x => x.removeClass("mod-cta")); b.addClass("mod-cta"); };
            });
            el.createDiv({ text: "Note (optional)" }).style.cssText = "font-weight:700;font-size:.8em;margin:12px 0 4px;opacity:.75";
            const nt = el.createEl("textarea"); nt.placeholder = "e.g. small surgery, watched the market / studied partner's journals…"; nt.style.cssText = "width:100%;min-height:46px;font-size:.85em";
            el.createDiv({ text: "🎯 Focus for next week" + (prevFocus ? " (kept from last time — edit if you want)" : "") }).style.cssText = "font-weight:700;font-size:.8em;margin:10px 0 4px;opacity:.75";
            const fc = el.createEl("textarea"); fc.value = prevFocus; fc.style.cssText = "width:100%;min-height:34px;font-size:.85em";
            if (window.DrkVoice) [nt, fc].forEach(t => window.DrkVoice.attach(t));
            const bar = el.createDiv(); bar.style.cssText = "display:flex;gap:8px;justify-content:flex-end;margin-top:12px";
            const later = bar.createEl("button", { text: "Later" });
            const save = bar.createEl("button", { text: "Save — no-trade week", cls: "mod-cta" });
            later.onclick = () => { try { localStorage.setItem(`drk-snooze-${kind}-${a}`, window.moment().format("YYYY-MM-DD")); } catch (e) {} this.close(); };
            save.onclick = async () => {
              if (!reason) { new obsidian.Notice("Pick a reason first"); return; }
              const path = reviewPath("week", a); await ensureFolder(path.slice(0, path.lastIndexOf("/")));
              let f = reviewFile("week", a) || app.vault.getAbstractFileByPath(path);
              if (!f) f = await app.vault.create(path, `---\ntype: weekly-review\nWeek Of: ${a}\nWell: ""\nWrong: ""\nFocus: ""\nNotes: ""\nReview Link: ""\nOutlook Link: ""\n---\n`);
              await app.fileManager.processFrontMatter(f, m => {
                m.Well = `No trades — ${reason}`; m.Wrong = ""; m.Focus = fc.value; m.Notes = nt.value || "";
                m["No Trade Week"] = true; m["No Trade Reason"] = reason; if (hub) m["Outlook Link"] = "[[" + hub.basename + "]]";
              });
              await writeWeekly();
              new obsidian.Notice("✅ No-trade week saved"); this.saved = true; this.close();
            };
            return;
          }
          const q = (lbl, val, h) => { el.createDiv({ text: lbl }).style.cssText = "font-weight:700;font-size:.85em;margin:8px 0 4px"; const t = el.createEl("textarea"); t.value = val || ""; t.style.cssText = `width:100%;min-height:${h}px;font-size:.85em`; return t; };
          const t1 = q("✅ What do I keep doing?", sm.well, 60);
          const t2 = q("❌ What did I break / what cost me money?", sm.wrong, 60);
          const t3 = q(`🎯 ONE focus for next ${kind === "week" ? "week" : "month"}`, sm.focus, 34);
          if (window.DrkVoice) [t1, t2, t3].forEach(t => window.DrkVoice.attach(t));   /* 🎙 speak instead of typing */
          const bar = el.createDiv(); bar.style.cssText = "display:flex;gap:8px;justify-content:flex-end;margin-top:12px";
          const later = bar.createEl("button", { text: "Later" });
          const save = bar.createEl("button", { text: "Save review", cls: "mod-cta" });
          later.onclick = () => { try { localStorage.setItem(`drk-snooze-${kind}-${a}`, window.moment().format("YYYY-MM-DD")); } catch (e) {} this.close(); };
          save.onclick = async () => {
            const ex = reviewFile(kind, a), path = ex ? ex.path : reviewPath(kind, a);
            await ensureFolder(path.slice(0, path.lastIndexOf("/")));
            let f = ex || app.vault.getAbstractFileByPath(path);
            if (!f) f = await app.vault.create(path, kind === "week"
              ? `---\ntype: weekly-review\nWeek Of: ${a}\nWell: ""\nWrong: ""\nFocus: ""\nNotes: ""\nReview Link: ""\nOutlook Link: ""\n---\n`
              : `---\ntype: monthly-review\nMonth Of: ${a.slice(0, 7)}\nWell: ""\nWrong: ""\nFocus: ""\nNotes: ""\nReview Link: ""\n---\n`);
            await app.fileManager.processFrontMatter(f, m => { m.Well = t1.value; m.Wrong = t2.value; m.Focus = t3.value; m.Notes = sm.lines.join("\n"); if (hub) m["Outlook Link"] = "[[" + hub.basename + "]]"; });
            if (hub && !fmOf(hub)["Reviewed"] && sel.dir) {
              const p = fmOf(hub); const pb = first(p["Weekly Bias"]), pp = first(p["Weekly Profile"]), cot = first(p["COT Bias"]);
              await app.fileManager.processFrontMatter(hub, x => {
                x["Actual Weekly Bias"] = sel.dir; x["Weekly Bias Correct"] = pb ? (pb === sel.dir ? "Yes" : "No") : "";
                if (sel.prof) { x["Actual Weekly Profile"] = sel.prof; x["Weekly Profile Correct"] = pp ? (pp === sel.prof ? "Yes" : "No") : ""; }
                if (sel.dol) x["Weekly DOL Result"] = sel.dol;
                x["COT Correct"] = cot && cot !== "Neutral" ? (cot === sel.dir ? "Yes" : "No") : "";
                x["Reviewed"] = true;
              });
            }
            new obsidian.Notice("✅ Review saved");
            this.saved = true; this.close();
          };
        }
        onClose() { res(!!this.saved); }
      }
      new R(app).open();
    });
  }
  function reviewDone(kind, a) {
    const f = reviewFile(kind, a);
    return f && String(fmOf(f).Well || "").trim() !== "";
  }
  async function weeklyReview(monStr) {
    const mon = window.moment(monStr, "YYYY-MM-DD"); const sun = mon.clone().add(6, "day");
    return reviewModal("week", mon.format("YYYY-MM-DD"), sun.format("YYYY-MM-DD"), `${mon.format("D MMM")} – ${sun.format("D MMM")}`, weeklyFor(mon));
  }
  async function monthlyReview(ym) {
    const s1 = window.moment(ym + "-01", "YYYY-MM-DD"); const e = s1.clone().endOf("month");
    return reviewModal("month", s1.format("YYYY-MM-DD"), e.format("YYYY-MM-DD"), s1.format("MMMM YYYY"), null);
  }
  async function autoReviews() {
    const now = window.moment(); const wd = now.isoWeekday(); const today = now.format("YYYY-MM-DD");
    const snoozed = (k, a) => { try { return localStorage.getItem(`drk-snooze-${k}-${a}`) === today; } catch (e) { return false; } };
    // weekly: Fri after 22:00, Sat, Sun → this week; Mon/Tue → last week
    let mon = null;
    if ((wd === 5 && now.hour() >= 22) || wd >= 6) mon = now.clone().isoWeekday(1);
    else if (wd <= 2) mon = now.clone().isoWeekday(1).subtract(7, "day");
    if (mon) { const a = mon.format("YYYY-MM-DD"); if (!reviewDone("week", a) && !snoozed("week", a) && tradesBetween(a, mon.clone().add(6, "day").format("YYYY-MM-DD")).length + outlooksBetween(a, mon.clone().add(6, "day").format("YYYY-MM-DD")).length > 0) await weeklyReview(a); }
    // monthly: first 7 days of a month → previous month
    if (now.date() <= 7) { const pm = now.clone().subtract(1, "month").format("YYYY-MM"); const a = pm + "-01";
      if (!reviewDone("month", a) && !snoozed("month", a) && tradesBetween(a, now.clone().subtract(1, "month").endOf("month").format("YYYY-MM-DD")).length) await monthlyReview(pm); }
  }


  /* ---- US market calendar: NYSE holidays & early closes (source: nyse.com/trade/hours-calendars) + CME equity roll ---- */
  const US_HOLIDAYS = { "2026-01-01": "New Year's Day", "2026-01-19": "Martin Luther King Jr. Day", "2026-02-16": "Washington's Birthday", "2026-04-03": "Good Friday", "2026-05-25": "Memorial Day", "2026-06-19": "Juneteenth", "2026-07-03": "Independence Day (observed)", "2026-09-07": "Labor Day", "2026-11-26": "Thanksgiving", "2026-12-25": "Christmas",
    "2027-01-01": "New Year's Day", "2027-01-18": "Martin Luther King Jr. Day", "2027-02-15": "Washington's Birthday", "2027-03-26": "Good Friday", "2027-05-31": "Memorial Day", "2027-06-18": "Juneteenth (observed)", "2027-07-05": "Independence Day (observed)", "2027-09-06": "Labor Day", "2027-11-25": "Thanksgiving", "2027-12-24": "Christmas (observed)",
    "2028-01-17": "Martin Luther King Jr. Day", "2028-02-21": "Washington's Birthday", "2028-04-14": "Good Friday", "2028-05-29": "Memorial Day", "2028-06-19": "Juneteenth", "2028-07-04": "Independence Day", "2028-09-04": "Labor Day", "2028-11-23": "Thanksgiving", "2028-12-25": "Christmas" };
  const US_EARLY = { "2026-11-27": "day after Thanksgiving", "2026-12-24": "Christmas Eve", "2027-11-26": "day after Thanksgiving", "2028-07-03": "day before Independence Day", "2028-11-24": "day after Thanksgiving" };
  function rollDate(y, mo) { // Monday before the 3rd Friday of Mar/Jun/Sep/Dec
    const d = window.moment({ y, M: mo - 1, d: 1 }); const fri = d.clone().isoWeekday(5); if (fri.month() !== mo - 1) fri.add(7, "day");
    const third = fri.clone().add(14, "day"); return { roll: third.clone().subtract(4, "day"), exp: third };
  }
  function marketCalendar(from, to) { // YYYY-MM-DD inclusive → [{date, kind, text}]
    const out = [];
    for (let d = window.moment(from); d.isSameOrBefore(window.moment(to), "day"); d.add(1, "day")) {
      const k = d.format("YYYY-MM-DD");
      if (US_HOLIDAYS[k]) out.push({ date: k, kind: "holiday", text: `${d.format("ddd D MMM")} — ${US_HOLIDAYS[k]}: stocks closed, CME equity futures shortened (no normal NY session)` });
      if (US_EARLY[k]) out.push({ date: k, kind: "early", text: `${d.format("ddd D MMM")} — Early close 13:00 ET (${US_EARLY[k]}): thin market` });
      if ([3, 6, 9, 12].includes(d.month() + 1)) { const r = rollDate(d.year(), d.month() + 1);
        if (r.roll.format("YYYY-MM-DD") === k) out.push({ date: k, kind: "roll", text: `${d.format("ddd D MMM")} — NQ/ES roll day: switch to the next contract (expiry ${r.exp.format("ddd D MMM")})` });
        if (r.exp.format("YYYY-MM-DD") === k) out.push({ date: k, kind: "roll", text: `${d.format("ddd D MMM")} — Quarterly expiration (triple witching)` }); }
    }
    return out;
  }

  /* ---- ONE KEY: trading menu ---- */
  async function menu() {
    const td = targetDay(); const ds = td.format("YYYY-MM-DD");
    const wk = weeklyFor(td); const dl = outlookFor(ds);
    const now = window.moment(); const wd = now.isoWeekday();
    const lastWk = weeklies().filter(f => String(fmOf(f)["Week Of"]) < mondayOf(td).format("YYYY-MM-DD") && !fmOf(f)["Reviewed"])
      .sort((a, b) => String(fmOf(b)["Week Of"]).localeCompare(String(fmOf(a)["Week Of"])))[0];
    const items = [];
    const reviewTime = (wd === 5 && now.hour() >= 22) || wd >= 6;
    const thisWk = weeklyFor(now);
    if (reviewTime && thisWk && !fmOf(thisWk)["Reviewed"]) items.push({ label: "📝 Weekly Review — this week", value: ["review", thisWk] });
    if (!wk) items.push({ label: `📅 Weekly Outlook — new (${weeklyName(mondayOf(td))})`, value: ["weekly"] });
    else if (!dl) items.push({ label: `🧭 Daily Outlook — new (${td.format("ddd D MMM")})`, value: ["daily"] });
    if (dl) items.push({ label: "➕ Add Trade", value: ["trade", dl] });
    if (wk && !dl && items[0] && items[0].value[0] !== "daily") items.push({ label: `🧭 Daily Outlook — new (${td.format("ddd D MMM")})`, value: ["daily"] });
    if (wk && !first(fmOf(wk)["Weekly Bias"])) items.push({ label: "✏️ Fill Weekly Plan (bias, profile, DOL, COT)", value: ["fill", wk] });
    if (wk) items.push({ label: "📖 Open Weekly Outlook", value: ["open", wk] });
    if (wk) items.push({ label: "🔄 Update market data (COT · DXY · Yields · ES · YM)", value: ["data", wk] });
    if (dl) items.push({ label: "📖 Open today's Daily Outlook", value: ["open", dl] });
    if (lastWk && lastWk !== thisWk) items.push({ label: "📝 Weekly Review — " + String(fmOf(lastWk)["Week Of"]), value: ["review", lastWk] });
    if (wk && !fmOf(wk)["Reviewed"] && !items.some(i => i.value[0] === "review" && i.value[1] === wk)) items.push({ label: "📝 Weekly Review — this week", value: ["review", wk] });
    { const pm = window.moment().isoWeekday(1).subtract(7, "day"); const pa = pm.format("YYYY-MM-DD");
      if (!reviewDone("week", pa)) items.push({ label: `📝 Weekly Review — last week (${pm.format("D MMM")}–${pm.clone().add(4, "day").format("D MMM")})`, value: ["wreview", pa] });
      const cm = window.moment().isoWeekday(1); const ca = cm.format("YYYY-MM-DD");
      if (!reviewDone("week", ca) && !items.some(i => i.value[0] === "review")) items.push({ label: `📝 Weekly Review — this week (${cm.format("D MMM")}–${cm.clone().add(4, "day").format("D MMM")})`, value: ["wreview", ca] });
      const lm = window.moment().subtract(1, "month").format("YYYY-MM");
      if (!reviewDone("month", lm + "-01")) items.push({ label: "📅 Monthly Review — " + window.moment().subtract(1, "month").format("MMMM"), value: ["mreview", lm] });
      items.push({ label: "📅 Monthly Review — " + window.moment().format("MMMM") + " (so far)", value: ["mreview", window.moment().format("YYYY-MM")] }); }
    const v = await ask(items, "📈 Dr.krem — Trading menu");
    if (!v) return;
    if (v[0] === "weekly") return newWeekly();
    if (v[0] === "daily") return newOutlook();
    if (v[0] === "trade") return addTrade(v[1]);
    if (v[0] === "fill") return fillWeeklyPlan(v[1]);
    if (v[0] === "open") return app.workspace.getLeaf(false).openFile(v[1]);
    if (v[0] === "review") return weeklyReview(String(fmOf(v[1])["Week Of"]));
    if (v[0] === "data") return updateMarketData(v[1]);
    if (v[0] === "mreview") return monthlyReview(v[1]);
    if (v[0] === "wreview") return weeklyReview(v[1]);
  }

  window.DrkJournal = { reviewPath, reviewFile, weekDirSync, monthDirSync, weekCalendarHTML, earningsData, earningsBetween, earningsHint, inbox, pendingJournals, reviewDaily, editPlan, exportOutlook, outlookBlocks, newOutlook, dayFolderFor, addTrade, lock, planHash, nyNow, outlookFor, outlooks, tradesFor, weekInfo, folderFor, targetDay, fmOf, arr, first, PLAN_KEYS, menu, newWeekly, weeklyFor, weeklies, fillWeeklyPlan, reviewWeekly, alignment, ask, askText, mondayOf, updateMarketData, autoReviews, weeklyReview, monthlyReview, summarize, marketCalendar };
})();
