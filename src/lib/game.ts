import type { Data } from './types';
import { run } from './date';
import { bestOf } from './store';

export function score(d: Data) {
  const ticks = d.habits.reduce((n, h) => n + h.done.length, 0);
  const challenges = Object.values(d.challenges).reduce((n, c) => n + c.length, 0);
  const waited = d.urges.filter(u => u.completed).length;
  const minutes = d.focus.reduce((n, f) => n + f.minutes, 0);
  const xp = d.checkIns.length * 10 + ticks * 5 + challenges * 10 + waited * 20 + d.journal.length * 10 + d.lessons.length * 15 + d.programDays.length * 25 + minutes;
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const floor = 50 * (level - 1) ** 2, next = 50 * level ** 2;
  const badges = [
    ['First step', 'Do one check-in', d.checkIns.length, 1],
    ['Honest week', 'Seven check-ins', d.checkIns.length, 7],
    ['Wave rider', 'Wait out 5 urges', waited, 5],
    ['Storm proof', 'Wait out 25 urges', waited, 25],
    ['Writer', '10 journal entries', d.journal.length, 10],
    ['Builder', 'A 7-day habit streak', Math.max(0, ...d.habits.map(h => run(h.done))), 7],
    ['Challenger', '20 challenges', challenges, 20],
    ['Student', 'Read 5 lessons', d.lessons.length, 5],
    ['Deep focus', '100 focus minutes', minutes, 100],
    ['One week', '7-day streak', bestOf(d), 7],
    ['One month', '30-day streak', bestOf(d), 30],
    ['Graduate', 'Finish the 30-day plan', d.programDays.length, 30],
  ].map(([name, goal, have, need]) => ({ name: name as string, goal: goal as string, have: Math.min(have as number, need as number), need: need as number }));
  return { xp, level, progress: (xp - floor) / (next - floor), toNext: next - xp, badges, minutes };
}
