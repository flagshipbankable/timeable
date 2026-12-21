// Day: "Ready for the portal." The day's portal lines (one per task, rounded
// to the quarter hour, with copy buttons and "entered" checkmarks), then
// every session on that work date, to the exact minute.

import { icons } from '../icons.js';
import { copyText, esc, focusedKey, heading, plural, restoreFocus, toast } from '../ui.js';
import * as store from '../store.js';
import {
  addDays, decimalHours, entryMs, formatClock, formatDayLong, formatHM, formatRange, formatTime, isValidWorkDate, localDate,
} from '../time.js';
import { openEntryForm } from '../entry-forms.js';
import { openSheet } from '../sheet.js';
import { overlappingIds } from '../timeline.js';
import { tickNow } from '../running.js';
import { pastButton } from './desk.js';
import { entryWarnings } from '../warnings.js';
import {
  applyMarks, buildLines, dayTotals, hoursText, needsLook, orphanMarks, snapshotOf,
} from '../portal.js';

// The day being looked at. null means "today", so it follows the calendar.
let selected = null;
// Lines whose session list is open, so a redraw keeps them open.
const openSessions = new Set();
let refreshTimer = null;

// Opens the Day screen on a given date (used by the Week screen and by the
// sync message about overlapping time).
export function showDate(workDate) {
  selected = isValidWorkDate(workDate) && workDate < localDate() ? workDate : null;
  if (window.location.hash === '#day') window.dispatchEvent(new HashChangeEvent('hashchange'));
  else window.location.hash = '#day';
}

// 8.6 stays 8.6 and 0.25 stays 0.25 (no padded zeros).
const amount = (n) => String(Math.round(n * 100) / 100);
const money = (n) => (Number(n) || 0).toFixed(2);

function extrasText(e) {
  const parts = [];
  if (e.travelHours) parts.push(`Travel ${amount(e.travelHours)} h`);
  if (e.prepHours) parts.push(`Prep ${amount(e.prepHours)} h`);
  if (e.miles) parts.push(`${amount(e.miles)} mi`);
  if (e.destination) parts.push(e.destination);
  if (e.expenses) parts.push(`$${money(e.expenses)}`);
  return parts.join(' · ');
}

// ---- Sessions (the day's timeline)

function sessionRow(e, nowMs, overlaps) {
  const running = !e.end;
  const nextDay = e.end && localDate(new Date(e.end)) !== e.workDate;
  const code = e.code ? `${e.code} ${e.codeLabel}`.trim() : 'No code yet';
  const meta = [code, e.client].filter(Boolean).join(' · ');
  const extras = extrasText(e);
  const clash = overlaps.has(e.id);
  const unusual = entryWarnings(e, nowMs).map((w) => `<span class="tag tag-warn" title="${esc(w.text)}">${icons.warn(12)} ${esc(w.short)}</span>`).join(' ');
  return `<li><button class="session${clash ? ' has-overlap' : ''}" type="button" data-entry="${esc(e.id)}" data-focus="entry:${esc(e.id)}">
      <span class="session-time">${esc(formatTime(e.start))} – ${running ? 'now' : esc(formatTime(e.end))}${nextDay ? ' <span class="tag">next day</span>' : ''}</span>
      <span class="session-main">
        <span class="session-name">${esc(e.taskName)}${clash ? ` <span class="tag tag-warn">${icons.warn(12)} Overlaps</span>` : ''}${unusual ? ` ${unusual}` : ''}</span>
        <span class="session-meta${e.code ? '' : ' is-missing'}">${esc(meta)}</span>
        ${e.notes ? `<span class="session-notes">${esc(e.notes)}</span>` : ''}
        ${extras ? `<span class="session-extras">${esc(extras)}</span>` : ''}
      </span>
      <span class="session-length">${running
        ? `<span class="pulse" aria-hidden="true"></span><span data-live="clock">${formatClock(entryMs(e, nowMs))}</span>`
        : esc(formatHM(entryMs(e, nowMs)))}</span>
    </button></li>`;
}

// ---- Portal lines

// One field as it goes into the portal, with a copy button.
function field(i, fk, name, label, value, { display, extra = '' } = {}) {
  const shown = display !== undefined ? display : value;
  return `<div class="pf pf-${name}">
      <dt>${esc(label)}</dt>
      <dd>
        <span class="pf-value${value ? '' : ' is-missing'}">${shown ? esc(shown) : 'None'}</span>
        ${extra}
        ${value ? `<button class="copy-button" type="button" data-copy="${i}:${name}" data-focus="copy:${name}:${fk}" aria-label="${esc(`Copy ${label.toLowerCase()}`)}">${icons.copy(18)}</button>` : ''}
      </dd>
    </div>`;
}

