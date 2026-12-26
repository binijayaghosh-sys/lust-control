export type Theme = 'dark' | 'light';
export interface CheckIn { date: string; mood: number; urge: number; triggers: string[]; note: string }
export interface Habit { id: string; name: string; done: string[] }
export interface Entry { id: string; at: string; title: string; body: string; triggers: string[] }
export interface Slip { id: string; at: string; triggers: string[]; note: string; plan: string; streak: number }
export interface Urge { at: string; completed: boolean }
export interface Message { from: 'you' | 'coach'; text: string; at: string }
export type Accent = 'violet' | 'ocean' | 'forest' | 'sunset';
export interface Focus { at: string; minutes: number }
export interface Data {
  accent: Accent;
  lessons: string[];
  programDays: string[];
  focus: Focus[];
  focusRun: { end: number; minutes: number } | null;
  buddy: { name: string; phone: string };
  onboarded: boolean;
  name: string;
  reason: string;
  goalDays: number;
  theme: Theme;
  streakStart: string;
  bestStreak: number;
  checkIns: CheckIn[];
  habits: Habit[];
  journal: Entry[];
  slips: Slip[];
  urges: Urge[];
  challenges: Record<string, string[]>;
  chat: Message[];
  pin: { salt: string; hash: string } | null;
  hideText: boolean;
  haptics: boolean;
  reminder: { on: boolean; time: string };
}
