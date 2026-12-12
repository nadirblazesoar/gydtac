// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Paste → Photos
   When you paste (Ctrl+V) or drop an image into a journal note, the file is saved in that
   note's Photos folder instead of the vault root.
   Rule for notes inside 08 - Journal/<year>/<MM - Month>/Week N (...)/...:
     1) <note's own folder>/Photos   if that folder already exists
     2) <Week folder>/Photos         otherwise (created if missing)   ← the usual case
   Notes anywhere else in the vault keep Obsidian's normal behaviour.
   The ![[image]] link is still written where your cursor is (Obsidian does that part). */
(() => {
  const V = app.vault;
  if (V.__drkPhotosOrig) V.getAvailablePathForAttachments = V.__drkPhotosOrig; // safe on reload
  const orig = V.getAvailablePathForAttachments;
  if (typeof orig !== "function") { console.warn("Dr.krem Photos: Obsidian API not found, nothing changed"); return; }
  V.__drkPhotosOrig = orig;

  const WEEK = /^(08 - Journal\/\d{4}\/[^/]+\/Week [^/]+)(\/|$)/;
  const folderChild = (folder, name) =>
    folder && folder.children && folder.children.find((c) => c.children && c.name.toLowerCase() === name.toLowerCase());

  async function photosIn(parentPath) {
    const hit = folderChild(V.getAbstractFileByPath(parentPath), "Photos");
    if (hit) return hit.path;
    const p = parentPath + "/Photos";
    try { await V.createFolder(p); } catch (e) { if (!(await V.adapter.exists(p))) throw e; }
    return p;
  }
  function freePath(dir, name, ext) {
    if (typeof V.getAvailablePath === "function") return V.getAvailablePath(dir + "/" + name, ext);
    let i = 0, p;
    do { p = dir + "/" + name + (i ? " " + i : "") + "." + ext; i++; } while (V.getAbstractFileByPath(p));
    return p;
  }

  V.getAvailablePathForAttachments = async function (name, ext, file, ...rest) {
    try {
      const fp = typeof file === "string" ? file : file && file.path;
      const m = fp ? WEEK.exec(fp) : null;
      if (m) {
        const note = typeof file === "string" ? V.getAbstractFileByPath(file) : file;
        const own = folderChild(note && note.parent, "Photos");
        const dir = own ? own.path : await photosIn(m[1]);
        return freePath(dir, name, ext);
      }
    } catch (e) { console.error("Dr.krem Photos:", e); }
    return orig.call(this, name, ext, file, ...rest);
  };
  window.DrkPhotos = { active: true };
})();
