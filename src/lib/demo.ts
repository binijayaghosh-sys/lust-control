import type { Data } from './types';
import { addDays, dayKey } from './date';

/** Clearly labelled sample data. Never written to storage. */
export function demoData(real: Data): Data {
  const now = new Date();
  const days = (n: number) => Array.from({ length: n }, (_, i) => dayKey(addDays(now, -i)));
  return {
    ...real,
    name: 'Demo user', reason: 'Sample reason: more focus and better sleep.',
    streakStart: addDays(now, -12).toISOString(), bestStreak: 19,
    checkIns: Array.from({ length: 24 }, (_, i) => ({
      date: dayKey(addDays(now, -i - 1)), mood: 2 + ((i * 7) % 4), urge: (i * 5 + 3) % 9,
      triggers: [['Boredom', 'Late night', 'Stress'][i % 3]], note: '',
    })),
    habits: [
      { id: 'd1', name: 'Sleep before 11', done: days(5) },
      { id: 'd2', name: 'Phone out of bedroom', done: days(9).slice(1) },
    ],
    journal: [{ id: 'dj', at: addDays(now, -2).toISOString(), title: 'Sample entry', body: 'Restless at night. A short walk helped.', triggers: ['Late night'] }],
    slips: [{ id: 'ds', at: addDays(now, -12).toISOString(), triggers: ['Stress'], note: '', plan: 'Call a friend', streak: 19 }],
    urges: [{ at: addDays(now, -1).toISOString(), completed: true }],
    challenges: { [dayKey(addDays(now, -1))]: ['read', 'move'] },
    chat: [],
  };
}
