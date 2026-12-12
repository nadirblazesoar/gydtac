#!/usr/bin/env python3
"""Dr.krem vault health check (read-only on notes).
Writes ONE new report: 11 - Claude/Notes/Health Check/Health Check YYYY-MM-DD.md (never overwrites; adds (2), (3)...)
and keeps its own state in 11 - Claude/Apps/Health/health-state.json.
Usage: python3 health_check.py <vault path>
Prints a JSON summary on the last line."""
import os, re, sys, json, glob, subprocess, datetime, collections

V = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
os.chdir(V)
NOW = datetime.datetime.now(datetime.timezone.utc)
try:
    from zoneinfo import ZoneInfo
    ET = NOW.astimezone(ZoneInfo("America/New_York"))
except Exception:
    ET = NOW - datetime.timedelta(hours=5)
RED, YEL, OK = [], [], []
STATE_P = "11 - Claude/Apps/Health/health-state.json"
state = json.load(open(STATE_P, encoding="utf-8")) if os.path.exists(STATE_P) else {}
SKIP_DIRS = ("99 - Archive", ".obsidian", ".trash", "_Source (saved forum pages)", "Transcripts", "_Transcripts", "_zips", "node_modules", ".git")

def rd(p):
    with open(p, encoding="utf-8", errors="replace") as f: return f.read()

# ---------- file inventory
md, allfiles = [], []
for root, dirs, files in os.walk("."):
    dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".")]
    for f in files:
        p = os.path.join(root, f)[2:]
        allfiles.append(p)
        if f.endswith(".md"): md.append(p)
# names for link resolution (include archive so links into it count as valid)
names, paths = set(), set()
for root, dirs, files in os.walk("."):
    dirs[:] = [d for d in dirs if d not in (".obsidian", ".git", "node_modules")]
    for f in files:
        p = os.path.join(root, f)[2:]
        paths.add(p.lower()); paths.add(re.sub(r"\.md$", "", p).lower())
        names.add(f.lower()); names.add(re.sub(r"\.md$", "", f).lower())

# ---------- 1. JS syntax (tool files + every dataviewjs block)
jobs = []
for base in ["11 - Claude/Apps", "09 - Books/_scripts", "03 - Models"]:
    for p in glob.glob(base + "/**/*.js", recursive=True):
        if "/backup" in p.lower() or "node_modules" in p: continue
        jobs.append({"name": p, "code": rd(p)})
FENCE = re.compile(r"```dataviewjs\n(.*?)```", re.S)
for p in md:
    if p.startswith("10 - Templates"): continue
    t = rd(p)
    if "```dataviewjs" not in t: continue
    for i, m in enumerate(FENCE.finditer(t)):
        code = m.group(1)
        if "<%" in code: continue  # templater placeholder
        jobs.append({"name": f"{p} (block {i+1})", "code": code})
node_js = r"""
const jobs = JSON.parse(require("fs").readFileSync(0, "utf8"));
const AF = Object.getPrototypeOf(async function(){}).constructor; const bad = [];
for (const j of jobs) { try { new AF("dv","input", j.code); } catch (e) { bad.push([j.name, String(e.message)]); } }
console.log(JSON.stringify(bad));
"""
try:
    r = subprocess.run(["node", "-e", node_js], input=json.dumps(jobs), capture_output=True, text=True, timeout=120)
    bad = json.loads(r.stdout.strip().splitlines()[-1])
    for n, e in bad: RED.append(f"JS syntax error · `{n}` · {e}")
    OK.append(f"JS syntax: {len(jobs)} scripts/blocks checked, {len(bad)} errors")
except Exception as e:
    YEL.append(f"JS syntax check could not run (node missing?): {e}")

# ---------- 2. dv.view targets + startup loaders
dvv = collections.Counter()
for p in md:
    if p.startswith("10 - Templates"): continue
    for m in re.findall(r'dv\.view\(\s*"([^"<]+)"', rd(p)): dvv[m] += 1
