
export interface Habit {
  id: string;
  title: string;
  category: string;
  color: string;
  completedDates: Record<string, boolean>; // Key is YYYY-MM-DD
  streak: number;
}

export type ThemeColor = 
  | 'emerald' | 'rose' | 'amber' | 'blue' | 'violet' 
  | 'indigo' | 'cyan' | 'teal' | 'orange' | 'pink' 
  | 'slate' | 'lime';

export const THEME_COLORS: Record<ThemeColor, string> = {
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  indigo: 'bg-indigo-500',
  cyan: 'bg-cyan-500',
  teal: 'bg-teal-500',
  orange: 'bg-orange-500',
  pink: 'bg-pink-500',
  slate: 'bg-slate-500',
  lime: 'bg-lime-500',
};
