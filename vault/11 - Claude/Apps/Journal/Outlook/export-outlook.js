// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
/* Dr.krem — Daily Outlook → single-file HTML (shareable, no money/account data)
   Loaded with: (new Function(code))() → returns build(d)
   d = { date:"YYYY-MM-DD", dayLabel:"Thursday 12 Nov 2026", fm:{...}, blocks:[{t:"h2"|"h3"|"img"|"html"|"p", v:string}] } */
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const A = v => v == null || v === "" ? [] : (Array.isArray(v) ? v : [v]).map(String).filter(Boolean);
const one = v => A(v)[0] || "";
const tone = v => /bull|buy/i.test(v) ? "up" : /bear|sell/i.test(v) ? "dn" : "";

function build(d) {
  const fm = d.fm || {};
  const bias = one(fm["Daily Bias"]);
  const dolSide = one(fm["DOL Side"]);
  const arrow = /sell/i.test(dolSide) ? "↓" : /buy/i.test(dolSide) ? "↑" : "";
  const dol = (n) => fm["DOL " + n] ? `${esc(fm["DOL " + n])}<small>${esc(A(fm["DOL " + n + " Type"]).join(", "))}</small>` : "";
  const card = (k, v, cls, wide) => v ? `<div class="c${wide ? " w" : ""}"><div class="k">${k}</div><div class="v ${cls || ""}">${v}</div></div>` : "";
  const sb = A(fm["Silver Bullet"]).map(s => s.replace(/\s*\(.*\)/, "")).join(", ");
  const timing = [A(fm.Session).join(", "), sb, A(fm.Macro).join(", ")].filter(Boolean).join(" · ");

  let body = "";
  let n = 0;
  for (const b of d.blocks || []) {
    if (b.t === "h2") body += `<h2>${esc(b.v)}</h2>`;
    else if (b.t === "h3") body += `<h3>${esc(b.v)}</h3>`;
    else if (b.t === "img") { n++; body += `<figure><img src="${b.v}" alt="chart ${n}" loading="lazy" onclick="z(this)"></figure>`; }
    else if (b.t === "html") body += `<div class="raw">${b.v}</div>`;
    else if (b.t === "p" && b.v.trim()) body += `<p>${esc(b.v)}</p>`;
  }

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dr.krem — Daily Outlook ${esc(d.date)}</title>
<style>
:root{--font-interface:ui-sans-serif,-apple-system,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;--up:#4ade80;--dn:#f87171;--ln:rgba(255,255,255,.08);--t2:rgba(255,255,255,.55);--t3:rgba(255,255,255,.3)}
*{box-sizing:border-box}html{background:#07070a}
body{margin:0;color:rgba(255,255,255,.93);font-family:var(--font-interface);-webkit-font-smoothing:antialiased;background:radial-gradient(80% 50% at 50% -10%,rgba(99,102,241,.10),transparent 70%),#07070a}
.wrap{max-width:980px;margin:0 auto;padding:44px 22px 70px}
.top{display:flex;justify-content:space-between;font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:var(--t3)}
.top b{color:var(--t2);font-weight:600}
h1{font-size:44px;font-weight:200;letter-spacing:-.03em;margin:26px 0 4px;background:linear-gradient(180deg,#fff 30%,rgba(255,255,255,.5));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.sub{color:var(--t2);font-size:14px;margin-bottom:28px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.c{padding:16px 18px;border:1px solid var(--ln);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,0))}
.c.w{grid-column:1/-1}
.k{font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:var(--t3)}
.v{font-size:20px;font-weight:500;margin-top:9px;letter-spacing:-.01em}
.v small{display:block;font-size:12px;font-weight:400;color:var(--t2);margin-top:4px}
.up{color:var(--up)}.dn{color:var(--dn)}
.brief{margin:14px 0 0;padding:16px 20px;border-left:2px solid rgba(255,255,255,.18);color:rgba(255,255,255,.75);font-style:italic;font-size:15px;line-height:1.55}
h2{font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--t2);font-weight:600;margin:46px 0 14px;display:flex;align-items:center;gap:14px}
h2:after{content:"";flex:1;height:1px;background:var(--ln)}
h3{font-size:13px;font-weight:500;color:rgba(255,255,255,.8);margin:18px 0 10px}
figure{margin:0 0 14px;border:1px solid var(--ln);border-radius:14px;overflow:hidden;background:#0d0d12}
figure img{display:block;width:100%;height:auto;cursor:zoom-in}
.raw{margin:6px 0}.raw>div{max-width:none!important}
p{color:rgba(255,255,255,.75);line-height:1.6}
.foot{margin-top:60px;text-align:center;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--t3)}
#zb{position:fixed;inset:0;background:rgba(0,0,0,.92);display:none;align-items:center;justify-content:center;z-index:9;cursor:zoom-out;padding:12px}
#zb img{max-width:100%;max-height:100%;border-radius:8px}
@media(max-width:600px){h1{font-size:32px}.wrap{padding:28px 14px 50px}}
</style></head><body><div class="wrap">
<div class="top"><span><b>Dr.krem</b> · NQ / ES</span><span>Daily Outlook</span></div>
<h1>${esc(d.dayLabel || d.date)}</h1>
<div class="sub">${esc(A(fm.Week).join(""))}${fm.Locked ? " · locked " + esc(String(fm.Locked).replace(/^\d{4}-\d\d-\d\d\s*/, "")) : ""}</div>
<div class="grid">
${card("Bias", esc(bias) || "—", tone(bias))}
${card("Daily profile", esc(one(fm["Daily Profile"])) || "—")}
${card("Weekly profile", esc(one(fm["Weekly Profile"])) || "—")}
${card("Draw on liquidity", arrow ? `<span class="${tone(dolSide)}">${arrow} ${esc(dolSide)}</span>` : "—")}
${card("DOL 1", dol(1))}
${card("DOL 2", dol(2))}
${card("Timing", esc(timing))}
${card("Mind", esc(one(fm.Psychology)))}
</div>
${fm.Brief ? `<div class="brief">“${esc(fm.Brief)}”</div>` : ""}
${body}
<div class="foot">Dr.krem · ${esc(d.date)}</div>
</div><div id="zb" onclick="this.style.display='none'"><img id="zi"></div>
<script>function z(i){var b=document.getElementById('zb');document.getElementById('zi').src=i.src;b.style.display='flex'}</script>
</body></html>`;
}
return build;