missing = [m for m in dvv if not os.path.exists(m + ".js") and not os.path.exists(m)]
for m in missing: RED.append(f"dv.view target missing: `{m}.js` (used in {dvv[m]} notes)")
st = "11 - Claude/Apps/Journal/Outlook/Startup - Drkrem Journal Commands.md"
loaders = re.findall(r'"(11 - Claude/Apps/[^"]+\.js)"', rd(st)) if os.path.exists(st) else []
if not os.path.exists(st): RED.append(f"Templater startup note missing: `{st}`")
for l in loaders:
    if not os.path.exists(l): RED.append(f"Startup loads a missing file: `{l}`")
KEY = ["Home.md", "08 - Journal/00 - Dashboards/Trading Journal Analytics.md", "02 - ICT Concepts/00 - Hubs/00 - Hubs Index.md",
       "01 - Study Notes/00 - Study Notes Index.md", "01 - Study Notes/03 - X Spaces/00 - X Spaces Library.md",
       "04 - ICT Forum/00 - ICT Forum Index.md", "05 - ICT Videos/00 - ICT Videos Library.md",
       "11 - Claude/Video Notes/00 - Claude Video Notes.md", "02 - ICT Concepts/00 - ICT Concepts Index.md",
       "11 - Claude/Apps/ICT Videos/ICT Video Transcription.md"]
for k in KEY:
    if not os.path.exists(k): RED.append(f"Dashboard missing: `{k}`")
OK.append(f"dv.view tools: {len(dvv)} used, {len(missing)} missing · startup loads {len(loaders)} scripts")

# ---------- 3. JSON configs
for p in ["11 - Claude/Apps/Hubs/trade-concepts.json", "11 - Claude/Apps/ICT Videos/video-durations.json",
          "11 - Claude/Apps/Journal/Outlook/earnings.json", "11 - Claude/Apps/Calendar/calendar-config.json"] + glob.glob(".obsidian/*.json"):
    if not os.path.exists(p): continue
    try: json.loads(rd(p))
    except Exception as e: RED.append(f"Broken JSON: `{p}` · {e}")

# ---------- 4. broken links
LINK = re.compile(r"(?<!!)\[\[([^\]|#^]+)[^\]]*\]\]|!\[\[([^\]|#^]+)[^\]]*\]\]")
CODE = re.compile(r"```.*?```|`[^`\n]*`", re.S)
broken = collections.defaultdict(set)
for p in md:
    if p.startswith("10 - Templates"): continue
    t = CODE.sub("", rd(p))
    for a, b in LINK.findall(t):
        tgt = (a or b).strip()
        if not tgt or "<%" in tgt or "${" in tgt: continue
        lo = tgt.lower()
        if "/" in lo:
            if lo in paths or lo + ".md" in paths or any(x.endswith("/" + lo) or x.endswith("/" + lo + ".md") for x in ()): continue
            if os.path.basename(lo) in names: continue
        elif lo in names or lo + ".md" in names: continue
        broken[p].add(tgt)
nb = sum(len(v) for v in broken.values())
prev = {k: set(v) for k, v in state.get("broken", {}).items()}
new_broken = {p: sorted(s - prev.get(p, set())) for p, s in broken.items() if s - prev.get(p, set())} if prev else {}
keyset = set(KEY) | {p for p in md if p.startswith("02 - ICT Concepts/00 - Hubs/")}
for p, s in new_broken.items():
    (RED if p in keyset else YEL).append(f"New broken link(s) in `{p}`: " + ", ".join(f"[[{x}]]" for x in s[:6]) + (" …" if len(s) > 6 else ""))
OK.append(f"Links: {nb} unresolved links in {len(broken)} notes (baseline{' set this run' if not prev else f' last run {sum(len(v) for v in prev.values())}'})")

# ---------- 5. schema (x-space, trade)
xs = [p for p in md if p.startswith("01 - Study Notes/03 - X Spaces/0") and re.search(r"/(ICT Space|TRU) \d+", p)]
def fm(t):
    m = re.match(r"---\n(.*?)\n---", t, re.S); return m.group(1) if m else ""
bad_x, nosauce = [], 0
for p in xs:
    f = fm(rd(p))
    miss = [k for k in ["series", "n", "date", "title", "ict", "sauce"] if not re.search(rf"^{k}:", f, re.M)]
    if miss: bad_x.append(f"{os.path.basename(p)} ({', '.join(miss)})")
    if not re.search(r"^sauce: true", f, re.M): nosauce += 1
