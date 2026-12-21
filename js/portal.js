// Portal lines: turning a day's sessions into the lines typed into the
// office portal. No screens or storage here, so it can be tested on its own.
//
// One line per task per day. A portal line has one service code and one
// client, so sessions with a different code or client make their own line.
// Sessions are added up to the exact minute, and only the line's total is
// rounded: to the nearest quarter hour, with exactly halfway rounding up.
//
// Travel and prep hours are part of a session's clocked time, not extra
// (Josh, Dec 21, 2026). From INSIDE_FROM on, a line's Hours is its rounded
// clock time minus its travel and prep, so Hours + Travel + Prep is the time
// actually worked. Earlier days keep the old math: Josh already adjusted
// those by hand, so their lines must not change.

import { entryMs } from './time.js';

const QUARTER_MS = 15 * 60000;

// The first work date where travel and prep count inside the clocked time.
export const INSIDE_FROM = '2026-12-11';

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
// semicolons after the summary as its own sentence. These were the only
// rules before 0.7.0. Since 0.7.1 they apply only when no note starts with
// an action and the summary leads into names (or there is no summary); they
// are also kept as they were so lines entered earlier aren't flagged.
export function combineSummaryV1(defaultSummary, notes) {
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

// ---- Action words (0.7.0, Josh, Dec 3)
//
// Notes that start with a list action ("Emailed: A, B", "emailing C") are
// merged across the day's sessions into one clause per action:
// "Emailed A, B, and C". Other notes are kept as typed, with an -ing verb at
// the start put in the past tense ("checking voicemail" → "checked
// voicemail"), and everything is joined with semicolons. Business names with
// "and" in them should use "&", since "and" separates names.

// Each action: the wording that goes in the summary, and the ways Josh
// writes it (longest first, so "Met with" beats "Met").
const ACTIONS = [
  { says: 'Updated Salesforce for', alone: 'Updated Salesforce', ways: [
    /^log(?:ged|ging|s)?\s+call\s+notes\s+in\s+salesforce(?:\s+for)?\b/i,
    /^updat(?:e|ed|es|ing)\s+(?:in\s+)?salesforce(?:\s+notes)?(?:\s+for)?\b/i,
  ] },
  { says: 'Left a voicemail for', ways: [
    /^(?:left|leaving|leave)\s+(?:a\s+)?(?:voicemails?|vms?)\s+(?:for|with|to)\b/i,
  ] },
  { says: 'Followed up with', ways: [/^follow(?:ed|ing|s)?[\s-]+up\s+with\b/i] },
  { says: 'Met with', ways: [
    /^(?:met|meet|meeting|meetings)\s+with\b/i,
    /^(?:had|having)\s+(?:coffee|lunch)\s+with\b/i,
  ] },
  { says: 'Emailed', ways: [/^e-?mail(?:ed|ing|s)?(?:\s+to)?\b/i] },
  { says: 'Called', ways: [/^(?:call(?:ed|ing|s)?|phon(?:ed|ing))(?:\s+with)?\b/i] },
  { says: 'Texted', ways: [/^text(?:ed|ing|s)?(?:\s+with|\s+to)?\b/i] },
  { says: 'Messaged', ways: [/^messag(?:e|ed|es|ing)(?:\s+with|\s+to)?\b/i] },
];

// The action a clause starts with, and the rest of the clause after it
// (and after an optional colon). null when it starts some other way.
export function matchAction(clause) {
  for (const action of ACTIONS) {
    for (const way of action.ways) {
      const m = clause.match(way);
      if (m) return { action, rest: clause.slice(m[0].length).replace(/^\s*:?\s*/, '') };
    }
  }
  return null;
}

// -ing verbs Josh might start a note with, and their past tense. The 0.7.0
// list is kept on its own so its wording can still be recognized.
const PAST_070 = {
  answering: 'answered', attending: 'attended', building: 'built', checking: 'checked', compiling: 'compiled',
  completing: 'completed', creating: 'created', drafting: 'drafted', editing: 'edited', entering: 'entered',
  filing: 'filed', finishing: 'finished', gathering: 'gathered', leaving: 'left', logging: 'logged',
  organizing: 'organized', planning: 'planned', preparing: 'prepared', processing: 'processed', reading: 'read',
  reaching: 'reached', researching: 'researched', responding: 'responded', returning: 'returned',
  reviewing: 'reviewed', scheduling: 'scheduled', sending: 'sent', sorting: 'sorted', talking: 'talked',
  updating: 'updated', working: 'worked', writing: 'wrote',
};
const PAST = {
  ...PAST_070,
  // 0.7.1
  assisting: 'assisted', catching: 'caught', chatting: 'chatted', coordinating: 'coordinated',
  discussing: 'discussed', helping: 'helped', introducing: 'introduced', joining: 'joined',
  touring: 'toured', visiting: 'visited', walking: 'walked',
};
const pastWordsOf = new Map([PAST_070, PAST].map((table) => [table, new Set(Object.values(table))]));

// "checking voicemail" → "checked voicemail". Anything else is left as typed.
function pastTense(clause, table = PAST) {
  const m = clause.match(/^([A-Za-z]+)(.*)$/s);
  if (!m) return { text: clause, verb: false };
  const word = m[1].toLowerCase();
  if (table[word]) return { text: table[word] + m[2], verb: true };
  return { text: clause, verb: pastWordsOf.get(table).has(word) };
}

const trimEnd = (text) => text.trim().replace(/[\s.]+$/, '').trim();

// A note split into clauses at semicolons and line breaks; an action's
// names split at commas and "and". A piece that starts another action
// ("Emailed A, B, called C") starts its own clause.
function readClauses(notes) {
  const out = [];
  const addAction = (match) => {
    const names = [];
    out.push({ action: match.action, names }); // before any action found inside it
    for (const raw of match.rest.split(/\s*,\s*|\s+and\s+/i)) {
      const piece = trimEnd(raw.replace(/^and\s+/i, ''));
      if (!piece) continue;
      const next = matchAction(piece);
      if (next) { addAction(next); continue; }
      names.push(piece);
    }
  };
  for (const note of notes) {
    for (const raw of note.split(';')) {
      const clause = trimEnd(raw);
      if (!clause) continue;
      const match = matchAction(clause);
      if (match) addAction(match);
      else out.push({ text: clause });
    }
  }
  return out;
}

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

// ---- Notes without an action word (0.7.1, Josh, Dec 8)
//
// The list rule ("Calls with" + names) only reads right when the task's
// summary leads into names. A summary that's already a complete phrase
// ("Conversations and walks with coworkers throughout the day") keeps its
// own clause, and the notes follow as clauses of their own.

// A summary that leads into names: it ends with a colon or dash, or with a
// word like "with" or "for".
const LEAD_IN = /(?:[:\-–—]|\b(?:with|for|to|from|about|regarding|re|on|at|of|by|including|between|among))$/i;
export const leadsIntoNames = (summary) => LEAD_IN.test(trimEnd(summary));

// Words for spotting a note that only repeats the summary: lowercase, no
// punctuation, and a plural "s" dropped ("Conversations" matches "conversation").
const wordsOf = (text) => text.toLowerCase().match(/[a-z0-9&']+/g) || [];
const stem = (word) => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word);

// True when every word of the note is already in the summary, so the note
// adds nothing ("Conversations with coworkers" after "Conversations and
// walks with coworkers throughout the day").
export function repeatsSummary(note, summary) {
  const have = new Set(wordsOf(summary).map(stem));
  const words = wordsOf(note).map(stem);
  return words.length > 0 && words.every((w) => have.has(w));
}

// The summary, then each note as its own clause, joined with semicolons:
// repeats of the summary or of another note left off, and a starting -ing
// verb put in the past tense ("chatting" → "chatted").
function summaryThenClauses(defaultSummary, clauses) {
  const base = trimEnd(defaultSummary);
  const parts = [base];
  const seen = new Set();
  for (const c of clauses) {
    if (repeatsSummary(c.text, base)) continue;
    const past = pastTense(c.text);
    const key = sameKey(past.text);
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(past.verb ? lowerFirst(past.text) : past.text);
  }
  return parts.join('; ');
}

// The day's summary. When any note starts with an action, the task's
// default summary is left off (the notes say it better). Otherwise, a
// summary that leads into names (or no summary) keeps the pre-0.7.0 rules,
// and any other summary keeps its own clause with the notes after it.
export function combineSummary(defaultSummary, notes) {
  const clauses = readClauses(notes);
  if (!clauses.some((c) => c.action)) {
    const base = String(defaultSummary || '').trim();
    if (!base || !clauses.length || leadsIntoNames(base)) return combineSummaryV1(defaultSummary, notes);
    return summaryThenClauses(base, clauses);
  }
  return mergeActions(clauses, PAST);
}

// The same notes worded exactly as 0.7.0 did, so checkmarks and edits made
// under 0.7.0 don't look changed just because the wording rules did.
export function combineSummary070(defaultSummary, notes) {
  const clauses = readClauses(notes);
  if (!clauses.some((c) => c.action)) return combineSummaryV1(defaultSummary, notes);
  return mergeActions(clauses, PAST_070);
}

// One clause per action, names merged; other notes kept as typed with a
// starting -ing verb put in the past tense (from the given verb list).
function mergeActions(clauses, pastTable) {
  const parts = []; // { action, names } or { text, verb }, in first-seen order
  const byAction = new Map();
  const seenText = new Set();
  for (const c of clauses) {
    if (c.action) {
      if (!byAction.has(c.action)) {
        const part = { action: c.action, names: [] };
        byAction.set(c.action, part);
        parts.push(part);
      }
      byAction.get(c.action).names.push(...c.names);
    } else {
      const past = pastTense(c.text, pastTable);
      const key = sameKey(past.text);
      if (seenText.has(key)) continue;
      seenText.add(key);
      parts.push(past);
    }
  }
  const text = parts.map((part, i) => {
    if (part.action) {
      const names = uniqueItems(part.names);
      const words = names.length ? `${part.action.says} ${listText(names)}` : (part.action.alone || part.action.says);
      return i === 0 ? words : lowerFirst(words);
    }
    return i === 0 || !part.verb ? part.text : lowerFirst(part.text);
  }).join('; ');
  return capitalize(text);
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
  const clockHours = roundToQuarter(ms);
  const travelHours = sum('travelHours');
  const prepHours = sum('prepHours');
  const inside = String(latest.workDate || '') >= INSIDE_FROM;
  // Travel and prep that don't fit inside the clocked time leave Hours at
  // 0.00 and flag the line, rather than going below zero.
  const left = round2(clockHours - travelHours - prepHours);
  const hours = inside ? Math.max(0, left) : clockHours;
  return {
    key,
    name: latest.taskName,
    taskId: latest.taskId || null,
    code: latest.code || '',
    codeLabel: latest.codeLabel || '',
    billable: Boolean(latest.code && latest.billable),
    client: latest.client || '',
    ms,
    clockHours,
    inside,
    hours,
    travelHours,
    prepHours,
    // Total time worked on this line, the way the portal's daily Total
    // counts it.
    worked: round2(hours + travelHours + prepHours),
    overClock: inside && left < 0,
    miles: sum('miles'),
    expenses: sum('expenses'),
    destination: uniqueItems(list.map((e) => String(e.destination || '').trim()).filter(Boolean)).join('; '),
    autoSummary: combineSummary(task ? task.summary : '', noteItems(list)),
    // The same notes under earlier wording rules (before 0.7.0, and 0.7.0),
    // so checkmarks and edits made then don't look changed just because the
    // wording rules did.
    legacySummaries: [
      combineSummaryV1(task ? task.summary : '', noteItems(list)),
      combineSummary070(task ? task.summary : '', noteItems(list)),
    ],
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
    // A line entered under earlier rules holds the old wording of the same
    // notes. That isn't a change to fix in the portal, so it's compared as
    // current.
    const earlier = line.legacySummaries || [];
    let snapshot = mark && mark.snapshot;
    if (entered && !edited && snapshot && earlier.includes(snapshot.summary)) {
      snapshot = { ...snapshot, summary: line.autoSummary };
    }
    const changes = entered ? changesSince(snapshot, withSummary) : [];
    return {
      ...withSummary,
      mark,
      edited,
      notesChanged: edited && mark.summaryFrom !== line.autoSummary && !earlier.includes(mark.summaryFrom),
      entered,
      changes,
      flags: {
        // Hours can rightly be 0.00 when a session was all travel or prep,
        // so only clocked time that rounds away is flagged.
        zero: line.clockHours === 0,
        overClock: Boolean(line.overClock),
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
  || line.flags.overClock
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
    // Total time worked: Hours plus travel and prep.
    worked: sum('worked'),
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
