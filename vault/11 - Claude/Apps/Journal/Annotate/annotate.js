/* Dr.krem — Draw on a picture with the REAL Excalidraw.
   Click a picture → the image viewer opens → its toolbar has one more icon at the end (✏ pencil, same style, same row)
   → Excalidraw opens right on top of the note with the picture as a locked background → draw → ✓ Done / Esc Esc.
   Works again and again: click the drawn picture → ✏ → you continue the same drawing.
   Tidy files, next to the picture:
     Photos/<name>.png                                   ← original, never touched
     Photos/annotations/<name> (annotated).excalidraw.md ← the drawing
   Loaded by the Startup template. */
(function () {
  const N = (m) => new (window.__drkNotice || Notice)(m);
  if (window.__drkAnnot && window.__drkAnnot.cleanup) window.__drkAnnot.cleanup();
  const IMG_RE = /\.(png|jpe?g|webp|gif|bmp|svg)$/i;

  document.getElementById("drk-annot-css")?.remove();
  const css = document.createElement("style"); css.id = "drk-annot-css";
  /* z-index kept BELOW Obsidian menus/popovers (30+) so Excalidraw's ☰ menu, colour pickers etc. still open */
  css.textContent = `
.oit-img-toolbar > li.toolbar_drk_draw{display:grid;place-items:center;cursor:pointer}
.oit-img-toolbar > li.toolbar_drk_draw svg{width:21px;height:21px;stroke:#fff;fill:none;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;opacity:.92}
.oit-img-toolbar > li.toolbar_drk_draw:hover svg{stroke:#ff9f0a;opacity:1}
.drk-hover-pen svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.drk-hover-pen:hover{color:#ff9f0a}
.internal-embed .drk-bar{position:absolute;top:8px;right:8px;display:flex;gap:2px;padding:3px;border-radius:8px;background:var(--background-primary);box-shadow:var(--shadow-s);opacity:0;transition:opacity .15s;z-index:5}
.internal-embed:hover .drk-bar{opacity:1}
.internal-embed .drk-bar .embed-action{display:grid;place-items:center;width:26px;height:26px;border-radius:6px;cursor:pointer;color:var(--icon-color)}
.internal-embed .drk-bar .embed-action:hover{background:var(--background-modifier-hover)}
.internal-embed .drk-bar .embed-action svg{width:16px;height:16px}
.internal-embed:has(> .drk-bar){position:relative}
/* hide Excalidraw's own big hover toolbar on drawings inside notes — our 🔍 </> ✏ bar replaces it */
.markdown-source-view .excalidraw-embed-toolbar,.markdown-preview-view .excalidraw-embed-toolbar,
.markdown-source-view .excalidraw-embed-preview-toolbar,.markdown-preview-view .excalidraw-embed-preview-toolbar{display:none!important}
.drk-backdrop{position:fixed;inset:0;z-index:25;background:rgba(0,0,0,.8);animation:drkFade .16s ease-out}
@keyframes drkFade{from{opacity:0}}
.workspace-leaf.drk-float{position:fixed!important;inset:3.5vh 4vw!important;width:auto!important;height:auto!important;z-index:26!important;
  border-radius:20px!important;overflow:hidden!important;box-shadow:0 30px 90px rgba(0,0,0,.7)!important;border:1px solid rgba(255,255,255,.08)!important;
}
.workspace-leaf.drk-float .view-header{display:none!important}
.workspace-leaf.drk-float,.workspace-leaf.drk-float .view-content{background:#121212!important}
.workspace-leaf.drk-float.drk-out{animation:drkOut .14s ease-in forwards}
@keyframes drkPop{from{opacity:0}}
@keyframes drkOut{to{opacity:0}}
.drk-done{position:fixed;z-index:27;top:calc(3.5vh + 12px);right:calc(4vw + 14px);border:none;cursor:pointer;border-radius:999px;padding:7px 16px;
  background:#ff9f0a;color:#000;font:600 13px -apple-system,"Segoe UI",system-ui;box-shadow:0 6px 20px rgba(255,159,10,.35);animation:drkFade .2s}
.drk-done:hover{background:#ffb340}`;
  document.head.appendChild(css);

  const folderOf = (f) => (f.parent && f.parent.path !== "/" ? f.parent.path : "");
  const join = (a, b) => (a ? a + "/" + b : b);
  const isDrawing = (f) => f && (/\.excalidraw(\.md)?$/i.test(f.name) || (f.extension === "md" && !!((app.metadataCache.getFileCache(f) || {}).frontmatter || {})["excalidraw-plugin"]));
  async function ensureFolder(path) { if (!path || app.vault.getAbstractFileByPath(path)) return; let cur = ""; for (const p of path.split("/")) { cur = cur ? cur + "/" + p : p; if (!app.vault.getAbstractFileByPath(cur)) await app.vault.createFolder(cur); } }
  const resolve = (link, from) => {
    if (!link) return null; link = link.split("|")[0].split("#")[0];
    return app.metadataCache.getFirstLinkpathDest(link, from) || app.metadataCache.getFirstLinkpathDest(link + ".md", from) || app.vault.getAbstractFileByPath(link) || app.vault.getAbstractFileByPath(link + ".md");
  };
  function fileFromImg(img) {
    const note = noteOf(img), from = note ? note.path : "";
    const embed = img.closest(".internal-embed, .image-embed, .excalidraw-embedded-img, .excalidraw-svg");
    for (const c of [img.getAttribute("filesource"), embed && embed.getAttribute("src"), embed && embed.getAttribute("filesource"), img.getAttribute("alt")]) { const f = resolve(c, from); if (f && f.extension) return f; }
    const raw = decodeURIComponent((img.getAttribute("src") || "").split("?")[0]);
    return app.vault.getFiles().filter((f) => IMG_RE.test(f.name)).find((f) => raw.endsWith("/" + f.path) || raw.endsWith(f.path)) || null;
  }
  function noteOf(el) { let f = null; app.workspace.iterateAllLeaves((l) => { if (!f && l.view && l.view.file && l.view.containerEl && l.view.containerEl.contains(el)) f = l.view.file; }); return f || app.workspace.getActiveFile(); }

  /* remember which picture was clicked (the viewer only gets a copy of its src) */
  let lastImg = null;
  const onDown = (e) => { const img = e.target && e.target.closest && e.target.closest(".markdown-preview-view img, .markdown-source-view img, .excalidraw-embedded-img"); if (img) lastImg = img; };
  document.addEventListener("mousedown", onDown, true);

  /* add the ✏ icon at the end of the image viewer's toolbar row */
  const PENCIL = '<svg viewBox="0 0 24 24"><path d="M15.2 5.2l3.6 3.6"/><path d="M4 20l1.1-4.4L16.6 4.1a1.6 1.6 0 0 1 2.3 0l1 1a1.6 1.6 0 0 1 0 2.3L8.4 18.9z"/></svg>';
  const addIcon = () => document.querySelectorAll(".oit-img-toolbar").forEach((ul) => {
    if (ul.querySelector(".toolbar_drk_draw")) return;
    const li = document.createElement("li"); li.className = "toolbar_drk_draw"; li.title = "Draw (Excalidraw)"; li.innerHTML = PENCIL;
    li.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const img = lastImg;
      /* remember where the big picture is in the viewer, so the fly-in starts exactly there */
      try { const vi = document.querySelector(".oit-normal .oit-img-view img, .oit-img-view"); const r = vi && vi.getBoundingClientRect(); if (r && r.width > 40) window.__drkFrom = { r, t: Date.now() }; } catch (er) {}
      /* close the viewer PROPERLY (it closes on Escape key-UP). While it thinks it's open it swallows every key → you couldn't type */
      document.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true }));
      if (img) annotate(img).catch((er) => { console.error(er); N("❌ " + er.message); }); else N("✏️ Click the picture in your note first");
    }, true);
    ul.appendChild(li);
  });
  /* hover toolbar on embeds (the little 🔍 </> group): add the same pencil in that row */
  const onOver = (e) => {
    if (!e.target || !e.target.closest || !e.target.closest(".markdown-preview-view, .markdown-source-view")) return;
    const drawBox = e.target.closest(".internal-embed[src*='.excalidraw'], .internal-embed[src*='.excalidraw' i]");
    const img = (e.target.closest("img")) || (drawBox && drawBox.querySelector("img, svg"));
    if (!img) return;
    const box = drawBox || img.closest(".internal-embed, .image-embed, .excalidraw-svg, .cm-embed-block, .image-container") || img.parentElement;
    if (!box) return;
    if (/\.excalidraw/i.test(box.getAttribute("src") || "")) { if (!box.querySelector(".drk-bar")) buildBar(box, img); return; }
    const icons = [...box.querySelectorAll("button, .clickable-icon, [aria-label]")].filter((x) => x !== img && !x.contains(img) && x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().width < 60);
    if (!icons.length) return;
    const row = icons[0].parentElement; if (!row || row.querySelector(".drk-hover-pen")) return;
    const b = icons[0].cloneNode(false); b.className = icons[0].className + " drk-hover-pen"; b.removeAttribute("aria-label"); b.setAttribute("aria-label", "Draw (Excalidraw)"); b.innerHTML = PENCIL;
    b.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); annotate(img).catch((er) => { console.error(er); N("❌ " + er.message); }); }, true);
    row.appendChild(b);
  };
  /* Obsidian doesn't give drawings its hover bar → build the same one: 🔍 zoom · </> edit link · ✏️ draw */
  function buildBar(box, img) {
    const bar = document.createElement("div"); bar.className = "embed-actions drk-bar";
    const act = (label, icon, fn, extra) => { const d = document.createElement("div"); d.className = "embed-action" + (extra ? " " + extra : ""); d.setAttribute("aria-label", label); d.innerHTML = icon;
      d.addEventListener("mousedown", (e) => { e.preventDefault(); e.stopPropagation(); }, true);
      d.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); fn(); }, true); bar.appendChild(d); };
    const svg = (p) => `<svg viewBox="0 0 24 24" class="svg-icon" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
    act("Zoom in", svg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>'), () => { lastImg = img; img.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
    act("Edit this block", svg('<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>'), () => {
      const src = box.getAttribute("src") || ""; let ed = null, view = null;
      app.workspace.iterateAllLeaves((l) => { if (!ed && l.view && l.view.editor && l.view.containerEl.contains(box)) { ed = l.view.editor; view = l.view; } });
      if (!ed) return; const lines = ed.getValue().split("\n"); const i = lines.findIndex((x) => x.includes(src));
      if (i >= 0) { ed.setCursor({ line: i, ch: lines[i].indexOf("!") >= 0 ? lines[i].indexOf("!") + 3 : 0 }); ed.focus(); }
    }, "edit-block-button");
    act("Draw (Excalidraw)", PENCIL, () => annotate(img).catch((er) => { console.error(er); N("❌ " + er.message); }), "drk-hover-pen");
    box.appendChild(bar);
  }
  document.addEventListener("mouseover", onOver, true);
  const mo = new MutationObserver(() => addIcon()); mo.observe(document.body, { childList: true, subtree: true });
  addIcon();

  /* ---------- open / create the drawing ---------- */
  async function annotate(img) {
    const file = fileFromImg(img); if (!file) return N("✏️ Could not find this picture in the vault");
    if (isDrawing(file)) return float(file, img);
    const EA = window.ExcalidrawAutomate; if (!EA || !EA.getAPI) return N("Excalidraw plugin is not enabled");
    const note = noteOf(img);
    const dir = join(folderOf(file), "annotations");
    const name = file.basename + " (annotated)";
    const path = join(dir, name + ".excalidraw.md");
    let drawing = app.vault.getAbstractFileByPath(path);
    if (!drawing) {
      await ensureFolder(dir);
      const ea = EA.getAPI(); ea.reset();
      try { ea.canvas.theme = "dark"; ea.canvas.viewBackgroundColor = "#ffffff"; } catch (e) {}   /* dark theme renders white as near-black */
      const id = await ea.addImage({ topX: 0, topY: 0, imageFile: file, scale: false });
      const el = ea.getElement ? ea.getElement(id) : (ea.elementsDict || {})[id]; if (el) el.locked = true;
      await ea.create({ filename: name, foldername: dir, onNewPane: false, silent: true });
      drawing = app.vault.getAbstractFileByPath(path);
      if (!drawing) return N("❌ Excalidraw did not create the drawing");
    }
    /* the note shows the drawing from now on, at the SAME width the picture had */
    if (note && note.extension === "md") {
      const w = Math.round(img.getBoundingClientRect().width) || 800;
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp("!\\[\\[((?:[^\\]|]*/)?)" + esc(file.name) + "(\\|[^\\]]*)?\\]\\]", "g");
      await app.vault.process(note, (d) => d.replace(re, (m0, pre, size) => `![[${path.replace(/\.md$/, "")}${size || "|" + w}]]`));
    }
    float(drawing, img);
  }

  /* ---------- Excalidraw floating above the note ----------
     OPEN : the picture itself flies from exactly where you clicked it to the centre (100%), then Excalidraw takes over under it.
     CLOSE: Excalidraw shrinks so that the picture lands exactly on its spot in the note (uniform scale, no squash). */
  let busy = false;
  const FLOAT = () => { const vw = innerWidth, vh = innerHeight; return { left: vw * 0.04, top: vh * 0.035, width: vw * 0.92, height: vh * 0.93 }; };
  const sourceRect = (img) => {
    if (window.__drkFrom && Date.now() - window.__drkFrom.t < 3000) { const r = window.__drkFrom.r; window.__drkFrom = null; return r; }
    const viewer = document.querySelector(".oit-normal .oit-img-view img, .oit-img-view");
    const r1 = viewer && viewer.getBoundingClientRect && viewer.getBoundingClientRect();
    if (r1 && r1.width > 40 && getComputedStyle(viewer.closest(".oit-normal") || viewer).display !== "none") return r1;
    return img && img.isConnected ? img.getBoundingClientRect() : null;
  };
  async function float(file, img) {
    if (busy) return; busy = true;
    const prev = app.workspace.getMostRecentLeaf();
    const from = sourceRect(img);
    const back = document.createElement("div"); back.className = "drk-backdrop"; document.body.appendChild(back);

    /* flying picture (instant, 60fps, independent of Excalidraw's loading time) */
    let fly = null, flew = Promise.resolve();
    const srcUrl = img && (img.currentSrc || img.src);
    if (from && from.width && srcUrl) {
      fly = document.createElement("img"); fly.src = srcUrl;
      Object.assign(fly.style, { position: "fixed", zIndex: 28, left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px",
        objectFit: "contain", borderRadius: "8px", boxShadow: "0 30px 80px rgba(0,0,0,.6)", willChange: "transform", pointerEvents: "none" });
      document.body.appendChild(fly);
      await new Promise((r) => (fly.complete ? r() : (fly.onload = r, setTimeout(r, 150))));
      const F = FLOAT(); const nw = fly.naturalWidth || from.width, nh = fly.naturalHeight || from.height;
      const k = Math.min(1, F.width / nw, F.height / nh);           /* 100%, or smaller only if it can't fit */
      const tw = nw * k, th = nh * k, tl = F.left + (F.width - tw) / 2, tt = F.top + (F.height - th) / 2;
      const sx = tw / from.width, sy = th / from.height, dx = tl - from.left, dy = tt - from.top;
      fly.style.transformOrigin = "0 0";
      flew = fly.animate([{ transform: "none" }, { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }],
        { duration: 340, easing: "cubic-bezier(.16,1.1,.3,1)", fill: "forwards" }).finished.catch(() => {});
    }

    const leaf = app.workspace.getLeaf("tab");
    leaf.containerEl.addClass("drk-float"); leaf.containerEl.style.opacity = "0";
    await leaf.openFile(file, { active: true });
    const api = () => leaf.view && leaf.view.excalidrawAPI;
    for (let i = 0; i < 80; i++) { const a = api(); if (a && a.getSceneElements && a.getSceneElements().length) break; await new Promise((r) => setTimeout(r, 40)); }
    const pic = () => { const a = api(); if (!a) return null; const els = a.getSceneElements().filter((x) => !x.isDeleted); return els.find((x) => x.type === "image") || els[0] || null; };
    const center = () => {
      try {
        const a = api(), p = pic(); if (!a || !p) return;
        const st = a.getAppState(); const z = Math.min(1, st.width / p.width, st.height / p.height);
        a.updateScene({ appState: { zoom: { value: z }, scrollX: st.width / (2 * z) - (p.x + p.width / 2), scrollY: st.height / (2 * z) - (p.y + p.height / 2) } });
      } catch (e) {}
    };
    try { const a = api(), st = a && a.getAppState(); if (a && st.theme !== "dark") a.updateScene({ appState: { theme: "dark" } }); } catch (e) {}
    window.dispatchEvent(new Event("resize")); await new Promise((r) => setTimeout(r, 30));
    center();
    await flew;
    leaf.containerEl.style.transition = "opacity .09s linear"; leaf.containerEl.style.opacity = "1";
    if (fly) setTimeout(() => fly.remove(), 110);
    setTimeout(() => { leaf.containerEl.style.transition = ""; }, 150);

    const done = document.createElement("button"); done.className = "drk-done"; done.textContent = "✓ Done"; document.body.appendChild(done);
    let closed = false, escAt = 0;
    const finish = async () => {
      if (closed) return; closed = true;
      clearInterval(watch); window.removeEventListener("keydown", onEsc, true);
      const v = leaf.view;
      try { if (v && v.forceSave) await v.forceSave(true); } catch (e) {}
      try { if (v && v.save) await v.save(false); } catch (e) {}
      done.remove();
      /* where is the picture on screen inside Excalidraw right now? */
      let picR = null;
      try { const a = api(), p = pic(), st = a.getAppState(), z = st.zoom.value;
        picR = { left: (p.x + st.scrollX) * z + st.offsetLeft, top: (p.y + st.scrollY) * z + st.offsetTop, width: p.width * z, height: p.height * z }; } catch (e) {}
      /* and where should it land in the note? */
      let target = null;
      document.querySelectorAll(".internal-embed").forEach((em) => { if (!target && !em.closest(".drk-float") && (em.getAttribute("src") || "").includes(file.basename.replace(/\.excalidraw$/, ""))) { const r = em.getBoundingClientRect(); if (r.width) target = r; } });
      target = target || from;
      const el = leaf.containerEl, L = el.getBoundingClientRect();
      /* freeze what you see into a picture (Excalidraw's own canvas) → this is what flies back */
      let snap = null, snapFilter = "none";
      try { const cs = [...el.querySelectorAll("canvas")].filter((c) => c.width > 50).sort((a, b) => b.width * b.height - a.width * a.height);
        if (cs[0]) { snap = cs[0].toDataURL("image/png"); snapFilter = getComputedStyle(cs[0]).filter || "none"; } } catch (e) {}
      back.style.transition = "opacity .45s"; back.style.opacity = "0";
      let proxy = null;
      if (snap && picR && target && picR.width) {
        proxy = document.createElement("div");
        Object.assign(proxy.style, { position: "fixed", zIndex: 29, left: L.left + "px", top: L.top + "px", width: L.width + "px", height: L.height + "px", background: `url(${snap}) 0 0 / 100% 100% no-repeat`,
          borderRadius: "20px", transformOrigin: "0 0", willChange: "transform, clip-path", pointerEvents: "none", filter: snapFilter, boxShadow: "0 30px 90px rgba(0,0,0,.7)" });
        document.body.appendChild(proxy); el.style.opacity = "0";
        const k = target.width / picR.width, dx = target.left - (L.left + (picR.left - L.left) * k), dy = target.top - (L.top + (picR.top - L.top) * k);
        const x1 = (picR.left - L.left) / L.width * 100, x2 = (picR.left + picR.width - L.left) / L.width * 100, y1 = (picR.top - L.top) / L.height * 100, y2 = (picR.top + picR.height - L.top) / L.height * 100;
        const cx = (x1 + x2) / 2, mx = dx * 0.35, my = dy * 0.55, mk = 1 - (1 - k) * 0.45;
        /* macOS genie: the bottom pinches toward the target first, then everything is sucked in */
        await proxy.animate([
          { transform: "none", clipPath: "polygon(0% 0%,100% 0%,100% 100%,0% 100%)", borderRadius: "20px", offset: 0 },
          { transform: `translate(${mx}px,${my}px) scale(${mk})`, clipPath: `polygon(${x1 * .4}% 0%,${100 - (100 - x2) * .4}% 0%,${cx + (x2 - x1) * .18}% 100%,${cx - (x2 - x1) * .18}% 100%)`, offset: 0.5 },
          { transform: `translate(${dx}px,${dy}px) scale(${k})`, clipPath: `polygon(${x1}% ${y1}%,${x2}% ${y1}%,${x2}% ${y2}%,${x1}% ${y2}%)`, borderRadius: "6px", boxShadow: "0 0 0 rgba(0,0,0,0)", offset: 1 }
        ], { duration: 560, easing: "cubic-bezier(.55,0,.25,1)", fill: "forwards" }).finished.catch(() => {});
      } else { await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" }).finished.catch(() => {}); }
      back.remove(); el.removeClass("drk-float"); el.style.transformOrigin = ""; leaf.detach();
      /* keep the flown picture on the spot until the note's own (re-rendered) image is ready, then cross-fade */
      if (proxy) {
        const key = file.basename.replace(/\.excalidraw$/, "");
        const t0 = Date.now();
        const ready = () => { const em = [...document.querySelectorAll(".internal-embed")].find((x) => (x.getAttribute("src") || "").includes(key));
          const m = em && em.querySelector("img, svg, canvas"); return m && (m.tagName !== "IMG" || (m.complete && m.naturalWidth)); };
        const wait = () => new Promise((r) => { const tick = () => (ready() && Date.now() - t0 > 250) || Date.now() - t0 > 1800 ? r() : setTimeout(tick, 60); tick(); });
        wait().then(() => proxy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished.then(() => proxy.remove()).catch(() => proxy.remove()));
      }
      if (prev) {
        app.workspace.setActiveLeaf(prev, { focus: true });
        try {
          const ed = prev.view && prev.view.editor;
          if (ed) { const key = file.basename.replace(/\.excalidraw$/, ""); const lines = ed.getValue().split("\n"); const i = lines.findIndex((x) => x.includes(key));
            if (i >= 0) { const j = Math.min(i + 1, lines.length - 1); if (j === i) { ed.replaceRange("\n", { line: i, ch: lines[i].length }); ed.setCursor({ line: i + 1, ch: 0 }); } else ed.setCursor({ line: j, ch: 0 }); } }
        } catch (e) {}
      }
      setTimeout(() => { app.workspace.getLeavesOfType("markdown").forEach((l) => { try { if (l.view.getMode && l.view.getMode() === "preview") l.view.previewMode.rerender(true); } catch (e) {} }); }, 120);
      busy = false;
    };
    const onEsc = (e) => { if (e.key !== "Escape") return; const t = Date.now(); if (t - escAt < 600) { e.preventDefault(); finish(); } escAt = t; };
    window.addEventListener("keydown", onEsc, true);
    done.onclick = finish; back.onclick = finish;
    const watch = setInterval(() => { if (!leaf.containerEl.isConnected || !leaf.view || leaf.view.getViewType() === "empty") finish(); }, 800);
  }

  window.__drkAnnot = {
    open: annotate,
    cleanup: () => { document.removeEventListener("mousedown", onDown, true); document.removeEventListener("mouseover", onOver, true); document.querySelectorAll(".drk-hover-pen").forEach((x) => x.remove()); mo.disconnect(); document.querySelectorAll(".toolbar_drk_draw").forEach((x) => x.remove()); css.remove(); }
  };
})();