if bad_x: YEL.append(f"X Spaces schema: {len(bad_x)} notes missing fields · " + "; ".join(bad_x[:5]))
if nosauce: YEL.append(f"X Spaces: {nosauce} episode notes without `sauce: true`")
trades = []
for p in md:
    if not (p.startswith("08 - Journal/") or p.startswith("03 - Models/")): continue
    t = rd(p)
    if re.search(r"^type: trade\s*$", fm(t), re.M): trades.append((p, fm(t)))
bad_t = [os.path.basename(p) for p, f in trades if [k for k in ["Date", "Outcome", "PnL"] if not re.search(rf"^{k}:", f, re.M)]]
if bad_t: YEL.append(f"Trade notes missing Date/Outcome/PnL: {len(bad_t)} · " + ", ".join(bad_t[:5]))
OK.append(f"Schema: {len(xs)} X Spaces/TRU notes ({len(xs)-nosauce} with sauce) · {len(trades)} trade notes")

# ---------- 6. indexes / hubs
cdir = "02 - ICT Concepts"
concepts = {os.path.basename(p)[:-3] for p in glob.glob(cdir + "/*/*.md") if not os.path.basename(os.path.dirname(p)).startswith("00")}
idx = rd(cdir + "/00 - ICT Concepts Index.md") if os.path.exists(cdir + "/00 - ICT Concepts Index.md") else ""
il = set(re.findall(r"\[\[([^\]|#]+)", idx))
notin = sorted(concepts - il)
if notin: YEL.append(f"ICT Concepts Index is missing {len(notin)} concept(s): " + ", ".join(notin[:8]))
hubs = glob.glob(cdir + "/00 - Hubs/Hub — *.md")
hubc = set()
for h in hubs: hubc |= set(re.findall(r'"\[\[([^\]|]+)\]\]"', rd(h)))
nohub = sorted(concepts - hubc); deadhub = sorted(hubc - concepts)
if nohub: YEL.append(f"{len(nohub)} concept(s) in no hub: " + ", ".join(nohub[:8]))
if deadhub: RED.append(f"Hub lists concept(s) that don't exist: " + ", ".join(deadhub[:8]))
hidx = rd(cdir + "/00 - Hubs/00 - Hubs Index.md") if os.path.exists(cdir + "/00 - Hubs/00 - Hubs Index.md") else ""
for h in hubs:
    n = os.path.basename(h)[:-3]
    if f"[[{n}]]" not in hidx: YEL.append(f"Hubs Index doesn't link `{n}`")
drm = 0
for p in glob.glob(cdir + "/**/*.md", recursive=True):
    t = rd(p); a, b = t.count("%% daily-reviews:start"), t.count("%% daily-reviews:end")
    if a != b or a > 1: RED.append(f"Daily-reviews markers broken in `{p}` (start {a} / end {b})")
    drm += a
OK.append(f"Concepts: {len(concepts)} notes · {len(hubs)} hubs · {len(concepts)-len(nohub)} in a hub · {drm} with Daily Reviews")

# ---------- 7. videos / transcription
SRC, OUT = "05 - ICT Videos/", "11 - Claude/Video Notes/_Transcripts/"
EXT = (".mp4", ".mkv", ".webm", ".mov", ".m4v", ".mp3", ".m4a")
vids = [os.path.join(r, f)[len(SRC):] for r, d, fs in os.walk(SRC) for f in fs if f.lower().endswith(EXT)]
tr = [os.path.join(r, f) for r, d, fs in os.walk(OUT) for f in fs if f.endswith(".txt")]
done = sum(1 for v in vids if os.path.exists(OUT + v.rsplit(".", 1)[0] + ".txt"))
last = max((os.path.getmtime(p) for p in tr), default=0)
age_h = (NOW.timestamp() - last) / 3600 if last else None
lock = "11 - Claude/Apps/ICT Videos/Transcribe/.transcribe.lock"
pct = round(100 * done / max(1, len(vids)))
prev_done = state.get("transcribed")
tline = f"Transcription: {done}/{len(vids)} videos ({pct}%)" + (f" · +{done - prev_done} since last check" if prev_done is not None else "") + (f" · last transcript {age_h:.0f}h ago" if age_h is not None else "")
if done < len(vids) and prev_done is not None and done == prev_done:
    YEL.append(tline + " · ⚠️ no progress since last check (is the black window still running?)")
