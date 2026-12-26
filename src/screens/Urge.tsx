import { useEffect, useState } from 'react';
import { Phone, Shuffle, Wind } from 'lucide-react';
import { useStore } from '../lib/store';
import { DISTRACTIONS } from '../lib/content';
import { Button, Header } from '../components/ui';
import type { Go } from '../nav';

const SENSES = ['Name 5 things you can see', 'Touch 4 things and notice how they feel', 'Listen for 3 sounds', 'Notice 2 smells', 'Notice 1 taste'];
const LENGTH = 120;
// seconds for: in, hold, out, hold
const PATTERNS = { Calm: [4, 2, 6, 0], Box: [4, 4, 4, 4], '4-7-8': [4, 7, 8, 0] };

export default function Urge({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const [end, setEnd] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [step, setStep] = useState(0);
  const [tip, setTip] = useState(() => Math.floor(Math.random() * DISTRACTIONS.length));
  const [pattern, setPattern] = useState<keyof typeof PATTERNS>('Calm');
  const running = end > 0;
  const left = running ? Math.max(0, Math.ceil((end - now) / 1000)) : LENGTH;
  const [inS, hold, out, rest] = PATTERNS[pattern];
  const t = (LENGTH - left) % (inS + hold + out + rest);
  const phase = t < inS ? 'Breathe in' : t < inS + hold ? 'Hold' : t < inS + hold + out ? 'Breathe out' : 'Hold';
  const big = t < inS + hold;
  const seconds = big ? inS : out;

  const record = (completed: boolean) => update(d => ({ urges: [...d.urges, { at: new Date().toISOString(), completed }] }));

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && left === 0) { setEnd(0); record(true); toast('You stayed with it for 2 minutes. Well done.'); }
  }, [running, left]);

  return (
    <div className="space-y-4">
      <Header title="Urge Control" subtitle="You do not have to act on this." />
      <section className="glass flex flex-col items-center py-7">
        <div className="grid h-52 w-52 place-items-center">
          <div className="grid h-44 w-44 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-center text-white shadow-2xl shadow-violet-600/40"
            style={{ transform: `scale(${running && big ? 1.15 : 0.82})`, transition: `transform ${seconds}s ease-in-out` }}>
            <div>{running ? <><p className="font-display text-lg font-semibold">{phase}</p><p>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p></> : <Wind size={44} />}</div>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          {(Object.keys(PATTERNS) as (keyof typeof PATTERNS)[]).map(p => <button key={p} disabled={running} aria-pressed={pattern === p} onClick={() => setPattern(p)} className={`chip ${pattern === p ? 'chip-on' : ''}`}>{p}</button>)}
        </div>
        {running
          ? <Button className="btn-soft mt-3" onClick={() => { setEnd(0); record(false); }}>Stop</Button>
          : <Button className="btn-main mt-3" onClick={() => { setNow(Date.now()); setEnd(Date.now() + LENGTH * 1000); }}>Start 2-minute breathing</Button>}
      </section>
      {data.buddy.phone
        ? <a className="btn-main w-full" href={`tel:${data.buddy.phone}`}><Phone size={18} /> Call {data.buddy.name || 'my buddy'}</a>
        : <Button className="btn-soft w-full" onClick={() => go('profile')}><Phone size={18} /> Add a support buddy</Button>}
      <section className="glass space-y-3">
        <h2 className="title">Ground yourself</h2>
        <p className="min-h-[48px]">{step < SENSES.length ? SENSES[step] : 'Done. Notice that you are here, and the wave has moved.'}</p>
        <div className="flex gap-1">{SENSES.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-violet-500' : 'bg-line'}`} />)}</div>
        <Button className="btn-soft w-full" onClick={() => setStep(step < SENSES.length ? step + 1 : 0)}>{step < SENSES.length ? 'Next' : 'Start again'}</Button>
      </section>
      <section className="glass space-y-3">
        <h2 className="title">Do this now</h2>
        <p className="text-lg">{DISTRACTIONS[tip]}</p>
        <Button className="btn-soft w-full" onClick={() => setTip((tip + 1) % DISTRACTIONS.length)}><Shuffle size={18} /> Another idea</Button>
      </section>
      {data.reason && <section className="glass"><p className="text-xs font-bold uppercase tracking-widest text-mute">Remember why</p><p className="mt-1 text-lg">{data.reason}</p></section>}
      <div className="grid grid-cols-2 gap-3">
        <Button className="btn-soft" onClick={() => go('coach')}>Talk it out</Button>
        <Button className="btn-soft" onClick={() => go('recovery')}>I slipped</Button>
      </div>
    </div>
  );
}
