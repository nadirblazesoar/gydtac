// free signals: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Frontmatter schema check
   ```dataviewjs
   await dv.view("11 - Claude/Apps/Schema/schema-check", { type: "x-space" })
   ```
   One schema per note type. Shows every note whose frontmatter is missing a field or has a wrong value. Read-only. */
const T = (input && input.type) || "x-space";
const host = dv.container; host.empty();
const isStr = v => typeof v === "string";
const nonEmpty = v => v != null && String(v).trim() !== "";
const SCHEMAS = {
  "x-space": {
    folder: "01 - Study Notes/03 - X Spaces",
    fields: {
      series:  [v => ["ICT X Space", "Trader Round Up"].includes(v), "ICT X Space / Trader Round Up"],
      n:       [v => Number.isInteger(v) && v > 0, "whole number"],
      date:    [v => v && /^\d{4}-\d{2}-\d{2}/.test(String(v.toISODate ? v.toISODate() : v)), "YYYY-MM-DD"],
      title:   [v => isStr(v) && v.trim() && !/\[\[|\]\]/.test(v), "plain text"],
      ict:     [v => typeof v === "boolean", "true / false"],
      length:  [v => v === "" || v == null || /^\d{1,2}:\d{2}(:\d{2})?$/.test(String(v)), "h:mm:ss or empty"],
      guests:  [v => v == null || (isStr(v) && !/\[\[|\]\]/.test(v) && !/^[^\p{L}\p{N}]+$/u.test(v.trim())) || v === "", "names, comma separated"],
      link:    [v => v === "" || v == null || /^https?:\/\//.test(String(v)), "http link"],
      transcript: [v => !nonEmpty(v) || !!app.vault.getAbstractFileByPath(String(v)), "existing .txt path"],
      speaker_labels: [v => typeof v === "boolean", "true / false"],
      sauce:   [v => typeof v === "boolean", "true / false"],
    },
    required: ["series", "n", "date", "title", "ict", "sauce"],
  },
};
const S = SCHEMAS[T];
if (!S) { dv.paragraph(`No schema for type "${T}".`); return; }

const files = app.vault.getMarkdownFiles().filter(f => f.path.startsWith(S.folder + "/"));
const rows = []; const perField = {}; let checked = 0;
for (const f of files) {
  const fm = (app.metadataCache.getFileCache(f) || {}).frontmatter;
  if (!fm || fm.type !== T) continue;
  checked++;
  const dvp = dv.page(f.path) || {};
  const errs = [];
  for (const k of S.required) if (!(k in fm) || (fm[k] === "" || fm[k] == null)) errs.push([k, "missing"]);
  for (const [k, [ok, hint]] of Object.entries(S.fields)) {
    if (!(k in fm) || errs.some(e => e[0] === k)) continue;
    const v = k === "date" ? (dvp.date ?? fm.date) : fm[k];
    let good = false; try { good = ok(v); } catch (e) {}
    if (!good) errs.push([k, `“${String(fm[k]).slice(0, 40)}” → ${hint}`]);
  }
  if (errs.length) { rows.push({ f, errs }); for (const [k] of errs) perField[k] = (perField[k] || 0) + 1; }
}

if (!document.getElementById("drk-tc-font")) { const l = document.createElement("link"); l.id = "drk-tc-font"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=swap"; document.head.appendChild(l); }
document.getElementById("drk-sc-css")?.remove();
const css = document.createElement("style"); css.id = "drk-sc-css";
css.textContent = `
.sc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:6px 0 22px;font:14px/1.5 Inter,"Segoe UI",system-ui,sans-serif;color:#f2f2f5}
.sc *{box-sizing:border-box;min-width:0}
.sc .bx{border-radius:26px;background:#0f0f11;border:1px solid rgba(255,255,255,.06);padding:16px 18px}
.sc h4{margin:0 0 6px;font-size:12px;font-weight:600;color:rgba(255,255,255,.55)}
.sc .n{font-size:44px;font-weight:700;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums}
.sc .g{color:#30d158;text-shadow:0 0 18px rgba(48,209,88,.4)} .sc .o{color:#ff9f0a;text-shadow:0 0 18px rgba(255,159,10,.4)}
.sc .wide{grid-column:1/-1}
.sc .bar{display:flex;align-items:center;gap:10px;margin:5px 0;font-size:13px}
.sc .bar span:first-child{width:120px;color:rgba(255,255,255,.7)}
.sc .bar i{height:8px;border-radius:99px;background:#ff9f0a;box-shadow:0 0 10px rgba(255,159,10,.45)}
.sc .row{display:flex;gap:12px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
.sc .row:hover .t{color:#ff9f0a}
.sc .t{width:150px;flex:none;font-weight:600}
.sc .e{display:flex;gap:6px;flex-wrap:wrap}
.sc .chip{font-size:12px;padding:3px 9px;border-radius:999px;background:rgba(255,159,10,.14);color:#ffc46b}
`;
document.head.appendChild(css);
const el = (t, c, x, p) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p && p.appendChild(e); return e; };
const R = el("div", "sc", null, host);
const a = el("div", "bx", null, R); el("h4", null, `🧬 Schema · ${T}`, a); el("div", "n", String(checked), a);
const b = el("div", "bx", null, R); el("h4", null, "✅ Clean", b); el("div", "n g", String(checked - rows.length), b);
const c = el("div", "bx", null, R); el("h4", null, "⚠️ Need a fix", c); el("div", "n o", String(rows.length), c);
const d = el("div", "bx", null, R); el("h4", null, "Fields checked", d); el("div", "n", String(Object.keys(S.fields).length + 1), d);
const top = Math.max(1, ...Object.values(perField));
if (rows.length) {
  const w = el("div", "bx wide", null, R); el("h4", null, "Problems by field", w);
  for (const [k, n] of Object.entries(perField).sort((x, y) => y[1] - x[1])) { const r = el("div", "bar", null, w); el("span", null, k, r); el("i", null, null, r).style.width = (8 + 60 * n / top) + "%"; el("span", null, String(n), r); }
  const L = el("div", "bx wide", null, R); el("h4", null, "Notes to fix", L);
  rows.sort((x, y) => x.f.basename.localeCompare(y.f.basename, undefined, { numeric: true }));
  for (const { f, errs } of rows) { const r = el("div", "row", null, L); el("div", "t", f.basename, r); const e = el("div", "e", null, r); for (const [k, m] of errs) el("span", "chip", `${k}: ${m}`, e); r.onclick = () => app.workspace.openLinkText(f.path, "", false); }
}