// The value each copy button copies.
function copyValue(line, name) {
  switch (name) {
    case 'client': return line.client;
    case 'code': return line.code;
    case 'hours': return hoursText(line.hours);
    case 'travel': return hoursText(line.travelHours);
    case 'prep': return hoursText(line.prepHours);
    case 'miles': return amount(line.miles);
    case 'destination': return line.destination;
    case 'expenses': return money(line.expenses);
    case 'summary': return line.summary;
    default: return '';
  }
}

function lineTags(line) {
  const tags = [];
  if (line.running) tags.push(`<span class="tag tag-live"><span class="pulse" aria-hidden="true"></span> On the clock</span>`);
  if (line.flags.overClock) tags.push(`<span class="tag tag-warn">${icons.warn(12)} Travel and prep are more than the ${hoursText(line.clockHours)} hours logged</span>`);
  if (line.flags.zero) tags.push(`<span class="tag tag-warn">${icons.warn(12)} Rounds to 0.00 (under 8 min)</span>`);
  if (line.flags.noCode) tags.push(`<span class="tag tag-warn">${icons.warn(12)} No service code yet</span>`);
  if (line.flags.noSummary) tags.push(`<span class="tag tag-warn">${icons.warn(12)} Needs an activity summary</span>`);
  return tags.length ? `<p class="line-tags">${tags.join('')}</p>` : '';
}

function changedPrompt(line, i) {
  if (!line.flags.changed) return '';
  const list = line.changes.map((c) => `<li><strong>${esc(c.label)}:</strong> ${esc(c.before)} <span class="arrow">→</span> ${esc(c.after)}</li>`).join('');
  return `<div class="notice notice-warn line-changed">${icons.warn(20)}<div>
      <p><strong>Changed since you marked it entered.</strong> Update the portal to match, then keep the checkmark.</p>
      <ul class="change-list">${list}</ul>
      <div class="button-row">
        <button class="button button-small" type="button" data-keep="${i}" data-focus="keep:${esc(line.key)}">${icons.check(16)} Keep checkmark</button>
        <button class="button button-soft button-small" type="button" data-uncheck="${i}" data-focus="uncheck:${esc(line.key)}">Uncheck</button>
      </div></div></div>`;
}

function lineSessions(line, i, nowMs) {
  const rows = line.entries.map((e) => `<li><button class="line-session" type="button" data-entry="${esc(e.id)}" data-focus="lentry:${esc(e.id)}">
      <span class="line-session-time">${esc(formatRange(Date.parse(e.start), e.end ? Date.parse(e.end) : null))}</span>
      <span class="line-session-len">${e.end ? esc(formatHM(entryMs(e, nowMs))) : 'running'}</span>
      ${e.notes ? `<span class="line-session-notes">${esc(e.notes)}</span>` : '<span class="line-session-notes muted">No notes</span>'}
    </button></li>`).join('');
  return `<details class="line-sessions" data-sessions="${i}" ${openSessions.has(line.key) ? 'open' : ''}>
      <summary>${plural(line.entries.length, 'session')} · ${esc(formatHM(line.ms))} exact (${decimalHours(line.ms)})</summary>
      <ul>${rows}</ul>
    </details>`;
}

