<%*
// ---------- ICT Video Note (Dr.krem) ----------
const src = await tp.system.suggester(["📁 Video από το vault (mp4)", "▶️ YouTube link"], ["local", "yt"], false, "Από πού είναι το βίντεο;");
if (!src) return;

let embed = "", link = "", title = "";
if (src === "local") {
  const vids = app.vault.getFiles().filter(f => /\.(mp4|mkv|webm|mov|m4v|mp3|m4a)$/i.test(f.extension ? "." + f.extension : f.path))
    .sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
  const f = await tp.system.suggester(vids.map(v => v.path.replace(/^05 - ICT Videos\//, "")), vids, false, "Διάλεξε βίντεο (γράψε για αναζήτηση)");
  if (!f) return;
  title = f.basename.replace(/\s*-\s*The Inner Circle Trader.*$/i, "").replace(/[_]+/g, " ").trim();
  link = f.path;
  embed = `![[${f.path}]]`;
} else {
  link = (await tp.system.prompt("YouTube link") || "").trim();
  if (!link) return;
  title = (await tp.system.prompt("Τίτλος βίντεο") || "ICT Video").trim();
  embed = `![](${link})`;
}

const series = await tp.system.suggester(
  ["2016 Mentorship", "2017 Mentorship", "2018 Mentorship", "Charter Series", "2022 Mentorship", "2023 Mentorship", "2024 Mentorship", "2025 Mentorship", "2026 Lectures", "Market Review", "Twitter / X Space", "Core Content", "Άλλο"],
  ["2016 Mentorship", "2017 Mentorship", "2018 Mentorship", "Charter Series", "2022 Mentorship", "2023 Mentorship", "2024 Mentorship", "2025 Mentorship", "2026 Lectures", "Market Review", "Twitter / X Space", "Core Content", "Other"],
  false, "Σειρά / Mentorship");

const ALL = ["FVG", "Order Block", "Breaker", "Mitigation Block", "Liquidity", "Liquidity Void", "SMT", "Displacement", "MSS", "OTE", "Premium / Discount", "Kill Zones", "Silver Bullet", "Power of 3 / AMD", "Daily Bias", "Weekly Profiles", "Daily Profiles", "IPDA", "Market Maker Model", "Judas Swing", "Turtle Soup", "Inversion FVG", "BPR", "Opening Range", "NWOG / NDOG", "Macros", "Risk Management", "Psychology"];
const picked = [];
while (true) {
  const opts = ["✓ Done", ...ALL.filter(c => !picked.includes(c))];
  const c = await tp.system.suggester(opts.map(o => o === "✓ Done" ? `✓ Done (${picked.length})` : o), opts, false, "Concepts (πολλαπλή επιλογή)");
  if (!c || c === "✓ Done") break;
  picked.push(c);
}

const safe = title.replace(/[\\/:*?"<>|#^\[\]]/g, "").slice(0, 120) || "ICT Video";
const folder = "05 - ICT Videos/Video Notes";
if (!app.vault.getAbstractFileByPath(folder)) await app.vault.createFolder(folder);
let target = `${folder}/${safe}`;
if (app.vault.getAbstractFileByPath(target + ".md")) target += " " + tp.date.now("YYYY-MM-DD HHmm");
await tp.file.move(target);

const content = `---
type: ict-video
title: "${title.replace(/"/g, "'")}"
source: "${link}"
series: ${series || "Other"}
concepts: [${picked.map(p => `"${p}"`).join(", ")}]
watched: ${tp.date.now("YYYY-MM-DD")}
status: watching
rating:
---

# ${title}

${embed}

> [!tip] Πώς κρατάς timestamps
> Πάτα **play**, βάλε τον κέρσορα κάτω στα Timestamps και τρέξε **Ctrl+P → "Media Extended: Take timestamp"** (ή το hotkey σου). Μπαίνει link που σε πάει ακριβώς σε εκείνο το σημείο.

## ⏱️ Timestamps
- 

## 🧠 Key Concepts
- 

## 🎯 Πώς το εφαρμόζω στο NQ / ES
- 

## ❓ Ερωτήσεις / Να το ξαναδώ
- 
`;
// write body directly (avoids losing it when the note is moved)
const tf = tp.config.target_file;
setTimeout(async () => {
  const f = app.vault.getAbstractFileByPath(tf.path) || tf;
  await app.vault.modify(f, content);
}, 400);
%>
