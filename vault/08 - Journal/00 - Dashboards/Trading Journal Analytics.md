---
cssclasses:
  - tj-dash
banner: true
---

```dataviewjs
/* ============================================================
   MAERIFA TRADING JOURNAL — ANALYTICS DASHBOARD (visual v2)
   Pure SVG charts + runtime-injected CSS (no plugins needed).
   ============================================================ */

/* ---------- 1. CSS injected at runtime (Obsidian strips note <style>, not this) ---------- */
const CSS = `
.tjx{--g:#34d399;--r:#fb7185;--b:#5e9bff;--p:#38bdf8;--am:#fbbf24;--cy:#22d3ee;
 --card:#101012;--card2:#16161a;--line:#2a2a31;--mut:#8b8b97;--txt:#e8e8ee;
 color:var(--txt);font-size:14px;padding:0 12px;box-sizing:border-box;}
.theme-light .tjx{--card:#f6f4fb;--card2:#efecf8;--line:#e0dcef;--mut:#6b6685;--txt:#1c1a2b;}
.tjx *{box-sizing:border-box;}
/* widen past Obsidian's Readable line length, but cap to a comfortable centered width */
.markdown-preview-view.tj-dash .markdown-preview-sizer,
.tj-dash .markdown-preview-sizer,
.markdown-source-view.mod-cm6.tj-dash .cm-sizer{max-width:1100px!important;width:100%!important;margin-left:auto!important;margin-right:auto!important;}
.tjx-hero{position:relative;border-radius:16px;padding:38px 24px;margin-bottom:12px;overflow:hidden;text-align:center;
 background:radial-gradient(90% 130% at 50% -15%,#3a2a66 0%,#1b1233 45%,#0a0712 100%);border:1px solid #2f2750;}
.tjx-hero.img{padding:0;border:0;background:transparent;border-radius:0;}
.tjx-bannerimg{width:100%;display:block;border-radius:14px;border:1px solid var(--line);}
.tjx-hero h1{margin:0;font-size:2.7em;font-weight:800;letter-spacing:.5px;color:#fff;text-shadow:0 2px 34px rgba(124,77,255,.55);}
.tjx-hero .sub{color:#d3cce8;margin-top:6px;font-size:1.05em;font-weight:600;}
.tjx-hero .ghost{color:#9b93b8;font-style:italic;font-size:.92em;margin-top:8px;}
.tjx-titlerow{display:flex;align-items:center;gap:18px;margin:4px 2px 18px;}
.tjx-logo{width:140px;height:140px;border-radius:22px;object-fit:cover;border:1px solid var(--line);flex:none;}
.tjx-pagetitle{font-size:2.3em;font-weight:800;line-height:1.1;}
.tjx-ticker{width:100%;height:74px;border:0;border-radius:12px;margin:0 0 16px;overflow:hidden;}
.tjx-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 16px;}
.tjx-bar label{color:var(--mut);font-size:.85em;font-weight:600;}
.tjx-bar select{background:var(--card2);color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:7px 12px;font-size:.9em;cursor:pointer;}
.tjx-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(186px,1fr));gap:12px;margin-bottom:18px;}
.tjx-kpi{background:linear-gradient(180deg,var(--card2),var(--card));border:1px solid var(--line);border-radius:16px;padding:14px 16px;position:relative;overflow:hidden;}
.tjx-kpi::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--accent,var(--b));}
.tjx-kpi .lbl{color:var(--mut);font-size:.72em;text-transform:uppercase;letter-spacing:.6px;font-weight:700;}
.tjx-kpi .val{font-size:1.7em;font-weight:800;margin-top:4px;line-height:1.1;}
.tjx-kpi .sub{color:var(--mut);font-size:.74em;margin-top:2px;}
.tjx-sec{font-size:1.15em;font-weight:800;margin:24px 0 12px;display:flex;align-items:center;gap:9px;position:relative;z-index:2;overflow:visible;}
.tjx-sec::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--b);box-shadow:0 0 8px var(--b);flex:none;}
.tjx-grid{display:grid;gap:14px;}
.tjx-charts{grid-template-columns:1.6fr 1fr;}
.tjx-3{grid-template-columns:repeat(3,1fr);}
.tjx-cards{grid-template-columns:repeat(auto-fit,minmax(330px,1fr));}
@media (max-width:760px){.tjx-charts,.tjx-3{grid-template-columns:1fr;}}
.tjx-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;}
.tjx-card h3{margin:0 0 12px;font-size:.95em;font-weight:700;color:var(--txt);display:flex;justify-content:space-between;align-items:center;}
.tjx-card h3 .tag{color:var(--mut);font-size:.82em;font-weight:600;}
.tjx-donutwrap{display:flex;align-items:center;gap:14px;}
.tjx-legend{display:flex;flex-direction:column;gap:6px;font-size:.85em;flex:1;}
.tjx-legend div{display:flex;align-items:center;gap:7px;}
.tjx-legend .dot{width:10px;height:10px;border-radius:3px;flex:none;}
.tjx-legend .lg-v{margin-left:auto;font-weight:700;font-variant-numeric:tabular-nums;}
.tjx-row{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(34px,.9fr) 48px 48px 34px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line);font-size:.86em;}
.tjx-row:last-child{border-bottom:0;}
.tjx-row .nm{color:var(--txt);font-weight:600;white-space:normal;line-height:1.25;word-break:break-word;}
.tjx-card.wide{grid-column:1/-1;}
.tjx-card.wide .tjx-row{grid-template-columns:minmax(0,2.6fr) minmax(80px,2.4fr) 60px 60px 44px;}
.tjx-track{height:9px;border-radius:6px;background:rgba(140,135,160,.14);overflow:hidden;}
.tjx-fill{height:100%;border-radius:6px;}
.tjx-r,.tjx-wr,.tjx-n{font-variant-numeric:tabular-nums;text-align:right;min-width:42px;font-weight:700;}
.tjx-n{color:var(--mut);min-width:30px;}
.tjx-pos{color:var(--g);}.tjx-neg{color:var(--r);}.tjx-mut{color:var(--mut);}
.tjx-cal{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:6px;}
.tjx-calhead{display:flex;align-items:center;gap:8px;margin-bottom:12px;}
.tjx-calhead .m{font-weight:800;font-size:1.05em;flex:1;}
.tjx-calhead button{background:var(--card2);border:1px solid var(--line);color:var(--txt);border-radius:9px;padding:4px 11px;cursor:pointer;font-size:.9em;}
.tjx-calhead button:hover{border-color:var(--b);color:var(--b);}
.tjx-calgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;}
.tjx-dow{text-align:center;color:var(--mut);font-size:.72em;text-transform:uppercase;font-weight:700;padding-bottom:2px;}
.tjx-cell{min-height:74px;border:1px solid var(--line);border-radius:10px;padding:5px 6px;display:flex;flex-direction:column;gap:2px;background:var(--card2);}
.tjx-cell .dn{color:var(--mut);font-size:.78em;font-weight:600;}
.tjx-cell .cp{font-weight:800;font-size:.9em;margin-top:auto;}
.tjx-cell .ct{font-size:.68em;color:var(--mut);}
.tjx-empty{min-height:74px;}
.tjx-cell.tjx-clickable{cursor:pointer;transition:transform .1s,box-shadow .1s;}
.tjx-cell.tjx-clickable:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(0,0,0,.32);border-color:var(--b);}
.tjx-cellsplit{display:flex;flex-direction:column;gap:3px;margin-top:auto;}
.tjx-cellrow{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:2px 6px;border-radius:6px;cursor:pointer;font-size:.82em;font-weight:800;border:1px solid transparent;transition:transform .08s,box-shadow .08s;}
.tjx-cellrow:hover{transform:translateY(-1px);box-shadow:0 3px 9px rgba(0,0,0,.32);border-color:var(--b);}
.tjx-cellrow.win{background:rgba(52,211,153,.16);} .tjx-cellrow.win .rp{color:var(--g);}
.tjx-cellrow.loss{background:rgba(251,113,133,.16);} .tjx-cellrow.loss .rp{color:var(--r);}
.tjx-cellrow .rtk{color:var(--mut);font-size:.82em;font-weight:600;}
.tjx-win{background:linear-gradient(180deg,rgba(52,211,153,.14),var(--card2));border-color:rgba(52,211,153,.5);}
.tjx-loss{background:linear-gradient(180deg,rgba(251,113,133,.14),var(--card2));border-color:rgba(251,113,133,.5);}
.tjx-today{box-shadow:0 0 0 2px var(--b) inset;}
.tjx-tbl{width:100%;border-collapse:collapse;font-size:.86em;}
.tjx-tbl th{text-align:left;color:var(--mut);font-size:.74em;text-transform:uppercase;letter-spacing:.4px;padding:7px 8px;border-bottom:1px solid var(--line);}
.tjx-tbl td{padding:7px 8px;border-bottom:1px solid var(--line);}
.tjx-tbl tr:hover td{background:rgba(94,155,255,.07);}
.tjx-tbl .num{text-align:right;font-variant-numeric:tabular-nums;}
.tjx-chip{display:inline-block;padding:1px 8px;border-radius:20px;font-size:.82em;font-weight:700;}
.tjx-chip.w{background:rgba(52,211,153,.16);color:var(--g);}
.tjx-chip.l{background:rgba(251,113,133,.16);color:var(--r);}
.tjx-chip.b{background:rgba(140,135,160,.16);color:var(--mut);}
.tjx-link{color:var(--b);cursor:pointer;}.tjx-link:hover{text-decoration:underline;}
.tjx-emptxt{color:var(--mut);padding:18px;text-align:center;border:1px dashed var(--line);border-radius:12px;}
.tjx-tabs{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;}
.tjx-tab{background:var(--card2);border:1px solid var(--line);color:var(--mut);border-radius:9px;padding:5px 14px;cursor:pointer;font-size:.85em;font-weight:700;}
.tjx-tab.on{color:var(--txt);border-color:var(--b);background:rgba(94,155,255,.16);}
.tjx-tab:hover{color:var(--txt);border-color:var(--b);}
.tjx-note{color:var(--mut);font-size:.78em;margin-top:10px;line-height:1.4;}
.tjx-4{grid-template-columns:repeat(4,1fr);}
@media (max-width:820px){.tjx-4{grid-template-columns:repeat(2,1fr);}}
.tjx-kpirow{display:flex;align-items:center;justify-content:space-between;gap:6px;}
.tjx-minidonut{flex:none;}
.tjx-spark{width:100%;height:34px;display:block;margin-top:5px;}
.tjx-sparkpad{height:34px;margin-top:5px;}
.tjx-splitrow{display:flex;justify-content:space-between;gap:6px;font-size:1.15em;font-weight:800;margin-top:2px;}
.tjx-splitbar{display:flex;height:7px;border-radius:5px;overflow:hidden;margin-top:8px;background:rgba(140,135,160,.14);}
.tjx-streaks{display:flex;gap:8px;margin-top:4px;}
.tjx-streakbox{flex:1;border:1px solid var(--line);border-radius:10px;padding:6px 4px;text-align:center;}
.tjx-streakbox.win{background:rgba(52,211,153,.10);}
.tjx-streakbox.loss{background:rgba(251,113,133,.10);}
.tjx-streakbox .n{font-size:1.5em;font-weight:800;line-height:1;}
.tjx-streakbox.win .n{color:var(--g);} .tjx-streakbox.loss .n{color:var(--r);}
.tjx-streakbox .t{font-size:.62em;color:var(--mut);letter-spacing:.6px;font-weight:700;margin-top:3px;}
.tjx-bwrow{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:4px;}
.tjx-bwrow .v{font-size:1.2em;font-weight:800;}
.tjx-bwrow .tk{font-size:.72em;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:50%;}
.tjx-dual,.tjx-tri{display:flex;gap:10px;margin-top:4px;}
.tjx-dual>div,.tjx-tri>div{flex:1;min-width:0;}
.tjx-dual .v,.tjx-tri .v{font-size:1.05em;font-weight:800;}
.tjx-dual .k,.tjx-tri .k{font-size:.58em;color:var(--mut);letter-spacing:.4px;font-weight:700;margin-top:2px;}
.tjx-toptabs{display:flex;gap:8px;margin:0 0 16px;border-bottom:1px solid var(--line);padding-bottom:10px;}
.tjx-toptab{background:var(--card2);border:1px solid var(--line);color:var(--mut);border-radius:10px;padding:8px 18px;cursor:pointer;font-size:.95em;font-weight:700;}
.tjx-toptab.on{color:#fff;border-color:var(--b);background:#1a1a20;box-shadow:inset 0 -2px 0 var(--b);}
.tjx-toptab:hover{color:var(--txt);border-color:var(--b);}
.tjx-calc-inputs{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;}
.tjx-calc-field .lbl{color:var(--mut);font-size:.72em;text-transform:uppercase;letter-spacing:.6px;font-weight:700;margin-bottom:6px;}
.tjx-calc-inrow{display:flex;align-items:center;gap:8px;background:var(--card2);border:1px solid var(--line);border-radius:9px;padding:0 12px;transition:border-color .1s;}
.tjx-calc-inrow:focus-within{border-color:var(--b);}
.tjx-input{flex:1;background:transparent;border:none;color:var(--txt);padding:10px 0;font-size:1.05em;font-weight:700;outline:none;font-family:inherit;width:100%;}
.tjx-calc-suf{color:var(--mut);font-size:.85em;font-weight:700;}
.tjx-calc-out{margin-top:20px;}
.tjx-calc-head{background:linear-gradient(180deg,var(--card2),var(--card));border:1px solid var(--line);border-radius:16px;padding:22px 20px;text-align:center;position:relative;overflow:hidden;margin-bottom:14px;}
.tjx-calc-head::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--b);}
.tjx-calc-bignum{font-size:3.4em;font-weight:800;line-height:1;margin:6px 0 2px;color:var(--txt);}
.tjx-calc-warn{background:linear-gradient(180deg,rgba(251,113,133,.12),var(--card));border:1px solid rgba(251,113,133,.5);border-radius:14px;padding:16px 18px;}
.tjx-calc-warn-t{color:var(--r);font-weight:800;font-size:1.05em;margin-bottom:6px;}
.tjx-calc-warn-b{color:var(--txt);font-size:.9em;line-height:1.5;}
.tjx-acctpick{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
.tjx-acctchip{display:inline-flex;align-items:center;gap:5px;background:var(--card2);border:1px solid var(--line);color:var(--mut);border-radius:20px;padding:4px 11px;cursor:pointer;font-size:.82em;font-weight:700;transition:border-color .1s,color .1s,background .1s;}
.tjx-acctchip:hover{border-color:var(--b);color:var(--txt);}
.tjx-acctchip.on{color:var(--txt);border-color:var(--b);background:rgba(94,155,255,.16);}
.tjx-acctchip .bx{font-size:.85em;color:var(--mut);}
.tjx-acctchip.on .bx{color:var(--b);}
/* --- dynamic / smooth --- */
@keyframes tjxIn{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
@keyframes tjxDraw{to{stroke-dashoffset:0;}}
.tjx-anim .tjx-sec,.tjx-anim .tjx-card,.tjx-anim .tjx-kpi,.tjx-anim .tjx-hero,.tjx-anim .tjx-cal,.tjx-anim .tjx-calc-head{animation:tjxIn .42s cubic-bezier(.22,.61,.36,1) both;}
.tjx-anim .tjx-kpis .tjx-kpi:nth-child(2){animation-delay:.04s}
.tjx-anim .tjx-kpis .tjx-kpi:nth-child(3){animation-delay:.08s}
.tjx-anim .tjx-kpis .tjx-kpi:nth-child(4){animation-delay:.12s}
.tjx-anim .tjx-kpis .tjx-kpi:nth-child(5){animation-delay:.16s}
.tjx-anim .tjx-kpis .tjx-kpi:nth-child(6){animation-delay:.20s}
.tjx-anim .tjx-kpis .tjx-kpi:nth-child(7){animation-delay:.24s}
.tjx-anim .tjx-kpis .tjx-kpi:nth-child(8){animation-delay:.28s}
.tjx-anim .tjx-balanceline{stroke-dasharray:1;stroke-dashoffset:1;animation:tjxDraw 1s ease-out .15s forwards;}
.tjx-kpi{transition:transform .2s cubic-bezier(.22,.61,.36,1),box-shadow .2s,border-color .2s;}
.tjx-kpi:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(0,0,0,.38);border-color:var(--b);}
.tjx-toptab,.tjx-acctchip,.tjx-tab,.tjx-cellrow{transition:all .2s cubic-bezier(.22,.61,.36,1);}
@keyframes tjxSpin{from{opacity:0;transform:rotate(-45deg) scale(.75);}to{opacity:1;transform:none;}}
.tjx-anim .tjx-donutwrap svg,.tjx-anim .tjx-minidonut svg{transform-origin:center;animation:tjxSpin .7s cubic-bezier(.22,.61,.36,1) both;}
/* --- ambient aurora background --- */
.tjx{position:relative;z-index:0;}
.tjx::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:18px;
  background:
    radial-gradient(60% 48% at 18% 12%, rgba(94,155,255,.13), transparent 60%),
    radial-gradient(55% 45% at 85% 20%, rgba(232,62,140,.11), transparent 60%),
    radial-gradient(62% 55% at 72% 90%, rgba(168,85,247,.10), transparent 62%),
    radial-gradient(50% 50% at 10% 88%, rgba(34,211,238,.08), transparent 60%);
  }
