import { useState, type ReactNode } from 'react';
import { Download } from 'lucide-react';
import { useStore } from '../lib/store';
import { exportFile, picker, setReminder } from '../lib/native';
import { checkPin, makePin } from '../lib/pin';
import { readBackup } from '../lib/backup';
import { dayKey } from '../lib/date';
import { Button, Confirm, ErrorText, Header } from '../components/ui';
import type { Go } from '../nav';

function Toggle({ label, hint, on, onChange }: { label: string; hint?: ReactNode; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-[52px] w-full items-center gap-3 text-left">
      <span className="flex-1"><span className="font-bold">{label}</span>{hint && <span className="block text-xs text-mute">{hint}</span>}</span>
      <span className={`h-7 w-12 shrink-0 rounded-full p-1 transition ${on ? 'bg-violet-600' : 'bg-line'}`}><span className={`block h-5 w-5 rounded-full bg-white transition ${on ? 'translate-x-5' : ''}`} /></span>
    </button>
  );
}

export default function Settings({ go }: { go: Go }) {
  const { data, update, toast, erase, demo, setDemo } = useStore();
  const [pin, setPin] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 6);

  const savePin = async () => {
    if (pin.length < 4) return setError('PIN must be 4 to 6 digits.');
    if (pin !== again) return setError('The two PINs do not match.');
    setBusy(true);
    try { const hashed = await makePin(pin); update(() => ({ pin: hashed })); setPin(''); setAgain(''); setError(''); toast('PIN lock is on'); }
    catch { setError('Could not set a PIN on this device.'); }
    setBusy(false);
  };
  const removePin = async () => {
    if (!data.pin) return;
    setBusy(true);
    if (await checkPin(pin, data.pin)) { update(() => ({ pin: null })); setPin(''); setError(''); toast('PIN removed'); }
    else setError('Wrong PIN.');
    setBusy(false);
  };
  const reminder = async (on: boolean, time: string) => {
    if (demo) return toast('Exit demo data to change reminders.');
    const problem = await setReminder(on, time);
    update(() => ({ reminder: { on: on && !problem, time } }));
    toast(problem || (on ? `Reminder set for ${time}` : 'Reminder off'));
  };
  const exportData = async () => {
    setBusy(true);
    const { pin: _secret, ...safe } = data;
    try { await exportFile(`lust-control-${dayKey()}.json`, JSON.stringify(safe, null, 2)); toast('Export ready'); }
    catch { toast('Export was cancelled or failed.'); }
    setBusy(false);
  };

  const restore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target, file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('too big');
      const restored = readBackup(await file.text(), data);
      setReminder(false, data.reminder.time);
      update(() => restored);
      toast('Backup restored');
    } catch { toast('That file is not a valid Lust Control backup.'); }
    input.value = '';
  };

  return (
    <div className="space-y-4">
      <Header title="Settings" back={() => go('profile')} />
      <section className="glass">
        <Toggle label="Dark theme" on={data.theme === 'dark'} onChange={v => update(() => ({ theme: v ? 'dark' : 'light' }))} />
        <div className="flex min-h-[52px] items-center gap-3">
          <span className="flex-1 font-bold">Colour</span>
          {([['violet', '#7c3aed'], ['ocean', '#2563eb'], ['forest', '#059669'], ['sunset', '#e11d48']] as const).map(([id, colour]) => (
            <button key={id} aria-label={`${id} colour`} aria-pressed={data.accent === id} onClick={() => update(() => ({ accent: id }))}
              className={`h-9 w-9 rounded-full border-4 ${data.accent === id ? 'border-ink' : 'border-transparent'}`} style={{ background: colour }} />
          ))}
        </div>
        <Toggle label="Vibration feedback" on={data.haptics} onChange={v => update(() => ({ haptics: v }))} />
        <Toggle label="Private mode" hint="Hides journal text until you tap it" on={data.hideText} onChange={v => update(() => ({ hideText: v }))} />
      </section>
      <section className="glass space-y-2">
        <h2 className="title">Notifications</h2>
        <Toggle label="Daily reminder" hint="Discreet wording on your lock screen" on={data.reminder.on} onChange={v => reminder(v, data.reminder.time)} />
        <label className="block text-sm font-bold">Time<input type="time" className="field mt-1" value={data.reminder.time} onChange={e => { if (!e.target.value) return; if (data.reminder.on) reminder(true, e.target.value); else update(() => ({ reminder: { on: false, time: e.target.value } })); }} /></label>
      </section>
      <section className="glass space-y-3">
        <h2 className="title">PIN lock {data.pin && <span className="text-sm text-emerald-500">On</span>}</h2>
        <input className="field" type="password" inputMode="numeric" autoComplete="off" placeholder={data.pin ? 'Current PIN' : 'New PIN (4 to 6 digits)'} value={pin} onChange={e => setPin(digits(e.target.value))} />
        {!data.pin && <input className="field" type="password" inputMode="numeric" autoComplete="off" placeholder="Repeat PIN" value={again} onChange={e => setAgain(digits(e.target.value))} />}
        <ErrorText text={error} />
        <Button className="btn-soft w-full" disabled={busy || demo} onClick={data.pin ? removePin : savePin}>{data.pin ? 'Remove PIN' : 'Turn on PIN lock'}</Button>
        <p className="text-xs text-mute">The PIN locks the app screen. It does not encrypt your data. If you forget it, you can only erase everything.</p>
      </section>
      <section className="glass space-y-3">
        <h2 className="title">Your data</h2>
        <p className="text-xs text-mute">Stored only on this device. Exports are not encrypted, so keep them somewhere private.</p>
        <Button className="btn-soft w-full" disabled={busy} onClick={exportData}><Download size={18} /> {busy ? 'Please wait…' : 'Export my data'}</Button>
        {!demo && <label className="btn-soft w-full cursor-pointer">Restore from backup<input type="file" accept=".json,application/json" className="sr-only" onClick={() => { picker.open = true; }} onChange={restore} /></label>}
        <Button className="btn-soft w-full" onClick={() => { setDemo(!demo); toast(demo ? 'Back to your own data' : 'Showing demo data'); }}>{demo ? 'Exit demo data' : 'Preview with demo data'}</Button>
        <Confirm label="Delete all my data" className="btn-soft w-full" onConfirm={() => { setReminder(false, data.reminder.time); erase(); toast('All data deleted'); }} />
      </section>
    </div>
  );
}
