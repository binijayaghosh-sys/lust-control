import { useState } from 'react';
import { Bot, ChevronRight, HeartHandshake, Settings as Cog, ShieldCheck } from 'lucide-react';
import { useStore } from '../lib/store';
import { Button, ErrorText, Header } from '../components/ui';
import type { Go } from '../nav';

export default function Profile({ go }: { go: Go }) {
  const { data, update, toast } = useStore();
  const [name, setName] = useState(data.name);
  const [reason, setReason] = useState(data.reason);
  const [goal, setGoal] = useState(String(data.goalDays));
  const [buddy, setBuddy] = useState(data.buddy);
  const [error, setError] = useState('');

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(goal);
    if (!Number.isInteger(n) || n < 1 || n > 3650) return setError('Goal must be a whole number from 1 to 3650.');
    const phone = buddy.phone.replace(/[\s-]/g, '');
    if (phone && !/^\+?\d{5,15}$/.test(phone)) return setError('Enter a valid phone number for your buddy, or leave it empty.');
    update(() => ({ buddy: { name: buddy.name.trim(), phone }, name: name.trim(), reason: reason.trim(), goalDays: n }));
    setError(''); toast('Profile saved');
  };

  return (
    <div className="space-y-4">
      <Header title="Profile" subtitle="Your mind. Your control." />
      <form onSubmit={save} className="glass space-y-3">
        <label className="block text-sm font-bold">Name<input className="field mt-1" maxLength={30} value={name} onChange={e => setName(e.target.value)} /></label>
        <label className="block text-sm font-bold">My reason<textarea className="field mt-1" rows={3} maxLength={300} value={reason} onChange={e => setReason(e.target.value)} /></label>
        <label className="block text-sm font-bold">Streak goal (days)<input className="field mt-1" inputMode="numeric" value={goal} onChange={e => setGoal(e.target.value)} /></label>
        <label className="block text-sm font-bold">Support buddy's name<input className="field mt-1" maxLength={30} value={buddy.name} onChange={e => setBuddy({ ...buddy, name: e.target.value })} /></label>
        <label className="block text-sm font-bold">Buddy's phone<input className="field mt-1" type="tel" maxLength={20} value={buddy.phone} onChange={e => setBuddy({ ...buddy, phone: e.target.value })} /></label>
        <ErrorText text={error} />
        <Button type="submit" className="btn-main w-full">Save profile</Button>
      </form>
      <div className="glass">
        <p className="mb-2 text-sm">Goal progress: <b>{Math.min(100, Math.round((Math.max(0, (Date.now() - +new Date(data.streakStart)) / 86400000) / data.goalDays) * 100))}%</b> of {data.goalDays} days</p>
        {([['settings', 'Settings and privacy', Cog], ['coach', 'Accountability coach', Bot], ['recovery', 'Recovery mode', HeartHandshake]] as const).map(([to, label, Icon]) => (
          <button key={to} onClick={() => go(to)} className="flex min-h-[52px] w-full items-center gap-3 text-left font-semibold">
            <Icon size={20} className="text-accent" /><span className="flex-1">{label}</span><ChevronRight size={18} className="text-mute" />
          </button>
        ))}
      </div>
      <p className="flex gap-2 px-2 text-xs text-mute"><ShieldCheck size={16} className="shrink-0" /> A private self-improvement tool, not medical treatment. If this is hurting your daily life, a counsellor or doctor can help.</p>
    </div>
  );
}
