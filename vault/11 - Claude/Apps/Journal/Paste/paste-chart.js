// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Alt+V: paste the copied chart into the NEXT EMPTY chart section of the journal note
   1) copy a chart in TradingView   2) Alt+V in Obsidian
   → the picture is saved in the Week's Photos folder (same rule as paste-photos.js, no renaming)
   → ![[Pasted image ….png]] goes right under the next empty section after the cursor
     (==Daily Timeframe ->==, "1h Chart", "1m Chart", "My entry vs best entry", "TopstepX Review", …).
   The cursor jumps there, so the next Alt+V fills the next section. At the end it wraps to the top. */
(() => {
  const SECTION = /^==.*==\s*$/;
  const MARK = /<mark[^>]*>([^<]*)<\/mark>/i;
  const CHART_MARK = /chart|best entry|topstepx|roadmap/i;
  const isSlot = (l) => SECTION.test(l.trim()) || (MARK.test(l) && CHART_MARK.test(l.match(MARK)[1]));
  const isStop = (l) => isSlot(l) || MARK.test(l) || /^\s*>/.test(l) || /^#{1,6}\s/.test(l);

  function slots(lines) {
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      if (!isSlot(lines[i])) continue;
      let j = i + 1, img = false, sub = false;
      for (; j < lines.length && !isStop(lines[j]); j++) if (/!\[\[|!\[.*\]\(/.test(lines[j])) img = true;
      if (j < lines.length && SECTION.test(lines[i].trim()) && MARK.test(lines[j]) && CHART_MARK.test(lines[j].match(MARK)[1])) sub = true;  /* heading with "1h Chart" / "1m Chart" under it */
      if (!img && !sub) out.push(i);
    }
    return out;
  }

  async function pasteChart() {
    const MV = window.__drkObs && window.__drkObs.MarkdownView;
    const view = MV ? app.workspace.getActiveViewOfType(MV) : (app.workspace.activeLeaf && app.workspace.activeLeaf.view);
    const ed = view && view.editor, file = view && view.file;
    const N = (m) => new (window.__drkNotice || window.__drkObs.Notice)(m, 4000);
    if (!ed || !file) return N("Open a journal note first");
    let png = null;
    try { const img = window.require("electron").clipboard.readImage(); if (img && !img.isEmpty()) png = img.toPNG(); } catch (e) {}
    if (!png) {
      try { for (const it of await navigator.clipboard.read()) { const t = it.types.find((x) => x.startsWith("image/")); if (t) { png = new Uint8Array(await (await it.getType(t)).arrayBuffer()); break; } } } catch (e) {}
    }
    if (!png) return N("No picture in the clipboard. Copy the chart in TradingView first");
    const lines = ed.getValue().split("\n");
    const S = slots(lines);
    if (!S.length) return N("No empty chart section left in this note");
    const cur = ed.getCursor().line;
    const at = S.find((i) => i >= cur) ?? S[0];
    const name = "Pasted image " + window.moment().format("YYYYMMDDHHmmss");
    const path = await app.vault.getAvailablePathForAttachments(name, "png", file);
    const f = await app.vault.createBinary(path, png.buffer ? png.buffer.slice(png.byteOffset, png.byteOffset + png.byteLength) : png);
    const embed = "![[" + f.name + "]]";
    /* put it on the first blank line under the section, or a new line right under it */
    const nextLine = at + 1 < lines.length ? lines[at + 1] : null;
    if (nextLine !== null && nextLine.trim() === "") ed.replaceRange(embed, { line: at + 1, ch: 0 }, { line: at + 1, ch: 0 });
    else ed.replaceRange("\n" + embed, { line: at, ch: lines[at].length });
    const pos = { line: at + 1, ch: embed.length };
    ed.setCursor(pos); ed.scrollIntoView({ from: pos, to: pos }, true);
    const label = (lines[at].match(MARK) ? lines[at].match(MARK)[1] : lines[at].replace(/=/g, "")).trim();
    N("📸 → " + label.slice(0, 60));
  }

  app.commands.addCommand({ id: "drkrem:paste-chart", name: "Dr.krem: Paste chart into next empty section", icon: "image-plus",
    hotkeys: [{ modifiers: ["Alt"], key: "V" }], callback: () => pasteChart().catch((e) => { console.error(e); new window.__drkObs.Notice("❌ Paste chart: " + e.message); }) });
  try { const hk = app.hotkeyManager; if (hk && hk.addDefaultHotkeys && !(hk.customKeys || {})["drkrem:paste-chart"]) hk.addDefaultHotkeys("drkrem:paste-chart", [{ modifiers: ["Alt"], key: "V" }]); } catch (e) {}
  window.DrkPasteChart = { pasteChart, slots };
})();
