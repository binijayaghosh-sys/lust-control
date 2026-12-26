import { useState } from 'react';
import { Award, BarChart3, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { bestOf, useStore } from '../lib/store';
import { addDays, dayKey, daysBetween } from '../lib/date';
import { MILESTONES, MOODS } from '../lib/content';
import { Button, Empty, Header } from '../components/ui';
import Calendar from '../components/Calendar';
import type { CheckIn } from '../lib/types';

function Chart({ title, days, pick, max }: { title: string; days: { key: string; c?: CheckIn }[]; pick: (c: CheckIn) => number; max: number }) {
  const w = 300, step = w / days.length;
  return (
    <section className="glass">
      <h2 className="title mb-3">{title} <span className="text-xs text-mute">0 to {max}</span></h2>
      <svg viewBox={`0 0 ${w} 100`} className="w-full" role="img" aria-label={`${title} for the last ${days.length} days`}>
        {days.map((d, i) => {
          const v = d.c ? pick(d.c) : null, h = v === null ? 2 : Math.max(4, (v / max) * 96);
          return <rect key={d.key} x={i * step + step * 0.15} y={100 - h} width={step * 0.7} height={h} rx={Math.min(4, step / 3)} className={v === null ? 'fill-line' : 'fill-violet-500'}><title>{d.key}: {v ?? 'no check-in'}</title></rect>;
        })}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-mute"><span>{days[0].key.slice(5)}</span><span>Today</span></div>
    </section>
  );
}

export default function Progress() {
  const { data } = useStore();
  const [range, setRange] = useState(7);
  const [month, setMonth] = useState(0);
  const days = Array.from({ length: range }, (_, i) => {
    const key = dayKey(addDays(new Date(), i - range + 1));
    return { key, c: data.checkIns.find(c => c.date === key) };
  });
  const logged = days.flatMap(d => d.c ? [d.c] : []);
  const average = (f: (c: CheckIn) => number) => (logged.reduce((s, c) => s + f(c), 0) / logged.length).toFixed(1);

  const counts: Record<string, number> = {};
  [...data.checkIns, ...data.journal, ...data.slips].forEach(x => x.triggers.forEach(t => { counts[t] = (counts[t] ?? 0) + 1; }));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);

  // Days that were part of a streak: each past streak before a slip, plus the current one.
  const clean: string[] = [];
  const mark = (end: Date, n: number) => { for (let i = 0; i < n; i++) clean.push(dayKey(addDays(end, -i))); };
  data.slips.forEach(s => mark(addDays(new Date(s.at), -1), s.streak));
  mark(new Date(), daysBetween(new Date(data.streakStart), new Date()));

  // When do hard moments happen? Based on urges and slips recorded.
  const moments = [...data.urges, ...data.slips].map(x => new Date(x.at).getHours());
  const parts = [['Morning', 5, 12], ['Afternoon', 12, 17], ['Evening', 17, 22], ['Night', 22, 29]] as const;
  const when = parts.map(([label, from, to]) => ({ label, n: moments.filter(h => (h < 5 ? h + 24 : h) >= from && (h < 5 ? h + 24 : h) < to).length }));
  const peak = Math.max(...when.map(w => w.n));

  const best = bestOf(data), urgesBeaten = data.urges.filter(u => u.completed).length;

  return (
    <div className="space-y-4">
      <Header title="Progress" subtitle="Built only from what you record." />
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Check-ins', data.checkIns.length], ['Urges waited out', urgesBeaten], ['Journal entries', data.journal.length]].map(([label, n]) => (
          <div key={label} className="glass !px-2"><p className="font-display text-2xl font-bold">{n}</p><p className="text-xs text-mute">{label}</p></div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[7, 30].map(n => <Button key={n} className={range === n ? 'btn-main' : 'btn-soft'} aria-pressed={range === n} onClick={() => setRange(n)}>{n === 7 ? 'Weekly' : 'Monthly'}</Button>)}
      </div>
      {logged.length ? (
        <>
          <Chart title="Urge intensity" days={days} pick={c => c.urge} max={10} />
          <Chart title="Mood" days={days} pick={c => c.mood} max={5} />
        </>
      ) : <Empty icon={<BarChart3 size={34} />} text="No check-ins in this period. Your charts will appear after your first one." />}
      <section className="glass space-y-2">
        <h2 className="title">Insights</h2>
        {logged.length > 0 && <p>Average urge <b>{average(c => c.urge)}/10</b>, average mood <b>{MOODS[Math.round(+average(c => c.mood)) - 1]}</b>, over {logged.length} check-in{logged.length > 1 ? 's' : ''}.</p>}
        {top.length ? <p>Most common triggers: <b>{top.map(([t, n]) => `${t} (${n})`).join(', ')}</b>. Plan ahead for the first one.</p> : <p className="text-sm text-mute">Tag triggers in check-ins and journal entries to see patterns.</p>}
      </section>
      <section className="glass space-y-2">
        <h2 className="title">Your risky times</h2>
        {peak ? when.map(w => (
          <div key={w.label} className="flex items-center gap-2 text-sm">
            <span className="w-20">{w.label}</span>
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-line/50"><span className="block h-full rounded-full bg-violet-500" style={{ width: `${(w.n / peak) * 100}%` }} /></span>
            <b className="w-6 text-right">{w.n}</b>
          </div>
        )) : <p className="text-sm text-mute">Use Urge Control when you need it, and your patterns will appear here.</p>}
      </section>
      <section className="glass">
        <h2 className="title mb-2">Streak calendar</h2>
        <div className="mb-2 flex justify-between">
          <Button className="btn-soft !min-h-[40px]" aria-label="Previous month" onClick={() => setMonth(month - 1)}><ChevronLeft size={18} /></Button>
          <Button className="btn-soft !min-h-[40px]" aria-label="Next month" disabled={month >= 0} onClick={() => setMonth(month + 1)}><ChevronRight size={18} /></Button>
        </div>
        <Calendar offset={month} marked={clean} slips={data.slips.map(s => dayKey(new Date(s.at)))} />
        <p className="mt-2 text-xs text-mute">Purple: streak days. Amber: a slip you recorded.</p>
      </section>
      <section className="glass">
        <h2 className="title mb-3">Milestones</h2>
        <div className="grid grid-cols-3 gap-2">
          {MILESTONES.map(m => (
            <div key={m} className={`rounded-2xl border p-3 text-center ${best >= m ? 'border-amber-400 bg-amber-400/10' : 'border-line opacity-50'}`}>
              {best >= m ? <Award className="mx-auto text-amber-400" /> : <Lock className="mx-auto" />}
              <p className="mt-1 text-sm font-bold">{m} day{m > 1 ? 's' : ''}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
