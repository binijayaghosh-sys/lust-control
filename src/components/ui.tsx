import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../lib/store';
import { buzz } from '../lib/native';

export function Button({ onClick, className = 'btn-main', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { data } = useStore();
  return <button type={type} className={className} onClick={e => { buzz(data.haptics); onClick?.(e); }} {...rest} />;
}

export function Header({ title, subtitle, back }: { title: string; subtitle?: string; back?: () => void }) {
  return (
    <header className="mb-5 flex items-center gap-3">
      {back && <button aria-label="Back" onClick={back} className="btn-soft !min-h-[44px] !w-11 !px-0"><ArrowLeft size={20} /></button>}
      <div>
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-sm text-mute">{subtitle}</p>}
      </div>
    </header>
  );
}

export function Ring({ value, size = 210, children }: { value: number; size?: number; children: ReactNode }) {
  const [shown, setShown] = useState(0);
  useEffect(() => { const t = setTimeout(() => setShown(Math.min(1, Math.max(0, value))), 80); return () => clearTimeout(t); }, [value]);
  const r = 88, c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" className="-rotate-90" aria-hidden>
        <defs><linearGradient id="ring"><stop style={{ stopColor: 'rgb(var(--a6))' }} /><stop offset="1" style={{ stopColor: 'rgb(var(--b5))' }} /></linearGradient></defs>
        <circle cx="100" cy="100" r={r} fill="none" strokeWidth="14" className="stroke-line/60" />
        <circle cx="100" cy="100" r={r} fill="none" strokeWidth="14" stroke="url(#ring)" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown)} opacity={shown ? 1 : 0} style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function Chips({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button type="button" key={o} aria-pressed={value.includes(o)} className={`chip ${value.includes(o) ? 'chip-on' : ''}`}
          onClick={() => onChange(value.includes(o) ? value.filter(x => x !== o) : [...value, o])}>{o}</button>
      ))}
    </div>
  );
}

export const Empty = ({ icon, text }: { icon: ReactNode; text: string }) => (
  <div className="glass flex flex-col items-center gap-3 py-10 text-center text-mute">{icon}<p className="max-w-[260px] text-sm">{text}</p></div>
);

export const ErrorText = ({ text }: { text: string }) => text ? <p role="alert" className="text-sm font-semibold text-rose-500">{text}</p> : null;

/** A delete button that asks for a second tap. */
export function Confirm({ label, onConfirm, className = 'btn-soft', children }: { label: string; onConfirm: () => void; className?: string; children?: ReactNode }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 3000); return () => clearTimeout(t); }, [armed]);
  return (
    <Button className={`${className} ${armed ? '!border-rose-500 !text-rose-500' : ''}`} aria-label={label}
      onClick={() => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}>
      {armed ? 'Tap again' : children ?? label}
    </Button>
  );
}
