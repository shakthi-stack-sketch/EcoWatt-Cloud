import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendType = 'neutral', // 'up' | 'down' | 'neutral'
  trendLabel, 
  color = 'teal', // 'teal' | 'indigo' | 'amber' | 'rose' | 'slate'
  onClick
}) {
  
  const colors = {
    teal: {
      bg: 'bg-teal-50',
      iconBg: 'bg-teal-500/15',
      iconText: 'text-teal-600',
      border: 'border-l-4 border-teal-500'
    },
    indigo: {
      bg: 'bg-indigo-50',
      iconBg: 'bg-indigo-500/15',
      iconText: 'text-indigo-600',
      border: 'border-l-4 border-indigo-500'
    },
    amber: {
      bg: 'bg-amber-50',
      iconBg: 'bg-amber-500/15',
      iconText: 'text-amber-600',
      border: 'border-l-4 border-amber-500'
    },
    rose: {
      bg: 'bg-rose-50',
      iconBg: 'bg-rose-500/15',
      iconText: 'text-rose-600',
      border: 'border-l-4 border-rose-500'
    },
    slate: {
      bg: 'bg-slate-50',
      iconBg: 'bg-slate-500/15',
      iconText: 'text-slate-600',
      border: 'border-l-4 border-slate-500'
    }
  };

  const selectedColor = colors[color] || colors.teal;

  return (
    <div 
      onClick={onClick}
      className={`
        flex flex-col justify-between rounded-xl bg-white p-5 border border-slate-200 shadow-xs transition-all duration-300
        ${onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''}
        ${selectedColor.border}
      `}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {title}
          </span>
          <h3 className="mt-1 text-2xl font-extrabold text-slate-900 tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`rounded-xl p-2.5 ${selectedColor.iconBg} ${selectedColor.iconText}`}>
          <Icon size={20} />
        </div>
      </div>
      
      {/* Trend block */}
      {trend && (
        <div className="mt-4 flex items-center gap-1">
          {trendType === 'up' && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 px-1.5 py-0.5 text-xs font-semibold text-rose-600">
              <ArrowUpRight size={12} />
              {trend}
            </span>
          )}
          {trendType === 'down' && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-green-50 px-1.5 py-0.5 text-xs font-semibold text-green-600">
              <ArrowDownRight size={12} />
              {trend}
            </span>
          )}
          {trendType === 'neutral' && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-50 px-1.5 py-0.5 text-xs font-semibold text-slate-500">
              {trend}
            </span>
          )}
          <span className="text-xs text-slate-500 truncate">{trendLabel}</span>
        </div>
      )}
    </div>
  );
}
