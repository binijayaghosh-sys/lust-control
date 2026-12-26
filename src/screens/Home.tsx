import { Bot, BookMarked, CalendarCheck, Check, ChevronRight, Headphones, Medal, Timer, ClipboardCheck, Flame, LifeBuoy, ListChecks, Target, Trophy } from 'lucide-react';
import { bestOf, streakOf, useStore } from '../lib/store';
import { dayKey } from '../lib/date';
import { MILESTONES } from '../lib/content';
import { Button, Ring } from '../components/ui';
import { score } from '../lib/game';
import type { Go } from '../nav';

export default function Home({ go }: { go: Go }) {
  const { data } = useStore();
  const streak = streakOf(data), today = dayKey(), hour = new Date().getHours();
  const next = MILESTONES.find(m => m > streak) ?? data.goalDays;
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const lines = ['One choice at a time.', 'Urges pass. You stay.', 'Progress, not perfection.', 'You can begin again any moment.', 'Small wins add up.'];
  const habitsDone = data.habits.filter(h => h.done.includes(today)).length;
  const goals = [
    { label: 'Daily check-in', done: data.checkIns.some(c => c.date === today), to: 'checkin' as const },
    { label: data.habits.length ? `Habits ${habitsDone}/${data.habits.length}` : 'Add your first habit', done: data.habits.length > 0 && habitsDone === data.habits.length, to: 'habits' as const },
    { label: 'Complete one challenge', done: (data.challenges[today]?.length ?? 0) > 0, to: 'challenges' as const },
  ];
  const links = [
    { to: 'checkin' as const, label: 'Check-in', icon: ClipboardCheck }, { to: 'habits' as const, label: 'Habits', icon: ListChecks },
    { to: 'challenges' as const, label: 'Challenges', icon: Target }, { to: 'coach' as const, label: 'Coach', icon: Bot },
  ];
  const level = score(data);
  const explore = [
    { to: 'program' as const, label: '30-day plan', hint: `${data.programDays.length}/30 steps`, icon: CalendarCheck },
    { to: 'rewards' as const, label: 'Rewards', hint: `Level ${level.level} · ${level.xp} XP`, icon: Medal },
    { to: 'focus' as const, label: 'Focus timer', hint: data.focusRun ? 'Running' : 'Stay on task', icon: Timer },
    { to: 'sounds' as const, label: 'Calm sounds', hint: 'Works offline', icon: Headphones },
    { to: 'learn' as const, label: 'Library', hint: 'Short lessons', icon: BookMarked },
  ];
  return (
    <div className="space-y-4">
      <header>
        <p className="text-sm text-mute">{greeting}{data.name ? `, ${data.name}` : ''}</p>
        <h1 className="font-display text-2xl font-bold">{lines[new Date().getDate() % lines.length]}</h1>
      </header>
      <section className="glass">
        <Ring value={streak / next}>
          <Flame className="text-accent" />
          <span data-testid="streak" className="font-display text-6xl font-bold">{streak}</span>
          <span className="text-sm text-mute">{streak === 1 ? 'day' : 'days'} in control</span>
        </Ring>
        <div className="mt-3 flex justify-around text-center text-sm">
          <p><Trophy size={16} className="mr-1 inline text-amber-400" />Longest <b>{bestOf(data)}</b></p>
          <p><Target size={16} className="mr-1 inline text-accent" />Next <b>{next}</b></p>
        </div>
      </section>
      <Button className="btn-main w-full !min-h-[60px] text-lg" onClick={() => go('urge')}><LifeBuoy /> I feel an urge</Button>
      <section className="glass">
        <h2 className="title mb-2">Today's goals <span className="text-sm text-mute">{goals.filter(g => g.done).length}/3</span></h2>
        {goals.map(g => (
          <button key={g.to} onClick={() => go(g.to)} className="flex min-h-[48px] w-full items-center gap-3 text-left">
            <span className={`grid h-6 w-6 place-items-center rounded-full border ${g.done ? 'border-transparent bg-emerald-500 text-white' : 'border-line'}`}>{g.done && <Check size={14} />}</span>
            <span className={`flex-1 ${g.done ? 'text-mute line-through' : ''}`}>{g.label}</span><ChevronRight size={18} className="text-mute" />
          </button>
        ))}
      </section>
      <div className="grid grid-cols-4 gap-2">
        {links.map(l => (
          <button key={l.to} onClick={() => go(l.to)} className="glass flex flex-col items-center gap-2 !px-1 text-xs font-semibold active:scale-95">
            <l.icon className="text-accent" />{l.label}
          </button>
        ))}
      </div>
      <h2 className="title">Explore</h2>
      <div className="grid grid-cols-2 gap-2">
        {explore.map(x => (
          <button key={x.to} onClick={() => go(x.to)} className="glass text-left active:scale-95">
            <x.icon className="mb-2 text-accent" /><span className="block font-bold">{x.label}</span><span className="text-xs text-mute">{x.hint}</span>
          </button>
        ))}
      </div>
      {data.reason && <section className="glass"><p className="text-xs font-bold uppercase tracking-widest text-mute">My reason</p><p className="mt-1">{data.reason}</p></section>}
      <button onClick={() => go('recovery')} className="w-full py-3 text-sm font-semibold text-mute underline">I slipped. Help me restart.</button>
    </div>
  );
}
