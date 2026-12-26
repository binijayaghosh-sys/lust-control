import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Data } from './types';
import { daysBetween } from './date';
import { demoData } from './demo';
import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { isNative } from './native';

const KEY = 'lust-control:v1';

export const fresh = (): Data => ({
  onboarded: false, name: '', reason: '', goalDays: 30, theme: 'dark',
  streakStart: new Date().toISOString(), bestStreak: 0,
  checkIns: [], habits: [], journal: [], slips: [], urges: [], challenges: {}, chat: [],
  accent: 'violet', lessons: [], programDays: [], focus: [], focusRun: null, buddy: { name: '', phone: '' },
  pin: null, hideText: false, haptics: true, reminder: { on: false, time: '21:00' },
});

function load(): { data: Data; error: string } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { data: fresh(), error: '' };
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || !Array.isArray(saved.journal)) throw new Error('bad data');
    return { data: { ...fresh(), ...saved }, error: '' };
  } catch {
    // Keep a copy of unreadable data rather than silently overwriting it.
    try { localStorage.setItem(KEY + ':backup', localStorage.getItem(KEY) ?? ''); } catch { /* storage blocked */ }
    return { data: fresh(), error: 'Saved data could not be read. A backup copy was kept and the app started fresh.' };
  }
}

export const streakOf = (d: Data) => daysBetween(new Date(d.streakStart), new Date());
export const bestOf = (d: Data) => Math.max(d.bestStreak, streakOf(d));

interface Store {
  data: Data;
  demo: boolean;
  update: (change: (d: Data) => Partial<Data>) => void;
  setDemo: (on: boolean) => void;
  erase: () => void;
  toast: (message: string) => void;
  message: string;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(load);
  const [real, setReal] = useState(initial.data);
  const [sample, setSample] = useState<Data | null>(null); // demo data lives in memory only
  const [message, setMessage] = useState(initial.error);
  const data = sample ?? real;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(real)); }
    catch { setMessage('Could not save. Your phone storage may be full.'); }
  }, [real]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', data.theme === 'dark');
    document.documentElement.dataset.accent = data.accent;
    if (isNative) SystemBars.setStyle({ style: data.theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
  }, [data.theme, data.accent]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 3200);
    return () => clearTimeout(t);
  }, [message]);

  const value: Store = {
    data, message,
    demo: sample !== null,
    update: change => sample ? setSample(d => ({ ...d!, ...change(d!) })) : setReal(d => ({ ...d, ...change(d) })),
    setDemo: on => setSample(on ? demoData(real) : null),
    erase: () => { setSample(null); localStorage.removeItem(KEY + ':backup'); setReal(fresh()); },
    toast: setMessage,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
