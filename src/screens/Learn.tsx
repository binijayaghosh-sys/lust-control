import { useState } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../lib/store';
import { LESSONS } from '../lib/library';
import { Header } from '../components/ui';
import type { Go } from '../nav';

export default function Learn({ go }: { go: Go }) {
  const { data, update } = useStore();
  const [open, setOpen] = useState('');
  return (
    <div className="space-y-3">
      <Header title="Library" subtitle={`${data.lessons.length} of ${LESSONS.length} read`} back={() => go('home')} />
      {LESSONS.map(l => (
        <button key={l.id} aria-expanded={open === l.id} className="glass block w-full text-left"
          onClick={() => { setOpen(open === l.id ? '' : l.id); if (!data.lessons.includes(l.id)) update(d => ({ lessons: [...d.lessons, l.id] })); }}>
          <span className="title flex justify-between">{l.title}{data.lessons.includes(l.id) && <Check size={18} className="text-emerald-500" />}</span>
          {open === l.id && <span className="enter mt-2 block text-sm leading-6">{l.body}</span>}
        </button>
      ))}
    </div>
  );
}
