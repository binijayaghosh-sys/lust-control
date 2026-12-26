import { useState } from 'react';
import { useStore } from '../lib/store';
import { readBackup } from '../lib/backup';
import { Button, ErrorText } from '../components/ui';

const slides = [
  ['Your mind. Your control.', 'A calm, private space to build self-control, one day at a time.'],
  ['Ride out urges', 'Breathing, grounding and quick ideas for the moment you need them.'],
  ['Private by design', 'No account and no server. What you write stays on this device.'],
];

export default function Onboarding() {
  const { data, update } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const restore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { const restored = readBackup(await file.text(), data); update(() => restored); }
    catch { setError('That file is not a valid Lust Control backup.'); }
    e.target.value = '';
  };

  const finish = () => {
    if (reason.trim().length < 3) return setError('Write a few words about why this matters to you.');
    update(() => ({ onboarded: true, name: name.trim(), reason: reason.trim(), streakStart: new Date().toISOString() }));
  };

  return (
    <div className="flex min-h-[85vh] flex-col justify-center gap-5">
      <div className="enter space-y-3 text-center" key={step}>
        <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-2xl shadow-violet-600/50" />
        <h1 className="font-display text-3xl font-bold">{step < 3 ? slides[step][0] : 'Make it yours'}</h1>
        <p className="text-mute">{step < 3 ? slides[step][1] : 'You can change these later.'}</p>
      </div>
      {step === 3 && (
        <>
          <input className="field" maxLength={30} placeholder="Your name or nickname (optional)" value={name} onChange={e => setName(e.target.value)} />
          <textarea className="field" rows={3} maxLength={300} placeholder="I am doing this because…" value={reason} onChange={e => { setReason(e.target.value); setError(''); }} />
          <ErrorText text={error} />
        </>
      )}
      <Button className="btn-main w-full" onClick={() => step < 3 ? setStep(step + 1) : finish()}>{step < 3 ? 'Continue' : 'Start'}</Button>
      {step === 0 && <><label className="btn-soft w-full cursor-pointer">Restore from backup<input type="file" accept=".json,application/json" className="sr-only" onChange={restore} /></label><ErrorText text={error} /></>}
      {step > 0 && <Button className="btn-soft w-full" onClick={() => setStep(step - 1)}>Back</Button>}
    </div>
  );
}
