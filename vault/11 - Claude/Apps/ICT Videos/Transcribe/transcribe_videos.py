# free signals: https://194-242-56-10.sslip.io/m/gh
"""
Dr.krem: ICT videos -> timestamped transcripts (for Claude's Video Notes)

* reads every video in  <vault>/05 - ICT Videos/
* transcribes it with faster-whisper (NVIDIA GPU if present, else CPU)
* writes  <vault>/11 - Claude/Video Notes/_Transcripts/<same folders>/<video name>.txt
  one line per sentence:  [hh:mm:ss] text
* never overwrites an existing transcript, safe to stop (Ctrl+C) and restart
Order: 25 Days of Christmas -> ICT Series -> ICT Lectures -> Charter & Mentorship -> Private Mentorship -> Market Reviews
"""
import os, sys, time, glob
from pathlib import Path

HERE = Path(__file__).resolve().parent
VAULT = next(p for p in HERE.parents if (p / ".obsidian").exists())
SRC = VAULT / "05 - ICT Videos"
OUT = VAULT / "11 - Claude" / "Video Notes" / "_Transcripts"
EXT = {".mp4", ".mkv", ".webm", ".mov", ".m4v", ".mp3", ".m4a"}
ORDER = ["03 - ICT Series/25 Days of Christmas", "03 - ICT Series", "04 - ICT Lectures",
         "02 - Charter & Mentorship Series", "01 - Private Mentorship", "06 - Market Reviews"]

def add_cuda_dlls():
    if os.name != "nt": return
    for sp in sys.path:
        for d in glob.glob(os.path.join(sp, "nvidia", "*", "bin")):
            try: os.add_dll_directory(d); os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
            except Exception: pass

def load_model():
    add_cuda_dlls()
    from faster_whisper import WhisperModel
    want = os.environ.get("VID_MODEL")
    try:
        import ctranslate2
        if ctranslate2.get_cuda_device_count() > 0:
            name = want or "distil-large-v3"
            ok = ctranslate2.get_supported_compute_types("cuda")
            for ct in ("float16", "int8_float16", "int8_float32", "int8", "float32"):
                if ct not in ok: continue
                try:
                    m = WhisperModel(name, device="cuda", compute_type=ct)
                    print(f"GPU found -> model {name} ({ct})"); return m, name
                except Exception as e: print(f"GPU {ct} failed: {e}")
    except Exception as e: print("GPU not usable:", e)
    name = want or "small.en"
    print(f"No GPU -> CPU model {name} (int8). Slower.")
    return WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=max(2, (os.cpu_count() or 4) - 1)), name

def ts(s):
    s = int(s); return f"{s // 3600:02d}:{s // 60 % 60:02d}:{s % 60:02d}"

def be_nice():
    if os.name != "nt": return
    try:
        import ctypes
        k = ctypes.windll.kernel32; h = k.GetCurrentProcess()
        k.SetPriorityClass(h, 0x4000)  # BELOW_NORMAL (IDLE made Windows 11 throttle it to ~3x)
        # opt out of Windows 11 "Efficiency mode" / EcoQoS power throttling
        class PPT(ctypes.Structure):
            _fields_ = [("Version", ctypes.c_ulong), ("ControlMask", ctypes.c_ulong), ("StateMask", ctypes.c_ulong)]
        st = PPT(1, 0x1 | 0x4, 0)  # EXECUTION_SPEED | IGNORE_TIMER_RESOLUTION, state 0 = not throttled
        k.SetProcessInformation(h, 4, ctypes.byref(st), ctypes.sizeof(st))  # 4 = ProcessPowerThrottling
        print("Below-normal priority, no efficiency-mode throttling")
    except Exception: pass

def rank(rel):
    for i, p in enumerate(ORDER):
        if rel.startswith(p): return i
    return len(ORDER)

