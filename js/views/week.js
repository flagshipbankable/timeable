// Week: Monday through Sunday. Each day's rounded total and how many of its
// portal lines are entered, plus the week's totals in the payroll export's
// terms, measured against the weekly target.

import { icons } from '../icons.js';
import { esc, heading, plural } from '../ui.js';
import * as store from '../store.js';
import { addDays, dateAtNoon, decimalHours, formatDay, formatHM, localDate, weekStart } from '../time.js';
import { applyMarks, buildLines, dayTotals, hoursText, weekTotals } from '../portal.js';
import { weeklyTargetHours } from './desk.js';
import { showDate } from './day.js';

// Monday of the week being looked at. null means this week.
let shownMonday = null;

const money = (n) => (Number(n) || 0).toFixed(2);
const amount = (n) => String(Math.round((Number(n) || 0) * 100) / 100);

function dayRow(d, today) {
  const t = d.totals;
  const future = d.date > today;
  const pct = t.lines ? Math.round((t.entered / t.lines) * 100) : 0;
  let status;
  if (future) status = '';
  else if (!t.lines) status = '<span class="muted">Nothing logged</span>';
  else if (t.entered === t.lines) status = `<span class="week-done">${icons.check(14)} All entered</span>`;
  else status = `<span>${t.entered} of ${plural(t.lines, 'line')} entered</span>`;
  const look = !future && t.flagged ? `<span class="tag tag-warn">${icons.warn(12)} ${plural(t.flagged, 'line')} to check</span>` : '';
  const live = t.running ? '<span class="tag tag-live"><span class="pulse" aria-hidden="true"></span> On the clock</span>' : '';
  const inner = `<span class="week-day-name">${esc(formatDay(d.date))}${d.date === today ? ' <span class="tag">Today</span>' : ''}</span>
      <span class="week-day-status">${status}${look}${live}</span>
      <span class="week-day-hours">${future || !t.lines ? '<span class="muted">—</span>' : hoursText(t.worked)}</span>`;
  if (future) return `<li><div class="week-day is-future">${inner}</div></li>`;
  return `<li><button class="week-day fill-sweep fill-soft${t.lines && t.entered === t.lines ? ' is-done' : ''}" type="button" data-day="${d.date}" style="--p:${pct}%"
      aria-label="${esc(`${formatDay(d.date)}: ${hoursText(t.worked)} hours worked, ${t.entered} of ${t.lines} lines entered`)}">${inner}</button></li>`;
}

function totalsCard(w, target) {
  const pct = Math.min(100, Math.round((w.total / target) * 100));
  const cell = (label, value) => `<div class="info-row"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`;
  return `<section class="card week-totals fill-sweep" style="--p:${pct}%" aria-label="Week totals">
      <div class="week-big">
        <div><span class="total-label">Total</span><span class="total-value">${hoursText(w.total)}</span><span class="total-sub">of ${target} hours</span></div>
        <p class="muted small">${w.lines ? `${w.entered} of ${plural(w.lines, 'line')} entered` : 'No time logged'}<br>Exact: ${esc(formatHM(w.exactMs))} (${decimalHours(w.exactMs)})</p>
      </div>
      <dl class="info-list week-grid">
        ${cell('Billable', hoursText(w.billable))}
        ${cell('Non-billable', hoursText(w.nonBillable))}
        ${cell('Hours', hoursText(w.hours))}
        ${cell('Travel', hoursText(w.travelHours))}
        ${cell('Prep', hoursText(w.prepHours))}
        ${cell('Total', hoursText(w.total))}
        ${cell('Expenses', `$${money(w.expenses)}`)}
        ${cell('Miles', amount(w.miles))}
      </dl>
      <div class="sr-only" role="progressbar" aria-label="Week progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"></div>
    </section>`;
}

// "This week", "Last week", "3 weeks ago". The dates are in the heading.
function weekName(monday, thisMonday) {
  const weeks = Math.round((dateAtNoon(thisMonday) - dateAtNoon(monday)) / (7 * 86400000));
  if (weeks === 0) return 'This week';
  return weeks === 1 ? 'Last week' : `${weeks} weeks ago`;
}

export async function render(el) {
  const today = localDate();
  const thisMonday = weekStart(today);
  const monday = shownMonday && shownMonday < thisMonday ? shownMonday : thisMonday;
  const sunday = addDays(monday, 6);
  const [entries, tasks, marks] = await Promise.all([
    store.listEntriesBetween(monday, sunday), store.listTasks({ includeDeleted: true }), store.listPortalMarks(monday, sunday),
  ]);
  const nowMs = Date.now();
  const tasksById = new Map(tasks.map((t) => [t.id, t]));
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    const dayMarks = new Map(marks.filter((m) => m.workDate === date).map((m) => [m.lineKey, m]));
    const lines = applyMarks(buildLines(entries.filter((e) => e.workDate === date), nowMs, tasksById), dayMarks);
    return { date, totals: dayTotals(lines) };
  });
  const week = weekTotals(days.map((d) => d.totals));
  const isThisWeek = monday === thisMonday;

  el.innerHTML = heading('Week', `${formatDay(monday)} – ${formatDay(sunday)}`) + `
    <div class="day-nav">
      <button class="icon-button" type="button" data-week="-1" aria-label="Previous week">${icons.back(22)}</button>
      <span class="week-label">${esc(weekName(monday, thisMonday))}</span>
      <button class="icon-button" type="button" data-week="1" aria-label="Next week" ${isThisWeek ? 'disabled' : ''}>${icons.chevron(22)}</button>
      ${isThisWeek ? '' : '<button class="button button-soft button-small" type="button" data-this-week>This week</button>'}
    </div>
    ${totalsCard(week, weeklyTargetHours())}
    <ul class="week-days" aria-label="Days">${days.map((d) => dayRow(d, today)).join('')}</ul>
    <p class="muted small">Hours are rounded per line, the way the portal adds them. Hours is billable plus non-billable; Total adds travel and prep. Tap a day to see its portal lines.</p>`;

  el.querySelectorAll('[data-week]').forEach((b) => b.addEventListener('click', () => {
    const next = addDays(monday, 7 * Number(b.dataset.week));
    shownMonday = next >= thisMonday ? null : next;
    render(el);
  }));
  const back = el.querySelector('[data-this-week]');
  if (back) back.addEventListener('click', () => { shownMonday = null; render(el); });
  el.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => showDate(b.dataset.day)));
}
