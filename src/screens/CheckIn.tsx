import { useState } from 'react';
import { useStore } from '../lib/store';
import { dayKey } from '../lib/date';
import { MOODS, TRIGGERS } from '../lib/content';
import { Button, Chips, ErrorText, Header } from '../components/ui';
import type { Go } from '../nav';

export default function CheckIn({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const old = data.checkIns.find(c => c.date === dayKey());
  const [mood, setMood] = useState(old?.mood ?? 0);
  const [urge, setUrge] = useState(old?.urge ?? 0);
  const [triggers, setTriggers] = useState(old?.triggers ?? []);
  const [note, setNote] = useState(old?.note ?? '');
  const [error, setError] = useState('');

  const save = () => {
    if (!mood) return setError('Choose how you are feeling.');
    update(d => ({ checkIns: [...d.checkIns.filter(c => c.date !== dayKey()), { date: dayKey(), mood, urge, triggers, note: note.trim() }] }));
    toast(old ? 'Check-in updated' : 'Check-in saved');
    go('home');
  };

  return (
    <div className="space-y-4">
      <Header title="Daily check-in" subtitle="An honest minute with yourself." back={() => go('home')} />
      <section className="glass space-y-3">
        <h2 className="title">Mood</h2>
        <div className="grid grid-cols-5 gap-1.5">
          {MOODS.map((m, i) => (
            <button key={m} aria-pressed={mood === i + 1} onClick={() => { setMood(i + 1); setError(''); }} className={`chip !rounded-2xl !px-1 py-3 text-xs ${mood === i + 1 ? 'chip-on' : ''}`}>{m}</button>
          ))}
        </div>
      </section>
      <section className="glass">
        <label className="title flex justify-between" htmlFor="urge">Urge intensity <span className="text-accent">{urge}/10</span></label>
        <input id="urge" type="range" min="0" max="10" value={urge} onChange={e => setUrge(+e.target.value)} className="mt-4 w-full accent-violet-600" />
      </section>
      <section className="glass space-y-3"><h2 className="title">Triggers</h2><Chips options={TRIGGERS} value={triggers} onChange={setTriggers} /></section>
      <textarea className="field" rows={4} maxLength={1000} placeholder="Personal notes (optional)" value={note} onChange={e => setNote(e.target.value)} />
      <ErrorText text={error} />
      <Button className="btn-main w-full" onClick={save}>Save check-in</Button>
    </div>
  );
}