@keyframes tjxAurora{from{transform:translateY(0) scale(1);opacity:.85;}to{transform:translateY(-1.5%) scale(1.05);opacity:1;}}
/* --- premium glass polish --- */
.tjx-kpi{background:linear-gradient(180deg,rgba(30,30,40,.78),rgba(15,15,20,.8));box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 12px 34px -14px rgba(0,0,0,.72);}
.tjx-kpi::before{box-shadow:0 0 14px var(--accent,var(--b));}
.tjx-kpi:hover{box-shadow:0 18px 40px -14px rgba(0,0,0,.8),0 0 0 1px var(--accent,var(--b)),0 0 30px -8px var(--accent,var(--b));}
.tjx-card{background:linear-gradient(180deg,rgba(22,22,30,.72),rgba(13,13,18,.78));box-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 16px 44px -20px rgba(0,0,0,.72);}
.tjx-pagetitle{background:linear-gradient(92deg,#ffffff,#d5e6ff 42%,#ecd2ff 72%,#ffd4e8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;text-shadow:0 0 42px rgba(94,155,255,.22);}
.tjx-toptab.on{box-shadow:inset 0 -2px 0 var(--b),0 0 22px -6px var(--b);}
.tjx-acctchip.on{box-shadow:0 0 16px -6px var(--b);}
.tjx-calc-head,.tjx-hero{}
/* --- hide scrollbar on the dashboard note --- */
.workspace-leaf-content:has(.tj-dash) ::-webkit-scrollbar,.tj-dash ::-webkit-scrollbar,.tj-dash::-webkit-scrollbar{width:0 !important;height:0 !important;background:transparent !important;}
.workspace-leaf-content:has(.tj-dash) *,.tj-dash,.tj-dash *{scrollbar-width:none !important;-ms-overflow-style:none !important;}
.workspace-leaf-content:has(.tj-dash) .markdown-preview-view,.workspace-leaf-content:has(.tj-dash) .markdown-reading-view,.markdown-preview-view.tj-dash{overflow-x:hidden !important;}
.tjg-count{color:var(--mut);font-size:.8em;margin-left:auto;}
.tjg-day{display:flex;align-items:center;gap:8px;cursor:pointer;margin:18px 0 10px;user-select:none;}
.tjg-day .cv{color:var(--mut);transition:transform .15s;font-size:.8em;} .tjg-day.collapsed .cv{transform:rotate(-90deg);}
.tjg-day .dt{font-weight:800;font-size:1.02em;} .tjg-day .ct{color:var(--mut);font-size:.78em;} .tjg-day .ln{flex:1;height:1px;background:var(--line);}
.tjg-grid{display:grid;grid-template-columns:repeat(auto-fill,232px);justify-content:start;gap:14px;} .tjg-grid.hide{display:none;}
.tjg-card{min-width:0;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;cursor:pointer;transition:transform .12s,border-color .12s,box-shadow .12s;}
.tjg-card img{max-width:100%;}
.tjg-card:hover{transform:translateY(-3px);border-color:var(--b);box-shadow:0 8px 24px rgba(0,0,0,.35);}
.tjg-thumb{height:128px;background:var(--card2);display:flex;align-items:center;justify-content:center;overflow:hidden;border-bottom:1px solid var(--line);}
.tjg-thumb img{width:100%;height:100%;object-fit:cover;display:block;} .tjg-thumb .ph{color:var(--mut);font-size:.74em;text-align:center;padding:8px;}
.tjg-meta{padding:9px 11px 11px;} .tjg-r1{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
.tjg-date{font-size:.72em;color:var(--mut);font-weight:700;letter-spacing:.3px;margin-bottom:5px;}
.tjg-tk{font-weight:800;font-size:.92em;}
.tjg-badge{font-size:.66em;font-weight:800;letter-spacing:.4px;padding:1px 6px;border-radius:5px;text-transform:uppercase;}
.tjg-buy{background:rgba(52,211,153,.16);color:var(--g);} .tjg-sell{background:rgba(251,113,133,.16);color:var(--r);}
.tjg-gr{margin-left:auto;font-size:.72em;font-weight:800;padding:2px 8px;border-radius:6px;}
.tjg-gr.ap{background:rgba(52,211,153,.18);color:var(--g);} .tjg-gr.a{background:rgba(94,155,255,.18);color:var(--b);}
.tjg-gr.b{background:rgba(251,191,36,.18);color:var(--am);} .tjg-gr.inv{background:rgba(140,135,160,.18);color:var(--mut);}
.tjg-x{font-size:.72em;font-weight:800;padding:2px 7px;border-radius:6px;background:rgba(251,113,133,.16);color:var(--r);letter-spacing:1px;}
.tjg-r2{display:flex;align-items:center;gap:8px;margin-top:7px;font-size:.78em;color:var(--mut);font-variant-numeric:tabular-nums;}
.tjg-r2 .pnl{font-weight:800;} .tjg-pos{color:var(--g);} .tjg-neg{color:var(--r);}
.tjg-empty{color:var(--mut);padding:30px;text-align:center;border:1px dashed var(--line);border-radius:12px;}
.tjw-head h2{margin:0;font-size:1.3em;font-weight:800;}
.tjw-sub{color:var(--mut);font-size:.85em;margin:2px 0 14px;}
.tjw-nav{display:flex;align-items:center;gap:10px;justify-content:center;margin-bottom:14px;}
.tjw-nav button{background:var(--card2);border:1px solid var(--line);color:var(--txt);border-radius:9px;padding:7px 14px;cursor:pointer;font-weight:700;font-size:.9em;}
.tjw-nav button:hover{border-color:var(--b);color:var(--b);}
.tjw-nav .rng{font-weight:800;font-size:1.05em;min-width:230px;text-align:center;}
.tjw-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px;}
@media(max-width:680px){.tjw-stats{grid-template-columns:repeat(2,1fr);}}
.tjw-stat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;text-align:center;}
.tjw-stat .v{font-size:1.6em;font-weight:800;line-height:1.1;} .tjw-stat .k{color:var(--mut);font-size:.7em;text-transform:uppercase;letter-spacing:.6px;font-weight:700;margin-top:3px;}
.tjw-actions{margin-bottom:14px;}
.tjw-btn{background:var(--card2);border:1px solid var(--line);color:var(--txt);border-radius:9px;padding:8px 16px;cursor:pointer;font-weight:700;}
.tjw-btn.primary{background:#1a1a20;color:#fff;border-color:var(--b);}
.tjw-btn:hover{border-color:var(--b);}
.tjw-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px;}
@media(max-width:680px){.tjw-grid{grid-template-columns:1fr;}}
.tjw-box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;}
.tjw-boxh{display:flex;align-items:center;gap:7px;font-weight:700;font-size:.92em;margin-bottom:8px;}
.tjw-ta{flex:1;min-height:120px;resize:vertical;background:var(--card2);border:1px solid var(--line);border-radius:9px;color:var(--txt);padding:10px 12px;font-size:.88em;font-family:inherit;line-height:1.45;outline:none;}
.tjw-ta:focus{border-color:var(--b);}
.tjw-sec{font-weight:800;font-size:1.05em;margin:6px 0 10px;display:flex;align-items:center;gap:8px;border-top:1px solid var(--line);padding-top:14px;}
.tjw-linkrow{display:flex;gap:8px;align-items:center;}
.tjw-link{flex:1;background:var(--card2);border:1px solid var(--line);border-radius:9px;color:var(--txt);padding:9px 12px;font-size:.88em;outline:none;font-family:inherit;}
.tjw-link:focus{border-color:var(--b);}
/* ================= V3 THEME (Home design language, Nov 2026) — overrides everything above ================= */
.tjx{--g:#4ade80;--r:#f87171;--b:var(--interactive-accent,#22d3ee);--card:transparent;--card2:rgba(255,255,255,.03);--line:rgba(255,255,255,.075);--mut:rgba(255,255,255,.46);--txt:rgba(255,255,255,.93);--t3:rgba(255,255,255,.28);font-size:13.5px!important;font-family:var(--font-interface);color:var(--txt);}
.tjx::before{display:none!important;}
@keyframes tjxIn{from{opacity:0;transform:translateY(12px);filter:blur(5px);}to{opacity:1;transform:none;filter:none;}}
.tjx-kpi{background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0))!important;border:1px solid var(--line)!important;border-radius:16px!important;box-shadow:none!important;padding:16px 18px!important;transition:border-color .25s,transform .25s!important;}
.tjx-kpi::before{display:none!important;}
.tjx-kpi:hover{transform:translateY(-2px)!important;border-color:rgba(255,255,255,.2)!important;box-shadow:none!important;}
.tjx-kpi .lbl{font-size:.6em!important;letter-spacing:.22em!important;font-weight:500!important;color:var(--t3)!important;}
.tjx-kpi .val{font-size:1.55em!important;font-weight:500!important;letter-spacing:-.02em;margin-top:9px!important;}
.tjx-kpi .sub{font-size:.72em!important;color:var(--mut)!important;margin-top:6px!important;line-height:1.45;}
.tjx-kpis{gap:12px!important;margin-bottom:10px!important;}
.tjx-sec{font-size:.62em!important;text-transform:uppercase;letter-spacing:.26em!important;color:var(--mut)!important;font-weight:600!important;margin:34px 0 14px!important;padding:0!important;border:0!important;gap:14px!important;background:none!important;-webkit-text-fill-color:currentColor!important;}
.tjx-sec::before{display:none!important;}
.tjx-sec::after{content:"";flex:1;height:1px;background:var(--line);order:9;}
.tjx-sec .hint{text-transform:none;letter-spacing:.02em;font-size:1.25em!important;font-weight:400!important;color:var(--t3)!important;margin:0!important;}
.tjx-card{background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0))!important;border:1px solid var(--line)!important;border-radius:16px!important;box-shadow:none!important;padding:18px!important;}
.tjx-card h3{font-size:.64em!important;text-transform:uppercase;letter-spacing:.2em;font-weight:600!important;color:var(--mut)!important;margin-bottom:14px!important;}
.tjx-card h3 .tag{letter-spacing:.06em;font-weight:400!important;color:var(--t3)!important;text-transform:none;font-size:1.2em!important;}
.tjx-row{border-bottom:1px solid rgba(255,255,255,.045)!important;padding:8px 0!important;}
.tjx-row:last-child{border-bottom:0!important;}
.tjx-track{height:4px!important;border-radius:2px!important;background:var(--line)!important;}
.tjx-fill{border-radius:2px!important;}
.tjx-tbl{font-size:.88em!important;border:0!important;}
.tjx-tbl th{font-size:.68em!important;text-transform:uppercase;letter-spacing:.14em!important;color:var(--t3)!important;font-weight:600!important;background:none!important;border:0!important;border-bottom:1px solid var(--line)!important;padding:8px 10px!important;}
.tjx-tbl td{font-size:1em!important;background:none!important;border:0!important;border-bottom:1px solid rgba(255,255,255,.045)!important;padding:9px 10px!important;}
.tjx-tbl tr:hover td{background:rgba(255,255,255,.03)!important;}
.tjx-tbl tr:last-child td{border-bottom:0!important;}
.tjx-chip{font-weight:600!important;font-size:.78em!important;padding:2px 10px!important;}
.tjx-chip.w{background:rgba(74,222,128,.12)!important;color:var(--g)!important;}
.tjx-chip.l{background:rgba(248,113,113,.12)!important;color:var(--r)!important;}
.tjx-note{color:var(--t3)!important;font-size:.76em!important;}
.tjx-bar{gap:10px!important;margin-bottom:24px!important;}
.tjx-bar label{font-size:.6em!important;text-transform:uppercase;letter-spacing:.2em;color:var(--t3)!important;font-weight:600!important;}
.tjx-bar select{background:transparent!important;border:1px solid var(--line)!important;border-radius:999px!important;padding:6px 14px!important;color:var(--txt)!important;font-size:.82em!important;box-shadow:none!important;height:auto!important;transition:border-color .2s;}
.tjx-bar select:hover{border-color:rgba(255,255,255,.25)!important;}