function lineCard(line, i, nowMs) {
  const fk = esc(line.key);
  const codeDisplay = line.code ? `${line.code} ${line.codeLabel}`.trim() : '';
  const status = line.entered && !line.flags.changed ? ' is-entered' : '';
  const warn = needsLook(line) ? ' needs-look' : '';
  const summaryNote = line.notesChanged
    ? `<span class="pf-note">Your notes changed after you edited this. Tap Edit to compare.</span>` : '';
  const editButton = `<button class="copy-button" type="button" data-edit="${i}" data-focus="edit:${fk}" aria-label="Edit activity summary">${icons.edit(18)}</button>`;
  return `<article class="card portal-line${status}${warn}" aria-label="${esc(line.name)}">
      <div class="line-head">
        <button class="line-check" type="button" data-enter="${i}" data-focus="enter:${fk}" aria-pressed="${line.entered ? 'true' : 'false'}"
          aria-label="${esc(`Entered in portal: ${line.name}`)}">${icons.check(20)}</button>
        <div class="line-title">
          <h3>${esc(line.name)}</h3>
          <p class="line-sub">${line.code ? (line.billable ? 'Billable' : 'Non-billable') : 'No code yet'}${line.entered ? ' · Entered' : ''}${line.edited ? ' · Summary edited' : ''}</p>
        </div>
        <div class="line-hours"><span class="line-hours-value">${hoursText(line.worked)}</span><span class="line-hours-unit">${line.worked !== line.hours ? 'worked' : 'hours'}</span></div>
      </div>
      ${lineTags(line)}
      ${breakdownText(line) ? `<p class="line-breakdown">${esc(breakdownText(line))}</p>` : ''}
      ${changedPrompt(line, i)}
      <dl class="portal-fields">
        ${field(i, fk, 'client', 'Client', line.client)}
        ${field(i, fk, 'code', 'Service code', line.code, { display: codeDisplay })}
        ${field(i, fk, 'hours', 'Hours', hoursText(line.hours))}
        ${line.travelHours ? field(i, fk, 'travel', 'Travel hours', hoursText(line.travelHours)) : ''}
        ${line.prepHours ? field(i, fk, 'prep', 'Prep hours', hoursText(line.prepHours)) : ''}
        ${line.miles ? field(i, fk, 'miles', 'Miles', amount(line.miles)) : ''}
        ${line.destination ? field(i, fk, 'destination', 'Destination', line.destination) : ''}
        ${line.expenses ? field(i, fk, 'expenses', 'Expenses', money(line.expenses), { display: `$${money(line.expenses)}` }) : ''}
        ${field(i, fk, 'summary', 'Activity summary', line.summary, { extra: editButton + summaryNote })}
      </dl>
      ${lineSessions(line, i, nowMs)}
    </article>`;
}

// One Total: the time worked, exactly as the portal's daily Total shows it
// (Josh, Dec 21). Billable and non-billable stay on each line and in the
// week's totals. When travel or prep is used, the breakdown underneath
// spells out how Hours, Travel, and Prep add up to that Total.
// Lines say "0.50 hours + 0.25 travel + 0.25 prep = 1.00 worked", since
// their big number is Hours. The header's big number is already the time
// worked, so it only says what that's made of.
function breakdownText(t, { header = false } = {}) {
  if (!t.travelHours && !t.prepHours) return '';
  const parts = [`${hoursText(t.hours)} hours`];
  if (t.travelHours) parts.push(`${hoursText(t.travelHours)} travel`);
  if (t.prepHours) parts.push(`${hoursText(t.prepHours)} prep`);
  return header ? `Made up of ${parts.join(' + ')}` : `${parts.join(' + ')} = ${hoursText(t.worked)} worked`;
}

function headCard(t, isToday, sessionCount) {
  const pct = t.lines ? Math.round((t.entered / t.lines) * 100) : 0;
  const breakdown = breakdownText(t, { header: true });
  const progress = !t.lines ? ''
    : t.entered === t.lines ? `${t.lines === 1 ? 'Line' : `All ${t.lines} lines`} entered ${icons.check(14)}`
      : `${t.entered} of ${plural(t.lines, 'line')} entered`;
  return `<section class="card portal-head fill-sweep fill-soft" style="--p:${pct}%" aria-label="Day totals">
      <p class="portal-head-title">Ready for the portal</p>
      <div class="portal-total">
        <span class="total-label">Total worked</span>
        <span class="total-value">${hoursText(t.worked)}</span>
        ${breakdown ? `<span class="portal-breakdown">${esc(breakdown)}</span>` : ''}
      </div>
      <p class="portal-head-sub">${progress ? `<span>${progress}</span>` : ''}
        <span>Clocked ${esc(formatHM(t.exactMs))} (${decimalHours(t.exactMs)}) before rounding${t.running ? ', so far' : ''}</span>
        <span>${plural(sessionCount, 'session')}</span></p>
      <div class="sr-only" role="progressbar" aria-label="Lines entered" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"></div>
    </section>`;
}

function orphanNotice(orphans) {
  if (!orphans.length) return '';
  const items = orphans.map((m, i) => {
    const s = m.snapshot || {};
    const what = [s.name || 'A line', s.code, s.client, s.hours !== undefined ? `${hoursText(s.hours)} hours` : ''].filter(Boolean).join(' · ');
    return `<li><span>${esc(what)}</span> <button class="link-button" type="button" data-orphan="${i}">Clear</button></li>`;
  }).join('');
  return `<div class="notice notice-warn">${icons.warn(20)}<div>
      <p><strong>${orphans.length === 1 ? 'A line you marked as entered is' : 'Lines you marked as entered are'} gone.</strong>
      Its sessions were moved, recoded, or deleted. If it's in the portal, fix it there, then clear it here.</p>
      <ul class="plain-list">${items}</ul></div></div>`;
}

