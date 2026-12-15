import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Droplets,
  HeartHandshake,
  MapPin,
  QrCode,
  Sparkles,
  Trees
} from 'lucide-react';
import type {
  ActivityEntry,
  CampusStats,
  NavTabId,
  TreeRecord,
  UserAccount
} from '../types';
import { HealthBadge, StatCard } from './CommonUI';

interface DashboardViewProps {
  stats: CampusStats;
  trees: TreeRecord[];
  activities: ActivityEntry[];
  currentUser: UserAccount;
  onNavigate: (tab: NavTabId) => void;
  onInspectTree: (tree: TreeRecord) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  trees,
  activities,
  currentUser,
  onNavigate,
  onInspectTree
}) => {
  const healthBreakdown = useMemo(() => {
    return {
      Healthy: trees.filter((t) => t.healthStatus === 'Healthy').length,
      'Needs Water': trees.filter((t) => t.healthStatus === 'Needs Water').length,
      'Attention Required': trees.filter((t) => t.healthStatus === 'Attention Required').length,
      Critical: trees.filter((t) => t.healthStatus === 'Critical').length
    };
  }, [trees]);

  const locationCounts = useMemo(() => {
    const map: Record<string, number> = {};
    trees.forEach((t) => {
      map[t.location] = (map[t.location] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [trees]);

  const flaggedTrees = useMemo(
    () => trees.filter((t) => t.healthStatus !== 'Healthy'),
    [trees]
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-emerald-100 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            {currentUser.badge} · {currentUser.role} Access
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
            Welcome, {currentUser.name}
          </h3>
          <p className="text-emerald-100/90 text-sm mt-1.5 max-w-2xl">
            Monitor real-time campus plantation health across MGI-COET Shegaon, coordinate student tree adoptions, and ensure zero missed watering cycles.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('qrcode')}
            className="px-4 py-3 rounded-xl bg-white text-emerald-950 font-bold text-sm shadow-md hover:bg-emerald-50 flex items-center gap-2 transition whitespace-nowrap shrink-0"
          >
            <QrCode className="w-4 h-4 text-emerald-700" />
            Scan / View QR
          </button>
          <button
            type="button"
            onClick={() => onNavigate(currentUser.role === 'Student' ? 'adoption' : 'trees')}
            className="px-4 py-3 rounded-xl bg-emerald-500 text-emerald-950 font-bold text-sm shadow-md hover:bg-emerald-400 flex items-center gap-2 transition whitespace-nowrap shrink-0"
          >
            {currentUser.role === 'Student' ? (
              <>
                <HeartHandshake className="w-4 h-4" />
                Adopt a Tree
              </>
            ) : (
              <>
                <Trees className="w-4 h-4" />
                Manage Trees
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Trees Registered"
          value={stats.total}
          subtitle={`Across ${locationCounts.length} MGI-COET zones`}
          icon={Trees}
          accent="emerald"
          onClick={() => onNavigate('trees')}
        />
        <StatCard
          title="Healthy Trees"
          value={stats.healthy}
          subtitle={`${stats.total ? Math.round((stats.healthy / stats.total) * 100) : 0}% thriving canopy`}
          icon={CheckCircle2}
          accent="teal"
          onClick={() => onNavigate('monitoring')}
        />
        <StatCard
          title="Trees Needing Care"
          value={stats.needsCare}
          subtitle={`${stats.pendingWatering} watering tasks due`}
          icon={AlertTriangle}
          accent="amber"
          onClick={() => onNavigate('watering')}
        />
        <StatCard
          title="Adopted Trees"
          value={stats.adopted}
          subtitle={`${stats.total - stats.adopted} available for students`}
          icon={HeartHandshake}
          accent="indigo"
          onClick={() => onNavigate('adoption')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">Tree Health Statistics</h4>
              <p className="text-xs text-slate-500">Live ecological condition breakdown</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold tabular-nums">
              {stats.survivalRate}% Survival Index
            </span>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Healthy', count: healthBreakdown.Healthy, color: 'bg-emerald-500', badge: 'text-emerald-700 bg-emerald-50' },
              { label: 'Needs Water', count: healthBreakdown['Needs Water'], color: 'bg-sky-500', badge: 'text-sky-700 bg-sky-50' },
              { label: 'Attention Required', count: healthBreakdown['Attention Required'], color: 'bg-amber-500', badge: 'text-amber-700 bg-amber-50' },
              { label: 'Critical', count: healthBreakdown.Critical, color: 'bg-rose-500', badge: 'text-rose-700 bg-rose-50' }
            ].map((item) => {
              const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="text-slate-700">{item.label}</span>
                    <span className={`px-2 py-0.5 rounded-md tabular-nums ${item.badge}`}>
                      {item.count} trees ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">Campus Zone Distribution</h4>
              <p className="text-xs text-slate-500">Plantation density across MGI-COET Shegaon</p>
            </div>
            <MapPin className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {locationCounts.map(([loc, count]) => {
              const pct = Math.max(12, Math.round((count / Math.max(1, stats.total)) * 100));
              return (
                <div key={loc} className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100/80">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1.5">
                    <span className="truncate pr-2">{loc}</span>
                    <span className="text-emerald-700 shrink-0 tabular-nums">
                      {count} {count === 1 ? 'Tree' : 'Trees'}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-emerald-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">Recent Campus Activities</h4>
              <p className="text-xs text-slate-500">Real-time log of plantation, watering & monitoring actions</p>
            </div>
            <Clock className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="space-y-3">
            {activities.slice(0, 5).map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50/80 hover:bg-emerald-50/50 border border-slate-100 transition"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    act.type === 'water'
                      ? 'bg-sky-100 text-sky-700'
                      : act.type === 'adopt'
                      ? 'bg-indigo-100 text-indigo-700'
                      : act.type === 'alert'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {act.type === 'water' ? (
                    <Droplets className="w-4 h-4" />
                  ) : act.type === 'adopt' ? (
                    <HeartHandshake className="w-4 h-4" />
                  ) : act.type === 'alert' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <Activity className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{act.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{act.detail}</p>
                  <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400 font-medium">
                    <span>By {act.user}</span>
                    <span aria-hidden="true">·</span>
                    <span>{act.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">Priority Care Queue</h4>
              <p className="text-xs text-slate-500">Trees flagged for watering or inspection</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold tabular-nums">
              {stats.needsCare} Flagged
            </span>
          </div>

          <div className="space-y-3">
            {flaggedTrees.map((tree) => (
              <button
                key={tree.id}
                type="button"
                onClick={() => onInspectTree(tree)}
                className="w-full text-left p-3.5 rounded-2xl border border-amber-200/80 bg-amber-50/40 hover:bg-amber-50 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-800">{tree.id}</span>
                    <HealthBadge status={tree.healthStatus} />
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-1 truncate">{tree.name}</p>
                  <p className="text-xs text-slate-500 truncate">{tree.location}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}

            {flaggedTrees.length === 0 && (
              <div className="p-8 text-center rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="text-sm font-bold text-emerald-950">All Campus Trees Healthy!</p>
                <p className="text-xs text-emerald-700 mt-1">Zero critical alerts at this moment.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
