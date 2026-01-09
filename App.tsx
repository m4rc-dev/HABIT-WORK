
import React, { useState } from 'react';
import { Plus, X, Check } from 'lucide-react';
import { Habit, ThemeColor, THEME_COLORS } from './types';
import { HabitTracker } from './components/HabitTracker';
import { AnalyticsTrend, AnalyticsStats } from './components/Analytics';

// Initial Mock Data
const INITIAL_HABITS: Habit[] = [
  { id: '1', title: 'Morning Meditation', category: 'Wellness', color: 'emerald', completedDates: {}, streak: 0 },
  { id: '2', title: 'Read 30 mins', category: 'Growth', color: 'blue', completedDates: {}, streak: 0 },
  { id: '3', title: 'No Sugar', category: 'Health', color: 'rose', completedDates: {}, streak: 0 },
];

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState('Health');
  const [newHabitColor, setNewHabitColor] = useState<ThemeColor>('emerald');

  // Toggle habit completion and calculate current streak
  const handleToggleHabit = (id: string, dateKey: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        const newCompleted = { ...h.completedDates, [dateKey]: !h.completedDates[dateKey] };
        
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const k = d.toISOString().split('T')[0];
            if (newCompleted[k]) streak++;
            else if (i === 0) continue;
            else break;
        }

        return { ...h, completedDates: newCompleted, streak };
      }
      return h;
    }));
  };

  const handleAddHabit = () => {
    if (!newHabitTitle.trim()) return;
    
    const newHabit: Habit = {
      id: Date.now().toString(),
      title: newHabitTitle,
      category: newHabitCategory,
      color: newHabitColor,
      completedDates: {},
      streak: 0
    };
    
    setHabits([...habits, newHabit]);
    setNewHabitTitle('');
    setNewHabitColor('emerald');
    setShowAddModal(false);
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const colorOptions: ThemeColor[] = Object.keys(THEME_COLORS) as ThemeColor[];

  return (
    <div className="min-h-screen bg-[#fafaf9] text-stone-900 font-sans pb-20">
      
      {/* Top Banner */}
      <div className="bg-stone-900 text-stone-200 text-xs py-2 px-4 text-center tracking-widest uppercase font-medium">
        <span>Start your journey today • </span>
        <span className="text-white font-bold ml-1">Build Better Habits</span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#fafaf9]/90 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="text-xl font-serif font-bold tracking-tight text-stone-900">
                HABIT<span className="text-emerald-600">WORK</span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-6">
        
        {/* Header Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 px-2 sm:px-0">
            <div>
                <h1 className="text-2xl font-serif font-bold text-stone-900">
                    Dashboard
                </h1>
                <p className="text-stone-500 text-xs mt-1">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>
            
            <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center gap-2 bg-stone-900 text-white px-5 py-2.5 rounded-lg shadow-lg hover:shadow-xl hover:bg-stone-800 transition-all transform hover:-translate-y-0.5 text-sm"
            >
                <Plus size={16} />
                <span>New Habit</span>
            </button>
        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-6 min-w-0">
                <HabitTracker habits={habits} onToggle={handleToggleHabit} onDelete={deleteHabit} />
                <AnalyticsTrend habits={habits} />
            </div>

            <div className="lg:col-span-1 min-w-0">
                <div className="lg:sticky lg:top-20">
                   <AnalyticsStats habits={habits} />
                </div>
            </div>
        </div>
      </main>

      {/* Add Habit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-5 border-b border-stone-100 flex justify-between items-center">
                    <h3 className="font-serif text-lg font-bold">Create New Habit</h3>
                    <button onClick={() => setShowAddModal(false)} className="text-stone-400 hover:text-stone-600">
                        <X size={18} />
                    </button>
                </div>
                <div className="p-5 space-y-5">
                    <div>
                        <label className="block text-xs font-bold uppercase text-stone-500 mb-1.5">Title</label>
                        <input 
                            autoFocus
                            type="text" 
                            className="w-full border border-stone-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm bg-white text-stone-900"
                            placeholder="e.g. Drink 2L Water"
                            value={newHabitTitle}
                            onChange={(e) => setNewHabitTitle(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-stone-500 mb-1.5">Category</label>
                         <select 
                            className="w-full border border-stone-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white text-sm text-stone-900"
                            value={newHabitCategory}
                            onChange={(e) => setNewHabitCategory(e.target.value)}
                         >
                            <option>Health</option>
                            <option>Productivity</option>
                            <option>Mindfulness</option>
                            <option>Finance</option>
                            <option>Relationships</option>
                         </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-stone-500 mb-2">Color Theme</label>
                        <div className="flex flex-wrap gap-2.5">
                            {colorOptions.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => setNewHabitColor(color)}
                                    className={`w-8 h-8 rounded-full transition-all duration-200 flex items-center justify-center ${THEME_COLORS[color]} ${newHabitColor === color ? 'ring-2 ring-offset-2 ring-stone-400 scale-110 shadow-md' : 'hover:scale-105 hover:opacity-90'}`}
                                >
                                    {newHabitColor === color && <Check size={14} className="text-white" strokeWidth={3} />}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="p-5 bg-stone-50 border-t border-stone-100 flex justify-end gap-3">
                    <button 
                        onClick={() => setShowAddModal(false)}
                        className="px-4 py-2 text-stone-600 font-medium hover:bg-stone-200 rounded-lg transition-colors text-sm"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleAddHabit}
                        disabled={!newHabitTitle}
                        className="px-5 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 text-sm"
                    >
                        Create Habit
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
