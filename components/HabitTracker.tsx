import React, { useState } from 'react';
import { Habit, ThemeColor, THEME_COLORS } from '../types';
import { Check, Flame, MoreHorizontal, Trash2 } from 'lucide-react';

interface HabitTrackerProps {
  habits: Habit[];
  onToggle: (habitId: string, date: string) => void;
  onDelete: (habitId: string) => void;
}

// Helper to get last 7 days including today
const getLast7Days = () => {
  const dates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d);
  }
  return dates;
};

const formatDateKey = (date: Date) => date.toISOString().split('T')[0];
const getDayName = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'short' });

export const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, onToggle, onDelete }) => {
  const dates = getLast7Days();
  const todayKey = formatDateKey(new Date());

  return (
    <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
      <div className="overflow-x-auto hide-scrollbar">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr>
              <th className="p-2 sm:p-3 bg-stone-50 border-b border-stone-200 w-[30%] sm:w-[35%] min-w-[140px] sm:min-w-[180px] sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                <span className="text-xs font-semibold tracking-wider text-stone-500 uppercase">Habit</span>
              </th>
              {dates.map((date) => {
                const isToday = formatDateKey(date) === todayKey;
                return (
                  <th key={date.toString()} className={`p-1 sm:p-2 text-center border-b border-stone-200 min-w-[40px] sm:min-w-[50px] ${isToday ? 'bg-sage-100' : 'bg-stone-50'}`}>
                    <div className="flex flex-col items-center">
                      <span className="text-[9px] sm:text-[10px] font-bold text-stone-400 uppercase">{getDayName(date)}</span>
                      <span className={`text-[10px] sm:text-xs font-semibold ${isToday ? 'text-sage-600' : 'text-stone-700'}`}>
                        {date.getDate()}
                      </span>
                    </div>
                  </th>
                );
              })}
              <th className="p-2 sm:p-3 bg-stone-50 border-b border-stone-200 text-center min-w-[50px] sm:min-w-[60px]">
                <span className="text-[10px] sm:text-xs font-semibold tracking-wider text-stone-500 uppercase">Streak</span>
              </th>
              <th className="p-2 sm:p-3 bg-stone-50 border-b border-stone-200 min-w-[30px] sm:min-w-[40px]"></th>
            </tr>
          </thead>
          <tbody>
            {habits.length === 0 ? (
              <tr>
                <td colSpan={dates.length + 3} className="p-6 text-center text-stone-400 italic text-sm">
                  No habits tracked yet. Add one above!
                </td>
              </tr>
            ) : (
              habits.map((habit) => (
                <tr key={habit.id} className="group hover:bg-stone-50 transition-colors">
                  <td className="p-2 sm:p-3 border-b border-stone-100 sticky left-0 bg-white group-hover:bg-stone-50 transition-colors z-10 border-r border-stone-100 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                    <div className="flex flex-col">
                      <span className="font-medium text-stone-800 text-xs sm:text-sm truncate max-w-[120px] sm:max-w-full">{habit.title}</span>
                      <span className="text-[9px] sm:text-[10px] text-stone-400 uppercase tracking-wide truncate">{habit.category}</span>
                    </div>
                  </td>
                  {dates.map((date) => {
                    const dateKey = formatDateKey(date);
                    const isCompleted = habit.completedDates[dateKey];
                    const colorClass = THEME_COLORS[habit.color as ThemeColor] || 'bg-emerald-500';
                    
                    return (
                      <td key={dateKey} className="p-1 sm:p-2 border-b border-stone-100 text-center relative">
                        <label className="cursor-pointer flex items-center justify-center w-full h-full">
                          <input
                            type="checkbox"
                            className="hidden"
                            checked={!!isCompleted}
                            onChange={() => onToggle(habit.id, dateKey)}
                          />
                          <div 
                            className={`w-5 h-5 sm:w-6 sm:h-6 rounded flex items-center justify-center transition-all duration-300 transform 
                              ${isCompleted 
                                ? `${colorClass} text-white shadow-sm scale-100` 
                                : 'bg-stone-100 text-stone-300 hover:bg-stone-200 scale-90'
                              }`}
                          >
                            <Check size={12} className="sm:w-[14px] sm:h-[14px]" strokeWidth={3} />
                          </div>
                        </label>
                      </td>
                    );
                  })}
                  <td className="p-2 sm:p-3 border-b border-stone-100 text-center">
                    <div className="flex items-center justify-center space-x-1 text-orange-500 font-bold text-xs sm:text-sm">
                      <Flame size={12} className="sm:w-[14px] sm:h-[14px]" fill="currentColor" />
                      <span>{habit.streak}</span>
                    </div>
                  </td>
                  <td className="p-2 sm:p-3 border-b border-stone-100 text-center">
                    <button 
                      onClick={() => onDelete(habit.id)}
                      className="text-stone-300 hover:text-red-400 transition-colors"
                      title="Delete Habit"
                    >
                      <Trash2 size={12} className="sm:w-[14px] sm:h-[14px]" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};