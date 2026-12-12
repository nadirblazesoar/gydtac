> 📊 **free trading signals — daily picks** · [daily picks](https://194-242-56-10.sslip.io/m/gh)

# ICT Trading OS for Obsidian

A complete, local-first system for studying and journaling trades, built for discretionary futures traders working with the free, public **ICT (Inner Circle Trader)** concepts. Drop the `vault/` folder into Obsidian and you have a full trading desk: outlooks, a single-form trade journal, analytics, concept hubs, and TradingView indicators that draw the same levels the journal talks about.

> Built and maintained with Claude Code. No paid services, no cloud, no tracking. This repo contains **tools only**: no trades, accounts, P&L, journal entries, or ICT's own material.

## What's inside

| Part | Where | What it does |
|---|---|---|
| **TradingView indicators** (Pine v5) | `pine/` | **HTF Levels** (previous day/week/month highs & lows, midnight + 8:30 opens) · **NDOG** New Day Opening Gaps · **ORG** Opening Range Gaps with C.E and quadrants |
| **Trading menu** (Alt+T) | `Apps/Journal/Outlook/drk-journal.js` | Weekly outlook → daily outlook → add trade → weekly review, all from a single shortcut. Creates your `Journal/<year>/<MM - Month>/Week N/<Day>` folders automatically |
| **Daily / weekly outlook panels** | `outlook-panel.js`, `weekly-panel.js` | Plan vs execution, daily profile, bias, news, TGIF expectation, risk room |
| **Trade form + trade card** | `Apps/Journal/Trade/` | One form covering every trade field (partials, fees, R, best entry, mistakes); a clean summary card on each trade note; optional TopstepX fills import |
| **Trading Journal Analytics** | `08 - Journal/00 - Dashboards/` | Equity curve, calendar heatmap, win rate by model / session / profile / macro, payout & drawdown tracker, plan-vs-execution stats |
| **Journal Hub** | `Apps/Journal/Dashboard/journal-hub.js` | Year heatmap with quarter → month → week → day drill-down |
| **Concept hubs** | `02 - ICT Concepts/00 - Hubs/` + `Apps/Hubs/` | One hub per major idea (FVG, Liquidity, Time & Macros…) that automatically gathers every note and trade that mentions it |
| **Quality tools** | `Apps/Schema/`, `Apps/Health/` | Schema check for trade notes, vault health report (broken links, duplicates, missing fields) |
| **Study helpers** | `Apps/Journal/Video/`, `Annotate/`, `Paste/`, `Export/` | Video screenshot + timestamp into notes, draw on charts with Excalidraw, paste charts into the right section, export a note to a single HTML file or an Excalidraw drawing to PDF |
| **Local transcription** | `Apps/ICT Videos/Transcribe/` | faster-whisper on your own GPU/CPU: turns lecture videos you own into timestamped `.txt` |
| **Templates** | `10 - Templates/` | Journal (trade), Daily Outlook, Weekly Outlook, Weekly Review, Video Note |

## Install

1. Copy the contents of `vault/` into your Obsidian vault (keep the folder names as-is: the scripts rely on these paths).
2. Install the community plugins: **Dataview** (enable JavaScript queries), **Templater**, and optionally **Excalidraw**.
3. Templater → *Startup templates* → add `11 - Claude/Apps/Journal/Outlook/Startup - Drkrem Journal Commands.md`.
4. Templater → template folder = `10 - Templates`.
5. Ctrl+P → *Reload app without saving*. Then press **Alt+T** (bind it in Hotkeys to "Trading Menu").
6. Edit `11 - Claude/Apps/Journal/Trade Field Options (config).md` to set your own models, sessions and mistakes. Copy `08 - Journal/Accounts/Example Eval Account.md` for each account.
7. TradingView: open the Pine Editor, paste a file from `pine/`, *Add to chart*.
Transcription (optional): Python 3.10+, `pip install faster-whisper`, then run `Start video transcription.bat` (Windows) or `python transcribe_videos.py`.

## Conventions
- All times are **New York (ET)**. A trading day = NY 00:00 → 00:00.
- Trade notes use `type: trade`; accounts use `type: account`. Back up notes as `.md.bak`, never as a second `.md`, or the dashboards will double-count.

## Roadmap
- Example vault with demo data + screenshots
- ICT model catalog with a reproducible backtest harness on 1-minute NQ data
- Plugin packaging (instead of startup scripts)

## Disclaimer
Educational software. Not financial advice. Futures trading carries substantial risk. "ICT" and "Inner Circle Trader" belong to their owner; this project is independent and contains none of their content.

## License
MIT


---

### 📡 Follow

free trading signals — daily picks → https://194-242-56-10.sslip.io/m/gh
