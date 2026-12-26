import { useState } from 'react';
import { Lock as LockIcon } from 'lucide-react';
import { useStore } from '../lib/store';
import { checkPin } from '../lib/pin';
import { setReminder } from '../lib/native';
import { Button, Confirm, ErrorText } from '../components/ui';

export default function Lock({ onUnlock }: { onUnlock: () => void }) {
  const { data, erase } = useStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.pin || busy) return;
    setBusy(true);
    if (await checkPin(pin, data.pin)) return onUnlock();
    const n = tries + 1;
    setTries(n); setPin(''); setError('Wrong PIN.');
    // Slow down repeated guessing.
    setTimeout(() => setBusy(false), n >= 5 ? 30000 : 300);
    if (n >= 5) setError('Too many tries. Wait 30 seconds.');
  };

  return (
    <form onSubmit={submit} className="flex min-h-[85vh] flex-col justify-center gap-4 text-center">
      <LockIcon className="mx-auto text-accent" size={44} />
      <h1 className="font-display text-2xl font-bold">Enter your PIN</h1>
      <input autoFocus className="field text-center text-2xl tracking-[.5em]" type="password" inputMode="numeric" autoComplete="off" aria-label="PIN" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      <ErrorText text={error} />
      <Button type="submit" disabled={busy || pin.length < 4}>Unlock</Button>
      <p className="mt-6 text-xs text-mute">Forgot it? You can only erase the app's data.</p>
      <Confirm label="Erase everything" onConfirm={() => { setReminder(false, data.reminder.time); erase(); onUnlock(); }} />
    </form>
  );
}
