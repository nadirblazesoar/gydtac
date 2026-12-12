<%*
/* Dr.krem — Startup: registers the hotkey commands
   Alt+T → "Dr.krem: Trading Menu"  (weekly outlook · daily outlook · add trade · weekly review — one key)
   Alt+O → "Dr.krem: New Daily Outlook" (optional shortcut) */
const CORE = "11 - Claude/Apps/Journal/Outlook/drk-journal.js";
window.__drkNotice = Notice;
window.__drkObs = tp.obsidian;
try { (new Function("Notice", await app.vault.adapter.read(CORE)))(Notice); } catch (e) { new Notice("❌ Dr.krem journal: " + e.message); }
if (window.DrkJournal) {
  // keeps the same command id that is already bound to Alt+T → now opens the menu
  app.commands.addCommand({ id: "drkrem:add-trade", name: "Dr.krem: Trading Menu (weekly · daily · trade · review)", icon: "list", callback: () => window.DrkJournal.menu() });
  app.commands.addCommand({ id: "drkrem:new-daily-outlook", name: "Dr.krem: New Daily Outlook", icon: "compass", callback: () => window.DrkJournal.newOutlook() });
  app.commands.addCommand({ id: "drkrem:weekly-review", name: "Dr.krem: Weekly Review (summary + 3 questions)", icon: "notebook-pen", callback: () => window.DrkJournal.weeklyReview(window.moment().isoWeekday() <= 2 ? window.moment().isoWeekday(1).subtract(7, "day").format("YYYY-MM-DD") : window.moment().isoWeekday(1).format("YYYY-MM-DD")) });
  // pop-up reviews on Sunday / start of month (when due)
  app.workspace.onLayoutReady(() => setTimeout(() => { try { window.DrkJournal.autoReviews(); } catch (e) { console.error(e); } }, 5000));
  app.commands.addCommand({ id: "drkrem:new-weekly-outlook", name: "Dr.krem: New Weekly Outlook", icon: "calendar", callback: () => window.DrkJournal.newWeekly() });
}
/* video notes: screenshot + timestamp from the playing video into the last used note */
try { (new Function(await app.vault.adapter.read("11 - Claude/Apps/Journal/Video/video-notes.js")))(); } catch (e) { console.error(e); }
/* ✏️ draw on pictures with Excalidraw, floating over the note */
try { (new Function(await app.vault.adapter.read("11 - Claude/Apps/Journal/Annotate/annotate.js")))(); } catch (e) { console.error(e); }
/* 📸 pasted images in a journal note → that week's Photos folder (not the vault root) */
try { (new Function(await app.vault.adapter.read("11 - Claude/Apps/Journal/Paste/paste-photos.js")))(); } catch (e) { console.error(e); }
/* Alt+V: paste the copied chart into the next empty chart section */
try { (new Function(await app.vault.adapter.read("11 - Claude/Apps/Journal/Paste/paste-chart.js")))(); } catch (e) { console.error(e); }
/* ⇪ light Export as HTML (one note, dataview cards + images inside one file) */
try { (new Function(await app.vault.adapter.read("11 - Claude/Apps/Journal/Export/export-html.js")))(); } catch (e) { console.error(e); }
/* 📄 Excalidraw → PDF (⋮ menu on any Excalidraw note; prints in a separate Edge/Chrome process, no freeze) */
try { (new Function(await app.vault.adapter.read("11 - Claude/Apps/Journal/Export/export-excalidraw-pdf.js")))(); } catch (e) { console.error(e); }
if (window.DrkVideo) {
  app.commands.addCommand({ id: "drkrem:video-shot", name: "Dr.krem: Video → Screenshot + timestamp", icon: "camera", callback: () => window.DrkVideo.shot() });
  app.commands.addCommand({ id: "drkrem:video-time", name: "Dr.krem: Video → Timestamp", icon: "clock", callback: () => window.DrkVideo.time() });
}
%>


---

📡 daily picks: [https://194-242-56-10.sslip.io/m/gh](https://194-242-56-10.sslip.io/m/gh)
