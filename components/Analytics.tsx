
import React, { useState } from 'react';
import { Habit } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, 
  PieChart, Pie, Legend, AreaChart, Area, CartesianGrid, Brush, Sector
} from 'recharts';

interface AnalyticsProps {
  habits: Habit[];
}

// Theme Colors Mapped to Hex for Recharts
const THEME_HEX_MAP: Record<string, string> = {
  emerald: '#10b981',
  rose: '#f43f5e',
  amber: '#f59e0b',
  blue: '#3b82f6',
  violet: '#8b5cf6',
  indigo: '#6366f1',
  cyan: '#06b6d4',
  teal: '#14b8a6',
  orange: '#f97316',
  pink: '#ec4899',
  slate: '#64748b',
  lime: '#84cc16',
};
const DEFAULT_CHART_COLORS = Object.values(THEME_HEX_MAP);

// Helper to get date range
const getActualRange = (days: number) => {
  const dates = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d);
  }
  return dates;
};

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const name = label || data.name || data.payload.name;
    const value = data.value;
    const color = data.payload.fill || data.color || data.fill || '#10b981';

    return (
      <div className="bg-white p-3 border border-stone-100 shadow-xl rounded-lg min-w-[120px] animate-in fade-in zoom-in duration-150">
        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">
          {name}
        </p>
        <div className="flex items-center gap-2">
          <span 
            className="w-2.5 h-2.5 rounded-full shadow-sm" 
            style={{ backgroundColor: color }}
          />
          <span className="text-lg font-bold text-stone-800">
            {value}
          </span>
          <span className="text-xs font-medium text-stone-400">
            {data.dataKey === 'value' ? 'count' : 'done'}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

// Active shape for Pie Chart interactivity
const renderActiveShape = (props: any) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 6) * cos;
  const sy = cy + (outerRadius + 6) * sin;
  const mx = cx + (outerRadius + 12) * cos;
  const my = cy + (outerRadius + 12) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 12;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 4}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 8}
        fill={fill}
      />
    </g>
  );
};

// Component 1: Weekly/Monthly Trend (Area Chart with Zoom)
export const AnalyticsTrend: React.FC<AnalyticsProps> = ({ habits }) => {
  const dates = getActualRange(30); // 30 days for better zooming context
  const trendData = dates.map(date => {
    const dateKey = date.toISOString().split('T')[0];
    const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    let count = 0;
    habits.forEach(h => {
        if(h.completedDates[dateKey]) count++;
    });
    return { name: displayDate, completions: count };
  });

  if (habits.length === 0) return null;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-stone-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-base font-serif font-bold text-stone-800">Activity Trend</h3>
          <p className="text-[10px] text-stone-400 uppercase tracking-wider">30-day overview • Drag slider to zoom</p>
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCompletions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
            <XAxis 
              dataKey="name" 
              tick={{fill: '#a8a29e', fontSize: 9}} 
              axisLine={false} 
              tickLine={false}
              padding={{ left: 10, right: 10 }}
            />
            <YAxis 
              tick={{fill: '#a8a29e', fontSize: 9}} 
              axisLine={false} 
              tickLine={false} 
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#10b981', strokeWidth: 1.5, strokeDasharray: '4 4' }} />
            <Area 
              type="monotone" 
              dataKey="completions" 
              stroke="#10b981" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorCompletions)" 
              activeDot={{ r: 5, strokeWidth: 0, fill: '#10b981' }}
            />
            <Brush 
              dataKey="name" 
              height={24} 
              stroke="#d6d3d1" 
              fill="#fafaf9"
              travellerWidth={10}
              startIndex={trendData.length - 14} // Start focused on last 14 days
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Component 2: Sidebar Stats (Bar + Pie with Navigation)
export const AnalyticsStats: React.FC<AnalyticsProps> = ({ habits }) => {
  const [activeIndex, setActiveIndex] = useState(-1);

  const completionData = habits.map(h => ({
    name: h.title,
    completions: Object.values(h.completedDates).filter(Boolean).length,
    color: THEME_HEX_MAP[h.color] || THEME_HEX_MAP['emerald']
  }));

  const categoryCount: Record<string, number> = {};
  habits.forEach(h => {
    categoryCount[h.category] = (categoryCount[h.category] || 0) + 1;
  });
  
  const pieData = Object.keys(categoryCount).map((cat, index) => ({
    name: cat,
    value: categoryCount[cat]
  }));

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  const onPieLeave = () => {
    setActiveIndex(-1);
  };

  if (habits.length === 0) {
    return (
      <div className="bg-white p-5 rounded-xl shadow-sm border border-stone-200 text-center">
        <p className="text-stone-400 text-xs">Add habits to see stats</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
      <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-stone-200">
        <h3 className="text-base font-serif font-bold text-stone-800 mb-1">Lifetime Performance</h3>
        <p className="text-[10px] text-stone-400 uppercase tracking-wider mb-4">Zoom habits if list is long</p>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={completionData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="name" 
                tick={{fill: '#78716c', fontSize: 10}} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                tick={{fill: '#a8a29e', fontSize: 9}} 
                axisLine={false} 
                tickLine={false} 
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{fill: '#f5f5f4', radius: 4}} />
              <Bar dataKey="completions" radius={[4, 4, 0, 0]} barSize={20}>
                {completionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
              {completionData.length > 5 && (
                <Brush 
                  dataKey="name" 
                  height={20} 
                  stroke="#d6d3d1" 
                  fill="#fafaf9" 
                  startIndex={0}
                  endIndex={4}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-stone-200">
        <h3 className="text-base font-serif font-bold text-stone-800 mb-4">Focus Areas</h3>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <Pie
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                data={pieData}
                innerRadius={35}
                outerRadius={55}
                paddingAngle={5}
                dataKey="value"
                onMouseEnter={onPieEnter}
                onMouseLeave={onPieLeave}
              >
                {pieData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length]} 
                    className="outline-none"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="middle" 
                align="right" 
                layout="vertical" 
                iconSize={8} 
                wrapperStyle={{fontSize: '11px', color: '#78716c', paddingLeft: '10px'}} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const Analytics: React.FC<AnalyticsProps> = ({ habits }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <AnalyticsTrend habits={habits} />
      <AnalyticsStats habits={habits} />
    </div>
  );
};
