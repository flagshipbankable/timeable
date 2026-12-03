// Time that looks unusual: a session longer than 2 hours, or any part of it
// outside Monday–Friday, 7 AM–5 PM (Josh, Nov 23). These are warnings, not
// rules: the time can still be saved, but forms turn the times red and ask
// "Are you sure?" first, so a slip (like a session left running past
// midnight) gets caught. Pressing and holding a task never asks.

import { formatHM } from './time.js';

export const LONG_MS = 2 * 3600 * 1000;
const DAY_START_MIN = 7 * 60; // 7:00 AM
const DAY_END_MIN = 17 * 60; // 5:00 PM
export const HOURS_TEXT = 'Mon–Fri, 7 AM–5 PM';

// The 7 AM–5 PM window on the local day that contains ms, or null on a
// weekend. Built with local times, so daylight-saving days still work.
function windowFor(ms) {
  const d = new Date(ms);
  const day = d.getDay(); // 0 = Sunday, 6 = Saturday
  if (day === 0 || day === 6) return null;
  const at = (minutes) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, minutes, 0, 0).getTime();
  return { s: at(DAY_START_MIN), e: at(DAY_END_MIN) };
}

// True when any part of [startMs, endMs] falls outside the usual hours.
// Ending at exactly 5:00 PM, or starting at exactly 7:00 AM, is fine.
export function outsideHours(startMs, endMs) {
  if (endMs < startMs) return false;
  if (endMs === startMs) {
    const w = windowFor(startMs);
    return !w || startMs < w.s || startMs > w.e;
  }
  // Walk the days the session touches and add up the minutes inside each
  // day's window. If that's less than the whole session, part is outside.
  let inside = 0;
  let cursor = startMs;
  while (cursor < endMs) {
    const d = new Date(cursor);
    const nextMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    const w = windowFor(cursor);
    if (w) inside += Math.max(0, Math.min(endMs, w.e) - Math.max(startMs, w.s));
    cursor = nextMidnight;
  }
  return inside < endMs - startMs;
}

// The warnings for a session from startMs to endMs (endMs is now for a
// running timer). Returns [] when nothing looks unusual, otherwise a list
// of { kind: 'long' | 'hours', text, short }.
export function timeWarnings(startMs, endMs) {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return [];
  const list = [];
  const length = endMs - startMs;
  if (length > LONG_MS) list.push({ kind: 'long', text: `Longer than 2 hours (${formatHM(length)}).`, short: 'Over 2 hours' });
  if (outsideHours(startMs, endMs)) list.push({ kind: 'hours', text: `Outside your usual hours (${HOURS_TEXT}).`, short: 'Outside 7–5' });
  return list;
}

// The same, for a saved or running entry.
export function entryWarnings(entry, nowMs) {
  const start = Date.parse(entry.start);
  const end = entry.end ? Date.parse(entry.end) : nowMs;
  return timeWarnings(start, end);
}
