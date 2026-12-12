// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Excalidraw → PDF (one click, light).
   Adds "📄 Export Excalidraw as PDF" to the ⋮ menu / right-click menu of any Excalidraw note
   + command "Dr.krem: Export Excalidraw as PDF".
   How: the Excalidraw plugin builds the SVG (fonts + images embedded). Then Edge/Chrome runs
   headless in a SEPARATE process and prints it to a vector PDF, so Obsidian never freezes.
   Output: "11 - Claude/Exports/<note>.pdf". Never overwrites: adds (2), (3)...
   Loaded from the Templater startup note. */
(() => {
  const O = window.__drkObs || {};
  const N = (m, t) => new (window.__drkNotice || O.Notice)(m, t);
  let fs, os, pth, cp;
  try { fs = require("fs"); os = require("os"); pth = require("path"); cp = require("child_process"); }
  catch (e) { console.error("drk xpdf: node modules missing", e); return; }

  const OUT_DIR = "11 - Claude/Exports";
  const MAX_W = 1400; // PDF page width in CSS px; drawing is scaled to fit, height follows

  function browserExe() {
    const env = process.env, c = [
      pth.join(env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Microsoft\\Edge\\Application\\msedge.exe"),
      pth.join(env.ProgramFiles || "C:\\Program Files", "Microsoft\\Edge\\Application\\msedge.exe"),
      pth.join(env.ProgramFiles || "C:\\Program Files", "Google\\Chrome\\Application\\chrome.exe"),
      pth.join(env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Google\\Chrome\\Application\\chrome.exe"),
      pth.join(env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"),
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/microsoft-edge"];
    return c.find(p => { try { return p && fs.existsSync(p); } catch (e) { return false; } });
  }
  function eaApi() {
    const EA = window.ExcalidrawAutomate;
    if (!EA) return null;
    return typeof EA.getAPI === "function" ? EA.getAPI() : EA;
  }
  function isExcalidraw(f) {
    if (!f) return false;
    if (f.extension === "excalidraw") return true;
    if (f.extension !== "md") return false;
    const fm = (app.metadataCache.getFileCache(f) || {}).frontmatter;
    return !!(fm && fm["excalidraw-plugin"]);
  }
  const run = (exe, args) => new Promise((res, rej) =>
    cp.execFile(exe, args, { windowsHide: true, timeout: 180000 }, (err, so, se) => err ? rej(new Error((se || err.message).toString().slice(0, 300))) : res()));

  let busy = false;
  async function exportPdf(file) {
    file = file || app.workspace.getActiveFile();
    if (!isExcalidraw(file)) return N("Open an Excalidraw note first");
    if (busy) return N("PDF export already running…");
    const exe = browserExe();
    if (!exe) return N("❌ Edge/Chrome not found — needed to print the PDF", 8000);
    const ea = eaApi();
    if (!ea) return N("❌ Excalidraw plugin not loaded", 8000);
    busy = true;
    const note = N("📄 Exporting " + file.basename + " → PDF…", 0);
    let tmp;
    try {
      ea.reset && ea.reset();
      const svgEl = await ea.createSVG(file.path, true, { withBackground: true, withTheme: false, isMask: false }, undefined, "light", 30);
      const W = parseFloat(svgEl.getAttribute("width")) || svgEl.viewBox.baseVal.width;
      const H = parseFloat(svgEl.getAttribute("height")) || svgEl.viewBox.baseVal.height;
      const pw = Math.min(MAX_W, Math.ceil(W)), ph = Math.ceil(H * pw / W);
      svgEl.setAttribute("width", pw); svgEl.setAttribute("height", ph);
      const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${pw}px ${ph}px;margin:0}html,body{margin:0;background:#fff}svg{display:block;width:${pw}px;height:${ph}px}</style></head><body>${svgEl.outerHTML}</body></html>`;
      tmp = fs.mkdtempSync(pth.join(os.tmpdir(), "drk-xpdf-"));
      const htmlPath = pth.join(tmp, "page.html");
      fs.writeFileSync(htmlPath, html);

      if (!(await app.vault.adapter.exists(OUT_DIR))) await app.vault.createFolder(OUT_DIR);
      const safe = file.basename.replace(/[\\/:*?"<>|]/g, "-");
      let rel = `${OUT_DIR}/${safe}.pdf`;
      for (let i = 2; await app.vault.adapter.exists(rel); i++) rel = `${OUT_DIR}/${safe} (${i}).pdf`;
      const outAbs = pth.join(app.vault.adapter.getBasePath(), rel);
      const tmpPdf = pth.join(tmp, "out.pdf");

      await run(exe, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
        "--user-data-dir=" + pth.join(tmp, "profile"), "--no-pdf-header-footer", "--virtual-time-budget=8000",
        "--print-to-pdf=" + tmpPdf, "file:///" + htmlPath.replace(/\\/g, "/")]);
      if (!fs.existsSync(tmpPdf) || fs.statSync(tmpPdf).size < 1000) throw new Error("browser made no PDF");
      fs.copyFileSync(tmpPdf, outAbs, fs.constants.COPYFILE_EXCL);
      const mb = (fs.statSync(outAbs).size / 1048576).toFixed(1);
      note.hide(); N(`📄 PDF ready → ${rel.split("/").pop()} (${mb} MB)`, 8000);
      try { app.showInFolder(rel); } catch (e) {}
    } catch (e) { note.hide(); N("❌ PDF export failed: " + e.message, 10000); console.error("drk xpdf", e); }
    finally { busy = false; if (tmp) try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {} }
  }

  window.DrkExcalidrawPdf = { exportPdf };
  app.commands.addCommand({ id: "drkrem:export-excalidraw-pdf", name: "Dr.krem: Export Excalidraw as PDF", icon: "file-text",
    checkCallback: chk => { const f = app.workspace.getActiveFile(); if (!isExcalidraw(f)) return false; if (!chk) exportPdf(f); return true; } });
  if (window.__drkXpdfMenuRef) app.workspace.offref(window.__drkXpdfMenuRef);
  window.__drkXpdfMenuRef = app.workspace.on("file-menu", (menu, f) => {
    if (!isExcalidraw(f)) return;
    menu.addItem(i => i.setTitle("📄 Export Excalidraw as PDF").setIcon("file-text").onClick(() => exportPdf(f)));
  });
})();