else: OK.append(tline)
notes = [p for p in md if p.startswith("11 - Claude/Video Notes/") and "type: claude-video-note" in rd(p)[:600]]
OK.append(f"Claude video notes: {len(notes)}")
try:
    dur = json.loads(rd("11 - Claude/Apps/ICT Videos/video-durations.json"))
    keys = set(dur.keys()) if isinstance(dur, dict) else set()
    nodur = [v for v in vids if v not in keys and SRC + v not in keys and os.path.basename(v) not in keys]
    if keys and len(nodur) > 0: YEL.append(f"{len(nodur)} video(s) have no duration in video-durations.json (ICT Videos Library shows no length)")
except Exception: pass

# ---------- 8. journal: this week's folder
mon = (ET - datetime.timedelta(days=ET.weekday())).date()
yr = f"08 - Journal/{mon.year}"
wk = [d for d in glob.glob(f"{yr}/*/Week *") if mon.strftime("%-d") in os.path.basename(d) and mon.strftime("%m") in os.path.basename(os.path.dirname(d))[:2]]
OK.append(f"Journal: {len(trades)} trades · this week's folder ({mon:%b %-d}) " + ("exists" if wk else "not created yet (normal if you haven't opened the week)"))

# ---------- report
status = "🔴" if RED else ("🟡" if YEL else "🟢")
outdir = "11 - Claude/Notes/Health Check"; os.makedirs(outdir, exist_ok=True)
base = f"{outdir}/Health Check {ET:%Y-%m-%d}"; rp = base + ".md"; i = 2
while os.path.exists(rp): rp = f"{base} ({i}).md"; i += 1
L = ["---", "type: health-check", "author: claude", f"date: {ET:%Y-%m-%d}", f"status: \"{status}\"", f"red: {len(RED)}", f"yellow: {len(YEL)}", "tags: [claude/health-check]", "---",
     f"# {status} Vault health check · {ET:%a %d %b %Y, %H:%M} ET", "",
     "> Automatic check every 3 days. 🔴 = something will not work · 🟡 = worth a look · 🟢 = all fine. Read-only: it changes no notes.", ""]
L += ["## 🔴 Broken", *(f"- {x}" for x in RED)] if RED else ["## 🔴 Broken", "- nothing"]
L += ["", "## 🟡 Worth a look", *(f"- {x}" for x in YEL)] if YEL else ["", "## 🟡 Worth a look", "- nothing"]
L += ["", "## 🟢 Checked", *(f"- {x}" for x in OK), "",
      "> [!info]- What is checked",
      "> JS syntax of every tool in `11 - Claude/Apps` and every dataviewjs block (Home, Journal Hub, hubs, outlook/weekly panels, drk-journal.js, sidebar…) · every `dv.view(...)` target and Templater startup file exists · JSON configs parse · new broken wiki-links since last check · X Spaces/TRU and trade frontmatter · ICT Concepts Index + hubs cover every concept · Daily-Reviews markers · video transcription progress · this week's journal folder.",
      "> It cannot click inside Obsidian: a script can be valid and still fail at runtime. If a dashboard looks wrong, Ctrl+P → Reload app without saving.", "",
      "*Dashboard: [[00 - Health Check]]*"]
open(rp, "w", encoding="utf-8", newline="\n").write("\n".join(L) + "\n")
os.makedirs(os.path.dirname(STATE_P), exist_ok=True)
json.dump({"last_run": NOW.isoformat(), "transcribed": done, "broken": {k: sorted(v) for k, v in broken.items()}}, open(STATE_P, "w", encoding="utf-8"), ensure_ascii=False)
print(json.dumps({"status": status, "report": rp, "red": RED, "yellow": YEL}, ensure_ascii=False))
