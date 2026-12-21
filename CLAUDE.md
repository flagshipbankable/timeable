# timeable — CLAUDE.md

Spec and working rules for timeable's maintainer (built with Claude; maintained with Gemini Dec 2–3, 2026, then back with Claude at Josh's request). **Public file:** no names, credentials, employer details, job codes, client or referral partner names, or real data. Use placeholders.

**Status:** Approved Nov 14, 2026. v0.3.1 (Phases 1–3, including Josh's review changes) published Nov 14, 2026. (0.3.0 was never published.) Plan changed Nov 19, 2026: sync moves up to Phase 4 and goes through a private GitHub repo with on-device encryption; portal lines move to Phase 5; coworkers are set aside. Phase 4 (0.4.0) published Nov 20, 2026; waiting for Josh to create the data repo and check sync on his iPhone and laptop. 0.4.1 (the Work Hub look, font, and icon) published Nov 20, 2026 on Josh's OK; he checks it with 0.4.0's sync. 0.4.2 (icon tweak) published Nov 20 on Josh's OK. Josh set up the data repo and confirmed sync works on both devices (Nov 23). Phase 5 (0.5.0, portal lines and the week view) built Nov 23 on Josh's go (lines per task) and published Nov 23 on his OK; waiting for his check on the iPhone and work laptop. Maintenance moved to Gemini on Dec 2, 2026; 0.5.1 (docs-only cleanup of CLAUDE.md and README.md) published Dec 2, 2026 on Josh's go; it cut this file off after section 5 and wrapped README.md in a code block, both repaired in 0.6.0. Dec 3: maintenance returned to Claude. Phase 6 (0.6.0: unusual-time warnings, Start at chips when editing the running session, and Add past time beside the Desk and Day titles) planned with Josh Dec 3, built Dec 3, and published Dec 3 on his OK; Josh checked it on the iPhone and work laptop the same day ("looking great"). Phase 7 (0.7.0: activity summaries that merge action words, like "Emailed A, B, and C") agreed with Josh Dec 3, built Dec 3, and published Dec 3 on his OK; waiting for his check on the iPhone and work laptop. 0.7.1 (summary wording fix) published Dec 8. Themes (0.8.0: a Settings → Appearance picker with Work Hub (Dark) as the default plus three light Christmas themes, same layout) planned by Josh with Gemini and reviewed and built by Claude Dec 14, and published Dec 14 on his OK. Dec 15: Josh found the three Christmas themes too alike; 0.8.1 gives each its own page tint, top-bar color, accent, and glow; published Dec 15 on his OK; Josh: "the themes look GREAT" (Dec 15). 0.8.2 (winter icons: a winter top-bar logo per Christmas theme, and the Frost winter Home Screen icon, Josh's picks Dec 15) built Dec 15 and published Dec 15 on his OK; waiting for him to re-add the app on iPhone. 0.9.0 (travel and prep count inside a session's clocked time, from Dec 11, 2026 on; the Day header shows one Total worked) agreed with Josh Dec 21, built Dec 21, and published Dec 21 on his OK. Josh's check (Dec 21): each line's big number should be the time worked; 0.9.1 makes that change, published Dec 21 on his OK.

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
* Add past time with a work date, start and end, and overnight handling. It opens from the small clock button across from the Desk and Day titles; on Day it fills in the day being viewed (Josh, Dec 3).
* Edit any field, or delete. Editing other fields never shifts a session's start and end. Editing the running session offers quick **Start at** chips (Now, 5, 10, 15 min ago) that move its start, with the live overlap preview; End stays blank unless filled in to finish (Josh, Dec 3).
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
* **Travel and prep are inside the clocked time** (0.9.0, Josh, Dec 21): the travel and prep hours on a session are part of that session's time, not extra. Example: a session from 1:00 to 2:00 PM with 0.25 travel and 0.25 prep is a portal line of Hours 0.50, Travel 0.25, Prep 0.25, and 1.00 worked.
  * This applies to work dates from **Friday, Dec 11, 2026** on (`INSIDE_FROM` in `js/portal.js`). Josh adjusted earlier days by hand, so their lines keep the old math (Hours from the clock alone) and lines entered then aren't flagged.
  * The form's "Travel, prep, miles, and expenses" section says so. On a finished session, travel plus prep can't be more than the session's length (rounded to the quarter hour): the boxes turn red while typing and saving is refused with the reason.

**Unusual-time warnings** (0.6.0; Josh, Nov 23 and Dec 3). Two checks, in `js/warnings.js`: a session **longer than 2 hours**, and **any part** of a session outside **Monday–Friday, 7:00 AM–5:00 PM** (fixed; ending at exactly 5:00 or starting at exactly 7:00 is fine). They're warnings, not rules: the time can always be saved.
* Forms (Add past time, Edit session, Edit current session, and both Start at forms) turn the time boxes red and say what's unusual while you type.
* Saving asks **"Are you sure?"** first, listing the warnings, for new time and for changed times. Saving other fields of an unusual session doesn't ask again. A running session is checked from its start to now.
* **Finish** on the "On the clock" bar asks too, with **Finish as is**, **Edit times** (opens Edit current session), and **Cancel**.
* **Press and hold never asks**, and neither does a timer ended by starting another task.
* A quiet amber tag ("Over 2 hours", "Outside 7–5") shows on the "On the clock" bar once the running session qualifies, and on the Day screen's session rows.

**Day view: "Ready for the portal"**
* One **portal line** per task per day (approved; Josh confirmed per task, not per code, Nov 23). A portal line has one service code and one client, so sessions with a different client (or a code changed mid-day) make their own line. One-off entries group by their name. Sessions are logged to the exact minute. All of a task's sessions that day are added up, and only that total gets rounded. Example: a 4-minute call, a 20-minute call, and 90 minutes of calls under one task make one line of 114 minutes, which becomes 2.00 hours.
* Each line shows client, service code, rounded hours, travel, prep, miles, destination, and expenses (the last five only when used), and an activity summary built from the task's default plus that day's notes.
* **Building the summary** (Josh, Nov 23): each line of each session's notes is one item, in time order, with repeats removed (ignoring case and a trailing period). If every item is short (six words or fewer, not a sentence), they're listed after the task's summary with commas and "and": "Calls with" + three names → "Calls with Name A, Name B, and Name C". If any item is longer, they're joined with semicolons after the summary as its own sentence. Items containing commas are separated with semicolons.
* **Action words** (0.7.0, Josh, Dec 3): notes that start with a list action are merged across the day's sessions into one clause per action, with repeated names removed, so the summary reads as one narrative. Example: "Emailed: A, B" and "Emailing C, D; checking voicemail from E and left him a voicemail" make "Emailed A, B, C, and D; checked voicemail from E and left him a voicemail".
  * The actions and the ways they're written (any tense, an optional colon): **Emailed**; **Called** (also phoned); **Texted**; **Messaged**; **Met with** (also had coffee with, had lunch with, meeting with); **Followed up with**; **Left a voicemail for** (also left VM for); **Updated Salesforce** (also updated in Salesforce, updated Salesforce notes for, logged call notes in Salesforce; "Updated Salesforce for A and B" with names).
  * An action's names are split at commas and "and"; business names with "and" in them use "&" (Josh, Dec 3). A piece that starts another action ("Emailed A, called B") starts its own clause.
  * Other notes are kept as typed, joined with semicolons, with a starting -ing verb put in the past tense ("checking" → "checked"). Later clauses start lowercase only when they start with a verb.
  * When any note starts with an action, the task's default summary is left off, since the notes say it better. Notes with no action keep the rules above, unchanged.
  * The app never adds details that aren't in the notes; Edit is for those.
  * Lines entered, or summaries edited, before 0.7.0 aren't flagged as changed just because the wording rules changed: the old wording of the same notes counts as current. A real change to the notes is still flagged.
* The summary can be edited for that one line on that day. The edit is kept until reset ("Use the built text"); if the day's notes change afterward, the line says so.
* **Rounding (approved):** round each line's total to the nearest quarter hour. Exactly halfway (7.5 minutes past a quarter) rounds up.
* **Hours on a line** (0.9.0): the line's rounded clock time minus its travel and prep, so Hours + Travel + Prep is the time worked. When travel or prep is used, the line says how it adds up ("0.50 hours + 0.25 travel + 0.25 prep = 1.00 worked"), and the big number at the line's top right is the time worked, labeled "worked" (0.9.1, Josh, Dec 21); without travel or prep it's the Hours, labeled "hours". Hours can rightly be 0.00 when a session was all travel or prep; only clocked time that rounds to 0.00 is flagged. If travel and prep are more than the clocked time (for example after a split, or a running timer), Hours shows 0.00 and the line is flagged, even if it was entered.
* A line that rounds to 0.00 (under 7.5 minutes for the day — shown as "under 8 min" because sessions use whole minutes) stays visible and is flagged, so short time never disappears silently. Josh decides what to do with it.
* Client on a line: the task's default, unless sessions that day used a different client. Different clients make separate lines.
* Copy buttons for each field (the service code button copies the number only), and a checkmark for "entered in portal" on each line. Copying uses the Clipboard API straight from the tap, with the older copy command as a fallback.
* If an entered line changes later, it says what changed (for example "Hours: 1.00 → 1.25") and asks: Keep checkmark or Uncheck.
* If an entered line disappears (its sessions were moved, recoded, or deleted), a notice names it so the portal can be fixed, with Clear.
* Lines needing a look: rounds to 0.00, no service code, no activity summary (until entered), changed since entered, or travel and prep more than the clocked time.
* Each line lists the sessions behind it (time, length, notes); tapping one opens it to edit. The day's full session list stays below the lines.
* While a timer runs on the day, the lines redraw each minute.
* Day header (0.9.0, Josh, Dec 21): one big **Total worked** (each line's Hours + Travel + Prep, the portal's daily Total), with "Made up of 1.50 hours + 0.25 travel + 0.25 prep" under it when travel or prep is used, plus the clocked time before rounding. Billable and Non-billable were taken off the header at Josh's request; they stay on each line and in the week's totals.

**Week view**
* Each day's total worked (0.9.0: Hours + Travel + Prep), with checkmark progress per day (the row fills as lines are entered) and a count of lines to check. Tap a day to open it.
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
* **Themes** (0.8.0, Josh, Dec 14): Settings → **Appearance** (the first card) switches the look right away, on this device only. **Work Hub (Dark)** is the look above and stays the default. Three light-glass Christmas themes keep the exact same layout: **Winter Pine & Cranberry** (frosted sage page, deep pine top bar, pine accent, cranberry and champagne-gold outlines), **Nordic Frost & Holly** (icy blue page, midnight-navy bar, steel-blue accent, silver-blue and holly-red outlines), and **Fireside Cream & Gold** (warm parchment page, garnet bar, garnet accent, candlelight-gold-led outlines). Each must be easy to tell apart at a glance (Josh, Dec 15): its own page tint (which tints the cards too), top-bar color, accent for chosen things and focus, glow, and outline colors. In them the rules above still hold, with holiday colors in place of the Google colors: the outline on pressable or chosen things, the hold ring, the running stripe, the Sweep fill, and the glow. Cards are tinted glass with a soft shadow; status colors are darker tints of the same green, amber, and red in all three; the toast takes the top bar's color.
  * Every color lives in a CSS variable at the top of `css/app.css`; each theme is a `:root[data-theme="…"]` block. Never write a color straight into a rule.
  * `js/theme-boot.js` is a plain script in `<head>` that sets `data-theme` before the first paint (module scripts run too late, and the Content Security Policy blocks inline scripts). Its list of theme ids must match `THEMES` in `js/ui.js`.
  * The iPhone status bar: the Apple status-bar meta tag stays `black-translucent` (white time and battery over the page). iOS reads it only when the app is added to the Home Screen, and Apple now asks sites to remove it (WebKit bug 317153), but removing it would mean reinstalling the app, and iOS 26 ignores `theme-color` for Home Screen apps. So light themes use a dark top bar whose color also fills the strip behind the status bar (`--status-strip`, the height of the top safe area). `theme-color` is still updated for browsers that use it.
  * The manifest's launch colors stay dark, since they can't change per device.
  * **Winter icons** (0.8.2, Josh, Dec 15): in the Christmas themes the top-bar logo is a winter version of the mark (`icons/winter-pine.svg`, `winter-frost.svg`, `winter-fireside.svg`: the hourglass and "t" recolored, with snowflakes), shown by CSS so it's right from the first paint. Work Hub (Dark) keeps the original logo.
  * The **Home Screen icon** is one for everyone, whatever the theme: for winter it's the Frost design (navy, icy hourglass, snowflakes), in `icons/*-winter.png` (192, 512, maskable 512 with the art at 84%, Apple 180), linked from `index.html` and the manifest. iOS saves a Home Screen web app's icon when it's added and never refreshes it, so Josh must delete and re-add timeable to see it, after a backup and with his sync settings at hand (deleting the app erases its data on the phone). Chrome on desktop may show the change on its own or under "Review app update". New file names make the change detectable. **To go back in spring:** point `index.html` and the manifest at the original `icon-*.png` and `apple-touch-icon.png` (still in the repo), bump the version, and re-add on iPhone.
* App icon (Josh, Nov 20): the original timeable hourglass-and-"t" mark on a plain dark background (no glow or ring behind it). The hourglass carries the Google colors (blue to green, top to bottom) and the "t" is bright white (0.4.2). Source: `icons/icon-source.svg`.

**App basics**
* Installs to the Home Screen, works offline, and shows an update prompt.
* Export and import a full backup file.
* All dates and "today" use the device's local time zone.

### Later (agreed, not now)

* **Coworkers / several users** (set aside Nov 19; direction from Josh, Dec 3): each person gets a private log, everyone shares one code book, and syncing a person's devices is easy, with no GitHub tokens or repos to set up. No manager reports. Sync would likely move to a hosted service then, so all sync code stays in `js/sync.js` to keep that switch contained. Planning it would include sign-in, the service, and keeping the employer's data rules.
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
* **Storage:** IndexedDB through `js/store.js`. `localStorage` only for small device preferences (under `timeable.*` keys, such as `weeklyTargetHours`, `installHintDismissed`, and `theme` (0.8.0); Monday week-start is fixed in `js/time.js`).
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
├── js/ui.js                shared helpers: escaping, toasts, settings, themes
├── js/theme-boot.js        applies the saved theme before the first paint (plain script)
├── js/icons.js             inline SVG icons
├── js/time.js              local dates, weeks, durations, time formats
├── js/entries.js           entry copies from tasks, totals, overlap checks
├── js/portal.js            portal lines: grouping, rounding, summaries, checkmarks, totals
├── js/fields.js            shared form fields: code, client, extras
├── js/entry-forms.js       start options, one-off timer, past time, edit
├── js/running.js           the "On the clock" bar and live timer
├── js/timeline.js          the no-double-counting rule: overlaps and plans
├── js/warnings.js          unusual time: over 2 hours, outside Mon–Fri 7–5 (0.6.0)
├── js/adjust.js            saving time safely; the Adjust overlapping time sheet
├── js/crypto.js            encryption with Josh's passphrase (Phase 4)
├── js/sync.js              all sync: the data repo, change files, merging (Phase 4)
├── js/views/               one file per screen: desk, day, week, tasks,
│                           settings, codes (code book editor, #codes),
│                           and sync-settings (the Sync section of Settings)
├── fonts/                  timeable-sans.woff2 (trimmed Google Sans Flex), OFL.txt, README.md
├── icons/                  app icons: 192, 512, maskable 512, Apple 180, and icon-source.svg;
│                           winter Home Screen set (*-winter.png) and top-bar marks (winter-*.svg)
├── .nojekyll               serve files as-is on GitHub Pages
├── README.md
└── CLAUDE.md

## 6. Code style

- Plain JavaScript modules, small functions, comments that explain why.
- One job per file. `store.js` is the only file that touches saved data.
- Time math uses exact timestamps. Rounding happens only when building portal
  lines (`js/portal.js`).
- When saved data changes, the current screen is redrawn off to the side and
  swapped in when ready, so the page doesn't jump to the top; buttons with a
  `data-focus` name get focus back after the swap.

## 7. Working rules

- Stop at the end of every phase for Josh to test. Don't start the next phase
  until he says so.
- Ask before pushing to main. Main is the live app.
- Bump the version in `sw.js` on every release, and add a release-notes line.
- Check current official docs before using any library or browser feature.
- Phone first. Check desktop after every layout change.
- Never change the data model without a migration tested on sample data.
- Never put job codes, client names, or employer details in this repo. Sample
  data uses made-up codes like `9100 Sample - Category`.

**Client data boundary (Josh, Nov 19).** Claude may use general tools, this
repo, sample data, and the code book. Claude must never have access to, or
the ability to reach, client names, client data, or client information.
- Client details live only on Josh's devices, in his backup files, and in
  the private data repo (encrypted). Nowhere else.
- The Claude GitHub app is limited to the repos Claude works on (this one and
  a throwaway test repo). The data repo is never attached to a Claude session.
- Claude never asks for or receives the data repo's contents, its token, the
  passphrase, a backup file, or screenshots that show client details.
  Feedback uses sample data, or screenshots cropped or blurred first.
- Tests use made-up sample data: a local stand-in for GitHub for most sync
  tests, and the throwaway test repo for a final real check.
- Any change to what the app is allowed to connect to is called out in the
  release notes.

## 8. Phases

### Phase 1 — Foundation
- [x] App shell with tabs: Desk, Day, Week, Tasks, Settings (empty states)
- [x] Manifest, icons, Apple touch icon, safe-area layout
- [x] Service worker with offline caching; update prompt; version in Settings
- [x] "How to install" hint
- [x] `.nojekyll`, README
- [x] Test: phone, narrow, and desktop screenshots; offline reload; update prompt
- [x] Josh's iPhone check after publishing (Nov 14, 2026)

### Phase 2 — Code book, tasks, and backup
- [x] `store.js` (IndexedDB, schema version 1, all five stores created now)
- [x] Code book import with change preview; edit in Settings
- [x] Task create, edit, delete, and star; "needs a new code" flag
- [x] Backup export and import with validation
- [x] Test: import a sample code book, build tasks, export, clear, import
- [x] Josh's iPhone check after publishing (Nov 14, 2026: update, code book load, tasks, Share sheet export, storage protection granted)

### Phase 3 — Timer and entries
- [x] Clock in, start at, switch, finish; running banner
- [x] Custom entries; add past time; edit and delete
- [x] Today and this-week totals on the Desk
- [x] Settings: reword "Protected from clean-up" so it reads as a status, not a setting (Josh, Nov 14)
- [x] Desk redesign: full-width rows, one-tap clock-in with Undo, ⋯ options (Josh, Nov 14)
- [x] Day tab: the day's sessions with date navigation (portal lines come in Phase 5)
- [x] Test: timer survives reload and app close; switching; overnight entries
- [x] Josh's review of 0.3.0 (Nov 14): press-and-hold, no double-counted minutes, Adjust overlapping time, quick time chips, whole minutes
- [x] Test: every overlap shape, 3,000 random timelines, store guard, stale Undo, old overlapping data
- [ ] Josh's iPhone check after publishing

### Phase 4 — Sync (private GitHub repo, encrypted) — 0.4.0
- [x] Plan agreed with Josh (Nov 20)
- [x] Josh: Claude GitHub app set to "Only select repositories" (timeable,
      timeable-sync-test), confirmed Nov 20
- [x] Josh: create the throwaway test repo (sample data only)
- [x] Content Security Policy: this site and `api.github.com` only
- [x] Encryption with the passphrase; wrong-passphrase check
- [x] Settings → Sync: set up, status, Sync now, turn off on this device;
      new token, new passphrase, start over
- [x] Encrypted change files up and down; offline queue; tidy-up
- [x] Merging: newest change wins, deletes, two running timers, overlap flags
- [x] Test: three simulated devices against a local stand-in for GitHub
      (77 checks: offline, wrong passphrase, bad token, rate limit, tidy,
      start over, backups); 15 unit checks; upgrade from live 0.3.1 (56)
- [x] Test: real GitHub reads with the throwaway test repo (11 checks).
      Writes through GitHub's file API and the browser's CORS pre-check
      couldn't run from the workspace (its proxy blocks them); Josh's first
      setup is their first real run.
- [x] 0.4.1: Work Hub look (Josh asked Nov 20); 0.4.2: icon tweak
- [x] Josh: create the private data repo and its token (steps from Claude)
- [x] Josh's check on the iPhone and work laptop together (Nov 23: working)

### Phase 5 — Ready for the portal — 0.5.0
- [x] Plan agreed with Josh (Nov 23): lines per task, notes combined into
      one sentence, editable summary, sessions under each line, no AI step
- [x] Day view with portal lines, rounding, copy buttons, entered checkmarks
- [x] Billable / Non-billable / Total header, with the exact total
- [x] Changed-since-entered prompt; gone-line notice
- [x] Week view with payroll-style totals
- [x] Test: a sample week matches hand-calculated totals; rounding checked
      for every minute from 0 to 600; summary rules (5 unit groups)
- [x] Test: browser checks at phone, 360 px, and desktop (44: copy, checkmarks,
      no jump, focus, edits, changes, gone lines, sync queue and merge, reload,
      offline); upgrade from live 0.4.2 (8); other screens' redraws (8)
- [ ] Josh's check on the iPhone and work laptop

### Phase 6 — Unusual time and small fixes — 0.6.0
- [x] Plan agreed with Josh (Dec 3, planned with Gemini, built by Claude):
      warnings over 2 hours and outside Mon–Fri 7–5 in forms and on Finish,
      never on press and hold; quiet tags on the bar and Day rows; Start at
      chips when editing the running session; Add past time beside the Desk
      and Day titles, bottom buttons removed; several-users direction noted
      under Later
- [x] Repair 0.5.1's docs: sections 6–9 of this file restored, README.md
      code-block wrapper removed
- [x] Test: warning rules (20 unit checks, including 4,000 random sessions
      against a minute-by-minute reference)
- [x] Test: browser checks in headless Chrome at phone (390 px), 360 px, and
      desktop (49: warnings and red fields, Are you sure, Finish choices,
      press and hold never asking, bar and Day tags, Start at chips with the
      overlap preview, the title button and the date it fills in, offline,
      no console errors); update from live 0.5.1 with data kept
- [x] Josh's OK to publish (Dec 3, 1:25 PM)
- [x] Josh's check on the iPhone and work laptop (Dec 3: "looking great" on both)

### Phase 7 — Action-word summaries — 0.7.0
- [x] Plan agreed with Josh (Dec 3): merge list actions across the day's
      sessions in the Day tab's summaries; his action list and alternatives;
      leave off the task's default summary when notes start with an action;
      "&" in business names
- [x] Merging rules in `js/portal.js`; old wording of the same notes doesn't
      flag entered lines or edited summaries
- [x] Test: summary rules with made-up notes (26 unit checks)
- [x] Test: browser checks at phone and desktop (13: update from live 0.6.0,
      lines entered under 0.6.0 not flagged, names-only lines unchanged,
      copy button, alternatives merged, a real note change still flagged,
      no console errors)
- [x] Josh's OK to publish (Dec 3, 3:28 PM)
- [ ] Josh's check on the iPhone and work laptop

### Themes — 0.8.0
- [x] Plan: Josh with Gemini (Dec 14); Claude reviewed it against the repo
      and current docs and adjusted it (version, first-paint script, status
      bar, more hard-coded colors)
- [x] Every hard-coded color moved into CSS variables; Work Hub (Dark)
      unchanged (screenshots matched pixel for pixel at phone size)
- [x] Appearance card with four themes; switches live; saved per device
- [x] Test: all four themes at phone and desktop sizes (Desk, Day, Week,
      Settings), live switching, theme on before first paint, hold ring
      colors, toast, sheets, offline reload, update from live 0.7.1, no
      console errors
- [x] Josh's OK to publish (Dec 14, 9:15 AM)
- [x] Josh's look (Dec 15): the three themes look too much alike
- [x] 0.8.1: each theme gets its own page tint, deep top-bar color, accent,
      glow, and outline colors; Work Hub (Dark) unchanged
- [x] Test: all four themes at phone and desktop sizes, live switching,
      theme before first paint, offline reload, no console errors
- [x] Josh's OK to publish 0.8.1 (Dec 15, 8:56 AM)
- [x] Josh's check of 0.8.1 on the iPhone (Dec 15: "the themes look GREAT")
- [x] 0.8.2: winter top-bar logo per Christmas theme; Frost winter Home Screen
      icon (Josh chose to swap it, knowing it means re-adding on iPhone)
- [x] Test: top bars in all four themes (Work Hub unchanged), icon files
      served, offline reload, update from live 0.8.1, no console errors
- [x] Josh's OK to publish 0.8.2 (Dec 15, 9:48 PM)
- [ ] Josh: back up, delete and re-add timeable on iPhone, set up sync again

### Travel and prep inside the clocked time — 0.9.0
- [x] Plan agreed with Josh (Dec 21): Hours = rounded clock time minus
      travel and prep, from Dec 11, 2026 on; earlier days unchanged; Day
      header shows only Total worked, with a clear breakdown
- [x] Line math in `js/portal.js`; form hint and travel-plus-prep check;
      over-the-clock flag; Day header and Week day rows show time worked
- [x] Test: unit checks (10 groups: Josh's example, Dec 10 unchanged,
      rounding first, split sessions, all-travel lines, over the clock,
      0–600 minutes without extras unchanged, entered lines before and
      after Dec 11, 3,000 random sessions)
- [x] Test: headless Chrome at phone and desktop (24 checks: update from
      live 0.8.2 with data kept, Dec 11 lines and header, copy button gives
      0.50, Dec 10 unchanged and not flagged, over-the-clock tag, form
      warning and refused save, Week totals, offline reload, no console
      errors); Nordic Frost theme look
- [x] Josh's OK to publish (Dec 21, 10:06 AM)
- [x] Josh's check with Friday, Dec 11 on the iPhone (Dec 21: all good
      except each line's big number should include travel and prep)
- [x] 0.9.1: each line's big number is the time worked
- [x] Test: browser checks (26, including the big number on lines with and
      without travel or prep, and the update from live 0.9.0)
- [x] Josh's OK to publish 0.9.1 (Dec 21, 10:23 AM)

### Coworkers — set aside Nov 19
- [ ] Only if Josh brings it back: plan sign-in, sync service, shared code book
      (direction noted Dec 3 under "Later")

## 9. Release notes
- 0.1.0 — Nov 14, 2026 — Foundation: app shell with five screens, Home
  Screen install, offline use, and the update prompt.
- 0.2.0 — Nov 14, 2026 — Code book import with change preview and editor,
  tasks with favorites and "needs a new code" flags, backup export and
  import, and storage protection.
- 0.3.0 — Nov 14, 2026 — Timer: one-tap clock-in with Undo, switching,
  Start at, the "On the clock" bar with Edit and Finish, one-off timers, past
  time with overnight handling, editing and deleting sessions, overlap
  warnings, Today and This week totals, the Day tab's session list, and the
  "Storage protection: On" wording. (Built and reviewed; not published.)
- 0.3.1 — Nov 14, 2026 — Josh's review: press and hold to clock in, times
  saved to the whole minute, and no minute counted twice. Overlaps now open
  "Adjust overlapping time" with clear options instead of a warning. Also
  quick start and finish chips, live previews, Undo for adjustments, and
  overlap flags on the Day screen.
- 0.4.0 — Nov 20, 2026 — Sync between iPhone and laptop through a private
  GitHub repo, encrypted on the device with Josh's passphrase. Set up, status,
  Sync now, and turn off in Settings; banners for problems that need a fix;
  newest change wins; two running timers resolved; overlaps flagged with a
  Review button. **Connections:** the app can now reach `api.github.com`
  (only Josh's data repo, only once sync is set up); a Content Security
  Policy blocks every other site.
- 0.4.1 — Nov 20, 2026 — The Work Hub look: dark frosted glass over soft
  Google-colored light, rainbow outlines on what you can press or have
  chosen, soft status tints, a light toast, and the week's progress filling
  the Desk totals card. The press-and-hold ring fills with Google colors.
  The Work Hub's font (Google Sans Flex, hosted in the app) and a new icon:
  the original hourglass-and-"t" in Google colors. Dark status bar and theme
  colors. No change to data or connections.
- 0.4.2 — Nov 20, 2026 — Icon tweak: the hourglass carries the Google colors,
  the "t" is bright white, and the background is plain dark (no glow or
  ring). No other changes.
- 0.5.0 — Nov 23, 2026 — Ready for the portal. The Day screen shows one line
  per task, rounded to the quarter hour, with copy buttons for each field,
  an activity summary built from the task's summary and the day's notes
  (editable), and an "entered in portal" checkmark that syncs. Lines that
  round to 0.00, lack a code or summary, or change after being entered are
  flagged. The Week screen shows each day's total and progress, and payroll
  totals against 40 hours. Saving no longer makes the screen jump to the
  top. Portal marks gained new fields (no migration needed). No change to
  connections.
- 0.5.1 — Dec 2, 2026 — Docs-only cleanup of this file and README.md (made
  with Gemini). No change to the app.
- 0.6.0 — Dec 3, 2026 — Unusual-time warnings: sessions over 2 hours or
  outside Mon–Fri 7 AM–5 PM turn the time boxes red, ask "Are you sure?" on
  save and on Finish (Finish as is, Edit times, Cancel), and show a quiet tag
  on the "On the clock" bar and the Day screen. Press and hold never asks.
  Editing the running session now has Start at chips instead of Finish at.
  Add past time moved to a small clock button beside the Desk and Day
  titles. Repaired this file and the README after 0.5.1. No change to saved
  data or connections.
- 0.7.0 — Dec 3, 2026 — Smarter activity summaries: notes that start with
  an action (Emailed, Called, Texted, Messaged, Met with, Followed up with,
  Left a voicemail for, Updated Salesforce, and their alternatives) merge
  across the day's sessions into one narrative, such as "Emailed A, B, and
  C; checked voicemail from D". Lines entered before this update aren't
  flagged as changed by the new wording. No change to saved data or
  connections.
- 0.7.1 — Dec 8, 2026 — Summary wording fix: a task summary that's already
  a complete phrase no longer runs into short notes. No change to saved
  data or connections.
- 0.8.0 — Dec 14, 2026 — Themes: Settings → Appearance with Work Hub
  (Dark), the default and unchanged, plus three light Christmas themes
  (Winter Pine & Cranberry, Nordic Frost & Holly, Fireside Cream & Gold),
  switched live and saved per device. Same layout in every theme. No change
  to saved data, backups, sync, or connections.
- 0.8.1 — Dec 15, 2026 — The Christmas themes are easier to tell apart:
  each has its own page tint (sage, icy blue, parchment), a deep top bar
  (pine, midnight navy, garnet) that also sits behind the iPhone time and
  battery, its own accent, and a stronger glow. Work Hub (Dark) unchanged.
  No change to saved data, backups, sync, or connections.
- 0.8.2 — Dec 15, 2026 — Winter icons: each Christmas theme shows a winter
  logo in the top bar, and the Home Screen icon is a winter design (navy,
  icy hourglass, snowflakes). On iPhone the new Home Screen icon appears
  only after deleting and re-adding the app. No change to saved data,
  backups, sync, or connections.
- 0.9.0 — Dec 21, 2026 — Travel and prep count inside a session's time:
  from Friday, Dec 11, 2026 on, a portal line's Hours is its rounded clock
  time minus its travel and prep, and the line shows how it adds up. The
  Day header shows one Total worked with what it's made up of (Billable and
  Non-billable moved off the header), and the Week screen's days show time
  worked, so travel and prep no longer count twice toward 40 hours. Travel
  plus prep can't be more than a finished session. Earlier days are
  unchanged. No change to saved data, backups, sync, or connections.
- 0.9.1 — Dec 21, 2026 — Each Day line's big number is now the time worked
  (Hours + Travel + Prep), labeled "worked" when travel or prep is used.
  The Hours field and its copy button are unchanged. No change to saved
  data, backups, sync, or connections.
