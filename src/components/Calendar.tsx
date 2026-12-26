import { dayKey } from '../lib/date';

export default function Calendar({ offset = 0, marked, slips = [], onPick }: { offset?: number; marked: string[]; slips?: string[]; onPick?: (key: string) => void }) {
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const today = dayKey();
  return (
    <div>
      <p className="mb-2 text-center text-sm font-bold">{first.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="text-mute">{d}</span>)}
        {Array.from({ length: first.getDay() }, (_, i) => <span key={'b' + i} />)}
        {Array.from({ length: count }, (_, i) => {
          const key = dayKey(new Date(first.getFullYear(), first.getMonth(), i + 1));
          const style = slips.includes(key) ? 'bg-amber-500 text-black' : marked.includes(key) ? 'bg-violet-600 text-white' : key === today ? 'border border-accent' : '';
          return onPick
            ? <button key={key} aria-label={key} aria-pressed={marked.includes(key)} disabled={key > today} onClick={() => onPick(key)} className={`aspect-square rounded-xl font-semibold disabled:opacity-30 ${style}`}>{i + 1}</button>
            : <span key={key} className={`grid aspect-square place-items-center rounded-xl ${key > today ? 'opacity-30' : ''} ${style}`}>{i + 1}</span>;
        })}
      </div>
    </div>
  );
}
