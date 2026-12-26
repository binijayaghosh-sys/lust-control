import { Award, Lock } from 'lucide-react';
import { useStore } from '../lib/store';
import { score } from '../lib/game';
import { Header, Ring } from '../components/ui';
import type { Go } from '../nav';

export default function Rewards({ go }: { go: Go }) {
  const { data } = useStore();
  const s = score(data);
  return (
    <div className="space-y-4">
      <Header title="Rewards" subtitle="Points for effort. A slip does not take them away." back={() => go('home')} />
      <section className="glass">
        <Ring value={s.progress} size={180}><p className="text-sm text-mute">Level</p><p className="font-display text-5xl font-bold">{s.level}</p></Ring>
        <p className="mt-2 text-center text-sm">{s.xp} XP · {s.toNext} to level {s.level + 1}</p>
      </section>
      <div className="grid grid-cols-2 gap-2">
        {s.badges.map(b => {
          const won = b.have >= b.need;
          return (
            <div key={b.name} className={`rounded-3xl border p-3 text-center ${won ? 'border-amber-400 bg-amber-400/10' : 'border-line'}`}>
              {won ? <Award className="mx-auto text-amber-400" /> : <Lock className="mx-auto text-mute" />}
              <p className="mt-1 font-bold">{b.name}</p><p className="text-xs text-mute">{b.goal}</p>
              <p className="mt-1 text-xs font-bold">{b.have}/{b.need}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
