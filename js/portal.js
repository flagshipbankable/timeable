// Portal lines: turning a day's sessions into the lines typed into the
// office portal. No screens or storage here, so it can be tested on its own.
//
// One line per task per day. A portal line has one service code and one
// client, so sessions with a different code or client make their own line.
// Sessions are added up to the exact minute, and only the line's total is
// rounded: to the nearest quarter hour, with exactly halfway rounding up.

import { entryMs } from './time.js';

const QUARTER_MS = 15 * 60000;

// Rounded portal hours for an exact total, e.g. 114 minutes → 2.
export function roundToQuarter(ms) {
  return Math.floor((ms + QUARTER_MS / 2) / QUARTER_MS) / 4;
}

// "1.25", "2.00": how hours are shown and copied.
export const hoursText = (hours) => (Number(hours) || 0).toFixed(2);

// Which line an entry belongs to. Task entries group by the task's ID, so
// renaming a task keeps its lines together; one-off entries group by name.
export function lineKeyOf(entry) {
  const who = entry.taskId ? `task:${entry.taskId}` : `custom:${String(entry.taskName || '').trim().toLowerCase()}`;
  return `${who}|code:${entry.code || ''}|client:${entry.client || ''}`;
}

// ---- Activity summary: the task's default summary plus the day's notes

// Each line of each note is one item, in time order.
export function noteItems(entries) {
  return entries
    .flatMap((e) => String(e.notes || '').split(/\r?\n/))
    .map((s) => s.trim().replace(/\s+/g, ' '))
    .filter(Boolean);
}

// The same business noted twice ("Acme", "acme.") counts once.
const sameKey = (text) => text.toLowerCase().replace(/[\s.,;:!?]+$/, '');

