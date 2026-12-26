import { useEffect, useRef, useState } from 'react';
import { CloudRain, Waves, Wind } from 'lucide-react';
import { useStore } from '../lib/store';
import { Header } from '../components/ui';
import type { Go } from '../nav';

const SOUNDS = [
  { id: 'deep', name: 'Deep noise', icon: Wind, filter: 500, swell: 0 },
  { id: 'rain', name: 'Soft rain', icon: CloudRain, filter: 4000, swell: 0 },
  { id: 'ocean', name: 'Ocean swell', icon: Waves, filter: 900, swell: 0.12 },
];

/** Generates the sound on the phone, so no audio files or internet are needed. */
function start(filter: number, swell: number) {
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < samples.length; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.02; samples[i] = last * 2.5 + (Math.random() * 2 - 1) * (filter > 2000 ? 0.12 : 0); }
  const source = ctx.createBufferSource(), low = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = buffer; source.loop = true; low.type = 'lowpass'; low.frequency.value = filter; gain.gain.value = 0.35;
  source.connect(low).connect(gain).connect(ctx.destination);
  if (swell) {
    const wave = ctx.createOscillator(), depth = ctx.createGain();
    wave.frequency.value = swell; depth.gain.value = 0.25; wave.connect(depth).connect(gain.gain); wave.start();
  }
  source.start();
  ctx.resume();
  return () => { ctx.close(); };
}

export default function Sounds({ go }: { go: Go }) {
  const { toast } = useStore();
  const [playing, setPlaying] = useState('');
  const stop = useRef<(() => void) | null>(null);
  const halt = () => { stop.current?.(); stop.current = null; };
  useEffect(() => halt, []);

  return (
    <div className="space-y-3">
      <Header title="Calm sounds" subtitle="Plays while this screen is open." back={() => go('home')} />
      {SOUNDS.map(s => (
        <button key={s.id} aria-pressed={playing === s.id} className={`glass flex w-full items-center gap-4 text-left active:scale-[.98] ${playing === s.id ? '!border-violet-500 !bg-violet-500/20' : ''}`}
          onClick={() => {
            halt();
            if (playing === s.id) return setPlaying('');
            try { stop.current = start(s.filter, s.swell); setPlaying(s.id); } catch { setPlaying(''); toast('Sound is not available on this device.'); }
          }}>
          <s.icon className={`text-accent ${playing === s.id ? 'animate-pulse' : ''}`} size={30} />
          <span className="title flex-1">{s.name}</span>
          <span className="text-sm text-mute">{playing === s.id ? 'Stop' : 'Play'}</span>
        </button>
      ))}
    </div>
  );
}
