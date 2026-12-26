import { useState } from 'react';
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { nice } from '../lib/date';
import { TRIGGERS } from '../lib/content';
import { Button, Chips, Confirm, Empty, ErrorText, Header } from '../components/ui';
import type { Entry } from '../lib/types';

export default function Journal() {
  const { data, update, toast } = useStore();
  const [draft, setDraft] = useState<Entry | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [shown, setShown] = useState<string[]>([]);
  const q = query.trim().toLowerCase();
  const list = [...data.journal].sort((a, b) => b.at.localeCompare(a.at))
    .filter(e => !q || [e.title, e.body, ...e.triggers].join(' ').toLowerCase().includes(q));

  const save = () => {
    if (!draft) return;
    if (!draft.title.trim() || !draft.body.trim()) return setError('Add both a title and some text.');
    const entry = { ...draft, title: draft.title.trim(), body: draft.body.trim() };
    update(d => ({ journal: [...d.journal.filter(e => e.id !== entry.id), entry] }));
    setDraft(null); setError(''); toast('Entry saved');
  };

  if (draft) return (
    <div className="space-y-4">
      <Header title="Journal entry" subtitle="Only stored on this device." back={() => { setDraft(null); setError(''); }} />
      <input className="field" maxLength={80} placeholder="Title" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} />
      <textarea className="field" rows={8} maxLength={5000} placeholder="What happened? What did you feel?" value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} />
      <Chips options={TRIGGERS} value={draft.triggers} onChange={triggers => setDraft({ ...draft, triggers })} />
      <ErrorText text={error} />
      <Button className="btn-main w-full" onClick={save}>Save entry</Button>
    </div>
  );

  return (
    <div className="space-y-4">
      <Header title="Journal" subtitle="Your private trigger diary." />
      <Button className="btn-main w-full" onClick={() => setDraft({ id: crypto.randomUUID(), at: new Date().toISOString(), title: '', body: '', triggers: [] })}><Plus size={20} /> New entry</Button>
      {data.journal.length > 0 && <input type="search" className="field" placeholder="Search entries or triggers" value={query} onChange={e => setQuery(e.target.value)} />}
      {!list.length && <Empty icon={<BookOpen size={34} />} text={data.journal.length ? 'Nothing matches your search.' : 'No entries yet. Writing down triggers makes them easier to see coming.'} />}
      {list.map(e => (
        <article key={e.id} className="glass enter">
          <p className="text-xs text-mute">{nice(e.at)}</p>
          <h2 className="title break-words">{e.title}</h2>
          {data.hideText && !shown.includes(e.id)
            ? <button className="my-2 text-sm font-semibold text-accent underline" onClick={() => setShown([...shown, e.id])}>Hidden. Tap to show.</button>
            : <p className="my-2 whitespace-pre-wrap break-words text-sm">{e.body}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {e.triggers.map(t => <span key={t} className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-accent">{t}</span>)}
            <span className="flex-1" />
            <Button className="btn-soft !px-3" aria-label="Edit entry" onClick={() => setDraft(e)}><Pencil size={16} /></Button>
            <Confirm label="Delete entry" className="btn-soft !px-3" onConfirm={() => update(d => ({ journal: d.journal.filter(x => x.id !== e.id) }))}><Trash2 size={16} /></Confirm>
          </div>
        </article>
      ))}
    </div>
  );
}