// ---- Saving checkmarks and summaries

const markFor = (day, line) => ({ ...(line.mark || {}), workDate: day, lineKey: line.key, deleted: false });

async function save(mark, message) {
  try {
    await store.savePortalMark(mark);
    if (message) toast(message);
  } catch (error) {
    toast(error.message);
  }
}

function toggleEntered(day, line) {
  if (line.entered) {
    save({ ...markFor(day, line), entered: false, snapshot: null }, `${line.name}: checkmark removed.`);
  } else {
    save({ ...markFor(day, line), entered: true, enteredAt: null, snapshot: snapshotOf(line) }, `${line.name}: entered in the portal.`);
  }
}

function openSummaryEditor(day, line) {
  const built = line.autoSummary;
  openSheet({
    title: 'Activity summary',
    bodyHtml: `<form class="form" novalidate>
        <p class="sheet-sub muted">${esc(line.name)} · ${esc(formatDayLong(day))}</p>
        <label>Activity summary<span class="hint">What goes in the portal for this line. Only this day's line changes.</span>
          <textarea name="summary" rows="5" maxlength="2000" autofocus>${esc(line.summary)}</textarea></label>
        <div class="built-summary">
          <p class="hint">Built from the task's summary and this day's notes:</p>
          <p>${built ? esc(built) : '<span class="muted">Nothing yet. Add a default summary to the task, or notes to its sessions.</span>'}</p>
        </div>
        <p class="form-error" role="alert" hidden></p>
        <div class="button-row">
          <button class="button" type="submit">Save</button>
          ${line.edited ? '<button class="button button-soft" type="button" data-reset>Use the built text</button>' : ''}
        </div>
      </form>`,
    onMount(sheet, close) {
      const form = sheet.querySelector('form');
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const text = form.summary.value.trim();
        const edited = text !== built;
        close();
        await save({ ...markFor(day, line), summary: edited ? text : null, summaryFrom: edited ? built : null },
          edited ? 'Summary saved.' : 'Using the built summary.');
      });
      const reset = form.querySelector('[data-reset]');
      if (reset) {
        reset.addEventListener('click', async () => {
          close();
          await save({ ...markFor(day, line), summary: null, summaryFrom: null }, 'Using the built summary.');
        });
      }
    },
  });
}

// While a timer runs on this day, redraw each minute so the rounded hours
// keep up. Live seconds are handled by the running bar's ticker.
function scheduleRefresh(el, running) {
  clearInterval(refreshTimer);
  refreshTimer = null;
  if (!running) return;
  refreshTimer = setInterval(() => {
    if (!el.isConnected || el.hidden) { clearInterval(refreshTimer); refreshTimer = null; return; }
    if (document.visibilityState === 'visible') render(el);
  }, 60 * 1000);
}

