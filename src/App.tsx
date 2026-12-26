import { useEffect, useRef, useState } from 'react';
import { BarChart3, BookOpen, Home as HomeIcon, LifeBuoy, User } from 'lucide-react';
import { App as NativeApp } from '@capacitor/app';
import { useStore } from './lib/store';
import { buzz, isNative, picker } from './lib/native';
import type { Screen } from './nav';
import Home from './screens/Home';
import Urge from './screens/Urge';
import CheckIn from './screens/CheckIn';
import Habits from './screens/Habits';
import Journal from './screens/Journal';
import Challenges from './screens/Challenges';
import Progress from './screens/Progress';
import Coach from './screens/Coach';
import Recovery from './screens/Recovery';
import Profile from './screens/Profile';
import Settings from './screens/Settings';
import Onboarding from './screens/Onboarding';
import Lock from './screens/Lock';
import Program from './screens/Program';
import Learn from './screens/Learn';
import Focus from './screens/Focus';
import Sounds from './screens/Sounds';
import Rewards from './screens/Rewards';

const screens = { home: Home, urge: Urge, journal: Journal, progress: Progress, profile: Profile, checkin: CheckIn, habits: Habits, challenges: Challenges, coach: Coach, recovery: Recovery, settings: Settings, program: Program, learn: Learn, focus: Focus, sounds: Sounds, rewards: Rewards };
const tabs = [['home', 'Home', HomeIcon], ['urge', 'Urge Control', LifeBuoy], ['journal', 'Journal', BookOpen], ['progress', 'Progress', BarChart3], ['profile', 'Profile', User]] as const;

export default function App() {
  const { data, message, demo, setDemo } = useStore();
  const [screen, setScreen] = useState<Screen>('home');
  const [splash, setSplash] = useState(true);
  const [locked, setLocked] = useState(() => data.pin !== null);
  const [, setDay] = useState('');
  const current = useRef(screen);
  current.current = screen;
  const hasPin = useRef(false);
  hasPin.current = data.pin !== null;

  useEffect(() => { const t = setTimeout(() => setSplash(false), 1300); return () => clearTimeout(t); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);
  useEffect(() => { if (!data.onboarded) setScreen('home'); }, [data.onboarded]);

  useEffect(() => {
    // Lock when the app goes to the background, and refresh the date when it returns.
    const onChange = () => {
      if (document.hidden) { if (hasPin.current && !picker.open) setLocked(true); }
      else { picker.open = false; setDay(new Date().toDateString()); }
    };
    document.addEventListener('visibilitychange', onChange);
    const back = isNative ? NativeApp.addListener('backButton', () => {
      if (current.current === 'home') NativeApp.exitApp();
      else setScreen('home');
    }) : null;
    return () => { document.removeEventListener('visibilitychange', onChange); back?.then(h => h.remove()); };
  }, []);

  if (splash) return (
    <div className="fixed inset-0 grid place-items-center bg-[#0B0B14] text-center text-white">
      <div className="enter">
        <div className="mx-auto mb-6 h-24 w-24 animate-pulse rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-2xl shadow-violet-600/60" />
        <h1 className="font-display text-3xl font-bold tracking-wide">LUST CONTROL</h1>
        <p className="mt-2 text-xs font-bold tracking-[.3em] text-violet-300">YOUR MIND. YOUR CONTROL.</p>
      </div>
    </div>
  );

  const View = screens[screen];
  const gated = locked && data.pin !== null;
  const open = !gated && data.onboarded;
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,.25),transparent_55%)]" />
      <main className="mx-auto max-w-md px-4" style={{ paddingTop: 'calc(var(--safe-area-inset-top, env(safe-area-inset-top)) + 16px)', paddingBottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom)) + 100px)' }}>
        {demo && !gated && <div className="mb-3 flex items-center justify-between rounded-2xl bg-amber-400 px-4 py-2 text-sm font-bold text-black">DEMO DATA, not your progress<button className="underline" onClick={() => setDemo(false)}>Exit</button></div>}
        <div key={gated ? 'lock' : screen} className="enter">
          {gated ? <Lock onUnlock={() => setLocked(false)} /> : !data.onboarded ? <Onboarding /> : <View go={setScreen} />}
        </div>
      </main>
      {message && <div role="status" className="enter fixed inset-x-4 z-50 mx-auto max-w-sm rounded-2xl bg-violet-700 px-4 py-3 text-center text-sm font-semibold text-white shadow-2xl" style={{ bottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom)) + 92px)' }}>{message}</div>}
      {open && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-card/85 backdrop-blur-xl" style={{ paddingBottom: 'var(--safe-area-inset-bottom, env(safe-area-inset-bottom))' }}>
          <div className="mx-auto grid max-w-md grid-cols-5">
            {tabs.map(([id, label, Icon]) => (
              <button key={id} aria-current={screen === id ? 'page' : undefined} onClick={() => { buzz(data.haptics); setScreen(id); }}
                className={`flex min-h-[68px] flex-col items-center justify-center gap-1 text-[11px] font-bold transition active:scale-90 ${screen === id ? 'text-accent' : 'text-mute'}`}>
                <span className={`rounded-full px-3 py-1 ${screen === id ? 'bg-violet-500/20' : ''}`}><Icon size={21} /></span>{label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
