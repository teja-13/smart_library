import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  color?: 'violet' | 'emerald' | 'amber' | 'rose' | 'blue';
  subtitle?: string;
}

const colorMap = {
  violet: { icon: 'text-ink-400', bg: 'bg-ink-500/10', border: 'border-ink-500/20' },
  emerald: { icon: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  amber: { icon: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  rose: { icon: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
  blue: { icon: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
};

export const StatCard = ({ label, value, icon: Icon, trend, color = 'violet', subtitle }: StatCardProps) => {
  const c = colorMap[color];
  return (
    <div className="stat-card animate-slide-up">
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl ${c.bg} border ${c.border}`}>
          <Icon size={18} className={c.icon} />
        </div>
        {trend && (
          <span className={`text-xs font-medium px-2 py-1 rounded-lg ${trend.value >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
            {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      <div>
        <div className="text-2xl font-bold text-[#f0f2f8] font-display">{value}</div>
        <div className="text-xs text-[#8b92a8] font-medium mt-0.5">{label}</div>
        {subtitle && <div className="text-xs text-[#4a5168] mt-1">{subtitle}</div>}
      </div>
    </div>
  );
};