_LOCK = None
def single_instance():
    """Refuse to start a second copy (two copies on one GPU made both crawl, Dec 6)."""
    global _LOCK
    _LOCK = open(HERE / ".transcribe.lock", "a+")
    try:
        if os.name == "nt":
            import msvcrt; _LOCK.seek(0); msvcrt.locking(_LOCK.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl; fcntl.flock(_LOCK, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        print("Already running in another window. Close this one.")
        sys.exit(0)

def main():
    single_instance()
    be_nice()
    vids = [p for p in SRC.rglob("*") if p.is_file() and p.suffix.lower() in EXT]
    rels = sorted((p.relative_to(SRC).as_posix() for p in vids),
                  key=lambda r: (rank(r), [int(t) if t.isdigit() else t.lower() for t in __import__("re").split(r"(\d+)", r)]))
    outp = lambda r: OUT / (r.rsplit(".", 1)[0] + ".txt")
    H = lambda r: __import__("hashlib").sha1(__import__("unicodedata").normalize("NFC", r).encode("utf-8")).hexdigest()[:12]
    SHORT = HERE / "_out"          # short-path output; Claude moves these into _Transcripts (Windows 260-char limit, Dec 11)
    side_of = lambda r: HERE / "_audio" / (H(r) + ".mp3")   # short-named clean audio copy made by Claude
    done = lambda r: outp(r).exists() or (SHORT / (H(r) + ".txt")).exists()
    # videos whose full Windows path is over 260 chars are invisible to rglob: add them from Claude's audio map
    mp = HERE / "_audio" / "map.tsv"
    if mp.exists():
        for ln in mp.read_text(encoding="utf-8").splitlines():
            if "\t" in ln:
                r = ln.split("\t", 1)[1].strip()
                if r and r not in rels: rels.append(r)
    todo = [r for r in rels if not done(r)]
    print(f"{len(rels)} videos - {len(rels) - len(todo)} already done - {len(todo)} to go\n")
    if not todo: print("Nothing to do"); return
    model, mname = load_model()
    run = lambda path: model.transcribe(path, language="en", vad_filter=True, beam_size=5, condition_on_previous_text=False)
    try:
        from faster_whisper import BatchedInferencePipeline
        bp = BatchedInferencePipeline(model=model)
        bs = int(os.environ.get("VID_BATCH", "8"))
        run = lambda path: bp.transcribe(path, language="en", batch_size=bs)
        print(f"Batched inference on (batch {bs})")
    except Exception as e: print("Batched inference not available:", e)
    for i, r in enumerate(todo, 1):
        if done(r): continue
        print(f"[{i}/{len(todo)}] {r}")
        try:
            t0 = time.time()
            side = side_of(r)
            if side.exists(): print("   using clean audio copy")
            segs, info = run(str(side if side.exists() else SRC / r))
            lines = []
            for s in segs:
                lines.append(f"[{ts(s.start)}] {s.text.strip()}")
                print(f"\r   {ts(s.end)} / {ts(info.duration)}", end="", flush=True)
            print(f"   ({(time.time() - t0) / 60:.1f} min)")
            text = f"# {r}\n# local whisper ({mname}) - duration {ts(info.duration)}\n\n" + "\n".join(lines)
            out = outp(r)
            try:
                out.parent.mkdir(parents=True, exist_ok=True)
                tmp = out.with_suffix(".partial")
                tmp.write_text(text, encoding="utf-8"); tmp.replace(out)
            except OSError:
                SHORT.mkdir(exist_ok=True)
                (SHORT / (H(r) + ".txt")).write_text(text, encoding="utf-8")
                print("   saved to Transcribe/_out (long name) - Claude will move it")
        except KeyboardInterrupt:
            print("\nStopped. Run again to continue."); return
        except Exception as ex:
            print(f"   ERROR {r}: {ex} (skipped, will retry next run)")
            try:
                with open(HERE / "errors.log", "a", encoding="utf-8") as lg: lg.write(f"{time.ctime()}  {r}  {ex!r}\n")
            except Exception: pass
    print("\nDone. Tell Claude «έτοιμο».")

if __name__ == "__main__":
    main()