export async function render(el) {
  const keepFocus = focusedKey(el);
  const today = localDate();
  const day = selected && isValidWorkDate(selected) && selected <= today ? selected : today;
  const [dayEntries, tasks, marks] = await Promise.all([
    store.listEntriesForDate(day), store.listTasks({ includeDeleted: true }), store.listPortalMarks(day),
  ]);
  // Oldest first, so the day reads like a timeline.
  const entries = dayEntries.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const nowMs = Date.now();
  const running = entries.find((e) => !e.end);
  const isToday = day === today;
  // Sessions saved before the overlap rules (or from an imported backup)
  // could overlap. Point them out so they can be fixed.
  const overlaps = overlappingIds(entries, nowMs);
  const tasksById = new Map(tasks.map((t) => [t.id, t]));
  const lines = applyMarks(buildLines(entries, nowMs, tasksById), new Map(marks.map((m) => [m.lineKey, m])));
  const orphans = orphanMarks(lines, marks);
  const totals = dayTotals(lines);
  const totalMs = entries.reduce((sum, e) => sum + entryMs(e, nowMs), 0);
  const base = totalMs - (running ? entryMs(running, nowMs) : 0);

  const nav = `<div class="day-nav">
      <button class="icon-button" type="button" data-go="-1" aria-label="Previous day">${icons.back(22)}</button>
      <input class="day-pick" type="date" value="${day}" max="${today}" aria-label="Pick a day">
      <button class="icon-button" type="button" data-go="1" aria-label="Next day" ${isToday ? 'disabled' : ''}>${icons.chevron(22)}</button>
      ${isToday ? '' : '<button class="button button-soft button-small" type="button" data-today>Today</button>'}
    </div>`;

  const body = entries.length ? `
      ${headCard(totals, isToday, entries.length)}
      ${overlaps.size ? `<div class="notice notice-warn">${icons.warn(20)}<p>Some sessions overlap, so those minutes count twice. Tap one under Sessions and save it to choose how to fix it.</p></div>` : ''}
      ${orphanNotice(orphans)}
      <div class="portal-lines">${lines.map((l, i) => lineCard(l, i, nowMs)).join('')}</div>
      <div class="section-head">
        <h2>Sessions</h2>
        <p class="muted small"><span data-live="hm" data-base="${base}" data-running="${running ? 'yes' : 'no'}">${formatHM(totalMs)}</span> logged ${isToday ? 'today' : 'this day'}</p>
      </div>
      <ul class="session-list" aria-label="Sessions">${entries.map((e) => sessionRow(e, nowMs, overlaps)).join('')}</ul>`
    : `${orphanNotice(orphans)}<section class="card empty"><span class="empty-icon">${icons.day(26)}</span><h2>No time logged</h2><p>${isToday ? 'Clock in from the Desk, or add time you forgot.' : 'Nothing was logged on this day.'}</p></section>`;

  el.innerHTML = heading('Day', formatDayLong(day), pastButton(isToday ? 'Add past time' : 'Add past time to this day')) + nav + body;

  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    const next = addDays(day, Number(b.dataset.go));
    selected = next >= today ? null : next;
    render(el);
  }));
  const todayButton = el.querySelector('[data-today]');
  if (todayButton) todayButton.addEventListener('click', () => { selected = null; render(el); });
  el.querySelector('.day-pick').addEventListener('change', (e) => {
    const value = e.target.value;
    if (!isValidWorkDate(value)) return;
    selected = value >= today ? null : value;
    render(el);
  });
  el.querySelectorAll('[data-entry]').forEach((b) => b.addEventListener('click', () => {
    const entry = entries.find((x) => x.id === b.dataset.entry);
    openEntryForm({ entry });
  }));
  el.querySelector('[data-past]').addEventListener('click', () => openEntryForm({ workDate: day }));

  // Copying runs straight from the tap, as Safari requires.
  el.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const [i, name] = b.dataset.copy.split(':');
    const value = copyValue(lines[Number(i)], name);
    const ok = await copyText(value);
    if (!ok) { toast('Couldn’t copy. Select the text and copy it instead.'); return; }
    b.classList.add('is-copied');
    b.innerHTML = icons.check(18);
    setTimeout(() => { if (b.isConnected) { b.classList.remove('is-copied'); b.innerHTML = icons.copy(18); } }, 1500);
    toast(`Copied: ${value.length > 40 ? `${value.slice(0, 40)}…` : value}`);
  }));
  el.querySelectorAll('[data-enter]').forEach((b) => b.addEventListener('click', () => toggleEntered(day, lines[Number(b.dataset.enter)])));
  el.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openSummaryEditor(day, lines[Number(b.dataset.edit)])));
  el.querySelectorAll('[data-keep]').forEach((b) => b.addEventListener('click', () => {
    const line = lines[Number(b.dataset.keep)];
    save({ ...markFor(day, line), entered: true, enteredAt: null, snapshot: snapshotOf(line) }, 'Checkmark kept.');
  }));
  el.querySelectorAll('[data-uncheck]').forEach((b) => b.addEventListener('click', () => {
    const line = lines[Number(b.dataset.uncheck)];
    save({ ...markFor(day, line), entered: false, snapshot: null }, `${line.name}: checkmark removed.`);
  }));
  el.querySelectorAll('[data-orphan]').forEach((b) => b.addEventListener('click', () => {
    const mark = orphans[Number(b.dataset.orphan)];
    save({ ...mark, entered: false, snapshot: null, deleted: true }, 'Cleared.');
  }));
  el.querySelectorAll('[data-sessions]').forEach((d) => d.addEventListener('toggle', () => {
    const line = lines[Number(d.dataset.sessions)];
    if (d.open) openSessions.add(line.key); else openSessions.delete(line.key);
  }));

  restoreFocus(el, keepFocus);
  scheduleRefresh(el, Boolean(running));
  tickNow();
}
