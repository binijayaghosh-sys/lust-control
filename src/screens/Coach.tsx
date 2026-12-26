import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { streakOf, useStore } from '../lib/store';
import { reply } from '../lib/coach';
import { Button, Header } from '../components/ui';
import type { Go } from '../nav';

export default function Coach({ go }: { go: Go }) {
  const { data, update } = useStore();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [data.chat.length, typing]);

  const send = (value: string) => {
    const clean = value.trim();
    if (!clean || typing) return;
    update(d => ({ chat: [...d.chat, { from: 'you' as const, text: clean, at: new Date().toISOString() }].slice(-100) }));
    setText(''); setTyping(true);
    setTimeout(() => {
      update(d => ({ chat: [...d.chat, { from: 'coach' as const, text: reply(clean, streakOf(d), d.reason), at: new Date().toISOString() }] }));
      setTyping(false);
    }, 600);
  };

  return (
    <div className="space-y-3">
      <Header title="Coach" subtitle="Supportive, no judgement." back={() => go('home')} />
      <p className="rounded-2xl border border-amber-400/50 bg-amber-400/10 p-3 text-sm"><b>Simulated coach.</b> Not connected to any AI. Replies are pre-written and nothing leaves your phone. It is not a therapist.</p>
      {!data.chat.length && (
        <div className="flex flex-wrap gap-2">
          {['I feel an urge', 'I am stressed', 'I slipped today', 'I am bored'].map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
        </div>
      )}
      {data.chat.map((m, i) => (
        <p key={i} className={`enter w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-3xl px-4 py-3 ${m.from === 'you' ? 'ml-auto bg-violet-600 text-white' : 'glass'}`}>{m.text}</p>
      ))}
      {typing && <p className="text-sm text-mute">Coach is typing…</p>}
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); send(text); }}>
        <input className="field" maxLength={500} placeholder="Type how you feel" value={text} onChange={e => setText(e.target.value)} />
        <Button type="submit" aria-label="Send" disabled={!text.trim() || typing}><Send size={20} /></Button>
      </form>
      {data.chat.length > 0 && <button className="w-full py-2 text-sm text-mute underline" onClick={() => update(() => ({ chat: [] }))}>Clear chat</button>}
      <div ref={end} />
    </div>
  );
}