export function uniqueItems(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = sameKey(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

// Words ending in a period that don't end a sentence: "Inc.", "Co.", "J.R."
const ABBREVIATION = /^(?:(?:[a-z]\.)+|(?:inc|co|corp|llc|ltd|jr|sr|st|bros|dr|mr|mrs|ms|mt|ft|no)\.),?$/i;

// A name or a few words (six or fewer), not a sentence.
export function isShortNote(text) {
  const words = text.split(' ');
  if (words.length > 6 || /[;!?]/.test(text)) return false;
  return !words.some((w) => w.endsWith('.') && !ABBREVIATION.test(w));
}

// "A", "A and B", "A, B, and C". Items that contain commas are separated
// with semicolons instead, so the list still reads clearly.
export function listText(items) {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  const sep = items.some((i) => i.includes(',')) ? '; ' : ', ';
  return `${items.slice(0, -1).join(sep)}${sep}and ${items[items.length - 1]}`;
}

// Short notes become a list after the summary: "Calls with" + three names →
// "Calls with A, B, and C". If any note is longer, the notes are joined with
// semicolons after the summary as its own sentence.
export function combineSummary(defaultSummary, notes) {
  const base = String(defaultSummary || '').trim();
  const items = uniqueItems(notes);
  if (!items.length) return base;
  if (items.every(isShortNote)) {
    const list = listText(items);
    return base ? `${base} ${list}` : list;
  }
  const joined = items.join('; ');
  if (!base) return joined;
  return `${/[.!?:;,]$/.test(base) ? base : `${base}.`} ${joined}`;
}

// ---- Lines

const round2 = (n) => Math.round(n * 100) / 100;

function makeLine(key, list, nowMs, tasksById) {
  // The newest session's copy of the task details wins, in case the code
  // book's label changed during the day.
  const latest = list[list.length - 1];
  const task = latest.taskId ? tasksById.get(latest.taskId) : null;
  const ms = list.reduce((sum, e) => sum + entryMs(e, nowMs), 0);
  const sum = (field) => round2(list.reduce((s, e) => s + (Number(e[field]) || 0), 0));
  return {
    key,
    name: latest.taskName,
    taskId: latest.taskId || null,
    code: latest.code || '',
    codeLabel: latest.codeLabel || '',
    billable: Boolean(latest.code && latest.billable),
    client: latest.client || '',
    ms,
    hours: roundToQuarter(ms),
    travelHours: sum('travelHours'),
    prepHours: sum('prepHours'),
    miles: sum('miles'),
    expenses: sum('expenses'),
    destination: uniqueItems(list.map((e) => String(e.destination || '').trim()).filter(Boolean)).join('; '),
    autoSummary: combineSummary(task ? task.summary : '', noteItems(list)),
    entries: list,
    running: list.some((e) => !e.end),
  };
}

// The day's portal lines, in the order their first session started.
// tasksById supplies each task's default summary (deleted tasks included).
export function buildLines(entries, nowMs, tasksById = new Map()) {
  const groups = new Map();
  const ordered = entries.filter((e) => !e.deleted).sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  for (const e of ordered) {
    const key = lineKeyOf(e);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  return [...groups].map(([key, list]) => makeLine(key, list, nowMs, tasksById));
}

// ---- Checkmarks and edited summaries

// What the portal sees of a line. Saved with the checkmark, so a later
// change can be spotted and named.
export function snapshotOf(line) {
  return {
    name: line.name,
    client: line.client,
    code: line.code,
    hours: line.hours,
    travelHours: line.travelHours,
    prepHours: line.prepHours,
    miles: line.miles,
    destination: line.destination,
    expenses: line.expenses,
    summary: line.summary,
  };
}

const FIELDS = [
  ['client', 'Client', (v) => v || 'none'],
  ['code', 'Service code', (v) => v || 'none'],
  ['hours', 'Hours', hoursText],
  ['travelHours', 'Travel', hoursText],
  ['prepHours', 'Prep', hoursText],
  ['miles', 'Miles', (v) => String(v || 0)],
  ['destination', 'Destination', (v) => v || 'none'],
  ['expenses', 'Expenses', (v) => `$${(Number(v) || 0).toFixed(2)}`],
  ['summary', 'Activity summary', (v) => v || 'none'],
];

// What changed since the checkmark: [{ label, before, after }].
export function changesSince(snapshot, line) {
  if (!snapshot) return [];
  const now = snapshotOf(line);
  return FIELDS
    .filter(([field]) => String(snapshot[field] ?? '') !== String(now[field] ?? ''))
    .map(([field, label, show]) => ({ field, label, before: show(snapshot[field]), after: show(now[field]) }));
}

// Adds each line's checkmark and summary from its saved mark (a Map of
// lineKey → mark), plus anything that needs a look.
export function applyMarks(lines, marksByLine = new Map()) {
  return lines.map((line) => {
    const mark = marksByLine.get(line.key) || null;
    const edited = Boolean(mark && typeof mark.summary === 'string');
    const withSummary = { ...line, summary: edited ? mark.summary : line.autoSummary };
    const entered = Boolean(mark && mark.entered);
    const changes = entered ? changesSince(mark.snapshot, withSummary) : [];
    return {
      ...withSummary,
      mark,
      edited,
      notesChanged: edited && mark.summaryFrom !== line.autoSummary,
      entered,
      changes,
      flags: {
        zero: line.hours === 0,
        noCode: !line.code,
        noSummary: !withSummary.summary.trim(),
        changed: changes.length > 0,
      },
    };
  });
}

// Checkmarks whose line is gone (its sessions were moved, recoded, or
// deleted after it was entered), so the portal may need fixing.
export function orphanMarks(lines, marks) {
  const keys = new Set(lines.map((l) => l.key));
  return marks.filter((m) => m.entered && !keys.has(m.lineKey));
}

// A line needs a look if it changed after being entered, or if it isn't
// entered yet and has something the portal won't accept as is. Once Josh
// marks it entered, he has decided, so it stops counting.
export const needsLook = (line) => line.flags.changed
  || (!line.entered && (line.flags.zero || line.flags.noCode || line.flags.noSummary));

// ---- Totals, from the rounded lines, the way the portal adds them up

export function dayTotals(lines) {
  let billable = 0;
  let nonBillable = 0;
  let exactMs = 0;
  let entered = 0;
  let flagged = 0;
  for (const l of lines) {
    if (l.billable) billable += l.hours;
    else nonBillable += l.hours;
    exactMs += l.ms;
    if (l.entered && !l.flags.changed) entered += 1;
    if (needsLook(l)) flagged += 1;
  }
  const sum = (field) => round2(lines.reduce((s, l) => s + l[field], 0));
  return {
    billable,
    nonBillable,
    hours: billable + nonBillable,
    travelHours: sum('travelHours'),
    prepHours: sum('prepHours'),
    miles: sum('miles'),
    expenses: sum('expenses'),
    exactMs,
    lines: lines.length,
    entered,
    flagged,
    running: lines.some((l) => l.running),
  };
}

// Week totals in the payroll export's terms. Hours is billable plus
// non-billable; Total adds travel and prep.
export function weekTotals(days) {
  const sum = (field) => round2(days.reduce((s, d) => s + d[field], 0));
  const t = {
    billable: sum('billable'),
    nonBillable: sum('nonBillable'),
    hours: sum('hours'),
    travelHours: sum('travelHours'),
    prepHours: sum('prepHours'),
    miles: sum('miles'),
    expenses: sum('expenses'),
    exactMs: days.reduce((s, d) => s + d.exactMs, 0),
    lines: days.reduce((s, d) => s + d.lines, 0),
    entered: days.reduce((s, d) => s + d.entered, 0),
  };
  t.total = round2(t.hours + t.travelHours + t.prepHours);
  return t;
}
