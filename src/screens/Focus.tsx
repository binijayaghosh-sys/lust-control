import { useEffect, useState } from 'react';
import { useStore } from '../lib/store';
import { buzz } from '../lib/native';
import { Button, Header, Ring } from '../components/ui';
import type { Go } from '../nav';

export default function Focus({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const [minutes, setMinutes] = useState(data.focusRun?.minutes ?? 25);
  const [now, setNow] = useState(Date.now());
  const running = data.focusRun;
  const left = running ? Math.max(0, Math.ceil((running.end - now) / 1000)) : minutes * 60;

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [running?.end]);

  // The timer is saved, so a session that ended while you were away is still counted.
  useEffect(() => {
    if (!running || Date.now() < running.end) return;
    update(d => d.focusRun ? { focusRun: null, focus: [...d.focus, { at: new Date().toISOString(), minutes: d.focusRun.minutes }] } : {});
    buzz(data.haptics);
    toast(`Focus session complete: ${running.minutes} minutes`);
  }, [now, running?.end]);

  return (
    <div className="space-y-4">
      <Header title="Focus timer" subtitle="Give your mind one job." back={() => go('home')} />
      <section className="glass space-y-4">
        <Ring value={running ? 1 - left / (running.minutes * 60) : 0}>
          <p className="font-display text-5xl font-bold">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
          <p className="text-sm text-mute">{running ? 'Stay with it' : 'Ready'}</p>
        </Ring>
        <div className="grid grid-cols-4 gap-2">
          {[5, 15, 25, 50].map(m => <button key={m} disabled={!!running} aria-pressed={minutes === m} onClick={() => setMinutes(m)} className={`chip !px-1 ${minutes === m ? 'chip-on' : ''}`}>{m} min</button>)}
        </div>
        {running
          ? <Button className="btn-soft w-full" onClick={() => update(() => ({ focusRun: null }))}>Cancel session</Button>
          : <Button className="btn-main w-full" onClick={() => { setNow(Date.now()); update(() => ({ focusRun: { end: Date.now() + minutes * 60000, minutes } })); }}>Start focusing</Button>}
      </section>
      <p className="text-center text-sm text-mute">Total focus time: {data.focus.reduce((n, f) => n + f.minutes, 0)} minutes</p>
    </div>
  );
}