.tj-dash .metadata-container,.workspace-leaf-content:has(.tj-dash) .metadata-container,.tj-dash .inline-title{display:none!important;}
.tjx-anim .tjx-sec,.tjx-anim .tjx-card,.tjx-anim .tjx-kpi,.tjx-anim .tjx-hero,.tjx-anim .tjx-cal,.tjx-anim .tjx-calc-head{animation:tjxIn .7s cubic-bezier(.16,1,.3,1) both!important;}
.tjx-hero{padding:0!important;background:transparent!important;border:0!important;}
.tjx-hero h1{font-size:2.6em!important;font-weight:200!important;letter-spacing:-.03em!important;background:linear-gradient(180deg,#fff 30%,rgba(255,255,255,.5))!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important;text-shadow:none!important;}
.tjx-bannerimg{max-height:120px;object-fit:cover;border:0!important;border-radius:16px!important;opacity:.9;}
.tjx-titlerow{gap:16px!important;margin:3vh 2px 26px!important;}
.tjx-logo{width:52px!important;height:52px!important;border-radius:14px!important;border:1px solid var(--line)!important;}
.tjx-pagetitle{font-size:2.5em!important;font-weight:200!important;letter-spacing:-.035em!important;line-height:1!important;background:linear-gradient(180deg,#fff 30%,rgba(255,255,255,.5))!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important;text-shadow:none!important;}
.tjx-ticker{border-radius:16px!important;opacity:.9;margin-bottom:22px!important;}
.tjx-toptabs{gap:8px!important;border:0!important;padding:0!important;margin-bottom:20px!important;flex-wrap:wrap;}
.tjx-toptab,.tjx-tab{background:transparent!important;border:1px solid var(--line)!important;border-radius:999px!important;box-shadow:none!important;color:var(--mut)!important;font-weight:500!important;font-size:.8em!important;padding:7px 16px!important;transition:all .2s!important;}
.tjx-tab{padding:5px 13px!important;font-size:.76em!important;}
.tjx-toptab:hover,.tjx-tab:hover{color:#fff!important;border-color:rgba(255,255,255,.28)!important;}
.tjx-toptab.on,.tjx-tab.on{color:#000!important;background:#fff!important;border-color:#fff!important;}
.tjx-acctpick{gap:6px!important;}
.tjx-acctchip{background:none!important;border:1px solid var(--line)!important;box-shadow:none!important;border-radius:999px!important;font-size:.74em!important;font-weight:500!important;padding:4px 12px!important;color:var(--mut)!important;}
.tjx-acctchip:hover{border-color:rgba(255,255,255,.28)!important;color:#fff!important;}
.tjx-acctchip.on{color:#fff!important;border-color:rgba(255,255,255,.4)!important;background:rgba(255,255,255,.06)!important;}
.tjx-acctchip.on .bx{color:var(--g)!important;}
.tjx-acctchip.blown{opacity:.4;text-decoration:line-through;}
.tjx-tbl tr.blown td{opacity:.45;}
.tjx-bwrow .v,.tjx-dual .v,.tjx-tri .v,.tjx-splitrow,.tjx-streakbox .n,.tjw-stat .v,.tjx-calc-bignum,.tjx-calhead .m,.tjx-cell .cp,.tjw-head h2,.tjw-nav .rng,.tjg-tk,.tjg-day .dt{font-weight:500!important;}
.tjx-dual .k,.tjx-tri .k,.tjx-streakbox .t,.tjw-stat .k,.tjx-calc-field .lbl,.tjx-dow{letter-spacing:.16em!important;font-weight:500!important;color:var(--t3)!important;}
.tjx-streakbox{border-radius:12px!important;border-color:var(--line)!important;}
.tjx-streakbox.win{background:rgba(74,222,128,.06)!important;}.tjx-streakbox.loss{background:rgba(248,113,113,.06)!important;}
.tjx-splitbar{height:4px!important;background:var(--line)!important;}
.tjx-cal,.tjx-calc-head,.tjw-stat,.tjw-box,.tjg-card{background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0))!important;border:1px solid var(--line)!important;border-radius:16px!important;box-shadow:none!important;}
.tjx-calc-head::before{display:none!important;}
.tjx-calc-bignum{font-weight:200!important;letter-spacing:-.03em;}
.tjx-calhead button,.tjw-nav button,.tjw-btn{background:transparent!important;border:1px solid var(--line)!important;border-radius:999px!important;color:var(--mut)!important;box-shadow:none!important;font-weight:500!important;}
.tjx-calhead button:hover,.tjw-nav button:hover,.tjw-btn:hover{color:#000!important;background:#fff!important;border-color:#fff!important;}
.tjw-btn.primary{color:#000!important;background:#fff!important;border-color:#fff!important;}
.tjx-cell{background:rgba(255,255,255,.018)!important;border-color:rgba(255,255,255,.06)!important;border-radius:12px!important;}
.tjx-win{background:rgba(74,222,128,.07)!important;border-color:rgba(74,222,128,.28)!important;}
.tjx-loss{background:rgba(248,113,113,.07)!important;border-color:rgba(248,113,113,.28)!important;}
.tjx-today{box-shadow:0 0 0 1px rgba(255,255,255,.7) inset!important;}
.tjx-cellrow.win{background:rgba(74,222,128,.12)!important;}.tjx-cellrow.loss{background:rgba(248,113,113,.12)!important;}
.tjx-calc-inrow,.tjw-ta,.tjw-link{background:rgba(255,255,255,.025)!important;border-color:var(--line)!important;border-radius:12px!important;}
.tjx-calc-inrow:focus-within,.tjw-ta:focus,.tjw-link:focus{border-color:rgba(255,255,255,.35)!important;}
.tjx-link{color:var(--txt)!important;}
.tjx-emptxt,.tjg-empty{border-radius:16px!important;border-color:var(--line)!important;}
.tjw-sec{font-size:.62em!important;text-transform:uppercase;letter-spacing:.26em;color:var(--mut)!important;font-weight:600!important;border-top:1px solid var(--line)!important;padding-top:18px!important;}
.tjg-thumb{border-bottom-color:var(--line)!important;background:rgba(255,255,255,.02)!important;}


.tj-dash{--file-line-width:1080px!important;--line-width:1080px!important;--max-width:100%!important;}
.markdown-source-view.mod-cm6.tj-dash .cm-sizer,.markdown-source-view.mod-cm6.tj-dash .cm-contentContainer,.markdown-source-view.mod-cm6.tj-dash .cm-content,.markdown-source-view.mod-cm6.tj-dash .cm-content>*{max-width:1140px!important;width:100%!important;margin-left:auto!important;margin-right:auto!important;}
.tj-dash .cm-preview-code-block,.tj-dash .cm-embed-block{border:0!important;box-shadow:none!important;background:none!important;}
.tj-dash .markdown-preview-sizer>div{max-width:100%!important;width:100%!important;}

.tjx-dual .k,.tjx-tri .k{letter-spacing:.04em!important;font-size:.56em!important;}
.tjx-dual,.tjx-tri{gap:14px!important;}
`;
(function(){ const id="tjx-css"; const old=document.getElementById(id); if(old) old.remove();
  const s=document.createElement("style"); s.id=id; s.textContent=CSS; document.head.appendChild(s); })();

const NS="http://www.w3.org/2000/svg";
const PAL=["#5e9bff","#38bdf8","#22d3ee","#fbbf24","#34d399","#fb7185","#f472b6","#60a5fa"];

/* ---------- 2. Data ---------- */
const allTrades = dv.pages().where(p => p.type === "trade").array();
const accountPages = dv.pages().where(p => p.type === "account").array().sort((a,b)=>String(a["Account"]||a.file.name).localeCompare(String(b["Account"]||b.file.name),undefined,{numeric:true}));
/* per-account copy-trade multiplier: trades store single-account $, dashboard shows total */
const ACC_MULT = {};
accountPages.forEach(a => { const nm=String((a.file&&a.file.frontmatter?a.file.frontmatter.Account:a.Account)||a.file.name); const m=Number(a.file&&a.file.frontmatter?a.file.frontmatter.Multiplier:a.Multiplier); ACC_MULT[nm] = (!isNaN(m)&&m>0)?m:1; });
function multOf(t){ const acc=(t.file&&t.file.frontmatter?t.file.frontmatter.Account:t.Account); const m=ACC_MULT[String(acc||"")]; return m||1; }
function pnlOf(t){ const b=num(F(t,"PnL")); return b===null?null:b*multOf(t); }

/* Option lists are read from the "Trade Field Options (config)" note = single source of truth.
   Fallbacks are used only if that note is missing. Any value actually used in trades is also
   included even if removed from config, so real data is never hidden. */
const CFG = dv.pages().where(p=>p.file&&p.file.frontmatter&&p.file.frontmatter.config==="trade-field-options").array()[0];
function cfgList(key,fb){ const v=CFG&&CFG.file.frontmatter?CFG.file.frontmatter[key]:null;
  return Array.isArray(v)?v.map(String):(v!=null&&v!==""?[String(v)]:(fb?fb.slice():[])); }
function withUsed(field,base){ const seen=new Set(base); allTrades.forEach(t=>valArr(t,field).forEach(x=>{ if(x&&!seen.has(x)){seen.add(x); base.push(x);} })); return base; }
function itemsFor(field,fb){ return withUsed(field, cfgList(field, fb)); }
function CAT(field,fb){ return [field,...itemsFor(field,fb)]; }
const CATS = {
  "Trade Types":  CAT("Trade Type",["Scalp","Intraday","Swing","Position"]),
  "Timeframes":   CAT("Timeframe",["15-Second","1-Minute","5-Minute","15-Minute","1-Hour","4-Hour","Daily","Weekly","Monthly"]),
  "Weekly Profiles":CAT("Weekly Profile",["Classic Buy-Week","Wed. Low Buy-Week","Consol. Mid-Week Buy-Week","Classic Sell-Week","Wed. High Sell-Week","Consol. Mid-Week Sell-Week","Consol. Thurs. Reversal Week"]),
  "Daily Bias":   CAT("Daily Bias",["Bullish","Bearish","Neutral"]),
  "Daily Profiles":CAT("Daily Profile",["Classic Buy-Day","Classic Sell-Day","Seek & Destroy","Asia Low of Day","Asia High of Day","NY Bullish Reversal","NY Bearish Reversal"]),
  "Order Flow":   CAT("Order Flow",["Bullish","Bearish","Neutral"]),
  "News Impact":  CAT("News Impact",["High Impact","Medium Impact","Low Impact","No News","CPI","PPI","Unemployment Claims","President Trump Speaks","PMI","FOMC","NFP"]),
  "Trading Conditions":CAT("Condition",["Trending","Volatile","Ranging","Reversing","Consolidating","Retracing"]),
  "Killzones & Sessions":CAT("Session",["AM Session","Pre Market Session","London Session","Asia Session","PM Session"]),
  "Entry Models": CAT("Entry Model",["Model 2025 to ORG C.E","Model 2025 to Session Liquidity","Model 2022","FUFU 2022","Unicorn Breaker","BPR+IOFED","IOFED+IMRB","Continuation Model"]),
  "Market Maker Models": CAT("Market Maker Model",["Market Maker Sell Model","Market Maker Buy Model","Smart Money Reversal Bullish","Smart Money Reversal Bearish","Low Risk Sell","Low Risk Buy","1st Stage Distribution","2nd Stage Re-Distribution","1st Stage Accumulation","2nd Stage Re-Accumulation"]),
  "Psychology":   CAT("Psychology",["Confident","Neutral","Anxious"]),
  "Mistakes":     CAT("Mistakes",["Early Entry","Early Exit","Late Entry","Late Exit","Incorrect Model","Neglected POI","Neglected Bias","Tight Stop Loss","Wide Stop-loss","Wrong Stop-Loss Management","Neglected Low Prob. Cond.","Over Trading Non Sense","Money Obsession","Neglected SMT","Revenge Trading"])
};
const MARKETS=withUsed("Market",cfgList("Market",["Indices","Forex","Commodities","Bonds","Crypto"]));
const TICKER_SEED={Indices:["ES","NQ","YM","MNQ","MES","DAX"],Forex:["EURUSD","GBPUSD","USDJPY"],Commodities:["GC","CL","SI","GF"],Bonds:["ZB","ZN"],Crypto:["BTC","ETH","SOL"]};
const WEEKDAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];

/* ---------- 3. Helpers ---------- */
function num(v){ if(v===null||v===undefined||v==="") return null; const n=Number(v); return isNaN(n)?null:n; }
function F(p,key){ if(!p) return undefined; const fm=p.file?p.file.frontmatter:null;
  if(fm&&fm[key]!==undefined) return fm[key]; if(p[key]!==undefined) return p[key];
  const d=key.toLowerCase().replace(/ /g,"-"); if(p[d]!==undefined) return p[d];
  const u=key.toLowerCase().replace(/ /g,"_"); if(p[u]!==undefined) return p[u]; return undefined; }
function parseDate(v){ if(!v) return null; if(typeof v==="object"&&v.year) return {y:v.year,m:v.month-1,d:v.day};
  const m=String(v).match(/(\d{4})-(\d{1,2})-(\d{1,2})/); return m?{y:+m[1],m:+m[2]-1,d:+m[3]}:null; }
function dms(ds){ return ds?new Date(ds.y,ds.m,ds.d).getTime():0; }
function matchVal(t,f,it){ const v=F(t,f); if(v==null) return false; return Array.isArray(v)?v.map(String).includes(it):String(v)===it; }
function valArr(t,f){ const v=F(t,f); if(v==null) return []; return Array.isArray(v)?v.map(String).filter(x=>x):[String(v)].filter(x=>x); }
function stats(list){
  const rrs=list.map(t=>num(F(t,"Risk Reward"))).filter(v=>v!==null);
  const avgRR=rrs.length?rrs.reduce((a,b)=>a+b,0)/rrs.length:null;
  const wins=list.filter(t=>String(F(t,"Outcome")||"").toLowerCase()==="win").length;
  const losses=list.filter(t=>String(F(t,"Outcome")||"").toLowerCase()==="loss").length;
  const be=list.filter(t=>String(F(t,"Outcome")||"").toLowerCase()==="breakeven").length;
  const decided=wins+losses; const winRate=decided?wins/decided*100:null;
  const pnls=list.map(t=>pnlOf(t)).filter(v=>v!==null);
  const pnl=pnls.reduce((a,b)=>a+b,0);
  const gW=pnls.filter(v=>v>0).reduce((a,b)=>a+b,0);
  const gL=pnls.filter(v=>v<0).reduce((a,b)=>a+b,0);
  const pf=gL!==0?gW/Math.abs(gL):(gW>0?Infinity:null);
  const exp=pnls.length?pnl/pnls.length:null;
  const best=pnls.length?Math.max(...pnls):null, worst=pnls.length?Math.min(...pnls):null;
  const winP=pnls.filter(v=>v>0), lossP=pnls.filter(v=>v<0);
  const avgWin=winP.length?winP.reduce((a,b)=>a+b,0)/winP.length:null;
  const avgLoss=lossP.length?lossP.reduce((a,b)=>a+b,0)/lossP.length:null;
  const durs=list.map(t=>num(F(t,"Duration"))).filter(v=>v!==null);
  const avgDur=durs.length?durs.reduce((a,b)=>a+b,0)/durs.length:null;
  const durW=list.filter(t=>String(F(t,"Outcome")||"").toLowerCase()==="win").map(t=>num(F(t,"Duration"))).filter(v=>v!==null);
  const durL=list.filter(t=>String(F(t,"Outcome")||"").toLowerCase()==="loss").map(t=>num(F(t,"Duration"))).filter(v=>v!==null);
  const avgWinDur=durW.length?durW.reduce((a,b)=>a+b,0)/durW.length:null;
  const avgLossDur=durL.length?durL.reduce((a,b)=>a+b,0)/durL.length:null;
  /* streaks counted per trading DAY (net P&L of the day: >0 win day, <0 loss day) */
  const dayAgg={}; list.forEach(t=>{ const d=parseDate(F(t,"Date")); if(!d) return; const k=d.y*10000+d.m*100+d.d; if(!dayAgg[k]) dayAgg[k]={d,p:0}; dayAgg[k].p+=(num(String(F(t,"PnL")??"").replace(/[^0-9.\-]/g,""))||0); });
  const seq=Object.keys(dayAgg).sort((a,b)=>a-b).map(k=>({d:dayAgg[k].d,o:dayAgg[k].p>0?"win":dayAgg[k].p<0?"loss":"be"}));
  let cw=0,cl=0,mw=0,ml=0; seq.forEach(x=>{ if(x.o==="win"){cw++;cl=0;if(cw>mw)mw=cw;} else if(x.o==="loss"){cl++;cw=0;if(cl>ml)ml=cl;} });
  let curW=0,curL=0; for(let i=seq.length-1;i>=0;i--){ const o=seq[i].o; if(o!=="win"&&o!=="loss")break; if(curW>0){ if(o==="win")curW++; else break; } else if(curL>0){ if(o==="loss")curL++; else break; } else { if(o==="win")curW=1; else curL=1; } }
  const totalR=rrs.reduce((a,b)=>a+b,0);
  let sharpe=null; if(rrs.length>=2){ const mn=totalR/rrs.length; const vr=rrs.reduce((a,b)=>a+(b-mn)*(b-mn),0)/rrs.length; const sd=Math.sqrt(vr); sharpe=sd>0?mn/sd:null; }
  return {n:list.length,avgRR,winRate,pnl,wins,losses,be,gW,gL,pf,exp,best,worst,avgWin,avgLoss,avgDur,avgWinDur,avgLossDur,totalR,sharpe,maxWinStreak:mw,maxLossStreak:ml,curWinStreak:curW,curLossStreak:curL};
}
function fmtDur(min){ if(min===null||min===undefined) return "–"; min=Math.round(min); if(min<60) return min+"m"; const h=Math.floor(min/60),m=min%60; return h+"h"+(m?" "+m+"m":""); }
/* ---- Payout / Eval tracker ---- */
function acctDaily(name){
  const sub=allTrades.filter(t=>valArr(t,"Account").includes(name));
  const dayMap={};
  const mult=ACC_MULT[name]||1;
  sub.forEach(t=>{ const d=parseDate(F(t,"Date")); if(!d) return; const k=d.y*10000+d.m*100+d.d; dayMap[k]=(dayMap[k]||0)+(num(F(t,"PnL"))||0); });
  const days=Object.keys(dayMap).map(k=>({k:+k,p:dayMap[k]})).sort((a,b)=>a.k-b.k);
  let cum=0,peak=0; days.forEach(d=>{ cum+=d.p; if(cum>peak)peak=cum; });
  return {profit:cum*mult,peak:peak*mult,green:days.filter(d=>d.p>=150).length,nDays:days.length};
}
function trackerTable(container,accts,funded){
  if(!accts.length){ container.createDiv({cls:"tjx-emptxt",text: funded
    ? 'No funded accounts yet — set an account note’s "Account Type" to Funded.'
    : 'No eval accounts yet — set an account note’s "Account Type" to Evaluation.'}); return; }
  const cN=(tr,txt,cls)=>{ const td=tr.createEl("td",{text:txt}); td.addClass("num"); if(cls&&cls.trim())td.addClass(cls); return td; };
  const tbl=container.createEl("table",{cls:"tjx-tbl"});
  const heads=funded?["Account","Profit","Trailing DD","Room to DD","Target","Green Days","Payout?","Payout $"]
                    :["Account","Profit","Trailing DD","Room to DD","Target","Status"];
  const hr=tbl.createEl("thead").createEl("tr"); heads.forEach((h,i)=>{const th=hr.createEl("th",{text:h}); if(i>0)th.style.textAlign="right";});
  const tb=tbl.createEl("tbody");
  accts.forEach(a=>{
    const name=String(F(a,"Account")||a.file.name);
    const mult=ACC_MULT[name]||1;
    const ddLimit=((num(F(a,"Max Drawdown"))!==null)?num(F(a,"Max Drawdown")):2000)*mult;
    const target=((num(F(a,"Profit Target"))!==null)?num(F(a,"Profit Target")):(funded?7500:3000))*mult;
    const m=acctDaily(name);
    const green=m.green;
    const sp=(num(F(a,"Start PnL"))!==null)?num(F(a,"Start PnL"))*mult:0;
    const drRaw=num(F(a,"DD Room"));
    let profit,ddRel,room;
    const asOf=parseDate(F(a,"As Of")); const bal=num(F(a,"Balance")); const ie=num(F(a,"Initial Equity"));
    let after=null; if(asOf){ const ak=asOf.y*10000+asOf.m*100+asOf.d; after=allTrades.filter(t=>valArr(t,"Account").includes(name)).reduce((s2,t)=>{ const d=parseDate(F(t,"Date")); if(!d) return s2; const k=d.y*10000+d.m*100+d.d; return k>ak?s2+(num(F(t,"PnL"))||0):s2; },0); }
    if(drRaw!==null&&after!==null){ profit=((bal!==null&&ie!==null)?(bal-ie):sp)*mult+after; room=drRaw*mult+after; ddRel=profit-room; }
    else if(drRaw!==null){ profit=sp+m.profit; room=drRaw*mult+m.profit; ddRel=profit-room; }
    else { profit=m.profit; ddRel=Math.min(0,m.peak-ddLimit); room=profit-ddRel; }
    const pct=Math.max(0,Math.round(profit/(target||1)*100));
    const tr=tb.createEl("tr"); const blown=/blown/i.test(String(F(a,"Status")||"")); if(blown) tr.addClass("blown");
    tr.createEl("td",{text:name+(blown?"  💀 blown":"")});
    cN(tr,money(profit), profit>0?"tjx-pos":profit<0?"tjx-neg":"tjx-mut");
    cN(tr,money(ddRel), ddRel<0?"tjx-neg":"tjx-mut");
    cN(tr,money(room), room>0?"tjx-pos":"tjx-neg");
    cN(tr,money(profit)+" / "+money(target)+" ("+pct+"%)", profit>=target?"tjx-pos":"");
    if(funded){
      const elig=green>=5;
      cN(tr, green+"/5", elig?"tjx-pos":"tjx-mut");
      cN(tr, elig?"✅ Yes":"❌ No", elig?"tjx-pos":"tjx-neg");
      const payout=Math.max(0,profit)*0.9/2;
      cN(tr, money(payout), payout>0?"tjx-pos":"tjx-mut");
    } else {
      let st,cls;
      if(profit>=target){st="✅ Passed";cls="tjx-pos";}
      else if(profit<=ddRel){st="❌ Blown";cls="tjx-neg";}
      else {st="In Progress ("+pct+"%)";cls="tjx-mut";}
      cN(tr,st,cls);
    }
  });
}
function trackerCard(parent){
  const card=parent.createDiv({cls:"tjx-card wide"});
  const bar=card.createDiv({cls:"tjx-tabs"}); const body=card.createDiv(); const btns=[]; let active=0;
  const funded=accountPages.filter(a=>/fund/i.test(String(F(a,"Account Type")||"")));
  const evals=accountPages.filter(a=>/eval|combine/i.test(String(F(a,"Account Type")||"")));
  const tabs=[{label:"Funded Accounts",funded:true,accts:funded},{label:"Eval Accounts",funded:false,accts:evals}];
  function draw(){ body.empty(); const t=tabs[active]; trackerTable(body,t.accts,t.funded);
    body.createDiv({cls:"tjx-note",text: t.funded
      ? "Figures are ×Multiplier totals across your copied accounts. Trailing DD ratchets up with each new end-of-day high and locks once you're up the DD amount. Room = cushion before the DD line. Payout = (profit − 10%) ÷ 2; eligible after 5 days of $150+ (per account)."
      : "Figures are ×Multiplier totals across your copied accounts. Passed when Profit ≥ target; Blown if equity reaches the DD line."});
    btns.forEach((b,i)=>{ if(i===active)b.classList.add("on"); else b.classList.remove("on"); }); }
  tabs.forEach((t,i)=>{ const b=bar.createEl("button",{cls:"tjx-tab",text:t.label}); btns.push(b); b.onclick=()=>{active=i;draw();}; });
  draw();
}
function money(v){ const a=Math.abs(v); const s=a>=1000?a.toLocaleString(undefined,{maximumFractionDigits:0}):a.toLocaleString(undefined,{maximumFractionDigits:2}); return (v<0?"-$":"$")+s; }
function fRR(v){ return v===null?"–":(v>0?"+":"")+v.toFixed(2)+"R"; }
function fWR(v){ return v===null?"–":Math.round(v)+"%"; }
function fPF(v){ return v===null?"–":(v===Infinity?"∞":v.toFixed(2)); }

/* ---------- 4. SVG charts ---------- */
function svgEl(tag,attrs){ const e=document.createElementNS(NS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }
function donut(parent, segs, centerBig, centerSmall){
  const sz=132,r=52,sw=20,c=2*Math.PI*r,cx=sz/2,cy=sz/2;
  const total=segs.reduce((a,s)=>a+s.value,0);
  const svg=svgEl("svg",{viewBox:`0 0 ${sz} ${sz}`,width:sz,height:sz});
  svg.appendChild(svgEl("circle",{cx,cy,r,fill:"none",stroke:"rgba(140,135,160,.16)","stroke-width":sw}));
  let off=0;
  if(total>0) segs.forEach(s=>{ if(s.value<=0) return; const len=s.value/total*c;
    svg.appendChild(svgEl("circle",{cx,cy,r,fill:"none",stroke:s.color,"stroke-width":sw,
      "stroke-dasharray":`${len} ${c-len}`,"stroke-dashoffset":-off,transform:`rotate(-90 ${cx} ${cy})`,"stroke-linecap":"butt"})); off+=len; });
  const t1=svgEl("text",{x:cx,y:cy-2,"text-anchor":"middle","font-size":"19","font-weight":"800",fill:"currentColor"}); t1.textContent=centerBig;
  const t2=svgEl("text",{x:cx,y:cy+15,"text-anchor":"middle","font-size":"9",fill:"#8c87a0"}); t2.textContent=centerSmall||"";
  svg.appendChild(t1); svg.appendChild(t2);
  parent.appendChild(svg);
}
function donutCard(parent,title,tag,segs,centerBig,centerSmall){
  const card=parent.createDiv({cls:"tjx-card"});
  const h=card.createEl("h3"); h.createSpan({text:title}); if(tag) h.createSpan({cls:"tag",text:tag});
  const wrap=card.createDiv({cls:"tjx-donutwrap"});
  const dholder=wrap.createDiv(); donut(dholder,segs,centerBig,centerSmall);
  const leg=wrap.createDiv({cls:"tjx-legend"});
  segs.forEach(s=>{ const row=leg.createDiv(); const dot=row.createSpan({cls:"dot"}); dot.style.background=s.color;
    row.createSpan({text:s.label}); row.createSpan({cls:"lg-v",text:String(s.value)}); });
}
/* small ring donut for a KPI tile */
function miniDonut(parent, segs){
  const sz=48,r=18,sw=7,c=2*Math.PI*r,cx=sz/2,cy=sz/2; const total=segs.reduce((a,s)=>a+s.value,0);
  const svg=svgEl("svg",{viewBox:`0 0 ${sz} ${sz}`,width:sz,height:sz});
  svg.appendChild(svgEl("circle",{cx,cy,r,fill:"none",stroke:"rgba(140,135,160,.18)","stroke-width":sw}));
  let off=0; if(total>0) segs.forEach(s=>{ if(s.value<=0)return; const len=s.value/total*c;
    svg.appendChild(svgEl("circle",{cx,cy,r,fill:"none",stroke:s.color,"stroke-width":sw,"stroke-dasharray":`${len} ${c-len}`,"stroke-dashoffset":-off,transform:`rotate(-90 ${cx} ${cy})`})); off+=len; });
  parent.appendChild(svg);
}
/* tiny sparkline of a cumulative series */
function sparkline(parent, vals){
  if(!vals||vals.length<2){ parent.createDiv({cls:"tjx-sparkpad"}); return; }
  const W=150,H=34; const mn=Math.min(...vals),mx=Math.max(...vals),rng=(mx-mn)||1;
  const X=i=>i/(vals.length-1)*W, Y=v=>H-2-((v-mn)/rng)*(H-4);
  const up=vals[vals.length-1]>=0; const col=up?"#34d399":"#fb7185";
  const svg=svgEl("svg",{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:"none"}); svg.setAttribute("class","tjx-spark");
  let d=""; vals.forEach((v,i)=>{ d+=(i?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)+" "; });
  svg.appendChild(svgEl("path",{d:d+`L ${W} ${H} L 0 ${H} Z`,fill:up?"rgba(52,211,153,.16)":"rgba(251,113,133,.16)"}));
  svg.appendChild(svgEl("path",{d,fill:"none",stroke:col,"stroke-width":1.8}));
  parent.appendChild(svg);
}
function equitySeries(list){ const seq=list.map(t=>({d:parseDate(F(t,"Date")),p:pnlOf(t)||0})).filter(x=>x.d).sort((a,b)=>dms(a.d)-dms(b.d)); let c=0; return seq.map(x=>c+=x.p); }
function scopeAccounts(){ if(!selAccts.length||selAccts.length>=accountNames.length) return accountPages; const s=new Set(selAccts); return accountPages.filter(a=>s.has(String(F(a,"Account")||a.file.name))); }
function baseEquity(sel){ return scopeAccounts(sel).reduce((s,a)=>{ const nm=String(F(a,"Account")||a.file.name); return s+(num(F(a,"Initial Equity"))||0)*(ACC_MULT[nm]||1); },0); }
function maxDDinfo(list,sel){
  const seq=list.map(t=>({d:parseDate(F(t,"Date")),p:pnlOf(t)||0})).filter(x=>x.d).sort((a,b)=>dms(a.d)-dms(b.d));
  const base=baseEquity(sel); let cum=0,peakBal=base,amt=0,pct=null;
  seq.forEach(x=>{ cum+=x.p; const bal=base+cum; if(bal>peakBal)peakBal=bal; const draw=peakBal-bal; if(draw>amt){ amt=draw; pct=base>0?draw/base*100:(peakBal>0?draw/peakBal*100:null); } });
  return {amt,pct};
}
function ddAvailable(sel){ return scopeAccounts(sel).reduce((sum,a)=>{ const nm=String(F(a,"Account")||a.file.name); const mult=ACC_MULT[nm]||1; const ddLimit=((num(F(a,"Max Drawdown"))!==null)?num(F(a,"Max Drawdown")):2000)*mult; const m=acctDaily(nm); return sum+(m.profit-Math.min(0,m.peak-ddLimit)); },0); }
/* advanced balance curve: daily R bars + cumulative balance line (dual axes) */
function balanceCurve(parent, trades, sel){
  const card=parent.createDiv({cls:"tjx-card wide"});
  card.createEl("h3").createSpan({text:"Account Balance Curve"});
  const dm={};
  trades.forEach(t=>{ const d=parseDate(F(t,"Date")); if(!d)return; const k=d.y*10000+d.m*100+d.d; const o=dm[k]||(dm[k]={pnl:0,r:0,y:d.y,m:d.m,d:d.d}); o.pnl+=pnlOf(t)||0; const rr=num(F(t,"Risk Reward")); if(rr!==null)o.r+=rr; });
  const days=Object.values(dm).sort((a,b)=>(a.y*10000+a.m*100+a.d)-(b.y*10000+b.m*100+b.d));
  if(!days.length){ card.createDiv({cls:"tjx-emptxt",text:"Log trades with dates to see your balance curve."}); return; }
  const base=baseEquity(sel); let cum=base; const bal=days.map(x=>cum+=x.pnl);
  const W=940,H=320,pl=58,pr=50,pt=22,pb=58, n=days.length;
  const bMin=Math.min(base,...bal), bMax=Math.max(base,...bal), bR=(bMax-bMin)||1;
  const rMax=Math.max(1,...days.map(d=>d.r)), rMin=Math.min(-1,...days.map(d=>d.r)), rR=(rMax-rMin)||1;
  const xs=(W-pl-pr)/n, xc=i=>pl+xs*(i+0.5);
  const yB=v=>pt+(1-(v-bMin)/bR)*(H-pt-pb);
  const yR=v=>pt+(1-(v-rMin)/rR)*(H-pt-pb);
  const svg=svgEl("svg",{viewBox:`0 0 ${W} ${H}`,width:"100%"}); svg.style.height="340px";
  const defs=svgEl("defs",{}); const g=svgEl("linearGradient",{id:"tjxbg",x1:0,y1:0,x2:0,y2:1});
  g.appendChild(svgEl("stop",{offset:"0%","stop-color":"#34d399","stop-opacity":".30"})); g.appendChild(svgEl("stop",{offset:"100%","stop-color":"#34d399","stop-opacity":"0"})); defs.appendChild(g); svg.appendChild(defs);
  // left $ axis gridlines
  [bMax,(bMax+bMin)/2,bMin].forEach(gv=>{ const y=yB(gv); svg.appendChild(svgEl("line",{x1:pl,y1:y,x2:W-pr,y2:y,stroke:"rgba(140,135,160,.14)","stroke-width":1}));
    const tx=svgEl("text",{x:pl-8,y:y+3,"text-anchor":"end","font-size":"9.5",fill:"#8c87a0"}); tx.textContent=money(gv); svg.appendChild(tx); });
  // right R axis labels + zero R dashed line
  [rMax,0,rMin].forEach(gv=>{ const y=yR(gv); if(gv===0) svg.appendChild(svgEl("line",{x1:pl,y1:y,x2:W-pr,y2:y,stroke:"rgba(94,155,255,.45)","stroke-width":1.2,"stroke-dasharray":"4 4"}));
    const tx=svgEl("text",{x:W-pr+8,y:y+3,"text-anchor":"start","font-size":"9.5",fill:"#8c87a0"}); tx.textContent=(gv>0?"+":"")+gv.toFixed(0)+"R"; svg.appendChild(tx); });
  // daily R bars
  days.forEach((dd,i)=>{ const x=xc(i), bw=Math.min(26,xs*0.55), y0=yR(0), y1=yR(dd.r), top=Math.min(y0,y1), h=Math.max(1,Math.abs(y1-y0));
    svg.appendChild(svgEl("rect",{x:x-bw/2,y:top,width:bw,height:h,rx:3,fill: dd.r>0?"rgba(52,211,153,.45)":dd.r<0?"rgba(251,113,133,.4)":"rgba(140,135,160,.3)"})); });
  // balance area + line + dots
  const x0=pl; let dpath="M "+x0.toFixed(1)+" "+yB(base).toFixed(1)+" "; bal.forEach((v,i)=>{ dpath+="L "+xc(i).toFixed(1)+" "+yB(v).toFixed(1)+" "; });
  svg.appendChild(svgEl("path",{d:dpath+`L ${xc(n-1)} ${yB(bMin)} L ${x0} ${yB(bMin)} Z`,fill:"url(#tjxbg)"}));
  svg.appendChild(svgEl("path",{d:dpath,fill:"none",stroke:"#34d399","stroke-width":2.2,"stroke-linejoin":"round","class":"tjx-balanceline","pathLength":"1"}));
  svg.appendChild(svgEl("circle",{cx:x0,cy:yB(base),r:3.4,fill:"var(--card)",stroke:"#8c87a0","stroke-width":2}));
  { const st=svgEl("text",{x:x0+5,y:yB(base)-7,"text-anchor":"start","font-size":"8.5","font-weight":"700",fill:"#8c87a0"}); st.textContent=money(base); svg.appendChild(st); }
  bal.forEach((v,i)=>{ svg.appendChild(svgEl("circle",{cx:xc(i),cy:yB(v),r:3.4,fill:"var(--card)",stroke:"#34d399","stroke-width":2})); });
  // R-bar value labels — drawn last so they sit above the line + nodes
  if(n<=22) days.forEach((dd,i)=>{ const x=xc(i), y0=yR(0), y1=yR(dd.r), top=Math.min(y0,y1), h=Math.max(1,Math.abs(y1-y0)); const col=dd.r>0?"#34d399":dd.r<0?"#fb7185":"#8c87a0"; const up=dd.r>=0;
    const lm=svgEl("text",{x:x,y:up?top-14:top+h+22,"text-anchor":"middle","font-size":"8.5","font-weight":"700",fill:col,"paint-order":"stroke","stroke":"#0d0d0f","stroke-width":"3","stroke-linejoin":"round"}); lm.textContent=(dd.pnl>=0?"+":"")+money(dd.pnl); svg.appendChild(lm);
    const lt=svgEl("text",{x:x,y:up?top-4:top+h+11,"text-anchor":"middle","font-size":"8",fill:col,"fill-opacity":"0.75","paint-order":"stroke","stroke":"#0d0d0f","stroke-width":"2.6","stroke-linejoin":"round"}); lt.textContent=(up?"+":"")+dd.r.toFixed(1)+"R"; svg.appendChild(lt); });
  // x date labels (thin out if many)
  const step=Math.ceil(n/12); days.forEach((dd,i)=>{ if(i%step!==0 && i!==n-1) return; const tx=svgEl("text",{x:xc(i),y:H-14,"text-anchor":"middle","font-size":"8.5",fill:"#8c87a0"}); tx.textContent=dd.d+" "+MONTHS[dd.m].slice(0,3); svg.appendChild(tx); });
  card.appendChild(svg);
}
function barColor(wr){ return wr===null?"rgba(140,135,160,.5)":(wr>=50?"#34d399":"#fb7185"); }
const mField=(field)=>((t,it)=>matchVal(t,field,it));
const mDeriv=(getter)=>((t,it)=>getter(t).includes(it));
function renderRows(container,items,matchFn,list){
  const rows=items.map(it=>({it,s:stats(list.filter(t=>matchFn(t,it)))}));
  const maxN=Math.max(1,...rows.map(r=>r.s.n));
  const head=container.createDiv({cls:"tjx-row"});
  head.createDiv({cls:"nm",text:""}); head.createDiv({text:""});
  ["R","Win","#"].forEach(t=>{ const e=head.createDiv({cls:"tjx-r",text:t}); e.style.color="var(--mut)"; e.style.fontSize=".82em"; });
  if(!rows.length){ container.createDiv({cls:"tjx-emptxt",text:"No options yet — add some in the config note."}); return; }
  rows.forEach(({it,s})=>{
    const row=container.createDiv({cls:"tjx-row"});
    const nm=row.createDiv({cls:"nm",text:it}); nm.setAttribute("title",it);
    const tr=row.createDiv({cls:"tjx-track"}); const fl=tr.createDiv({cls:"tjx-fill"});
    fl.style.width=(s.n/maxN*100)+"%"; fl.style.background=barColor(s.winRate);
    row.createDiv({cls:"tjx-r "+(s.avgRR===null?"tjx-mut":s.avgRR>=0?"tjx-pos":"tjx-neg"),text:s.avgRR===null?"–":s.avgRR.toFixed(2)});
    row.createDiv({cls:"tjx-wr "+(s.winRate===null?"tjx-mut":s.winRate>=50?"tjx-pos":"tjx-neg"),text:fWR(s.winRate)});
    row.createDiv({cls:"tjx-n",text:String(s.n)});
  });
}
function categoryCard(parent,title,def,list,wide){
  const card=parent.createDiv({cls:"tjx-card"+(wide?" wide":"")});
  card.createEl("h3").createSpan({text:title});
  renderRows(card, def.slice(1), mField(def[0]), list);
}
/* tabs: [{label, items, match}] where match = (trade,item)=>bool */
function tabbedCard(parent,title,tabs,list){
  const card=parent.createDiv({cls:"tjx-card wide"});
  if(title) card.createEl("h3").createSpan({text:title});
  const bar=card.createDiv({cls:"tjx-tabs"}); const body=card.createDiv(); const btns=[]; let active=0;
  function draw(){ body.empty(); const t=tabs[active]; renderRows(body,t.items,t.match,list);
    btns.forEach((b,i)=>{ if(i===active) b.classList.add("on"); else b.classList.remove("on"); }); }
  tabs.forEach((t,i)=>{ const b=bar.createEl("button",{cls:"tjx-tab",text:t.label}); btns.push(b); b.onclick=()=>{ active=i; draw(); }; });
  draw();
}

/* Desk OS (2026-12-09): shared data spine + "Risk & Discipline" section — 11 - Claude/Apps/Core/drk-data.js · 11 - Claude/Apps/Desk/analytics-desk.js */
try { await (new Function("app", await app.vault.adapter.read("11 - Claude/Apps/Core/drk-data.js")))(app); (new Function("app", await app.vault.adapter.read("11 - Claude/Apps/Desk/analytics-desk.js")))(app); } catch (e) { console.warn("Desk OS:", e); }
/* ---------- 5. State + render ---------- */
const accountNames=accountPages.map(a=>String(F(a,"Account")||a.file.name)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
const ST=(window.__TJX=window.__TJX||{});
let selAcc = ST.selAcc!==undefined?ST.selAcc:"All Accounts";
const isBlown=nm=>{ const a=accountPages.find(x=>String(F(x,"Account")||x.file.name)===nm); return a&&/blown|inactive|closed|failed/i.test(String(F(a,"Status")||"")); };
let selAccts = Array.isArray(ST.selAccts)?ST.selAccts.filter(n=>accountNames.includes(n)):(accountNames.filter(n=>!isBlown(n)).length?accountNames.filter(n=>!isBlown(n)):accountNames.slice());
const now=new Date(); let calY=ST.calY!==undefined?ST.calY:now.getFullYear(), calM=ST.calM!==undefined?ST.calM:now.getMonth();
function tradesFor(){ const all=!selAccts.length||selAccts.length>=accountNames.length; const s=new Set(selAccts); const out=[]; allTrades.forEach(t=>{ const accs=valArr(t,"Account"); if(!accs.length){ if(all)out.push(t); return; } accs.forEach(x=>{ if(all||s.has(x)) out.push(t); }); }); return out; }
function accountPicker(bar){
  const wrap=bar.createDiv({cls:"tjx-acctpick"});
  const all=!selAccts.length||selAccts.length>=accountNames.length;
  const chip=(label,on,fn)=>{ const c=wrap.createDiv({cls:"tjx-acctchip"+(on?" on":"")+(label!=="All"&&isBlown(label)?" blown":"")}); c.createSpan({cls:"bx",text:on?"✓":"○"}); c.createSpan({text:label.replace(/^50k Topstep /,"")+(label!=="All"&&isBlown(label)?" · blown":"")}); c.onclick=fn; };
  chip("All",all,()=>{ selAccts=accountNames.slice(); ST.selAccts=selAccts; render(); });
  /* click = show ONLY that account (from "All"); then click others to add / remove them */
  accountNames.forEach(nm=>chip(nm, !all&&selAccts.includes(nm), ()=>{ let cur=all?[]:selAccts.slice(); cur=cur.includes(nm)?cur.filter(x=>x!==nm):cur.concat([nm]); if(!cur.length)cur=accountNames.slice(); selAccts=cur; ST.selAccts=cur; render(); }));
}
let mode=ST.mode||"analytics", galGrade=ST.galGrade||"All", galMist=ST.galMist||"All", weekOffset=ST.weekOffset||0, monthOffset=ST.monthOffset||0;
const WK_FOLDER="08 - Journal/Weekly Reviews";
const MO_FOLDER="08 - Journal/Monthly Reviews";
async function ensureFolder(p){ let cur=""; for(const seg of p.split("/")){ cur=cur?cur+"/"+seg:seg; if(!app.vault.getAbstractFileByPath(cur)){ try{ await app.vault.createFolder(cur); }catch(e){} } } }
/* reviews live inside their week / month folder (helpers from drk-journal.js) */
const rP=(k,a)=>{ const J=window.DrkJournal; return J&&J.reviewPath?J.reviewPath(k,a):(k==="week"?`${WK_FOLDER}/Week of ${a}.md`:`${MO_FOLDER}/Month of ${a.slice(0,7)}.md`); };
const rF=(k,a)=>{ const J=window.DrkJournal; return J&&J.reviewFile?J.reviewFile(k,a):app.vault.getAbstractFileByPath(rP(k,a)); };
function weekTemplate(monStr,label){ return `---\ntype: weekly-review\nWeek Of: ${monStr}\nWell: ""\nWrong: ""\nFocus: ""\nNotes: ""\nReview Link: ""\nOutlook Link: ""\n---\n`; }
function renderWeekly(root){
  /* ===== Weekly Review v3 — the story of the week, built from outlooks + trades + reviews ===== */
  if(!document.getElementById("wr3-css")){ const s=document.createElement("style"); s.id="wr3-css"; s.textContent=`
.wr{--up:#4ade80;--dn:#f87171;--am:#fbbf24;--t1:rgba(255,255,255,.94);--t2:rgba(255,255,255,.55);--t3:rgba(255,255,255,.28);--ln:rgba(255,255,255,.075);max-width:980px;margin:0 auto}
@keyframes wrIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.wr>*{animation:wrIn .6s cubic-bezier(.16,1,.3,1) both}
.wr-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:6px 0 26px}
.wr-k{font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:var(--t3)}
.wr-h1{font-size:2.6em;font-weight:200;letter-spacing:-.035em;line-height:1.05;margin-top:8px;background:linear-gradient(180deg,#fff 30%,rgba(255,255,255,.5));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.wr-pnl{text-align:right}.wr-pnl .v{font-size:2.2em;font-weight:300;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.wr-nav{display:flex;gap:8px;margin-top:12px}
.wr-pill{font-size:12px;color:var(--t2);border:1px solid var(--ln);border-radius:999px;padding:5px 14px;cursor:pointer;background:none;transition:all .2s}
.wr-pill:hover{color:#000;background:#fff;border-color:#fff}
.wr-sec{font-size:10px;letter-spacing:.26em;text-transform:uppercase;color:var(--t2);font-weight:600;margin:30px 0 12px;display:flex;align-items:center;gap:14px}
.wr-sec:after{content:"";flex:1;height:1px;background:var(--ln)}
.wr-card{border:1px solid var(--ln);border-radius:16px;padding:16px 18px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0))}
.wr-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.wr-4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.wr-5{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.wr-kv{display:grid;grid-template-columns:110px 1fr auto;gap:10px;align-items:baseline;padding:8px 0;border-top:1px solid rgba(255,255,255,.045)}
.wr-kv:first-of-type{border-top:0}
.wr-kv .l{font-size:11px;color:var(--t3);letter-spacing:.08em}.wr-kv .x{font-size:14px;font-weight:500}
.wr-chip{font-size:11px;padding:2px 9px;border-radius:999px;border:1px solid var(--ln);color:var(--t3);white-space:nowrap}
.wr-chip.ok{color:var(--up);border-color:rgba(74,222,128,.35)}.wr-chip.no{color:var(--dn);border-color:rgba(248,113,113,.35)}
.wr-day{border:1px solid var(--ln);border-radius:14px;padding:12px 12px 10px;min-height:118px;cursor:pointer;transition:border-color .2s,transform .2s;background:rgba(255,255,255,.015)}
.wr-day:hover{border-color:rgba(255,255,255,.22);transform:translateY(-2px)}
.wr-day.none{cursor:default;opacity:.45}.wr-day.none:hover{transform:none;border-color:var(--ln)}
.wr-dn{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--t3)}
.wr-db{display:flex;align-items:center;gap:7px;margin-top:9px;font-size:14px;font-weight:500}
.wr-dot{width:7px;height:7px;border-radius:50%;background:var(--t3);flex:none}
.wr-dot.up{background:var(--up);box-shadow:0 0 8px var(--up)}.wr-dot.dn{background:var(--dn);box-shadow:0 0 8px var(--dn)}
.wr-dp{font-size:11px;color:var(--t2);margin-top:4px;line-height:1.3;min-height:28px}
.wr-dt{display:flex;justify-content:space-between;margin-top:8px;font-size:12px;font-variant-numeric:tabular-nums}
.wr-big{font-size:1.5em;font-weight:500;letter-spacing:-.02em;margin-top:9px;font-variant-numeric:tabular-nums}
.wr-s{font-size:11px;color:var(--t2);margin-top:5px}
.wr-bar{height:4px;border-radius:2px;background:var(--ln);margin-top:10px;overflow:hidden;display:flex}
.wr-row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.045);font-size:13px}
.wr-row:first-of-type{border-top:0}
.wr-focus{border:1px solid rgba(251,191,36,.28);background:rgba(251,191,36,.05);border-radius:16px;padding:14px 18px;font-size:14px;line-height:1.5}
.wr-focus b{color:var(--am);font-weight:600}
.wr-ta{width:100%;min-height:96px;resize:vertical;background:rgba(255,255,255,.025);border:1px solid var(--ln);border-radius:12px;color:var(--t1);padding:10px 12px;font:inherit;font-size:13px;line-height:1.5;outline:none}
.wr-ta:focus{border-color:rgba(255,255,255,.35)}
.wr-bh{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--t3);margin-bottom:8px}
.wr-links{display:flex;gap:8px;flex-wrap:wrap}
.wr .up{color:var(--up)}.wr .dn{color:var(--dn)}.wr .mu{color:var(--t3)}
@media(max-width:760px){.wr-2,.wr-4{grid-template-columns:1fr 1fr}.wr-5{grid-template-columns:1fr 1fr 1fr}}`; document.head.appendChild(s); }

  const today=new Date(); const base=new Date(today.getFullYear(),today.getMonth(),today.getDate()); base.setDate(base.getDate()+weekOffset*7);
  const dow=(base.getDay()+6)%7; const mon=new Date(base); mon.setDate(base.getDate()-dow); const fri=new Date(mon); fri.setDate(mon.getDate()+4); const sun=new Date(mon); sun.setDate(mon.getDate()+6);
  const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const monStr=ymd(mon); const prevMon=new Date(mon); prevMon.setDate(mon.getDate()-7);
  const one=(p,k)=>valArr(p,k)[0]||"";
  const tone=v=>/bull|buy|long/i.test(v)?"up":/bear|sell|short/i.test(v)?"dn":"";
  const sg=v=>(v>=0?"+":"−")+"$"+Math.abs(v).toLocaleString(undefined,{maximumFractionDigits:0});
  const openP=p=>p&&app.workspace.openLinkText(p.file?p.file.path:p,"",false);
  const dOf=p=>{ const d=parseDate(F(p,"Date")||F(p,"Outlook Date")); return d?ymd(new Date(d.y,d.m,d.d)):""; };
  const pages=dv.pages('"08 - Journal"').where(p=>!String(p.file.path).includes("/backup/")).array();
  const outs=pages.filter(p=>F(p,"type")==="daily-outlook"||F(p,"Outlook Date"));
  const W=pages.find(p=>(F(p,"type")==="weekly-outlook"&&String(F(p,"Week Of")||"").slice(0,10)===monStr)||String(F(p,"Outlook Week Of")||"").slice(0,10)===monStr);
  const legacyW=W&&F(W,"type")!=="weekly-outlook";
  const trades=tradesFor(selAcc).filter(t=>{ const d=dOf(t); return d>=monStr&&d<=ymd(sun); });
  const S=stats(trades);
  const rf=rF("week",monStr); const path=rf?rf.path:rP("week",monStr);
  const rfm=rf?(app.metadataCache.getFileCache(rf)?.frontmatter||{}):{};
  const pf=rF("week",ymd(prevMon)); const pfm=pf?(app.metadataCache.getFileCache(pf)?.frontmatter||{}):{};
  async function saveField(field,value){ let f=app.vault.getAbstractFileByPath(path); if(!f){ if(!String(value).trim())return; await ensureFolder(path.slice(0,path.lastIndexOf("/"))); try{ f=await app.vault.create(path, weekTemplate(monStr,"")); }catch(e){ f=app.vault.getAbstractFileByPath(path); } }
    if(f){ try{ await app.fileManager.processFrontMatter(f,(m)=>{ m[field]=value; }); }catch(e){} } }

  const wr=root.createDiv({cls:"wr"});
  /* hero */
  const hero=wr.createDiv({cls:"wr-hero"}); const hl=hero.createDiv();
  hl.createDiv({cls:"wr-k",text:"Weekly review"});
  hl.createDiv({cls:"wr-h1",text:`${MONTHS[mon.getMonth()].slice(0,3)} ${mon.getDate()} – ${MONTHS[fri.getMonth()].slice(0,3)} ${fri.getDate()}, ${fri.getFullYear()}`});
  const nav=hl.createDiv({cls:"wr-nav"});
  const b=(t,fn)=>{ const x=nav.createEl("button",{cls:"wr-pill",text:t}); x.onclick=fn; };
  b("← Prev",()=>{weekOffset--;render();}); if(weekOffset!==0) b("This week",()=>{weekOffset=0;render();}); b("Next →",()=>{weekOffset++;render();});
  const hr=hero.createDiv({cls:"wr-pnl"}); hr.createDiv({cls:"wr-k",text:`${S.n} trades · ${S.wins}W ${S.losses}L`});
  hr.createDiv({cls:"v "+(S.pnl>0?"up":S.pnl<0?"dn":"mu"),text:S.n?sg(S.pnl):"—"});

  /* last week's focus — closes the loop */
  if(pfm.Focus){ const f=wr.createDiv({cls:"wr-focus"}); f.innerHTML=`<b>Focus I set for this week</b> — `; f.appendText(String(pfm.Focus)); }

  /* plan vs reality */
  wr.createDiv({cls:"wr-sec",text:"Plan vs reality"});
  const pr=wr.createDiv({cls:"wr-2"});
  const kv=(c,l,v,chip,cls)=>{ const r=c.createDiv({cls:"wr-kv"}); r.createSpan({cls:"l",text:l}); r.createSpan({cls:"x "+(cls||""),text:v||"—"}); const ch=r.createSpan({cls:"wr-chip"+(chip==="Yes"?" ok":chip==="No"?" no":""),text:chip==="Yes"?"✓ right":chip==="No"?"✗ wrong":chip||""}); if(!chip) ch.style.visibility="hidden"; };
  const pc=pr.createDiv({cls:"wr-card"}); pc.createDiv({cls:"wr-bh",text:W&&!legacyW?"The plan · weekly outlook":"The plan"});
  if(W&&!legacyW){ const wb=one(W,"Weekly Bias"); kv(pc,"Bias",wb,"",tone(wb)); kv(pc,"Profile",one(W,"Weekly Profile")); kv(pc,"DOL",F(W,"Weekly DOL")?`${/sell/i.test(F(W,"Weekly DOL Side")||"")?"↓":"↑"} ${F(W,"Weekly DOL")}  ${one(W,"Weekly DOL Type")}`:""); const cb=one(W,"COT Bias"); kv(pc,"COT",cb,"",tone(cb)); }
  else { const p=pc.createDiv({cls:"wr-s",text:W?"Written before the new system — open it for the notes.":"No weekly outlook this week."}); p.style.padding="8px 0"; }
  const rc=pr.createDiv({cls:"wr-card"}); rc.createDiv({cls:"wr-bh",text:"What happened"});
  const tProf=(()=>{ const c={}; trades.forEach(t=>{ const v=one(t,"Weekly Profile"); if(v) c[v]=(c[v]||0)+1; }); return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0]||""; })();
  const ab=W?String(F(W,"Actual Weekly Bias")||""):""; const ap=W?String(F(W,"Actual Weekly Profile")||""):"";
  kv(rc,"Bias",ab,W?String(F(W,"Weekly Bias Correct")||""):"",tone(ab));
  kv(rc,"Profile",ap||tProf,W&&ap?String(F(W,"Weekly Profile Correct")||""):"");
  kv(rc,"DOL",W?String(F(W,"Weekly DOL Result")||""):"");
  kv(rc,"COT call","",W?String(F(W,"COT Correct")||""):"");
  if(W&&!legacyW&&!F(W,"Reviewed")){ const s=rc.createDiv({cls:"wr-s",text:"Not reviewed yet — Alt+T → “Review last week” fills this in."}); s.style.marginTop="8px"; }

  /* the five days */
  wr.createDiv({cls:"wr-sec",text:"The five days"});
  const g5=wr.createDiv({cls:"wr-5"});
  const dayStats={};
  for(let i=0;i<5;i++){
    const d=new Date(mon); d.setDate(mon.getDate()+i); const ds=ymd(d);
    const o=outs.find(x=>dOf(x)===ds); const dt=trades.filter(t=>dOf(t)===ds); const p=dt.reduce((a,t)=>a+(pnlOf(t)||0),0); dayStats[ds]={o,dt,p};
    const c=g5.createDiv({cls:"wr-day"+(!o&&!dt.length?" none":"")}); if(o||dt.length) c.onclick=()=>openP(o||dt[0]);
    c.createDiv({cls:"wr-dn",text:d.toLocaleDateString("en-US",{weekday:"short"})+" "+d.getDate()});
    const bias=o?one(o,"Daily Bias"):""; const db=c.createDiv({cls:"wr-db"}); db.createSpan({cls:"wr-dot "+tone(bias)});
    db.createSpan({text:o?(F(o,"type")==="daily-outlook"?(bias||"—"):"Outlook"):"No outlook"}).toggleClass("mu",!o);
    const bc=o?String(F(o,"Bias Correct")||""):""; const pcR=o?String(F(o,"Profile Correct")||""):"";
    c.createDiv({cls:"wr-dp",text:o&&F(o,"type")==="daily-outlook"?`${one(o,"Daily Profile")||"no profile"}${bc?"  ·  bias "+(bc==="Yes"?"✓":"✗"):""}${pcR?"  ·  prof "+(pcR==="Yes"?"✓":"✗"):""}`:o?"legacy outlook":""});
    const tr=c.createDiv({cls:"wr-dt"}); tr.createSpan({cls:"mu",text:dt.length?`${dt.length} trade${dt.length>1?"s":""}${o&&F(o,"Locked")?" · 🔒":""}`:(o&&F(o,"Locked")?"🔒 no trade":"")});
    tr.createSpan({cls:dt.length?(p>=0?"up":"dn"):"mu",text:dt.length?sg(p):""});
  }

  /* execution */
  wr.createDiv({cls:"wr-sec",text:"Execution"});
  const g4=wr.createDiv({cls:"wr-4"});
  const sum=l=>l.reduce((a,t)=>a+(pnlOf(t)||0),0);
  const kc=(k,big,cls,sub,split)=>{ const c=g4.createDiv({cls:"wr-card"}); c.createDiv({cls:"wr-k",text:k}); c.createDiv({cls:"wr-big "+(cls||""),text:big}); c.createDiv({cls:"wr-s",text:sub});
    if(split){ const bar=c.createDiv({cls:"wr-bar"}); const tot=split[0]+split[1]||1; const a=bar.createDiv(); a.style.cssText=`width:${split[0]/tot*100}%;background:var(--up)`; const z=bar.createDiv(); z.style.cssText=`width:${split[1]/tot*100}%;background:var(--dn)`; } };
  kc("Win rate",S.winRate==null?"—":Math.round(S.winRate)+"%","",`${S.wins} wins · ${S.losses} losses${S.be?" · "+S.be+" BE":""}`,[S.wins,S.losses]);
  const inP=trades.filter(t=>F(t,"In Plan")==="Yes"), offP=trades.filter(t=>F(t,"In Plan")==="No");
  kc("In plan vs off plan",inP.length||offP.length?`${sg(sum(inP))} / ${sg(sum(offP))}`:"—",sum(offP)<0?"dn":"",`${inP.length} in plan · ${offP.length} off plan`);
  const outFor=t=>dayStats[dOf(t)]?.o;
  const withB=[],against=[]; trades.forEach(t=>{ const o=outFor(t); const bi=o?one(o,"Daily Bias"):""; const dir=one(t,"Direction"); if(!bi||!dir||bi==="Neutral") return; ((bi==="Bullish"&&dir==="Long")||(bi==="Bearish"&&dir==="Short")?withB:against).push(t); });
  kc("With bias / against",withB.length||against.length?`${sg(sum(withB))} / ${sg(sum(against))}`:"—",sum(against)<0?"dn":"",`${withB.length} with · ${against.length} against my locked bias`);
  const win=t=>{ const dd=parseDate(F(t,"Date")); if(!dd) return ""; const wd=new Date(dd.y,dd.m,dd.d).getDay(); const sb=valArr(t,"Silver Bullet").some(x=>/AM Silver/i.test(x)); const orx=valArr(t,"Opening Range").length>0;
    if((wd===2||wd===4)&&sb&&!orx) return "off"; if(wd===3&&orx&&!sb) return "off"; return (sb||orx)?"on":""; };
  const onW=trades.filter(t=>win(t)==="on"), offW=trades.filter(t=>win(t)==="off");
  kc("Playbook window",onW.length||offW.length?`${sg(sum(onW))} / ${sg(sum(offW))}`:"—",sum(offW)<0?"dn":"",`${onW.length} right window · ${offW.length} wrong (e.g. Thu SB)`);

  /* mistakes + mind */
  const g2=wr.createDiv({cls:"wr-2"}); g2.style.marginTop="12px";
  const mc=g2.createDiv({cls:"wr-card"}); mc.createDiv({cls:"wr-bh",text:"Mistakes · cost"});
  const mm={}; trades.forEach(t=>valArr(t,"Mistakes").forEach(x=>{ mm[x]=mm[x]||{n:0,p:0}; mm[x].n++; mm[x].p+=pnlOf(t)||0; }));
  const ml=Object.entries(mm).sort((a,b)=>a[1].p-b[1].p);
  if(!ml.length) mc.createDiv({cls:"wr-s",text:trades.length?"No mistakes logged 👌":"No trades this week."});
  ml.slice(0,5).forEach(([k,v])=>{ const r=mc.createDiv({cls:"wr-row"}); r.createSpan({text:`${k}${v.n>1?" ×"+v.n:""}`}); r.createSpan({cls:v.p<0?"dn":"up",text:sg(v.p)}); });
  const yc=g2.createDiv({cls:"wr-card"}); yc.createDiv({cls:"wr-bh",text:"Mind before the session"});
  const ps={}; Object.values(dayStats).forEach(x=>{ if(!x.o) return; const m=one(x.o,"Psychology"); if(!m) return; ps[m]=ps[m]||{d:0,p:0}; ps[m].d++; ps[m].p+=x.p; });
  if(!Object.keys(ps).length) yc.createDiv({cls:"wr-s",text:"Psychology comes from the daily outlooks."});
  Object.entries(ps).forEach(([k,v])=>{ const r=yc.createDiv({cls:"wr-row"}); r.createSpan({text:`${k} · ${v.d} day${v.d>1?"s":""}`}); r.createSpan({cls:v.p<0?"dn":v.p>0?"up":"mu",text:v.p?sg(v.p):"—"}); });

  /* my recap */
  wr.createDiv({cls:"wr-sec",text:"My recap"});
  const gr=wr.createDiv({cls:"wr-2"});
  const box=(field,title,ph)=>{ const c=gr.createDiv(); c.createDiv({cls:"wr-bh",text:title}); const ta=c.createEl("textarea",{cls:"wr-ta"}); ta.value=rfm[field]!=null?String(rfm[field]):""; ta.placeholder=ph; ta.onblur=()=>{ if(ta.value!==(rfm[field]??"")) saveField(field,ta.value); }; };
  box("Well","What I did well","Auto-filled by the Sunday review — edit freely…");
  box("Wrong","What I broke / did wrong","…");
  box("Focus","Focus for next week — shows on next week's review","One sentence. Make it a rule.");
  box("Notes","Notes","Anything else…");

  /* sources — found automatically */
  wr.createDiv({cls:"wr-sec",text:"Sources"});
  const lk=wr.createDiv({cls:"wr-links"});
  const L=(t,f)=>{ if(!f) return; const x=lk.createEl("button",{cls:"wr-pill",text:t+" ↗"}); x.onclick=()=>openP(f); };
  L("Weekly outlook",W);
  L("COT report",pages.find(p=>p.file.name===monStr+"-nasdaq-weekly-outlook"));
  L("Weekly approach",pages.find(p=>p.file.name==="Weekly Approach "+monStr));
  L("Review note",rf?{file:{path:rf.path}}:null);
  const ol=pages.find(p=>p.file.name==="Outlooks"); L("All outlooks",ol);
  if(!lk.childElementCount) lk.createDiv({cls:"wr-s",text:"Nothing linked for this week yet."});
}

function monthTemplate(ym,label){ return `---\ntype: monthly-review\nMonth Of: ${ym}\nWell: ""\nWrong: ""\nFocus: ""\nNotes: ""\nReview Link: ""\n---\n`; }
function renderMonthly(root){
  const h=root.createDiv({cls:"tjw-head"}); h.createEl("h2",{text:"📅 Monthly Journal"});
  root.createDiv({cls:"tjw-sub",text:"A quick recap of your month — the boxes save automatically. Add your full review link below."});
  const today=new Date(); const first=new Date(today.getFullYear(),today.getMonth()+monthOffset,1);
  const label=`${MONTHS[first.getMonth()]} ${first.getFullYear()}`;
  const nav=root.createDiv({cls:"tjw-nav"}); const pv=nav.createEl("button",{text:"← Previous"}); nav.createDiv({cls:"rng",text:label}); const nx=nav.createEl("button",{text:"Next →"});
  pv.onclick=()=>{monthOffset--;render();}; nx.onclick=()=>{monthOffset++;render();};
  const inMonth=tradesFor(selAcc).filter(t=>{ const d=parseDate(F(t,"Date")); return d&&d.y===first.getFullYear()&&d.m===first.getMonth(); });
  const s=stats(inMonth);
  const sr=root.createDiv({cls:"tjw-stats"}); const stat=(k,v,cls)=>{ const c=sr.createDiv({cls:"tjw-stat"}); const vv=c.createDiv({cls:"v",text:v}); if(cls)vv.addClass(cls); c.createDiv({cls:"k",text:k}); };
  stat("Trades",String(s.n)); stat("Wins",String(s.wins),"tjg-pos"); stat("Losses",String(s.losses),"tjg-neg"); stat("Net P&L",(s.pnl>=0?"+":"")+money(s.pnl), s.pnl>0?"tjg-pos":s.pnl<0?"tjg-neg":"");
  const ym=`${first.getFullYear()}-${String(first.getMonth()+1).padStart(2,"0")}`;
  const file=rF("month",ym+"-01"); const path=file?file.path:rP("month",ym+"-01"); const fm=file?(app.metadataCache.getFileCache(file)?.frontmatter||{}):{};
  async function saveField(field,value){ let f=app.vault.getAbstractFileByPath(path); if(!f){ if(!value.trim())return; await ensureFolder(path.slice(0,path.lastIndexOf("/"))); try{ f=await app.vault.create(path, monthTemplate(ym,label)); }catch(e){ f=app.vault.getAbstractFileByPath(path); } } if(f){ try{ await app.fileManager.processFrontMatter(f,(m)=>{ m[field]=value; }); }catch(e){} } }
  const grid=root.createDiv({cls:"tjw-grid"});
  const box=(field,icon,title)=>{ const c=grid.createDiv({cls:"tjw-box"}); const hd=c.createDiv({cls:"tjw-boxh"}); hd.createSpan({cls:"i",text:icon}); hd.createSpan({text:title}); const ta=c.createEl("textarea",{cls:"tjw-ta"}); ta.value=(fm[field]!=null?String(fm[field]):""); ta.placeholder="Type your recap…"; ta.onblur=()=>saveField(field,ta.value); };
  box("Well","✅","What did I do well?"); box("Wrong","❌","What did I break / do wrong?"); box("Focus","🎯","What to focus on next month?"); box("Notes","📝","Additional notes");
  root.createDiv({cls:"tjw-sec",text:"🔗 My Monthly Review"});
  const lr=root.createDiv({cls:"tjw-linkrow"}); const li=lr.createEl("input",{cls:"tjw-link"}); li.type="text"; li.placeholder="Paste the link to your own monthly review…"; li.value=(fm["Review Link"]!=null?String(fm["Review Link"]):""); li.onblur=()=>saveField("Review Link",li.value);
  const ob=lr.createEl("button",{cls:"tjw-btn",text:"Open ↗"}); ob.onclick=()=>{ const v=(li.value||"").trim(); if(!v)return; if(/^https?:\/\//i.test(v)) window.open(v); else app.workspace.openLinkText(v.replace(/^\[\[|\]\]$/g,""),"",false); };
}

/* ---- Gallery helpers ---- */
function gradeOf(t){ const a=valArr(t,"Alignment").length; if(a>=3)return{g:"A+",c:"ap"}; if(a===2)return{g:"A",c:"a"}; if(a===1)return{g:"B",c:"b"}; return{g:"Invalid",c:"inv"}; }
function mCount(t){ return valArr(t,"Mistakes").length; }
const IMG={};
function resolveLink(lk,src){ const dest=app.metadataCache.getFirstLinkpathDest(String(lk).split("#")[0],src); return dest?app.vault.getResourcePath(dest):null; }
/* Pick the image under the "TopstepX Review" (1m) marker; fall back to first image. */
async function buildImageCache(){
  for(const p of allTrades){ const tf=app.vault.getAbstractFileByPath(p.file.path); if(!tf){IMG[p.file.path]=null;continue;}
    const c=app.metadataCache.getFileCache(tf); const em=(c&&c.embeds)||[];
    const imgs=em.filter(e=>/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(String(e.link).split("#")[0]));
    let chosen=imgs.length?imgs[0]:null;
    if(imgs.length){ try{ const txt=await app.vault.cachedRead(tf); const lines=txt.split("\n"); let mk=-1;
      for(let i=0;i<lines.length;i++){ if(/topstep\s*x?\s*review/i.test(lines[i])){ mk=i; break; } }
      if(mk>=0){
        // end of the TopstepX Review section = next marker / heading (e.g. "Extra RoadMap")
        let end=lines.length;
        for(let i=mk+1;i<lines.length;i++){ const ln=lines[i]; if(/extra\s*road\s*map/i.test(ln)||/<mark/i.test(ln)||/^#{1,6}\s/.test(ln.trim())||/^==.*==$/.test(ln.trim())){ end=i; break; } }
        const within=imgs.filter(e=>e.position&&e.position.start&&e.position.start.line>=mk&&e.position.start.line<end).sort((a,b)=>a.position.start.line-b.position.start.line);
        chosen = within.length ? within[0] : null;   // no image in the TopstepX section → show placeholder, not another section's image
      }
    }catch(e){} }
    let src=chosen?resolveLink(chosen.link,p.file.path):null;
    if(!src){ const fmImg=F(p,"Chart")||F(p,"Image"); if(fmImg) src=resolveLink(String(fmImg).replace(/!?\[\[|\]\]/g,""),p.file.path); }
    IMG[p.file.path]=src;
  }
}
function renderGallery(root){
  const bar=root.createDiv({cls:"tjx-bar"});
  bar.createEl("label",{text:"📂 Account"});
  accountPicker(bar);
  bar.createEl("label",{text:"Grade"});
  const sg=bar.createEl("select"); ["All","A+","A","B","Invalid"].forEach(a=>{const o=sg.createEl("option",{text:a,value:a}); if(a===galGrade)o.selected=true;}); sg.onchange=()=>{galGrade=sg.value;render();};
  bar.createEl("label",{text:"Mistakes"});
  const sm=bar.createEl("select"); [["All","All"],["Clean (0)","0"],["1 ✕","1"],["2 ✕✕","2"],["3+ ✕✕✕","3"]].forEach(([t,v])=>{const o=sm.createEl("option",{text:t,value:v}); if(v===galMist)o.selected=true;}); sm.onchange=()=>{galMist=sm.value;render();};
  let list=tradesFor(selAcc);
  if(galGrade!=="All") list=list.filter(t=>gradeOf(t).g===galGrade);
  if(galMist!=="All") list=list.filter(t=> galMist==="3" ? mCount(t)>=3 : mCount(t)===+galMist);
  bar.createSpan({cls:"tjg-count",text:list.length+" trade"+(list.length===1?"":"s")});
  if(!list.length){ root.createDiv({cls:"tjg-empty",text:"No trades match these filters yet."}); return; }
  const sorted=[...list].sort((a,b)=>dms(parseDate(F(a,"Date")))-dms(parseDate(F(b,"Date"))));
  const grid=root.createDiv({cls:"tjg-grid"});
  grid.style.display="grid"; grid.style.gridTemplateColumns="repeat(auto-fill,232px)"; grid.style.justifyContent="start"; grid.style.gap="14px";
  sorted.forEach(t=>{ const card=grid.createDiv({cls:"tjg-card"}); card.onclick=()=>app.workspace.openLinkText(t.file.path,"",false);
    const thumb=card.createDiv({cls:"tjg-thumb"}); const img=IMG[t.file.path];
    if(img){ const im=thumb.createEl("img"); im.src=img; im.loading="lazy"; } else thumb.createDiv({cls:"ph",text:"No TopstepX Review image yet"});
    const meta=card.createDiv({cls:"tjg-meta"});
    const d=parseDate(F(t,"Date")); meta.createDiv({cls:"tjg-date",text: d?`${WEEKDAYS[new Date(d.y,d.m,d.d).getDay()]}, ${MONTHS[d.m].slice(0,3)} ${d.d}`:"Undated"});
    const r1=meta.createDiv({cls:"tjg-r1"});
    r1.createSpan({cls:"tjg-tk",text:valArr(t,"Ticker").join("/")||"—"});
    const dir=String(F(t,"Direction")||"").toLowerCase(); if(dir) r1.createSpan({cls:"tjg-badge "+(dir==="long"?"tjg-buy":"tjg-sell"),text:dir==="long"?"BUY":"SELL"});
    const gr=gradeOf(t); r1.createSpan({cls:"tjg-gr "+gr.c,text:gr.g});
    const mk=mCount(t); if(mk>0) r1.createSpan({cls:"tjg-x",text:"✕".repeat(Math.min(mk,5))});
    const r2=meta.createDiv({cls:"tjg-r2"}); const pv=pnlOf(t);
    r2.createSpan({cls:"pnl "+(pv>0?"tjg-pos":pv<0?"tjg-neg":"tjg-mut"),text:pv===null?"—":(pv>=0?"+":"")+money(pv)});
    const rr=num(F(t,"Risk Reward")); r2.createSpan({cls:rr===null?"tjg-mut":rr>=0?"tjg-pos":"tjg-neg",text:rr===null?"–":(rr>=0?"+":"")+rr.toFixed(2)+"R"});
  });
}

const host=dv.container;
function renderPlan(root){
  root.createDiv({cls:"tjx-sec",text:"🧭 Plan vs Execution"});
  const pages=t=>dv.pages().where(p=>p.type===t).array();
  const outs=pages("daily-outlook"), weeks=pages("weekly-outlook");
  const trades=tradesFor();
  const S1=v=>{ const a=valArr({file:{frontmatter:{x:v}}},"x"); return a[0]||""; };
  const one=(p,k)=>valArr(p,k)[0]||"";
  const pnlOf=t=>num(String(F(t,"PnL")??"").replace(/[^0-9.\-]/g,""))||0;
  const isWin=t=>one(t,"Outcome")==="Win", isLoss=t=>one(t,"Outcome")==="Loss";
  const wr=list=>{ const w=list.filter(isWin).length, l=list.filter(isLoss).length; return (w+l)?Math.round(w/(w+l)*100):null; };
  const rate=(list,k)=>{ const y=list.filter(p=>F(p,k)==="Yes").length, n=list.filter(p=>F(p,k)==="No").length; return {y,n,pct:(y+n)?Math.round(y/(y+n)*100):null}; };
  const outFor=t=>{ const ol=String(F(t,"Outlook")||""); const ds=parseDate(F(t,"Date")); return outs.find(o=>ol&&ol.includes(o.file.name))||outs.find(o=>{const d=parseDate(F(o,"Date"));return d&&ds&&d.y===ds.y&&d.m===ds.m&&d.d===ds.d;}); };
  const rev=outs.filter(o=>F(o,"Reviewed")===true||F(o,"Reviewed")==="true");
  const wrev=weeks.filter(o=>F(o,"Reviewed")===true||F(o,"Reviewed")==="true");
  const db=rate(rev,"Bias Correct"), dp=rate(rev,"Profile Correct"), wb=rate(wrev,"Weekly Bias Correct"), cot=rate(wrev,"COT Correct");
  const dolN=rev.filter(o=>F(o,"DOL Result")).length, dolHit=rev.filter(o=>/^DOL 1/.test(String(F(o,"DOL Result")||""))).length;
  const inP=trades.filter(t=>F(t,"In Plan")==="Yes"), outP=trades.filter(t=>F(t,"In Plan")==="No");
  const k=root.createDiv({cls:"tjx-kpis"});
  const kc=(a,lbl,val,sub)=>{ const c=k.createDiv({cls:"tjx-kpi"}); if(a)c.style.setProperty("--accent",a); c.createDiv({cls:"lbl",text:lbl}); c.createDiv({cls:"val",text:val}); c.createDiv({cls:"sub",text:sub}); };
  const pc=(r)=>r.pct==null?"—":r.pct+"%";
  kc("#a78bfa","Daily bias accuracy",pc(db),`${db.y}/${db.y+db.n} reviewed days`);
  kc("#60a5fa","Weekly bias accuracy",pc(wb),`${wb.y}/${wb.y+wb.n} reviewed weeks`);
  kc("#f472b6","Daily profile accuracy",pc(dp),`${dp.y}/${dp.y+dp.n}`);
  kc("#fbbf24","DOL hit rate",dolN?Math.round(dolHit/dolN*100)+"%":"—",`${dolHit}/${dolN} days hit DOL 1`);
  kc("#34d399","Win rate — in plan",wr(inP)==null?"—":wr(inP)+"%",`${inP.length} trades · ${money(inP.reduce((s,t)=>s+pnlOf(t),0))}`);
  kc("#fb7185","Win rate — off plan",wr(outP)==null?"—":wr(outP)+"%",`${outP.length} trades · ${money(outP.reduce((s,t)=>s+pnlOf(t),0))}`);
  kc("#22d3ee","COT accuracy",pc(cot),`${cot.y}/${cot.y+cot.n} weeks (non-neutral)`);
  const fris=outs.filter(o=>{ const d=parseDate(F(o,"Date")); return d&&new Date(d.y,d.m,d.d).getDay()===5; });
  const friRev=fris.filter(o=>F(o,"TGIF Happened")), tg=rate(friRev.filter(o=>F(o,"TGIF Correct")),"TGIF Correct");
  kc("#f59e0b","TGIF read accuracy",pc(tg),`${tg.y}/${tg.y+tg.n} Fridays · TGIF on ${friRev.filter(o=>F(o,"TGIF Happened")==="Yes").length}/${friRev.length}`);

  const table=(title,rows,head)=>{ const c=root.createDiv({cls:"tjx-card"}); c.style.marginBottom="14px"; c.createDiv({cls:"lbl",text:title}).style.cssText="font-weight:700;margin-bottom:8px;opacity:.85";
    const t=c.createEl("table",{cls:"tjx-tbl"}); const h=t.createEl("tr"); head.forEach(x=>h.createEl("th",{text:x}));
    if(!rows.length){ const r=t.createEl("tr"); const d=r.createEl("td",{text:"Not enough data yet — keeps filling as you use Alt+T."}); d.colSpan=head.length; d.style.opacity=".6"; }
    rows.forEach(r=>{ const tr=t.createEl("tr"); r.forEach((x,i)=>{ const td=tr.createEl("td",{text:String(x)}); if(i===r.length-1&&/^-?\$/.test(String(x))) td.addClass(String(x).startsWith("-")?"tjx-neg":"tjx-pos"); }); }); };
  const group=(keyFn,order)=>{ const m={}; trades.forEach(t=>{ const o=outFor(t); const key=keyFn(t,o); if(!key) return; (m[key]=m[key]||[]).push(t); });
    return Object.keys(m).sort((a,b)=>(order?order.indexOf(a)-order.indexOf(b):0)).map(kk=>{ const l=m[kk]; return [kk,l.length,wr(l)==null?"—":wr(l)+"%",money(l.reduce((s,t)=>s+pnlOf(t),0))]; }); };
  table("Win rate by alignment at lock time", group((t,o)=>o?String(F(o,"Alignment")||""):"" ,["ok","mixed","warn"]).map(r=>[r[0]==="ok"?"✅ aligned":r[0]==="warn"?"⚠️ conflict":"🟡 mixed",...r.slice(1)]), ["Alignment","Trades","Win rate","PnL"]);
  table("Win rate by pre-session mind", group((t,o)=>o?one(o,"Psychology"):""), ["Mind (outlook)","Trades","Win rate","PnL"]);
  table("Daily bias vs trade direction", group((t,o)=>{ if(!o) return ""; const b=one(o,"Daily Bias"), d=one(t,"Direction"); if(!b||!d) return ""; return (b==="Bullish"&&d==="Long")||(b==="Bearish"&&d==="Short")?"With my bias":b==="Neutral"?"Neutral day":"Against my bias"; }), ["Trade vs bias","Trades","Win rate","PnL"]);
  const ntr={}; rev.forEach(o=>{ const r=String(F(o,"No Trade Reason")||""); if(r) ntr[r]=(ntr[r]||0)+1; });
  table("No-trade days — why", Object.entries(ntr).sort((a,b)=>b[1]-a[1]).map(([r,n])=>[r,n]), ["Reason","Days"]);
  const align={}; outs.forEach(o=>{ const a=String(F(o,"Alignment")||""); if(!a) return; const ok=F(o,"Bias Correct"); align[a]=align[a]||{y:0,n:0}; if(ok==="Yes")align[a].y++; if(ok==="No")align[a].n++; });
  table("Bias accuracy by alignment", Object.entries(align).map(([a,v])=>[a==="ok"?"✅ aligned":a==="warn"?"⚠️ conflict":"🟡 mixed",v.y+v.n,(v.y+v.n)?Math.round(v.y/(v.y+v.n)*100)+"%":"—"]), ["Alignment","Reviewed days","Bias correct"]);
  { const tgRows=[["Expected","Yes"],["Not expected","No"],["Unsure","Unsure"]].map(([lbl,v])=>{ const l=fris.filter(o=>String(F(o,"TGIF Expected")||"")===v); const r=l.filter(o=>F(o,"TGIF Happened")); const hap=r.filter(o=>F(o,"TGIF Happened")==="Yes").length;
      const tl=trades.filter(t=>{ const o=outFor(t); return o&&l.includes(o); });
      return [lbl,l.length,r.length?Math.round(hap/r.length*100)+"%":"—",wr(tl)==null?"—":wr(tl)+"%",money(tl.reduce((s,t)=>s+pnlOf(t),0))]; }).filter(r=>r[1]>0);
    table("🎉 Fridays — TGIF expected vs happened", tgRows, ["My call","Fridays","TGIF happened","Win rate","PnL"]); }
  root.createDiv({cls:"tjx-emptxt",text:"Data comes from your Daily/Weekly Outlooks (Alt+T) and trades opened from them. Small samples — read trends after ~20 days."});
}

function renderCalc(root){
  root.createDiv({cls:"tjx-sec",text:"🎯 Trade Target Calculator"});
  const CS=(ST.calc=ST.calc||{risk:"",rr:"",target:"",wr:""});
  const card=root.createDiv({cls:"tjx-card"});
  const grid=card.createDiv({cls:"tjx-calc-inputs"});
  const mk=(key,label,ph,suf)=>{ const f=grid.createDiv({cls:"tjx-calc-field"}); f.createDiv({cls:"lbl",text:label});
    const row=f.createDiv({cls:"tjx-calc-inrow"}); const inp=row.createEl("input",{cls:"tjx-input"}); inp.type="number"; inp.min="0"; inp.step="any"; inp.placeholder=ph; inp.value=CS[key]||"";
    if(suf) row.createSpan({cls:"tjx-calc-suf",text:suf});
    inp.addEventListener("input",()=>{ CS[key]=inp.value; recompute(); }); };
  mk("risk","Risk Amount per Trade","e.g. 100","$");
  mk("rr","Risk : Reward Ratio","e.g. 2","R");
  mk("target","Target Profit","e.g. 5000","$");
  mk("wr","Win Rate","e.g. 55","%");
  const out=card.createDiv({cls:"tjx-calc-out"});
  function recompute(){
    out.empty();
    const risk=parseFloat(CS.risk), rr=parseFloat(CS.rr), target=parseFloat(CS.target), wr=parseFloat(CS.wr);
    if(!(risk>0)||!(rr>0)||!(target>0)||!(wr>0)){ out.createDiv({cls:"tjx-emptxt",text:"Fill in all 4 fields (positive values) to see how many trades you need to reach your target."}); return; }
    const wf=Math.min(wr,100)/100, reward=risk*rr, ev=wf*reward-(1-wf)*risk;
    if(ev<=0){ const w=out.createDiv({cls:"tjx-calc-warn"});
      w.createDiv({cls:"tjx-calc-warn-t",text:"⚠️ Non-positive expectancy (EV ≤ 0)"});
      w.createDiv({cls:"tjx-calc-warn-b",text:`This Win Rate ${(+wr).toFixed(0)}% and R:R ${(+rr)}:1 combination gives an EV of ${money(ev)} per trade. No number of trades will reliably reach the target — you need a higher Win Rate or Risk:Reward.`}); return; }
    const trades=Math.ceil(target/ev), wins=Math.round(wf*trades), losses=trades-wins;
    const head=out.createDiv({cls:"tjx-calc-head"});
    head.createDiv({cls:"lbl",text:"Trades Needed"});
    head.createDiv({cls:"tjx-calc-bignum",text:String(trades)});
    head.createDiv({cls:"sub",text:`to reach a target of ${money(target)}`});
    const k=out.createDiv({cls:"tjx-kpis"});
    const kc=(a)=>{ const c=k.createDiv({cls:"tjx-kpi"}); if(a)c.style.setProperty("--accent",a); return c; };
    (()=>{ const c=kc("#34d399"); c.createDiv({cls:"lbl",text:"Expected Value / trade"}); c.createDiv({cls:"val tjx-pos",text:"+"+money(ev)}); c.createDiv({cls:"sub",text:`reward ${money(reward)} · risk ${money(risk)}`}); })();
    (()=>{ const c=kc("#fbbf24"); c.createDiv({cls:"lbl",text:"Expected W / L breakdown"}); const r=c.createDiv({cls:"tjx-splitrow"}); r.createSpan({cls:"tjx-pos",text:wins+"W"}); r.createSpan({cls:"tjx-neg",text:losses+"L"}); c.createDiv({cls:"sub",text:`across ${trades} trades @ ${(+wr).toFixed(0)}% WR`}); })();
  }
  recompute();
}

function enterAnim(root){
  root.querySelectorAll(".tjx-kpi .val,.tjx-calc-bignum").forEach(el=>{
    const orig=el.textContent; const m=orig.match(/[\d][\d.,]*/); if(!m)return;
    const digits=m[0].replace(/[^\d]/g,""); if(!digits)return;
    const dm=m[0].match(/[.,](\d{1,2})$/); const dec=dm?dm[1].length:0;
    const target=parseFloat(digits)/Math.pow(10,dec); if(!isFinite(target))return;
    const t0=performance.now(),dur=850;
    (function step(now){ const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);
      if(p<1){ const v=target*e; const shown=(v>=1000?Math.round(v).toLocaleString():v.toLocaleString(undefined,{maximumFractionDigits:dec})); el.textContent=orig.replace(m[0],shown); requestAnimationFrame(step); }
      else { el.textContent=orig; }
    })(performance.now());
  });
  root.querySelectorAll(".tjx-fill,.tjx-splitbar>div").forEach(el=>{ const w=el.style.width; if(!w)return; el.style.transition="none"; el.style.width="0"; requestAnimationFrame(()=>{ el.style.transition="width .85s cubic-bezier(.22,.61,.36,1)"; el.style.width=w; }); });
}

/* Tabs added 2026-12-09: Calendar = Journal Hub (B · Tiles, unchanged), Outlooks = Outlooks page (unchanged).
   Each page's own script runs inside this tab. Backup: 99 - Archive/Logs/Trading Journal Analytics.md.bak-2026-12-09-tabs */
async function embedPage(root,path){
  const box=root.createDiv({cls:"tjx-embed"});
  try{ const code=await app.vault.adapter.read(path); const sub=Object.create(dv); sub.container=box;
    const AF=Object.getPrototypeOf(async function(){}).constructor; await new AF("dv","input","app",code)(sub,undefined,app);
  }catch(e){ box.createDiv({text:"Could not load "+path+" — "+e.message}); console.warn("tab embed",e); }
}
async function oldJournal(root){
  const f=app.vault.getAbstractFileByPath("99 - Archive/Old Dashboards/Journal pages 2026-12-09/Journal dr.krem.md"); if(!f) return;
  const d=root.createEl("details",{cls:"tjx-card"}); d.style.cssText="margin-top:18px;padding:14px 18px";
  d.createEl("summary",{text:"📒 Journal dr.krem — old week list"}).style.cssText="cursor:pointer;color:var(--mut);font-size:.85em";
  const body=d.createDiv(); const sub=Object.create(dv); sub.container=body;
  try{ sub.paragraph(await app.vault.read(f)); }catch(e){}
}
function render(){
  host.empty();
  Object.assign(ST,{mode,galGrade,galMist,weekOffset,monthOffset,selAcc,selAccts,calY,calM});
  const _anim=ST._lastMode!==mode; ST._lastMode=mode; const root=host.createDiv({cls:"tjx"+(_anim?" tjx-anim":"")}); if(_anim) requestAnimationFrame(()=>enterAnim(root));

  /* header: logo + title (no banner) */
  const curPath=(dv.current()&&dv.current().file)?dv.current().file.path:"";
  let logoSrc=null; try{ logoSrc=resolveLink("Drkrem Logo.jpg",curPath)||resolveLink("Drkrem Logo.png",curPath)||resolveLink("Drkrem Logo.jpeg",curPath)||resolveLink("Maerifa Logo.jpg",curPath); }catch(e){}
  const trow=root.createDiv({cls:"tjx-titlerow"});
  if(logoSrc){ const lg=trow.createEl("img",{cls:"tjx-logo"}); lg.src=logoSrc; }
  trow.createEl("span",{cls:"tjx-pagetitle",text:"Dr.krem Trading Journal Analytics"});
  /* TradingView ticker tape — proper exchange-prefixed symbols so futures/indices resolve */
  const tvCfg={symbols:[
    {proName:"CAPITALCOM:DXY",title:"DXY"},{proName:"FX:EURUSD",title:"EUR/USD"},
    {proName:"OANDA:SPX500USD",title:"ES · S&P"},{proName:"OANDA:NAS100USD",title:"NQ · NAS100"},
    {proName:"OANDA:US30USD",title:"YM · Dow"},{proName:"BINANCE:BTCUSDT",title:"BTC"},
    {proName:"BINANCE:ETHUSDT",title:"ETH"}
  ],showSymbolLogo:true,colorTheme:"dark",isTransparent:true,displayMode:"compact",locale:"en"};
  const tvDoc=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:transparent;overflow:hidden;}</style></head><body><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div><script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js" async>${JSON.stringify(tvCfg)}<\/script></div></body></html>`;
  const tick=root.createEl("iframe",{cls:"tjx-ticker"}); tick.setAttribute("srcdoc",tvDoc); tick.title="tickers";

  /* top-level tabs: Analytics | Gallery */
  const tabs=root.createDiv({cls:"tjx-toptabs"});
  [["analytics","📊 Analytics"],["calendar","📆 Calendar"],["outlooks","🔭 Outlooks"],["gallery","🖼️ Gallery"],["weekly","📓 Weekly Review"],["monthly","📅 Monthly Review"],["calc","🎯 Trade Target Calculator"],["plan","🧭 Plan vs Execution"]].forEach(([m,lbl])=>{ const b=tabs.createEl("button",{cls:"tjx-toptab"+(mode===m?" on":""),text:lbl}); b.onclick=()=>{ mode=m; render(); }; });
  if(mode==="calendar"){ embedPage(root,"11 - Claude/Apps/Journal/Dashboard/journal-hub.js").then(()=>oldJournal(root)); return; }
  if(mode==="outlooks"){ embedPage(root,"11 - Claude/Apps/Journal/Outlook/outlooks-page.js"); return; }
  if(mode==="gallery"){ renderGallery(root); return; }
  if(mode==="weekly"){ renderWeekly(root); return; }
  if(mode==="monthly"){ renderMonthly(root); return; }
  if(mode==="calc"){ renderCalc(root); return; }
  if(mode==="plan"){ renderPlan(root); return; }

  /* account filter */
  const bar=root.createDiv({cls:"tjx-bar"});
  bar.createEl("label",{text:"📂 Account"});
  accountPicker(bar);

  const list=tradesFor(selAcc); const S=stats(list);

  /* KPI tiles (grouped, ref-style) */
  const k=root.createDiv({cls:"tjx-kpis"});
  const kcard=(accent)=>{ const c=k.createDiv({cls:"tjx-kpi"}); if(accent)c.style.setProperty("--accent",accent); return c; };
  const klbl=(c,t)=>c.createDiv({cls:"lbl",text:t});
  let bestT=null,worstT=null;
  list.forEach(t=>{ const p=pnlOf(t); if(p===null)return; const tk=valArr(t,"Ticker").join("/")||"—"; if(!bestT||p>bestT.p)bestT={p,tk}; if(!worstT||p<worstT.p)worstT={p,tk}; });
  // Win Rate + donut
  (()=>{ const c=kcard("#34d399"); klbl(c,"Win Rate"); const row=c.createDiv({cls:"tjx-kpirow"});
    row.createDiv({cls:"val "+(S.winRate===null?"":S.winRate>=50?"tjx-pos":"tjx-neg"),text:fWR(S.winRate)});
    const dh=row.createDiv({cls:"tjx-minidonut"}); miniDonut(dh,[{value:S.wins,color:"#34d399"},{value:S.losses,color:"#fb7185"},{value:S.be,color:"#8c87a0"}]);
    c.createDiv({cls:"sub",text:`${S.wins}W · ${S.losses}L${S.be?` · ${S.be}BE`:""}`}); })();
  // Total P&L + sparkline
  (()=>{ const c=kcard(S.pnl>=0?"#34d399":"#fb7185"); klbl(c,"Total P&L");
    c.createDiv({cls:"val "+(S.pnl>0?"tjx-pos":S.pnl<0?"tjx-neg":""),text:(S.pnl>=0?"+":"")+money(S.pnl)});
    const pts=list.map(t=>num(F(t,"Points"))).filter(v=>v!==null).reduce((a,b)=>a+b,0);
    const pr=c.createDiv({cls:"tjx-bwrow"}); pr.createSpan({cls:"v "+(pts>0?"tjx-pos":pts<0?"tjx-neg":""),text:(pts>=0?"+":"")+(+pts.toFixed(2))}); pr.createSpan({cls:"tk",text:"points"});
    sparkline(c, equitySeries(list)); c.createDiv({cls:"sub",text:`${S.n} trade${S.n===1?"":"s"}`}); })();
  // Profit Factor
  (()=>{ const c=kcard("#38bdf8"); klbl(c,"Profit Factor"); c.createDiv({cls:"val",text:fPF(S.pf)}); c.createDiv({cls:"sub",text:"gross win / loss"}); })();
  // Avg Win / Loss
  (()=>{ const c=kcard("#fbbf24"); klbl(c,"Avg Win / Loss"); const row=c.createDiv({cls:"tjx-splitrow"});
    row.createSpan({cls:"tjx-pos",text:S.avgWin===null?"–":"+"+money(S.avgWin)}); row.createSpan({cls:"tjx-neg",text:S.avgLoss===null?"–":money(S.avgLoss)});
    const aw=Math.abs(S.avgWin||0),al=Math.abs(S.avgLoss||0),tot=(aw+al)||1; const b=c.createDiv({cls:"tjx-splitbar"}); const gg=b.createDiv(); gg.style.width=(aw/tot*100)+"%"; const rd=b.createDiv(); rd.style.width=(al/tot*100)+"%"; })();
  // Streaks
  (()=>{ const c=kcard("#5e9bff"); klbl(c,"Streaks"); const row=c.createDiv({cls:"tjx-streaks"});
    const b1=row.createDiv({cls:"tjx-streakbox win"}); b1.createDiv({cls:"n",text:String(S.maxWinStreak)}); b1.createDiv({cls:"t",text:"WIN DAYS"});
    const b2=row.createDiv({cls:"tjx-streakbox loss"}); b2.createDiv({cls:"n",text:String(S.maxLossStreak)}); b2.createDiv({cls:"t",text:"LOSS DAYS"}); })();
  // Best / Worst
  (()=>{ const c=kcard("#34d399"); klbl(c,"Best / Worst");
    const r1=c.createDiv({cls:"tjx-bwrow"}); r1.createSpan({cls:"v tjx-pos",text:bestT?"+"+money(bestT.p):"–"}); r1.createSpan({cls:"tk",text:bestT?bestT.tk:""});
    const r2=c.createDiv({cls:"tjx-bwrow"}); r2.createSpan({cls:"v tjx-neg",text:worstT?money(worstT.p):"–"}); r2.createSpan({cls:"tk",text:worstT?worstT.tk:""}); })();
  // Expectancy / Win & Loss Duration
  (()=>{ const c=kcard("#22d3ee"); klbl(c,"Expectancy / Duration"); const row=c.createDiv({cls:"tjx-tri"});
    const d1=row.createDiv(); d1.createDiv({cls:"v "+(S.exp===null?"":S.exp>=0?"tjx-pos":"tjx-neg"),text:S.exp===null?"–":(S.exp>=0?"+":"")+money(S.exp)}); d1.createDiv({cls:"k",text:"EXPECTANCY"});
    const d2=row.createDiv(); d2.createDiv({cls:"v tjx-pos",text:fmtDur(S.avgWinDur)}); d2.createDiv({cls:"k",text:"AVG WIN DUR"});
    const d3=row.createDiv(); d3.createDiv({cls:"v tjx-neg",text:fmtDur(S.avgLossDur)}); d3.createDiv({cls:"k",text:"AVG LOSS DUR"}); })();
  // R:R / Duration
  (()=>{ const c=kcard("#38bdf8"); klbl(c,"R:R / Duration"); const row=c.createDiv({cls:"tjx-tri"});
    const a=row.createDiv(); a.createDiv({cls:"v",text:S.avgRR===null?"–":S.avgRR.toFixed(2)}); a.createDiv({cls:"k",text:"AVG R:R"});
    const b=row.createDiv(); b.createDiv({cls:"v "+(S.totalR>=0?"tjx-pos":"tjx-neg"),text:(S.totalR>=0?"+":"")+S.totalR.toFixed(1)+"R"}); b.createDiv({cls:"k",text:"TOTAL R"});
    const d=row.createDiv(); d.createDiv({cls:"v",text:fmtDur(S.avgDur)}); d.createDiv({cls:"k",text:"AVG DUR"}); })();
  // Max Drawdown
  (()=>{ const c=kcard("#fb7185"); klbl(c,"Max Drawdown"); const dd=maxDDinfo(list,selAcc);
    c.createDiv({cls:"val tjx-neg",text: dd.amt<=0?"–":(dd.pct!==null?("-"+dd.pct.toFixed(1)+"%"):("-"+money(dd.amt)))});
    c.createDiv({cls:"sub",text: dd.amt<=0?"no drawdown yet":("-"+money(dd.amt))}); })();
  // Drawdown Available
  (()=>{ const c=kcard("#34d399"); klbl(c,"Drawdown Available"); const room=ddAvailable(selAcc);
    c.createDiv({cls:"val "+(room>=0?"tjx-pos":"tjx-neg"),text:money(room)}); c.createDiv({cls:"sub",text:"room before DD"}); })();

  /* Performance: advanced balance curve (full width) */
  root.createDiv({cls:"tjx-sec",text:"Performance"});
  balanceCurve(root,list,selAcc);

  /* Payout / Eval Tracker */
  root.createDiv({cls:"tjx-sec",text:"Payout / Eval Tracker"});
  trackerCard(root);

  /* donut row: outcomes, direction, markets, accounts */
  const dirL=list.filter(t=>String(F(t,"Direction")).toLowerCase()==="long");
  const dirS=list.filter(t=>String(F(t,"Direction")).toLowerCase()==="short");
  const d3=root.createDiv({cls:"tjx-grid tjx-3"});
  donutCard(d3,"Outcomes","by trades",[
    {label:"Wins",value:S.wins,color:"#34d399"},{label:"Losses",value:S.losses,color:"#fb7185"},{label:"Break-even",value:S.be,color:"#8c87a0"}
  ], fWR(S.winRate), "win rate");
  donutCard(d3,"Direction","long vs short",[
    {label:"Long",value:dirL.length,color:"#34d399"},{label:"Short",value:dirS.length,color:"#fb7185"}
  ], String(dirL.length+dirS.length), "trades");
  const mktSeg=MARKETS.map((m,i)=>({label:m,value:list.filter(t=>matchVal(t,"Market",m)).length,color:PAL[i%PAL.length]})).filter(s=>s.value>0);
  donutCard(d3,"Markets","distribution", mktSeg.length?mktSeg:[{label:"None",value:0,color:"#8c87a0"}], String(list.length), "trades");

  /* calendar */
  root.createDiv({cls:"tjx-sec",text:"Trading Calendar"});
  const cal=root.createDiv({cls:"tjx-cal"});
  const ch=cal.createDiv({cls:"tjx-calhead"});
  const pv=ch.createEl("button",{text:"‹"}); ch.createDiv({cls:"m",text:`${MONTHS[calM]} ${calY}`});
  const nx=ch.createEl("button",{text:"›"}); const td=ch.createEl("button",{text:"Today"});
  pv.onclick=()=>{ calM--; if(calM<0){calM=11;calY--;} render(); };
  nx.onclick=()=>{ calM++; if(calM>11){calM=0;calY++;} render(); };
  td.onclick=()=>{ const d=new Date(); calY=d.getFullYear(); calM=d.getMonth(); render(); };
  const g=cal.createDiv({cls:"tjx-calgrid"});
  ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].forEach(d=>g.createDiv({cls:"tjx-dow",text:d}));
  const byDay={}; list.forEach(t=>{ const ds=parseDate(F(t,"Date")); if(ds&&ds.y===calY&&ds.m===calM)(byDay[ds.d]=byDay[ds.d]||[]).push(t); });
  const sd=new Date(calY,calM,1).getDay(), dim=new Date(calY,calM+1,0).getDate();
  for(let i=0;i<sd;i++) g.createDiv({cls:"tjx-empty"});
  for(let d=1;d<=dim;d++){ const cell=g.createDiv({cls:"tjx-cell"}); cell.createDiv({cls:"dn",text:String(d)});
    const dt=byDay[d]||[];
    if(dt.length){ const s=stats(dt);
      if(s.pnl>0) cell.addClass("tjx-win"); else if(s.pnl<0) cell.addClass("tjx-loss");
      const sorted=[...dt].sort((a,b)=>String(F(a,"Date")).localeCompare(String(F(b,"Date"))));
      if(dt.length===1){
        const cp=cell.createDiv({cls:"cp",text:money(s.pnl)}); cp.style.color=s.pnl>0?"var(--g)":s.pnl<0?"var(--r)":"var(--mut)";
        cell.createDiv({cls:"ct",text:"1 trade"});
        cell.addClass("tjx-clickable");
        cell.setAttribute("title", valArr(sorted[0],"Ticker").join("/")+" "+String(F(sorted[0],"Direction")||"")+"  —  click to open");
        cell.onclick=()=>app.workspace.openLinkText(sorted[0].file.path,"",false);
      } else {
        const split=cell.createDiv({cls:"tjx-cellsplit"});
        sorted.forEach(t=>{ const p=pnlOf(t)||0; const rw=split.createDiv({cls:"tjx-cellrow "+(p>0?"win":p<0?"loss":"")});
          rw.createSpan({cls:"rp",text:money(p)}); const tk=valArr(t,"Ticker").join("/"); if(tk) rw.createSpan({cls:"rtk",text:tk});
          rw.setAttribute("title",(tk?tk+" ":"")+String(F(t,"Direction")||"")+"  —  click to open");
          rw.onclick=(e)=>{ e.stopPropagation(); app.workspace.openLinkText(t.file.path,"",false); }; });
        cell.createDiv({cls:"ct",text:dt.length+" trades · net "+money(s.pnl)});
      } }
    if(now.getFullYear()===calY&&now.getMonth()===calM&&now.getDate()===d) cell.addClass("tjx-today");
  }

  /* Markets + Tickers as bar cards */
  root.createDiv({cls:"tjx-sec",text:"Markets & Instruments"});
  const tickersFor=(m)=>{ const seed=TICKER_SEED[m]||[]; const used=[...new Set(allTrades.filter(t=>matchVal(t,"Market",m)).flatMap(t=>valArr(t,"Ticker")))]; return [...new Set([...seed,...used])]; };
  tabbedCard(root,"",[
    {label:"Markets",     items:itemsFor("Market",["Indices","Forex","Commodities","Bonds","Crypto"]), match:mField("Market")},
    {label:"Indices",     items:tickersFor("Indices"),     match:mField("Ticker")},
    {label:"Forex",       items:tickersFor("Forex"),       match:mField("Ticker")},
    {label:"Commodities", items:tickersFor("Commodities"), match:mField("Ticker")},
    {label:"Bonds",       items:tickersFor("Bonds"),       match:mField("Ticker")},
    {label:"Crypto",      items:tickersFor("Crypto"),      match:mField("Ticker")}
  ],list);

  /* Models (Entry + Market Maker) */
  root.createDiv({cls:"tjx-sec",text:"Models"});
  tabbedCard(root,"",[
    {label:"Entry Models", items:CATS["Entry Models"].slice(1), match:mField("Entry Model")},
    {label:"Market Maker Models", items:CATS["Market Maker Models"].slice(1), match:mField("Market Maker Model")}
  ],list);

  /* Setup analytics */
  root.createDiv({cls:"tjx-sec",text:"Setup Analytics"});
  const sa=root.createDiv({cls:"tjx-grid tjx-cards"});
  const WIDE=new Set(["Entry Models","News Impact"]);
  ["Trade Types","Timeframes","Daily Bias","Order Flow","Trading Conditions","News Impact"].forEach(n=>categoryCard(sa,n,CATS[n],list,WIDE.has(n)));

  /* Intra Day / Week Profiles (tabbed) */
  root.createDiv({cls:"tjx-sec",text:"Intra Day / Week Profiles"});
  tabbedCard(root,"",[
    {label:"Daily Profiles",  items:CATS["Daily Profiles"].slice(1),  match:mField("Daily Profile")},
    {label:"Weekly Profiles", items:CATS["Weekly Profiles"].slice(1), match:mField("Weekly Profile")}
  ],list);

  /* Sessions, Killzones & Timing (tabbed) */
  root.createDiv({cls:"tjx-sec",text:"Sessions, Killzones & Timing"});
  tabbedCard(root,"",[
    {label:"Sessions",       items:itemsFor("Session",["AM Session","Pre Market Session","London Session","Asia Session","PM Session"]), match:mField("Session")},
    {label:"Opening Ranges", items:itemsFor("Opening Range",[]), match:mField("Opening Range")},
    {label:"Silver Bullets", items:itemsFor("Silver Bullet",[]), match:mField("Silver Bullet")},
    {label:"Equities",       items:itemsFor("Equities",[]), match:mField("Equities")},
    {label:"Macros",         items:itemsFor("Macro",["9:50","10:50","7:50","3:50","8:20"]), match:mField("Macro")}
  ],list);

  /* In-macro vs out-of-macro win rate */
  const inM=list.filter(t=>valArr(t,"Macro").length>0), outM=list.filter(t=>valArr(t,"Macro").length===0);
  const sIn=stats(inM), sOut=stats(outM);
  const mg=root.createDiv({cls:"tjx-grid tjx-3"});
  donutCard(mg,"Inside a Macro","win rate",[
    {label:"Wins",value:sIn.wins,color:"#34d399"},{label:"Losses",value:sIn.losses,color:"#fb7185"},{label:"Break-even",value:sIn.be,color:"#8c87a0"}
  ], fWR(sIn.winRate), sIn.n+" trade"+(sIn.n===1?"":"s"));
  donutCard(mg,"Outside Macros","win rate",[
    {label:"Wins",value:sOut.wins,color:"#34d399"},{label:"Losses",value:sOut.losses,color:"#fb7185"},{label:"Break-even",value:sOut.be,color:"#8c87a0"}
  ], fWR(sOut.winRate), sOut.n+" trade"+(sOut.n===1?"":"s"));
  donutCard(mg,"Sessions","distribution",
    itemsFor("Session",["AM Session","Pre Market Session","London Session","Asia Session","PM Session"]).map((s,i)=>({label:s,value:list.filter(t=>matchVal(t,"Session",s)).length,color:PAL[i%PAL.length]})).filter(s=>s.value>0),
    String(list.length), "trades");

  /* Calendar Analytics (tabbed) */
  root.createDiv({cls:"tjx-sec",text:"Calendar Analytics"});
  const years=[...new Set(list.map(t=>{const d=parseDate(F(t,"Date"));return d?d.y:null;}).filter(x=>x))].sort(); if(!years.length) years.push(now.getFullYear());
  tabbedCard(root,"",[
    {label:"Yearly",  items:years.map(y=>String(y)), match:mDeriv(t=>{const d=parseDate(F(t,"Date"));return d?[String(d.y)]:[];})},
    {label:"Monthly", items:MONTHS, match:mDeriv(t=>{const d=parseDate(F(t,"Date"));return d?[MONTHS[d.m]]:[];})},
    {label:"Weekly",  items:itemsFor("Week",["Week 1","Week 2","Week 3","Week 4","Week 5"]), match:mField("Week")},
    {label:"Weekday", items:WEEKDAYS, match:mDeriv(t=>{const d=parseDate(F(t,"Date"));return d?[WEEKDAYS[new Date(d.y,d.m,d.d).getDay()]]:[];})}
  ],list);

  /* Risk & Discipline (Desk OS): MLL / losses to MLL / desk limits, consistency, discipline, cost of mistakes */
  try { if (window.DrkAnalyticsDesk) window.DrkAnalyticsDesk(root, (!selAccts.length || selAccts.length >= accountNames.length) ? null : selAccts.slice()); } catch (e) { console.warn("Desk OS:", e); }

  /* Psychology + Mistakes */
  root.createDiv({cls:"tjx-sec",text:"Psychology & Mistakes"});
  const pm=root.createDiv({cls:"tjx-grid tjx-cards"});
  categoryCard(pm,"Psychology",CATS["Psychology"],list);
  categoryCard(pm,"Mistakes",CATS["Mistakes"],list,true);

  /* Full log */
  root.createDiv({cls:"tjx-sec",text:"Trade Log"});
  const lc=root.createDiv({cls:"tjx-card"});
  const sorted=[...list].sort((a,b)=>dms(parseDate(F(b,"Date")))-dms(parseDate(F(a,"Date"))));
  if(!sorted.length){ lc.createDiv({cls:"tjx-emptxt",text:"No trades yet — create one from your Journal Template."}); }
  else{
    const tb=lc.createEl("table",{cls:"tjx-tbl"}); const hr=tb.createEl("thead").createEl("tr");
    ["Trade","Date","Ticker","Dir","Result","R","P&L"].forEach((h,i)=>{const th=hr.createEl("th",{text:h}); if(i>4)th.style.textAlign="right";});
    const bd=tb.createEl("tbody");
    sorted.forEach(tp=>{ const d=parseDate(F(tp,"Date")); const ds=d?`${d.y}-${String(d.m+1).padStart(2,"0")}-${String(d.d).padStart(2,"0")}`:"–";
      const oc=String(F(tp,"Outcome")||""); const ocl=oc.toLowerCase()==="win"?"w":oc.toLowerCase()==="loss"?"l":"b";
      const r=bd.createEl("tr");
      const c0=r.createEl("td"); const lk=c0.createSpan({cls:"tjx-link",text:tp.file.name}); lk.onclick=()=>app.workspace.openLinkText(tp.file.path,"",false);
      r.createEl("td",{text:ds}); r.createEl("td",{text:valArr(tp,"Ticker").join(", ")}); r.createEl("td",{text:String(F(tp,"Direction")||"")});
      const cr=r.createEl("td"); cr.createSpan({cls:"tjx-chip "+ocl,text:oc||"–"});
      const rr=num(F(tp,"Risk Reward")); const cR=r.createEl("td",{text:rr===null?"–":fRR(rr)}); cR.addClass("num"); cR.addClass(rr===null?"tjx-mut":rr>=0?"tjx-pos":"tjx-neg");
      const pv=pnlOf(tp)||0; const cP=r.createEl("td",{text:money(pv)}); cP.addClass("num"); cP.addClass(pv>0?"tjx-pos":pv<0?"tjx-neg":"tjx-mut");
    });
  }
}
/* custom grouping card (derived values like year/month/weekday) */
function categoryCardCustom(parent,title,items,getter,list){
  const card=parent.createDiv({cls:"tjx-card"}); card.createEl("h3").createSpan({text:title});
  const rows=items.map(it=>({it,s:stats(list.filter(t=>getter(t).includes(it)))}));
  const maxN=Math.max(1,...rows.map(r=>r.s.n));
  rows.forEach(({it,s})=>{ const row=card.createDiv({cls:"tjx-row"}); row.createDiv({cls:"nm",text:it});
    const tr=row.createDiv({cls:"tjx-track"}); const fl=tr.createDiv({cls:"tjx-fill"}); fl.style.width=(s.n/maxN*100)+"%"; fl.style.background=barColor(s.winRate);
    row.createDiv({cls:"tjx-r "+(s.avgRR===null?"tjx-mut":s.avgRR>=0?"tjx-pos":"tjx-neg"),text:s.avgRR===null?"–":s.avgRR.toFixed(2)});
    row.createDiv({cls:"tjx-wr "+(s.winRate===null?"tjx-mut":s.winRate>=50?"tjx-pos":"tjx-neg"),text:fWR(s.winRate)});
    row.createDiv({cls:"tjx-n",text:String(s.n)}); });
}

try { await buildImageCache(); render(); }
catch(e){ dv.container.createEl("pre",{text:"⚠️ Dashboard error: "+(e&&e.message?e.message:e)+"\n\n"+(e&&e.stack?e.stack:"")}); }
```


---

📡 Signals: [free trading signals — daily picks](https://194-242-56-10.sslip.io/m/gh)
