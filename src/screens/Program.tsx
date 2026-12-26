import { Check, Lock } from 'lucide-react';
import { useStore } from '../lib/store';
import { dayKey } from '../lib/date';
import { PROGRAM } from '../lib/library';
import { Button, Header } from '../components/ui';
import type { Go } from '../nav';

export default function Program({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const done = data.programDays.length, today = data.programDays.includes(dayKey());
  return (
    <div className="space-y-3">
      <Header title="30-day plan" subtitle={`${done} of ${PROGRAM.length} steps. One a day.`} back={() => go('home')} />
      {done < PROGRAM.length && (
        <section className="glass space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-mute">{today ? 'Tomorrow' : `Day ${done + 1}`}</p>
          <p className="title">{PROGRAM[done]}</p>
          <Button className="btn-main w-full" disabled={today} onClick={() => { update(d => ({ programDays: [...d.programDays, dayKey()] })); toast('Step complete'); }}>{today ? 'Done for today' : 'I did this'}</Button>
        </section>
      )}
      {PROGRAM.map((step, i) => (
        <div key={step} className={`glass flex items-center gap-3 !p-3 ${i > done ? 'opacity-50' : ''}`}>
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${i < done ? 'bg-emerald-500 text-white' : 'border border-line'}`}>{i < done ? <Check size={16} /> : i + 1}</span>
          <span className="flex-1 text-sm">{i <= done ? step : 'Unlocks as you go'}</span>
          {i > done && <Lock size={16} />}
        </div>
      ))}
    </div>
  );
}
