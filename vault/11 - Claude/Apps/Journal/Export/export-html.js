// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — light "Export as HTML" for ONE note (replaces the heavy Webpage HTML Export plugin).
   Renders the note (dataviewjs cards included) off-screen, inlines images/charts + the current theme CSS,
   writes ONE .html to "11 - Claude/Exports/" and opens the folder. Never overwrites: adds (2), (3)...
   Loaded from the Templater startup note. Adds: command "Dr.krem: Export note as HTML (light)"
   and "⇪ Export as HTML (light)" in the note ⋮ menu / file right-click menu. */
(() => {
  const O = window.__drkObs; if (!O || !O.MarkdownRenderer) { console.error("drk export: obsidian API missing"); return; }
  const N = (m, t) => new (window.__drkNotice || O.Notice)(m, t);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const mime = e => ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml" }[e] || "image/png");
  const b64 = buf => { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };

  async function waitStable(el, maxMs) {
    let last = -1, same = 0; const t0 = Date.now();
    while (Date.now() - t0 < maxMs) { await sleep(400); const n = el.innerHTML.length; if (n === last && n > 0) { if (++same >= 4) return; } else same = 0; last = n; }
  }
  function themeCss() {
    let css = "";
    for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) css += r.cssText + "\n"; } catch (e) {} }
    return css;
  }
  async function inlineImages(root, file) {
    for (const img of root.querySelectorAll("img")) {
      const src = img.getAttribute("src") || ""; if (src.startsWith("data:")) continue;
      try {
        let f = null; const emb = img.closest(".internal-embed"); const link = emb && emb.getAttribute("src");
        if (link) f = app.metadataCache.getFirstLinkpathDest(link.split("|")[0].split("#")[0], file.path);
        if (f) { img.src = `data:${mime(f.extension.toLowerCase())};base64,` + b64(await app.vault.readBinary(f)); continue; }
        if (/^(app|https?|blob):/.test(src)) { const r = await fetch(src); const bl = await r.blob(); img.src = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(bl); }); }
      } catch (e) { console.warn("drk export: image skipped", src, e); }
      img.removeAttribute("srcset"); img.loading = "eager";
    }
  }
  function canvasToImg(live, clone) {
    const a = live.querySelectorAll("canvas"), b = clone.querySelectorAll("canvas");
    a.forEach((c, i) => { try { const im = document.createElement("img"); im.src = c.toDataURL("image/png"); im.style.cssText = c.style.cssText; im.width = c.width; im.height = c.height; im.style.maxWidth = "100%"; b[i] && b[i].replaceWith(im); } catch (e) {} });
  }

  let busy = false;
  async function exportNote(file) {
    file = file || app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return N("Open a note first");
    if (busy) return N("Export already running…"); busy = true;
    const note = N("⇪ Exporting " + file.basename + "…", 0);
    const comp = new O.Component(); comp.load();
    const host = document.body.createDiv({ cls: "drk-export-host" });
    host.style.cssText = "position:fixed;left:-20000px;top:0;width:1000px;pointer-events:none;";
    const view = host.createDiv({ cls: "markdown-reading-view" });
    const el = view.createDiv({ cls: "markdown-preview-view markdown-rendered node-insert-event allow-fold-headings allow-fold-lists" });
    try {
      const fmc = (app.metadataCache.getFileCache(file) || {}).frontmatter || {};
      [].concat(fmc.cssclasses || fmc.cssclass || []).join(" ").split(/[\s,]+/).filter(Boolean).forEach(c => el.addClass(c));
      const src = (await app.vault.cachedRead(file)).replace(/^---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/, "");
      await O.MarkdownRenderer.render(app, src, el, file.path, comp);
      await waitStable(el, 15000);
      el.querySelectorAll(".frontmatter-container, .metadata-container").forEach(x => x.remove());
      const clone = el.cloneNode(true);
      canvasToImg(el, clone);
      await inlineImages(clone, file);
      clone.querySelectorAll("button, .edit-block-button, .copy-code-button").forEach(x => x.setAttribute("tabindex", "-1"));
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(file.basename)}</title><style>${themeCss()}
html,body{contain:none!important;overflow:auto!important;height:auto!important;position:static!important}
body{margin:0;background:var(--background-primary)}
.drk-x{max-width:1000px;margin:0 auto;padding:32px 24px 80px}
.drk-x .markdown-preview-view{overflow:visible!important;height:auto!important;padding:0!important}
img{max-width:100%;height:auto;cursor:zoom-in}
.drk-zoom{position:fixed;inset:0;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;z-index:9999;cursor:zoom-out}
.drk-zoom img{max-width:96vw;max-height:96vh}
</style></head><body class="${esc(document.body.className)}"><div class="drk-x"><h1 class="inline-title">${esc(file.basename)}</h1>
<div class="markdown-reading-view"><div class="${esc(clone.className)}">${clone.innerHTML}</div></div></div>
<script>document.addEventListener("click",e=>{const z=document.querySelector(".drk-zoom");if(z){z.remove();return}if(e.target.tagName==="IMG"){const d=document.createElement("div");d.className="drk-zoom";d.innerHTML='<img src="'+e.target.src+'">';document.body.appendChild(d)}});<\/script>
</body></html>`;
      const dir = "11 - Claude/Exports"; if (!(await app.vault.adapter.exists(dir))) await app.vault.createFolder(dir);
      const safe = file.basename.replace(/[\\/:*?"<>|]/g, "-");
      let path = `${dir}/${safe}.html`;
      for (let i = 2; await app.vault.adapter.exists(path); i++) path = `${dir}/${safe} (${i}).html`;
      await app.vault.adapter.write(path, html);
      note.hide(); N(`⇪ Exported → ${path.split("/").pop()} (${(html.length / 1048576).toFixed(1)} MB)`, 8000);
      try { app.showInFolder(path); } catch (e) {}
    } catch (e) { note.hide(); N("❌ Export failed: " + e.message, 8000); console.error(e); }
    finally { comp.unload(); host.remove(); busy = false; }
  }

  window.DrkExport = { exportNote };
  app.commands.addCommand({ id: "drkrem:export-html", name: "Dr.krem: Export note as HTML (light)", icon: "file-down", callback: () => exportNote() });
  if (window.__drkExportMenuRef) app.workspace.offref(window.__drkExportMenuRef);
  window.__drkExportMenuRef = app.workspace.on("file-menu", (menu, f) => {
    if (!f || f.extension !== "md") return;
    menu.addItem(i => i.setTitle("⇪ Export as HTML (light)").setIcon("file-down").onClick(() => exportNote(f)));
  });
})();
