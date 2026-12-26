import { useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { bestOf, streakOf, useStore } from '../lib/store';
import { TRIGGERS } from '../lib/content';
import { Button, Chips, ErrorText, Header } from '../components/ui';
import type { Go } from '../nav';

export default function Recovery({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const [triggers, setTriggers] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [plan, setPlan] = useState('');
  const [error, setError] = useState('');

  const restart = () => {
    if (!triggers.length) return setError('Pick at least one thing that led up to it.');
    if (plan.trim().length < 3) return setError('Write one small thing you will do next time.');
    const at = new Date().toISOString();
    update(d => ({
      bestStreak: bestOf(d), streakStart: at,
      slips: [...d.slips, { id: crypto.randomUUID(), at, triggers, note: note.trim(), plan: plan.trim(), streak: streakOf(d) }],
    }));
    toast('Fresh start saved. You are still moving forward.');
    go('home');
  };

  const last = data.slips[data.slips.length - 1];
  return (
    <div className="space-y-4">
      <Header title="Recovery" subtitle="No shame. No punishment." back={() => go('home')} />
      <section className="glass flex gap-3">
        <HeartHandshake className="shrink-0 text-accent" />
        <p>A slip does not erase what you learned. Your longest streak of <b>{bestOf(data)} days</b> stays yours.</p>
      </section>
      <section className="glass space-y-3"><h2 className="title">What led up to it?</h2><Chips options={TRIGGERS} value={triggers} onChange={v => { setTriggers(v); setError(''); }} /></section>
      <textarea className="field" rows={3} maxLength={1000} placeholder="Anything you want to remember (optional)" value={note} onChange={e => setNote(e.target.value)} />
      <textarea className="field" rows={2} maxLength={300} placeholder="Next time I will…" value={plan} onChange={e => { setPlan(e.target.value); setError(''); }} />
      {last && <p className="text-sm text-mute">Your last plan: {data.hideText ? 'hidden' : last.plan}</p>}
      <ErrorText text={error} />
      <Button className="btn-main w-full" onClick={restart}>Restart my streak</Button>
      <Button className="btn-soft w-full" onClick={() => go('home')}>Cancel</Button>
    </div>
  );
}
