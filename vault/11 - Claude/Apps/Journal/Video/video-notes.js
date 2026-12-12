// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Video notes: screenshot + timestamp from the playing video into the lecture note.
   Loaded by the Startup template. Commands:
     "Dr.krem: Video → Screenshot + timestamp"   (frame image saved in the note's Photos folder)
     "Dr.krem: Video → Timestamp"
   Target note = the markdown note you used last (e.g. the one split to the right of the video). */
(function () {
  const N = (m) => new (window.__drkNotice || Notice)(m);
  const pad = (x) => String(Math.floor(x)).padStart(2, "0");
  const fmt = (t) => { t = Math.max(0, t || 0); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return (h ? h + ":" + pad(m) : pad(m)) + ":" + pad(s); };

  /* videos can live in another window (popout) or inside a shadow root → search every leaf, deeply */
  /* leaves that can contain a video = Media Extended views (cheap test, no DOM scan of notes) */
  const isMediaLeaf = (l) => { const ty = l.view && l.view.getViewType ? l.view.getViewType() : ""; return /^mx-|media|video/i.test(ty); };
  function deepVideos(root, out) {
    if (!root) return out;
    root.querySelectorAll("video").forEach((v) => out.push(v));
    root.querySelectorAll("*").forEach((el) => { if (el.shadowRoot) deepVideos(el.shadowRoot, out); });
    return out;
  }
  function findVideo() {
    const all = [];
    app.workspace.iterateAllLeaves((l) => { if (isMediaLeaf(l) && l.view.containerEl) deepVideos(l.view.containerEl, all); });
    deepVideos(document, all);
    const vids = [...new Set(all)].filter((v) => v.videoWidth > 0 && v.isConnected);
    if (!vids.length) return null;
    const playing = vids.filter((v) => !v.paused);
    const pool = playing.length ? playing : vids;
    return pool.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
  }
  function videoFileFor(v) {
    let leaf = null;
    app.workspace.iterateAllLeaves((l) => { if (l.view && l.view.containerEl && l.view.containerEl.contains(v)) leaf = l; });
    let f = leaf && leaf.view && leaf.view.file;
    if (!f && leaf) { const st = leaf.getViewState(); const p = st && st.state && (st.state.file || st.state.filePath); if (p) f = app.vault.getAbstractFileByPath(p); }
    if (!f) { const src = decodeURIComponent(v.currentSrc || v.src || ""); f = app.vault.getFiles().find((x) => /\.(mp4|mkv|webm|mov|m4v)$/i.test(x.name) && src.includes(x.name)); }
    return f || null;
  }
  /* the note that belongs to the video: 1) an open note in the SAME folder as the video,
     2) an open note whose properties link to this video, 3) else the last active note —
     never a tool/template note (11 - Claude/Apps) */
  function targetNote(vf) {
    const leaves = app.workspace.getLeavesOfType("markdown").filter((l) => l.view && l.view.file && !/^(08 - Journal\/Tools|08 - Journal\/Tools|11 - Claude\/Apps)\//.test(l.view.file.path));
    const recent = (arr) => arr.sort((a, b) => (b.activeTime || 0) - (a.activeTime || 0))[0];
    if (vf) {
      const dir = vf.parent ? vf.parent.path : "";
      const same = leaves.filter((l) => (l.view.file.parent ? l.view.file.parent.path : "") === dir);
      if (same.length) return recent(same).view.file;
      const linked = leaves.filter((l) => { const fm = (app.metadataCache.getFileCache(l.view.file) || {}).frontmatter; return fm && typeof fm.video === "string" && fm.video.includes(vf.basename); });
      if (linked.length) return recent(linked).view.file;
    }
    const best = recent(leaves);
    return best ? best.view.file : null;
  }
  /* returns the REAL path of the folder (Windows is case-insensitive: an existing "photos" is reused for "Photos") */
  async function ensureFolder(path) {
    if (app.vault.getAbstractFileByPath(path)) return path;
    const parts = path.split("/"); let cur = "";
    for (const p of parts) {
      const parent = cur ? app.vault.getAbstractFileByPath(cur) : app.vault.getRoot();
      const hit = parent && parent.children && parent.children.find((c) => c.children && c.name.toLowerCase() === p.toLowerCase());
      cur = cur ? cur + "/" + (hit ? hit.name : p) : (hit ? hit.name : p);
      if (!hit && !app.vault.getAbstractFileByPath(cur)) {
        try { await app.vault.createFolder(cur); } catch (e) { if (!(await app.vault.adapter.exists(cur))) throw e; }
      }
    }
    return cur;
  }
  /* write through the open editor when the note is open (so nothing is lost to the editor's buffer),
     otherwise straight to the file */
  async function append(note, text) {
    let ed = null;
    app.workspace.iterateAllLeaves((l) => { if (!ed && l.view && l.view.file === note && l.view.editor) ed = l.view.editor; });
    if (ed) {
      const last = ed.lastLine(), end = { line: last, ch: ed.getLine(last).length };
      ed.replaceRange((ed.getLine(last).trim() ? "\n" : "") + text + "\n", end);
      if (note && app.workspace.getLeavesOfType("markdown").some((l) => l.view.file === note && l.view.save)) { try { await app.workspace.getLeavesOfType("markdown").find((l) => l.view.file === note).view.save(); } catch (e) {} }
      return;
    }
    await app.vault.process(note, (d) => d.replace(/\s*$/, "") + "\n" + text + "\n");
  }

  /* auto graph tag from the folder the lecture lives in: "Ict 2026 Mentorship" → #Ict2026 */
  function tagFor(file) {
    const segs = (file && file.path ? file.path : "").split("/");
    for (const s of segs) { const m = s.match(/\bICT\b[^0-9]*(20\d\d)/i) || s.match(/^(20\d\d)\b/); if (m) return "Ict" + m[1]; }
    return null;
  }
  /* lecture properties, filled automatically (only empty ones — never overwrites what you typed):
     tags · type · series · year · lecture · channel · video · duration · started (+ youtube from 💬) */
  async function ensureTag(note, vf, vid) {
    if (!note) return;
    const tag = tagFor(vf) || tagFor(note);
    const path = (vf && vf.path) || note.path;
    const segs = path.split("/");
    const series = segs.find((s) => /mentorship|lecture|series|course|primer|commentar/i.test(s)) || "";
    const lecNo = [...segs].reverse().find((s) => /^\d{1,4}$/.test(s)) || "";
    const chM = vf && vf.basename.match(/ - ([^-()]+?)\s*(?:\(|$)/);
    await app.fileManager.processFrontMatter(note, (f) => {
      if (tag) {
        let t = [].concat(f.tags || []).map(String).filter(Boolean);
        if (!t.some((x) => x.replace(/^#/, "").toLowerCase() === tag.toLowerCase())) t.push(tag);
        f.tags = t;
      }
      if (!f.type) f.type = "lecture";
      if (!f.series && series) f.series = series;
      if (!f.year && tag) f.year = Number(tag.replace(/\D/g, ""));
      if (!f.lecture && lecNo) f.lecture = Number(lecNo);
      if (!f.channel && chM) f.channel = chM[1].trim();
      if (!f.video && vf) f.video = `[[${vf.path}|${vf.basename.replace(/\s*\([^)]*\)\s*$/, "")}]]`;
      if (!f.duration && vid && isFinite(vid.duration) && vid.duration > 0) f.duration = fmt(vid.duration);
      if (!f.started) f.started = window.moment().format("YYYY-MM-DD");
    });
    /* the tag now lives in the property → drop a body line that is ONLY that tag (e.g. "#Ict2026") */
    if (tag) await app.vault.process(note, (d) => d.replace(new RegExp("^\\s*#" + tag + "\\s*\\n", "im"), ""));
    /* "Untitled" note → rename it to the video's title (never overwrites an existing note) */
    if (vf && /^Untitled( \d+)?$/i.test(note.basename)) {
      let title = vf.basename.replace(/\s*\((?:\d{3,4}p|[^)]*h26[45]|[^)]*kbps)[^)]*\)\s*$/i, "");
      if (chM) title = title.replace(new RegExp("\\s*-\\s*" + chM[1].trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$", "i"), "");
      title = title.replace(/[\\/:*?"<>|#^[\]]/g, " ").replace(/\s+/g, " ").trim();
      const dir = note.parent && note.parent.path !== "/" ? note.parent.path + "/" : "";
      const np = `${dir}${title}.md`;
      if (title && !app.vault.getAbstractFileByPath(np)) { await app.fileManager.renameFile(note, np); N("📝 Note named: " + title); }
    }
  }

  /* one hidden, already-loaded copy of the video per file → each screenshot is just a seek (no reload) */
  async function hiddenVideo(src) {
    const H = window.__drkHV;
    if (H && H.src === src && H.el && H.el.readyState >= 2) return H.el;
    if (H && H.el) { try { H.el.removeAttribute("src"); H.el.load(); } catch (e) {} }
    const el = document.createElement("video"); el.muted = true; el.preload = "auto"; el.src = src;
    await new Promise((res, rej) => { el.onloadeddata = res; el.onerror = () => rej(new Error("cannot load video copy")); setTimeout(() => rej(new Error("timeout loading video")), 30000); });
    window.__drkHV = { src, el }; return el;
  }
  async function grabFrame(vf, t) {
    window.__drkVidBlob = window.__drkVidBlob || {};
    if (!window.__drkVidBlob[vf.path]) { N("📷 Preparing video for screenshots (first time only)…"); window.__drkVidBlob[vf.path] = URL.createObjectURL(new Blob([await app.vault.readBinary(vf)], { type: "video/mp4" })); }
    const hv = await hiddenVideo(window.__drkVidBlob[vf.path]);
    const target = Math.min(t, (hv.duration || t) - 0.05);
    if (Math.abs(hv.currentTime - target) > 0.01) await new Promise((res, rej) => { hv.onseeked = res; setTimeout(() => rej(new Error("timeout seeking")), 15000); hv.currentTime = target; });
    const c = document.createElement("canvas"); c.width = hv.videoWidth; c.height = hv.videoHeight;
    c.getContext("2d").drawImage(hv, 0, 0, c.width, c.height);
    return await new Promise((r, j) => { try { c.toBlob(r, "image/jpeg", 0.88); } catch (e) { j(e); } });
  }
  async function capture(withImage, onlyImage) {
    const v = findVideo(); if (!v) return N("🎬 No video found — open the video first");
    const vf = videoFileFor(v);
    let note = targetNote(vf); if (!note) return N("📝 Open the lecture note next to the video first");
    const t = v.currentTime;
    /* properties + rename only the FIRST time per note (not on every click) */
    window.__drkTagged = window.__drkTagged || new Set();
    const key = note.path + "|" + (vf ? vf.path : "");
    if (!window.__drkTagged.has(key)) {
      try { await ensureTag(note, vf, v); } catch (e) { console.error(e); }
      window.__drkTagged.add(key); window.__drkTagged.add(note.path + "|" + (vf ? vf.path : ""));
      await new Promise((r) => setTimeout(r, 120));
    }
    const stamp = vf ? `- [[${vf.path}#t=${t.toFixed(2)}|${fmt(t)}]] ` : `- ${fmt(t)} `;
    /* timestamp goes in instantly; the picture follows a moment later */
    if (!onlyImage) { await append(note, stamp); if (!withImage) return N(`⏱ ${fmt(t)} → ${note.basename}`); }
    try {
      if (!vf) throw new Error("video file not in vault");
      const blob = await grabFrame(vf, t); if (!blob) throw new Error("empty frame");
      const folder = await ensureFolder((note.parent && note.parent.path && note.parent.path !== "/" ? note.parent.path + "/" : "") + "Photos");
      const base = `${note.basename} ${fmt(t).replace(/:/g, "-")}`;
      let path = `${folder}/${base}.jpg`, i = 2;
      while (app.vault.getAbstractFileByPath(path)) path = `${folder}/${base} (${i++}).jpg`;
      await app.vault.createBinary(path, await blob.arrayBuffer());
      await append(note, `![[${path}]]`);
      N(`📷 ${fmt(t)} → ${note.basename}`);
    } catch (e) {
      console.error(e);
      N(onlyImage ? "📷 Screenshot failed (" + e.message + ") — nothing added" : "📷 Could not grab this frame (" + e.message + ") — timestamp kept");
    }
  }

  /* ---------- subtitles: YouTube captions → <video>.en.vtt next to the mp4 (Media Extended loads it as CC)
                + opens the copyable YTranscript panel on the side ---------- */
  const YT = /(https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?[^\s)\]]*v=|live\/|shorts\/)|youtu\.be\/)[\w-]{11}[^\s)\]]*)/;
  /* find the video on YouTube from the downloaded file name ("Title - Channel (1080p, h264).mp4") */
  async function autoFind(fileBase) {
    const ob = window.__drkObs; if (!ob || !ob.requestUrl) return null;
    const q = fileBase.replace(/\s*\((?:\d{3,4}p|[^)]*h26[45]|[^)]*kbps)[^)]*\)\s*/gi, " ").replace(/\s+/g, " ").trim();
    try {
      const r = await ob.requestUrl({ url: "https://www.youtube.com/results?search_query=" + encodeURIComponent(q), headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9" } });
      const html = r.text || "";
      const hits = []; const re = /"videoRenderer":\{"videoId":"([\w-]{11})"[\s\S]{0,1500}?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/g; let m;
      while ((m = re.exec(html)) && hits.length < 5) { let t = m[2]; try { t = JSON.parse('"' + t + '"'); } catch (e) {} hits.push({ id: m[1], title: t }); }
      if (!hits.length) return null;
      const words = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2));
      const qw = words(q); const score = (h) => { const hw = words(h.title); let n = 0; qw.forEach((w) => { if (hw.has(w)) n++; }); return n / Math.max(1, qw.size); };
      hits.sort((a, b) => score(b) - score(a));
      return { url: "https://www.youtube.com/watch?v=" + hits[0].id, title: hits[0].title, score: score(hits[0]) };
    } catch (e) { console.error(e); return null; }
  }
  function askUrl(found) {
    return new Promise((res) => {
      const ob = window.__drkObs; if (!ob || !ob.Modal) { res(window.prompt("YouTube link of this video:", found ? found.url : "") || ""); return; }
      class M extends ob.Modal {
        onOpen() {
          this.titleEl.setText(found ? "🎬 Found it on YouTube — is this the video?" : "🎬 YouTube link of this video");
          if (found) { const p = this.contentEl.createDiv({ text: "“" + found.title + "”" }); p.style.cssText = "margin-bottom:8px;color:var(--text-accent)"; }
          const i = this.contentEl.createEl("input", { attr: { type: "text", placeholder: "https://www.youtube.com/watch?v=…" } }); i.style.width = "100%";
          if (found) i.value = found.url;
          const b = this.contentEl.createEl("button", { text: "Load subtitles", cls: "mod-cta" }); b.style.marginTop = "10px";
          const go = () => { this.v = i.value.trim(); this.close(); };
          b.onclick = go; i.onkeydown = (e) => { if (e.key === "Enter") go(); }; setTimeout(() => i.focus(), 50);
        }
        onClose() { res(this.v || ""); }
      }
      new M(app).open();
    });
  }
  const vttTime = (ms) => { const t = Math.max(0, ms) / 1000, h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = (t % 60).toFixed(3).padStart(6, "0"); return `${pad(h)}:${pad(m)}:${s}`; };
  async function subtitles() {
    const v = findVideo(); const vf = v && videoFileFor(v);
    if (!vf) return N("🎬 Open the video first");
    const yt = app.plugins.plugins.ytranscript; if (!yt || !yt.getTranscript) return N("YTranscript plugin is not enabled");
    const note = targetNote(vf);
    let url = "";
    const fm = note ? (app.metadataCache.getFileCache(note) || {}).frontmatter || {} : {};
    if (fm.youtube) url = String(fm.youtube);
    if (!url && note) { const m = (await app.vault.cachedRead(note)).match(YT); if (m) url = m[1]; }
    try { if (!url) url = localStorage.getItem("drk-yt-" + vf.path) || ""; } catch (e) {}
    if (!url) {
      const n0 = N("🔎 Looking for this video on YouTube…");
      const found = await autoFind(vf.basename);
      url = await askUrl(found && found.score >= 0.4 ? found : null);
    }
    if (!url || !YT.test(url)) return N("No valid YouTube link");
    const n = N("⏳ Fetching subtitles…");
    let tr; try { tr = await yt.getTranscript(url); } catch (e) { return N("❌ Could not fetch subtitles: " + e.message); }
    const lines = (tr && tr.lines) || []; if (!lines.length) return N("❌ This video has no subtitles on YouTube");
    let vtt = "WEBVTT\n\n";
    lines.forEach((l, i) => { const end = Math.min(l.offset + (l.duration || 2000), lines[i + 1] ? lines[i + 1].offset : l.offset + (l.duration || 2000)); vtt += `${i + 1}\n${vttTime(l.offset)} --> ${vttTime(Math.max(end, l.offset + 300))}\n${l.text}\n\n`; });
    const base = vf.path.replace(/\.[^.]+$/, "");
    const subPath = base + ".en.vtt";
    const ex = app.vault.getAbstractFileByPath(subPath);
    if (ex) await app.vault.modify(ex, vtt); else await app.vault.create(subPath, vtt);
    try { localStorage.setItem("drk-yt-" + vf.path, url); } catch (e) {}
    if (note && !fm.youtube) { try { await app.fileManager.processFrontMatter(note, (f) => { f.youtube = url; }); } catch (e) {} }
    try { await ensureTag(note, vf, v); } catch (e) {}
    /* one transcript tab only: close the old one(s) first, then open */
    try { app.workspace.getLeavesOfType("transcript-view").forEach((l) => l.detach()); await yt.openView(url); } catch (e) {}
    N(`✅ Subtitles ready (${lines.length} lines). Close & reopen the video, then turn on CC.`);
  }

  window.DrkVideo = { shot: () => capture(true), shotOnly: () => capture(true, true), time: () => capture(false), subtitles };

  /* ---------- live transcript: highlight the block being spoken (light blue) + follow it;
                clicking a block's time jumps the LOCAL video there (instead of opening YouTube) ---------- */
  document.getElementById("drk-vid-css")?.remove();
  const css = document.createElement("style"); css.id = "drk-vid-css";
  css.textContent = `.yt-transcript__transcript-block{transition:background .35s,box-shadow .35s;border-radius:8px}
.yt-transcript__transcript-block.drk-now{background:rgba(125,211,252,.10)!important;box-shadow:inset 3px 0 0 #7dd3fc}
.yt-transcript__transcript-block.drk-now span{color:#e0f2fe}
.yt-transcript__transcript-block.drk-now a.external-link{color:#7dd3fc!important}
.yt-transcript__transcript-block,.yt-transcript__transcript-block span{-webkit-user-select:text!important;user-select:text!important}.yt-transcript__transcript-block span{cursor:text}`;
  document.head.appendChild(css);
  const parseTs = (s) => { const p = String(s || "").trim().split(":").map(Number); if (p.some(isNaN)) return NaN; return p.reduce((a, x) => a * 60 + x, 0); };
  let vidCache = null, lastScan = 0;
  const liveVideo = () => {
    if (vidCache && vidCache.isConnected && vidCache.videoWidth > 0) return vidCache;
    if (Date.now() - lastScan < 2000) return null;
    lastScan = Date.now(); vidCache = findVideo(); return vidCache;
  };
  const sync = () => {
    const leaves = app.workspace.getLeavesOfType("transcript-view"); if (!leaves.length) return;
    leaves.forEach((l) => {
      const root = l.view && l.view.containerEl; if (!root) return;
      if (!root.__drkSeek) {
        root.__drkSeek = true;
        root.addEventListener("click", (e) => {
          const a = e.target.closest && e.target.closest(".yt-transcript__transcript-block a.external-link"); if (!a) return;
          const v = liveVideo() || findVideo(); const s = parseTs(a.textContent); if (!v || isNaN(s)) return;
          e.preventDefault(); e.stopPropagation(); v.currentTime = s; if (v.paused) v.play().catch(() => {});
        }, true);
        /* select part of a block → copies ONLY the selection (plain click still copies the whole block).
           Ctrl+select (or Ctrl+click) → drops it straight into the note as a quote with its timestamp */
        root.addEventListener("click", async (e) => {
          const blk = e.target.closest && e.target.closest(".yt-transcript__transcript-block"); if (!blk) return;
          if (e.target.closest("a")) return;
          /* selected words only — drop the timestamps of other blocks the selection runs through (e.g. "13:58") */
          let sel = "";
          try {
            const s = window.getSelection();
            if (s && s.rangeCount && !s.isCollapsed) {
              const parts = [];
              for (let i = 0; i < s.rangeCount; i++) {
                const frag = s.getRangeAt(i).cloneContents();
                frag.querySelectorAll("a").forEach((x) => x.remove());   /* the timestamps are links */
                parts.push(frag.textContent);
              }
              sel = parts.join(" ");
            }
          } catch (x) { sel = window.getSelection ? String(window.getSelection()) : ""; }
          sel = sel.replace(/\s+/g, " ").trim();
          const toNote = e.ctrlKey || e.metaKey;
          e.preventDefault(); e.stopPropagation();
          const text = sel || (blk.querySelector("span") ? blk.querySelector("span").textContent.trim() : "");
          if (!text) return;
          /* always in your note format: "- 00:21 text" (time is a clickable link to that moment of the video) */
          const ts = blk.querySelector("a") ? blk.querySelector("a").textContent.trim() : "";
          const vv = liveVideo() || findVideo(); const vf = vv && videoFileFor(vv); const sec = parseTs(ts);
          const link = vf && !isNaN(sec) ? `[[${vf.path}#t=${sec}|${ts}]]` : ts;
          /* already have a timestamp (or screenshot) inside this block's time range in the note?
             → don't add a second one, just the words */
          const note = targetNote(vf);
          let nb = blk.nextElementSibling; while (nb && !(nb.classList && nb.classList.contains("yt-transcript__transcript-block"))) nb = nb.nextElementSibling;
          const end = nb && nb.querySelector("a") ? parseTs(nb.querySelector("a").textContent) : Infinity;
          const toSec = (s) => { s = String(s); return s.includes(":") ? s.split(":").reduce((a, x) => a * 60 + parseFloat(x), 0) : parseFloat(s); };
          let has = false;
          if (note && !isNaN(sec)) {
            let body = ""; app.workspace.iterateAllLeaves((l) => { if (!body && l.view && l.view.file === note && l.view.editor) body = l.view.editor.getValue(); });
            if (!body) body = await app.vault.cachedRead(note);
            has = [...body.matchAll(/#t=([\d.:]+)\|/g)].map((m) => toSec(m[1])).some((s) => s >= sec - 20 && s < end + 5);
          }
          const line = has ? text : `- ${link} ${text}`;
          if (toNote) {
            if (!note) return N("📝 Open the lecture note first");
            await append(note, line);
            N(`📝 ${has ? "text" : ts} → ${note.basename}`);
          } else {
            try { await navigator.clipboard.writeText(line); N(`📋 ${ts} “` + (text.length > 50 ? text.slice(0, 50) + "…" : text) + "” — paste with Ctrl+V"); } catch (err) { N("Copy failed"); }
          }
          try { window.getSelection().removeAllRanges(); } catch (x) {}
        }, true);
      }
      const v = liveVideo(); if (!v) return;
      const t = v.currentTime;
      const blocks = root.querySelectorAll(".yt-transcript__transcript-block"); let cur = null;
      /* blocks are draggable by default → mouse-drag moves the block instead of selecting text; turn that off */
      blocks.forEach((b) => { if (b.draggable) b.draggable = false; });
      for (const b of blocks) { const s = parseTs(b.querySelector("a") && b.querySelector("a").textContent); if (!isNaN(s) && s <= t + 0.25) cur = b; else if (!isNaN(s)) break; }
      blocks.forEach((b) => { if (b !== cur && b.classList.contains("drk-now")) b.classList.remove("drk-now"); });
      if (cur && !cur.classList.contains("drk-now")) { cur.classList.add("drk-now"); if (!root.matches(":hover")) cur.scrollIntoView({ block: "center", behavior: "smooth" }); }
    });
  };
  /* ---------- subtitle size (Media Extended / vidstack captions use --cue-font-size, % of video height) ---------- */
  const SIZES = [["XS", 2.4], ["S", 3], ["M", 3.6], ["L", 4.5], ["XL", 5.5]];
  const capSize = () => { try { return parseFloat(localStorage.getItem("drk-cap-size")) || 3; } catch (e) { return 3; } };
  let capEls = [], capScan = 0;
  const applyCap = (force) => {
    if (force || Date.now() - capScan > 2000) {
      capScan = Date.now(); capEls = [];
      const walk = (root) => { if (!root) return; root.querySelectorAll('[class*="_captions_"], .vds-captions, media-captions').forEach((e) => capEls.push(e)); root.querySelectorAll("*").forEach((el) => { if (el.shadowRoot) walk(el.shadowRoot); }); };
      app.workspace.iterateAllLeaves((l) => { const c = l.view && l.view.containerEl; if (c && isMediaLeaf(l) && l.view.__drkVidBtns) walk(c); });
    }
    const s = capSize();
    capEls.forEach((e) => e.style.setProperty("--cue-font-size", `calc(var(--overlay-height) / 100 * ${s})`));
  };
  function sizeMenu(evt) {
    const ob = window.__drkObs; if (!ob || !ob.Menu) return;
    const m = new ob.Menu(); const cur = capSize();
    SIZES.forEach(([k, val]) => m.addItem((it) => it.setTitle(`${val === cur ? "● " : "   "}Subtitles ${k}`).onClick(() => { try { localStorage.setItem("drk-cap-size", String(val)); } catch (e) {} applyCap(true); N("🔠 Subtitles " + k); })));
    m.showAtMouseEvent(evt);
  }

  /* ---------- ⏪10 / 10⏩ inside the player's bottom bar, right after Play ---------- */
  const deepAll = (root, sel, out = []) => { if (!root) return out; root.querySelectorAll(sel).forEach((e) => out.push(e)); root.querySelectorAll("*").forEach((el) => { if (el.shadowRoot) deepAll(el.shadowRoot, sel, out); }); return out; };
  const seekSvg = (fwd) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="${fwd ? "transform:scaleX(-1)" : ""}"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:8.5px;font-weight:700;padding-top:1px;pointer-events:none">10</span>`;
  let seekScan = 0;
  const injectSeek = () => {
    if (Date.now() - seekScan < 1500) return; seekScan = Date.now();
    app.workspace.iterateAllLeaves((l) => {
      const v = l.view; if (!v || !v.__drkVidBtns || !v.containerEl) return;
      const root = v.containerEl;
      const vis = (b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const plays = deepAll(root, "button").filter((b) => b.hasAttribute("data-paused") || b.hasAttribute("data-playing") || /^(play|pause)\b/i.test(b.getAttribute("aria-label") || ""));
      const play = plays.find(vis) || plays[0];
      if (play && play.nextElementSibling && play.nextElementSibling.classList.contains("drk-seek")) return;
      if (!play) return;
      const mk = (fwd) => {
        const b = document.createElement("button");
        b.className = play.className + " drk-seek"; b.type = "button";
        b.setAttribute("aria-label", fwd ? "Forward 10s" : "Back 10s"); b.title = fwd ? "10s ⏩" : "⏪ 10s";
        b.style.position = "relative"; b.innerHTML = seekSvg(fwd);
        b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); const vid = deepAll(root, "video")[0]; if (!vid) return; vid.currentTime = Math.max(0, Math.min((vid.duration || 1e9) - 0.1, vid.currentTime + (fwd ? 10 : -10))); }, true);
        return b;
      };
      play.after(mk(false), mk(true));
    });
  };

  if (window.__drkVidSync) clearInterval(window.__drkVidSync);
  window.__drkVidSync = setInterval(() => {
    if (document.hidden) return;
    /* nothing to do unless a video is open → zero cost while you write notes / journal */
    let any = false; app.workspace.iterateAllLeaves((l) => { if (!any && isMediaLeaf(l)) any = true; });
    if (!any) return;
    try { sync(); } catch (e) {} try { applyCap(false); } catch (e) {} try { injectSeek(); } catch (e) {}
  }, 400);

  /* one-click buttons on the video's own toolbar (next to Media Extended's icons) */
  const addButtons = () => {
    app.workspace.iterateAllLeaves((l) => {
      const v = l.view; if (!v || !v.containerEl || v.__drkVidBtns || typeof v.addAction !== "function" || !isMediaLeaf(l)) return;
      if (!deepVideos(v.containerEl, []).length) return;
      v.__drkVidBtns = true;
      setTimeout(async () => {
        try {
          const vid = deepVideos(v.containerEl, [])[0]; const vf = vid && videoFileFor(vid); if (!vf) return;
          let url = ""; try { url = localStorage.getItem("drk-yt-" + vf.path) || ""; } catch (e) {}
          const yt = app.plugins.plugins.ytranscript;
          const open = app.workspace.getLeavesOfType("transcript-view").length > 0;   /* any transcript tab already → never open a second one */
          if (url && yt && yt.openView && !open) await yt.openView(url);
        } catch (e) {}
      }, 1500);
      const mine = [
        v.addAction("type", "🔠 Subtitle size", (e) => sizeMenu(e)),
        v.addAction("captions", "💬 Load subtitles + transcript (from YouTube)", () => subtitles()),
        v.addAction("timer", "⏱ Timestamp → note", () => capture(false)),
        v.addAction("image-plus", "📷 Screenshot + timestamp → note", () => capture(true)),
        v.addAction("camera", "📷 Screenshot only → note (no timestamp)", () => capture(true, true))
      ];
      mine.forEach((el) => el && el.addClass && el.addClass("drk-va"));
      /* hide Media Extended's own header buttons (+ · camera · # · star) — ours replace them; keep "More options" */
      const hideOld = () => (v.containerEl.querySelectorAll(".view-header .view-action") || []).forEach((b) => {
        if (b.classList.contains("drk-va")) return;
        const lab = (b.getAttribute("aria-label") || "").toLowerCase();
        if (/more|περισσ|options|επιλογ/.test(lab)) return;
        b.style.display = "none";
      });
      hideOld(); setTimeout(hideOld, 1500);
    });
  };
  app.workspace.onLayoutReady(addButtons);
  app.workspace.on("layout-change", () => setTimeout(addButtons, 800));
  app.workspace.on("active-leaf-change", () => setTimeout(addButtons, 800));
  setTimeout(addButtons, 3000);
})();
