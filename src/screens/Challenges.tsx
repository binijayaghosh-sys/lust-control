import { Check } from 'lucide-react';
import { useStore } from '../lib/store';
import { dayKey } from '../lib/date';
import { CHALLENGES } from '../lib/content';
import { Button, Header } from '../components/ui';
import type { Go } from '../nav';

export default function Challenges({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const today = dayKey(), done = data.challenges[today] ?? [];
  return (
    <div className="space-y-4">
      <Header title="Daily challenges" subtitle={`${done.length} of ${CHALLENGES.length} done today`} back={() => go('home')} />
      {CHALLENGES.map(c => {
        const on = done.includes(c.id);
        return (
          <section key={c.id} className="glass flex items-center gap-3">
            <div className="flex-1"><h2 className="title">{c.title}</h2><p className="text-sm text-mute">{c.text}</p></div>
            <Button className={on ? 'btn !bg-emerald-500 !text-white' : 'btn-soft'} aria-pressed={on} aria-label={`${c.title} done`}
              onClick={() => { update(d => ({ challenges: { ...d.challenges, [today]: on ? done.filter(x => x !== c.id) : [...done, c.id] } })); if (!on) toast(`${c.title} done. Nice work.`); }}>
              {on ? <Check /> : 'Done'}
            </Button>
          </section>
        );
      })}
    </div>
  );
}
