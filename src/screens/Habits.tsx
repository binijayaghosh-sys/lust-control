import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ListChecks, Trash2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { dayKey, run } from '../lib/date';
import { Button, Confirm, Empty, ErrorText, Header } from '../components/ui';
import Calendar from '../components/Calendar';
import type { Go } from '../nav';

export default function Habits({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState('');
  const [month, setMonth] = useState(0);
  const today = dayKey();

  const toggle = (id: string, key: string) => update(d => ({
    habits: d.habits.map(h => h.id !== id ? h : { ...h, done: h.done.includes(key) ? h.done.filter(x => x !== key) : [...h.done, key] }),
  }));

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const value = name.trim();
    if (value.length < 2) return setError('Give the habit a name of at least 2 letters.');
    if (data.habits.some(h => h.name.toLowerCase() === value.toLowerCase())) return setError('You already have this habit.');
    update(d => ({ habits: [...d.habits, { id: crypto.randomUUID(), name: value, done: [] }] }));
    setName(''); setError(''); toast('Habit added');
  };

  return (
    <div className="space-y-4">
      <Header title="Habits" subtitle="Tick what you did today." back={() => go('home')} />
      <form onSubmit={add} className="flex gap-2">
        <input className="field" maxLength={40} placeholder="New habit, e.g. Sleep by 11" value={name} onChange={e => setName(e.target.value)} />
        <Button type="submit">Add</Button>
      </form>
      <ErrorText text={error} />
      {!data.habits.length && <Empty icon={<ListChecks size={34} />} text="No habits yet. Start with one small thing you can do every day." />}
      {data.habits.map(h => (
        <section key={h.id} className="glass">
          <div className="flex items-center gap-3">
            <button aria-label={`Mark ${h.name}`} aria-pressed={h.done.includes(today)} onClick={() => toggle(h.id, today)}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition active:scale-90 ${h.done.includes(today) ? 'border-transparent bg-emerald-500 text-white' : 'border-line'}`}>
              {h.done.includes(today) && <Check />}
            </button>
            <button className="min-w-0 flex-1 text-left" onClick={() => { setOpen(open === h.id ? '' : h.id); setMonth(0); }}>
              <p className="truncate font-bold">{h.name}</p>
              <p className="text-sm text-mute">{run(h.done)} day streak · {open === h.id ? 'hide' : 'show'} calendar</p>
            </button>
            <Confirm label={`Delete ${h.name}`} className="btn-soft !px-3" onConfirm={() => update(d => ({ habits: d.habits.filter(x => x.id !== h.id) }))}><Trash2 size={18} /></Confirm>
          </div>
          {open === h.id && (
            <div className="enter mt-4">
              <div className="mb-2 flex justify-between">
                <Button className="btn-soft !min-h-[40px]" aria-label="Previous month" onClick={() => setMonth(month - 1)}><ChevronLeft size={18} /></Button>
                <Button className="btn-soft !min-h-[40px]" aria-label="Next month" disabled={month >= 0} onClick={() => setMonth(month + 1)}><ChevronRight size={18} /></Button>
              </div>
              <Calendar offset={month} marked={h.done} onPick={key => toggle(h.id, key)} />
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
