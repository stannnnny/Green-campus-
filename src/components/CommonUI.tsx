import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  ShieldAlert,
  type LucideIcon
} from 'lucide-react';
import type { HealthStatus } from '../types';

interface HealthBadgeProps {
  status: HealthStatus;
}

export const HealthBadge: React.FC<HealthBadgeProps> = ({ status }) => {
  const styles: Record<
    HealthStatus,
    { bg: string; icon: LucideIcon }
  > = {
    Healthy: {
      bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      icon: CheckCircle2
    },
    'Needs Water': {
      bg: 'bg-sky-100 text-sky-800 border-sky-200',
      icon: Droplets
    },
    'Attention Required': {
      bg: 'bg-amber-100 text-amber-800 border-amber-200',
      icon: AlertTriangle
    },
    Critical: {
      bg: 'bg-rose-100 text-rose-800 border-rose-200',
      icon: ShieldAlert
    }
  };

  const config = styles[status] || styles.Healthy;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 ${config.bg}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {status}
    </span>
  );
};

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle: string;
  icon: LucideIcon;
  accent: 'emerald' | 'teal' | 'amber' | 'indigo';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  onClick
}) => {
  const accentMap: Record<StatCardProps['accent'], string> = {
    emerald: 'bg-emerald-100 text-emerald-700',
    teal: 'bg-teal-100 text-teal-700',
    amber: 'bg-amber-100 text-amber-700',
    indigo: 'bg-indigo-100 text-indigo-700'
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left w-full bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-slate-500">{title}</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1.5 tabular-nums tracking-tight">
            {value}
          </p>
        </div>
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${accentMap[accent]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-3 font-medium">{subtitle}</p>
    </button>
  );
};
