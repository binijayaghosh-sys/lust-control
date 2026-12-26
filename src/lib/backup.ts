import type { Data } from './types';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown) => Array.isArray(v) && v.every(x => typeof x === 'string');
const list = (v: unknown, shape: Record<string, 'string' | 'number' | 'boolean' | 'strings'>) =>
  Array.isArray(v) && v.every(x => isObj(x) && Object.entries(shape).every(([k, t]) => t === 'strings' ? strings(x[k]) : typeof x[k] === t));

/** Parses a backup file. Throws if anything is not the shape the app expects. */
export function readBackup(text: string, base: Data): Data {
  const raw: unknown = JSON.parse(text);
  if (!isObj(raw) || !Array.isArray(raw.journal) || typeof raw.streakStart !== 'string') throw new Error('not a backup');
  const out: Obj = { ...base };
  for (const key of Object.keys(base)) {
    if (key === 'pin' || key === 'focusRun' || !(key in raw)) continue;
    const v = raw[key], current = (base as unknown as Obj)[key];
    if (typeof v !== typeof current || Array.isArray(v) !== Array.isArray(current)) throw new Error('bad ' + key);
    out[key] = v;
  }
  const d = out as unknown as Data;
  const challenges = isObj(d.challenges) && Object.values(d.challenges).every(strings);
  if (
    !challenges || Number.isNaN(Date.parse(d.streakStart)) || !strings(d.lessons) || !strings(d.programDays) ||
    !list(d.checkIns, { date: 'string', mood: 'number', urge: 'number', triggers: 'strings', note: 'string' }) ||
    !list(d.habits, { id: 'string', name: 'string', done: 'strings' }) ||
    !list(d.journal, { id: 'string', at: 'string', title: 'string', body: 'string', triggers: 'strings' }) ||
    !list(d.slips, { id: 'string', at: 'string', triggers: 'strings', note: 'string', plan: 'string', streak: 'number' }) ||
    !list(d.urges, { at: 'string', completed: 'boolean' }) ||
    !list(d.chat, { from: 'string', text: 'string', at: 'string' }) ||
    !list(d.focus, { at: 'string', minutes: 'number' }) ||
    typeof d.buddy.name !== 'string' || typeof d.buddy.phone !== 'string' || typeof d.reminder.time !== 'string'
  ) throw new Error('damaged backup');
  // Reminders are device settings; switch off so they can be turned on again properly.
  return { ...d, onboarded: true, reminder: { on: false, time: d.reminder.time } };
}
