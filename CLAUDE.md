# timeable — CLAUDE.md

Spec and working rules for timeable's maintainer (built with Claude; maintained with Gemini from Dec 2, 2026; file kept under this name for history). **Public file:** no names, credentials, employer details, job codes, client or referral partner names, or real data. Use placeholders.

**Status:** Approved Nov 14, 2026. v0.3.1 (Phases 1–3, including Josh's review changes) published Nov 14, 2026. (0.3.0 was never published.) Plan changed Nov 19, 2026: sync moves up to Phase 4 and goes through a private GitHub repo with on-device encryption; portal lines move to Phase 5; coworkers are set aside. Phase 4 (0.4.0) published Nov 20, 2026; waiting for Josh to create the data repo and check sync on his iPhone and laptop. 0.4.1 (the Work Hub look, font, and icon) published Nov 20, 2026 on Josh's OK; he checks it with 0.4.0's sync. 0.4.2 (icon tweak) published Nov 20 on Josh's OK. Josh set up the data repo and confirmed sync works on both devices (Nov 23). Phase 5 (0.5.0, portal lines and the week view) built Nov 23 on Josh's go (lines per task) and published Nov 23 on his OK; waiting for his check on the iPhone and work laptop. Maintenance moved to Gemini on Dec 2, 2026; 0.5.1 (docs-only cleanup of CLAUDE.md and README.md) published Dec 2, 2026 on Josh's go.

## 1. Overview

* **What it does:** a running work-time log. Press and hold a task to clock in, switch or finish as the day goes, then use the day's view to enter time into the office's web timesheet portal quickly and accurately. The portal has no import, so timeable's job is making manual entry fast and error-free.
* **Who uses it:** the owner only, for now (decided Nov 19). Coworkers are set aside.
* **Devices:** iPhone (main, installed from the Home Screen) and a work laptop browser (where time gets entered into the portal), kept in step by sync (Phase 4).
* **Replaces:** an earlier version built on another platform. Now that sync and portal lines are live, that version stays available only until a full week is logged and entered here.
* **Version 1 is done when:** logging on the phone and entering a full week into the portal from the laptop works without the old version.

## 2. How the portal works (what timeable must produce)

Each portal line has: **Client**, **Service code**, **Hours**, **Travel hours**, **Preparation hours**, **Miles**, **Destination** (optional), **Expenses**, **Date**, and **Activity summary** (required).

* Hours are decimals in **quarter hours** (0.25 = 15 minutes).
* Client is one of two standard choices from the code book, or a specific client's name typed in.
* A day usually has several lines, and the same service code can appear on more than one line (one per kind of activity).
* The portal shows each day's **Billable / Non-billable / Total** hours. Billable status comes from the service code.
* The portal has named templates. timeable's tasks use the same names, so the matching template can be applied in the portal.
* Payroll uses a weekly export. timeable's week view shows the same totals: Billable, Non-billable, Hours, Travel, Prep, Total, Expenses, and Miles.

## 3. Features

### Version 1 (must have)

**Code book**
* The list of service codes and client choices lives in a **code book file** loaded into the app. It is never in this repo.
* Code book file format (JSON): `{ "format": "timeable-codebook", "formatVersion": 1, "updated": "YYYY-MM-DD", "codes": [ { "code": "9100", "label": "Sample - Category", "billable": true } ], "clients": [ "Sample Client A", "Sample Client B" ] }`
* Client picker: the code book's standard choices, plus a box to type a specific client's name.
* Import a new code book file, with a preview of what changed (added, renamed, retired) before applying it.
* Edit codes in Settings for small changes.
* Retired codes leave the pickers but stay on old entries. Tasks pointing to a retired code are flagged "needs a new code."

**Tasks** (named to match the portal's templates)
* Each task has: name, service code, default client, and default activity summary.
* Star favorites. Favorites come first, then alphabetical.
* Editing a task never changes past entries.

**Timer and entries**
* The Desk lists tasks as full-width rows (favorites first, then A–Z), each showing its code and client, so every task stays in the same spot (Josh, Nov 14).
* **Press and hold** a task (about half a second, while a ring fills) to clock in. A quick tap only shows a hint, and sliding or scrolling cancels, so a stray tap never starts the wrong timer (Josh, Nov 14). Enter or Space on a keyboard starts right away.
* Starting has no Undo. Finishing, deleting, and adjusting overlaps do.
* Each row's ⋯ button has "Start at…" with quick chips (Now, 5, 10, 15 min ago) and a live preview of what will change, a client for this session, notes, "Add past time for this task", and "Edit task".
* Starting a new task ends the running one at the new start time.
* A task whose code is retired can't be clocked into until it gets a new code.
* An "On the clock" banner on every screen, with a live timer and Edit and Finish buttons. It sits above the tab bar on phones.
* Custom (one-off) entries that aren't tied to a task. Their service code is optional so time can be captured fast and sorted out later.
* Add past time with a work date, start and end, and overnight handling.
* Edit any field, or delete. Editing other fields never shifts a session's start and end. Editing the running session offers quick finish chips.
* Times are saved to the whole minute, so what's shown is what's counted. A session under a minute isn't kept (for example, a wrong task fixed in the same minute).
* **No minute ever counts for two sessions** (Josh, Nov 14). Overlaps are adjustments, not warnings:
  * Ending the running timer at a new start happens on its own.
  * Any other overlap opens **Adjust overlapping time**, showing before and after timelines and every change in words. Its two options:
    1. Keep the new time and change the other time (trim, split, end, or remove it).
    2. Keep the other time and fit the new time around it (start later, shorten it, or fill the free gaps). If there's no free time, this option is shown as not possible, with the reason.
  * Go back returns to the form with nothing saved.
  * Forms preview overlaps while you type.
  * The store refuses any save that would double-count minutes, and Undo refuses if the time has been used again since.
* When a session is split, travel, prep, miles, destination, and expenses stay on the first piece so they're never counted twice.
* Sessions that already overlap (from older data or an imported backup) are flagged on the Day screen. Saving one opens Adjust.
* A session that runs past midnight counts on the day it started.
* Every entry keeps a copy of its task name, service code, code label, and billable status from the moment it was logged.
* Optional per-entry fields: client (if different from the task's), notes for the activity summary, travel hours, prep hours, miles, destination, and expenses.

**Day view: "Ready for the portal"**
* One **portal line** per task per day (approved; Josh confirmed per task, not per code, Nov 23). A portal line has one service code and one client, so sessions with a different client (or a code changed mid-day) make their own line. One-off entries group by their name. Sessions are logged to the exact minute. All of a task's sessions that day are added up, and only that total gets rounded. Example: a 4-minute call, a 20-minute call, and 90 minutes of calls under one task make one line of 114 minutes, which becomes 2.00 hours.
* Each line shows client, service code, rounded hours, travel, prep, miles, destination, and expenses (the last five only when used), and an activity summary built from the task's default plus that day's notes.
* **Building the summary** (Josh, Nov 23): each line of each session's notes is one item, in time order, with repeats removed (ignoring case and a trailing period). If every item is short (six words or fewer, not a sentence), they're listed after the task's summary with commas and "and": "Calls with" + three names → "Calls with Name A, Name B, and Name C". If any item is longer, they're joined with semicolons after the summary as its own sentence. Items containing commas are separated with semicolons.
* The summary can be edited for that one line on that day. The edit is kept until reset ("Use the built text"); if the day's notes change afterward, the line says so.
* **Rounding (approved):** round each line's total to the nearest quarter hour. Exactly halfway (7.5 minutes past a quarter) rounds up.
* A line that rounds to 0.00 (under 7.5 minutes for the day — shown as "under 8 min" because sessions use whole minutes) stays visible and is flagged, so short time never disappears silently. Josh decides what to do with it.
* Client on a line: the task's default, unless sessions that day used a different client. Different clients make separate lines.
* Copy buttons for each field (the service code button copies the number only), and a checkmark for "entered in portal" on each line. Copying uses the Clipboard API straight from the tap, with the older copy command as a fallback.
* If an entered line changes later, it says what changed (for example "Hours: 1.00 → 1.25") and asks: Keep checkmark or Uncheck.
* If an entered line disappears (its sessions were moved, recoded, or deleted), a notice names it so the portal can be fixed, with Clear.
* Lines needing a look: rounds to 0.00, no service code, no activity summary (until entered), or changed since entered.
* Each line lists the sessions behind it (time, length, notes); tapping one opens it to edit. The day's full session list stays below the lines.
* While a timer runs on the day, the lines redraw each minute.
* Day header shows Billable / Non-billable / Total from the rounded lines, exactly as the portal will show them, plus the unrounded total for comparison.

**Week view**
* Each day's rounded total, with checkmark progress per day (the row fills as lines are entered) and a count of lines to check. Tap a day to open it.
* Weekly totals matching the payroll export, measured against a 40-hour target (Monday–Sunday): Billable, Non-billable, Hours (billable plus non-billable), Travel, Prep, Total (Hours plus Travel and Prep), Expenses, and Miles, plus the exact total. Previous weeks via the arrows. *(The Total definition is the maintainer's reading of the export; Josh to confirm.)*

**Sync between iPhone and laptop** (Phase 4; plan drafted Nov 19)
* Each device saves every change locally first, with the same no-double-counting checks, and works fully offline. Sync copies changes between devices through a **private data repo** on GitHub that Josh creates.
* **Everything is encrypted on the device** before it leaves, with a key made from a passphrase only Josh knows. GitHub stores only scrambled files. File names and commit messages carry no record details.
* Each device needs three things, entered once in Settings → Sync: the data repo's name, a GitHub token that can reach only that repo, and the passphrase. A wrong passphrase is caught and named, never applied.
* Settings → Sync shows when it last synced, how many changes are waiting, and any problem in plain words, with a "Sync now" button and "Turn off sync on this device" (keep or remove this device's copy).
* Sync runs when the app opens or comes back on screen, shortly after a change, and about once a minute while open. Changes made offline wait and go up later.
* Each device writes only its own small change files, so devices never overwrite each other. Old change files are tidied into one summary file from time to time so the repo stays small.
* Merging: for each task, session, or checkmark, the most recent change wins. Deletes sync too. Merging never quietly removes time.
* Two timers running after a merge: the later start keeps running. The earlier one ends where the next session after it begins (usually the other timer's start), the same as switching tasks. A timer started in the very same minute as the kept one has no time, so it's removed, and the app says so. Any other overlap is flagged on the Day screen and fixed with Adjust, exactly like overlaps from old data; a message with a Review button opens that day.
* Problems Josh must fix (an expired token, a changed passphrase, a public repo) stop automatic syncing and show a banner on every screen with a Fix link. Problems that fix themselves (offline, GitHub busy) only show in Settings, and sync retries on its own.
* Backups never include the token or sync settings. Importing a backup with sync on sends its records and re-reads the repo, so the newest copy of each record wins on both devices.
* Setting up a second device that already has data merges both sides.
* Lose the passphrase and the GitHub copy can't be read. Each device's copy and backups still hold everything, and sync can be set up again with a new passphrase.

**Look** (0.4.1, Josh, Nov 20): matches Josh's Work Hub (its design guide v3.3 is kept outside this repo). Dark frosted glass over soft Google-colored light, with these rules:
* The rainbow outline means "you can press this" or "this is chosen": primary buttons, the current tab, chosen chips and options. Never on anything that can't be pressed.
* Pressable fills are white glass; secondary buttons are outlined pills. Destructive buttons are a red tint, never the rainbow.
* Google colors are light only (the background glow, outlines, the hold ring, the week fill), never flat paint.
* Status colors are soft tints with bright text: green good, amber needs attention, red errors.
* Progress fills the box instead of a bar (the Desk totals card fills with the week's progress, the "Sweep" look).
* The toast is the one light surface. Focus rings are light blue.
* Real frosted blur only on surfaces that float over moving content (top bar, tab bar, timer bar, sheets); cards are plain translucent glass, which looks the same over the already-blurred glow and keeps scrolling fast.
* Font: Google Sans Flex (SIL Open Font License 1.1), hosted in the app, never loaded from Google. It's trimmed to Latin and weights 400–800 (about 33 KB) and renamed inside the file to "timeable Sans", because Google's trademark notes limit the original name on modified copies. `fonts/OFL.txt` must stay with it; `fonts/README.md` says how to rebuild it.
* App icon (Josh, Nov 20): the original timeable hourglass-and-"t" mark on a plain dark background (no glow or ring behind it). The hourglass carries the Google colors (blue to green, top to bottom) and the "t" is bright white (0.4.2). Source: `icons/icon-source.svg`.

**App basics**
* Installs to the Home Screen, works offline, and shows an update prompt.
* Export and import a full backup file.
* All dates and "today" use the device's local time zone.

### Later (agreed, not now)

* **Coworkers** (set aside Nov 19): each person would get a private log and one shared code book. Sync would likely switch to Firebase then, so all sync code stays in `js/sync.js` to keep that switch contained.
* Option to combine lines by service code instead of by task.
* Suggestions from recently typed client names.
* Export in the payroll spreadsheet's layout.
* Reminders, such as "timer still running at 6 PM."
* Copying a day's lines and notes for an AI assistant to polish (Josh, Nov 23: leave out for now).

### Not doing

* Sending anything to the portal directly. It has no import.
* Office manager or shared reports.

## 4. Tech choices

* Static files, no build step, hosted on GitHub Pages.
* Plain JavaScript modules. Preact with HTM only if screens get complex, with Josh's approval.
* **Storage:** IndexedDB through `js/store.js`. `localStorage` only for small device preferences (under `timeable.*` keys, such as `weeklyTargetHours` and `installHintDismissed`; Monday week-start is fixed in `js/time.js`).
* **Sync-ready from day one:** every record has a random unique ID, an `updatedAt` time, and a `deleted` flag in place of hard deletes.
* **Sync design:** the local store stays the source of truth on each device, and `js/sync.js` mirrors it through the GitHub REST API (Contents endpoints). Encryption uses the browser's built-in Web Crypto (AES-GCM, with the key derived from the passphrase). Check GitHub's and MDN's current docs before writing each part.
* **Outside requests:** none except `api.github.com`, only to Josh's own data repo, only once sync is set up, and only encrypted data. `index.html` sets a Content Security Policy (a `<meta>` tag, since GitHub Pages can't send the header) so the page can connect only to this site and `api.github.com`. Per MDN, a page's policy doesn't govern its service worker; `sw.js` only ever handles this site's own files. Styles allow inline `style` attributes (bar widths); images, scripts, and connections don't.
* **Sync details (0.4.0):** GitHub REST API version `2026-03-10`; files read by fingerprint through `git/blobs` (raw); every read asks GitHub fresh (`cache: 'no-cache'`, so unchanged answers are free 304s); writes one at a time with a 1-second gap; PBKDF2-SHA-256 at 600,000 rounds (OWASP); gzip before encrypting. Repo layout: `timeable-sync.json` (salt and check value, not secret), `changes/<device>_<number>.bin`, `snapshot.bin`.

**Data model** (schema version 1 — the five IndexedDB stores in `js/store.js`)

| Store | Fields |
| --- | --- |
| `meta` | `key`, plus bookkeeping values (`sync`, `syncState`, and `outbox:<store>:<id>` notes; sync keys stay on this device and never go into backups) |
| `codebook` | `id` (`"current"`), `version`, `importedAt`, `codes[]` `{code, label, billable, active}`, `clients[]`, `updatedAt` |
| `tasks` | `id`, `name`, `code`, `client`, `summary`, `favorite`, `createdAt`, `updatedAt`, `deleted` |
| `entries` | `id`, `workDate`, `start`, `end` (empty while running), `taskId`, `taskName`, `code`, `codeLabel`, `billable`, `client`, `notes`, `travelHours`, `prepHours`, `miles`, `destination`, `expenses`, `createdAt`, `updatedAt`, `deleted` |
| `portalMarks` | `key` (`workDate` + `|` + `lineKey`), `workDate`, `lineKey`, `entered`, `enteredAt`, `snapshot` (the line as entered), `summary` (edited text or null), `summaryFrom`, `createdAt`, `updatedAt`, `deleted` |

Portal marks gained their fields in 0.5.0. Nothing wrote portal marks before 0.5.0, so no migration was needed; schema version stays 1. Sync and backups already carried the store.

Sync bookkeeping lives in the existing `meta` store, so Phase 4 needed no change to saved records and no migration: `sync` (repo, token, `cryptoKey`, device ID), `syncState` (file number, files read, last sync), and one `outbox:<store>:<id>` note per record changed here and not yet sent.

## 5. File layout

```text
timeable/
├── index.html              the app page and shell
├── manifest.webmanifest    name, icons, colors
├── sw.js                   service worker: offline cache, updates, VERSION
├── css/app.css             all styles (phone first; desktop from 900px)
├── js/app.js               start-up, navigation, banners
├── js/sw-client.js         service worker registration and update flow
├── js/store.js             the only file that reads and writes saved data
├── js/codebook.js          code book checks, change preview, applying changes
├── js/backup.js            backup checks, export (Share sheet or download)
├── js/sheet.js             pop-up panels for forms and confirmations
├── js/ui.js                shared helpers: escaping, toasts, settings
├── js/icons.js             inline SVG icons
├── js/time.js              local dates, weeks, durations, time formats
├── js/entries.js           entry copies from tasks, totals, overlap checks
├── js/portal.js            portal lines: grouping, rounding, summaries, checkmarks, totals
├── js/fields.js            shared form fields: code, client, extras
├── js/entry-forms.js       start options, one-off timer, past time, edit
├── js/running.js           the "On the clock" bar and live timer
├── js/timeline.js          the no-double-counting rule: overlaps and plans
├── js/adjust.js            saving time safely; the Adjust overlapping time sheet
├── js/crypto.js            encryption with Josh's passphrase (Phase 4)
├── js/sync.js              all sync: the data repo, change files, merging (Phase 4)
├── js/views/               one file per screen: desk, day, week, tasks,
│                           settings, codes (code book editor, #codes),
│                           and sync-settings (the Sync section of Settings)
├── fonts/                  timeable-sans.woff2 (trimmed Google Sans Flex), OFL.txt, README.md
├── icons/                  app icons: 192, 512, maskable 512, Apple 180, and icon-source.svg
├── .nojekyll               serve files as-is on GitHub Pages
├── README.md
└── CLAUDE.md