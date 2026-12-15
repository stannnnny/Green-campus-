import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Droplets,
  MapPin
} from 'lucide-react';
import type { ActivityType, TreeRecord, UserAccount } from '../types';
import {
  addDaysToDate,
  diffDaysBetween,
  getTodayStr
} from '../utils/campusHelpers';
import { HealthBadge } from './CommonUI';

interface WateringManagementViewProps {
  trees: TreeRecord[];
  setTrees: React.Dispatch<React.SetStateAction<TreeRecord[]>>;
  currentUser: UserAccount;
  showToast: (message: string, type?: 'success' | 'error') => void;
  addActivity: (type: ActivityType, title: string, detail: string) => void;
}

export const WateringManagementView: React.FC<WateringManagementViewProps> = ({
  trees,
  setTrees,
  currentUser,
  showToast,
  addActivity
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'due' | 'upcoming'>('all');
  const today = getTodayStr();
  const canAdjustFrequency = currentUser.role === 'Admin' || currentUser.role === 'Faculty';

  const enrichedTrees = useMemo(() => {
    return trees
      .map((tree) => {
        const nextDue = addDaysToDate(tree.lastWatered, tree.waterFrequencyDays);
        const daysUntilDue = diffDaysBetween(today, nextDue);
        const isUrgent =
          daysUntilDue <= 0 ||
          tree.healthStatus === 'Needs Water' ||
          tree.healthStatus === 'Critical';
        return { tree, nextDue, daysUntilDue, isUrgent };
      })
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  }, [trees, today]);

  const filteredList = useMemo(() => {
    if (filterMode === 'due') return enrichedTrees.filter((item) => item.isUrgent);
    if (filterMode === 'upcoming') return enrichedTrees.filter((item) => !item.isUrgent);
    return enrichedTrees;
  }, [enrichedTrees, filterMode]);

  const dueCount = enrichedTrees.filter((i) => i.isUrgent).length;

  const handleMarkWatered = (tree: TreeRecord) => {
    setTrees((prev) =>
      prev.map((t) =>
        t.id === tree.id
          ? {
              ...t,
              lastWatered: today,
              healthStatus: t.healthStatus === 'Needs Water' ? 'Healthy' : t.healthStatus
            }
          : t
      )
    );
    addActivity(
      'water',
      `Watering Completed for ${tree.name}`,
      `${tree.id} irrigated at ${tree.location}`
    );
    showToast(`Marked ${tree.name} (${tree.id}) as watered today (${today})!`, 'success');
  };

  const handleFrequencyChange = (treeId: string, delta: number) => {
    setTrees((prev) =>
      prev.map((t) =>
        t.id === treeId
          ? { ...t, waterFrequencyDays: Math.min(14, Math.max(1, t.waterFrequencyDays + delta)) }
          : t
      )
    );
    showToast(`Updated watering interval for ${treeId}.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Campus Irrigation Schedule</h3>
            <p className="text-xs text-slate-500">
              Today: <strong className="tabular-nums">{today}</strong> ·{' '}
              <span className="text-amber-700 font-bold tabular-nums">{dueCount} due or urgent</span>
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl bg-emerald-50 p-1 border border-emerald-200 self-start sm:self-auto">
          {[
            { id: 'all' as const, label: `All (${enrichedTrees.length})` },
            { id: 'due' as const, label: `Due / Urgent (${dueCount})` },
            { id: 'upcoming' as const, label: `Scheduled (${enrichedTrees.length - dueCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 ${
                filterMode === tab.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredList.map(({ tree, nextDue, daysUntilDue, isUrgent }) => (
          <div
            key={tree.id}
            className={`bg-white rounded-3xl p-5 border shadow-sm flex flex-col justify-between gap-4 ${
              isUrgent ? 'border-amber-300 bg-amber-50/20' : 'border-emerald-100'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-900 text-white font-mono text-xs font-bold">
                    {tree.id}
                  </span>
                  <HealthBadge status={tree.healthStatus} />
                </div>
                <h4 className="text-lg font-extrabold text-slate-900 mt-1.5">{tree.name}</h4>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {tree.location}
                </p>
              </div>

              <div
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold tabular-nums shrink-0 flex items-center gap-1 ${
                  daysUntilDue < 0
                    ? 'bg-rose-100 text-rose-800'
                    : daysUntilDue === 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {isUrgent ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                {daysUntilDue < 0
                  ? `${Math.abs(daysUntilDue)}d overdue`
                  : daysUntilDue === 0
                  ? 'Due today'
                  : `In ${daysUntilDue}d`}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Last Watered</span>
                <strong className="text-slate-800 tabular-nums">{tree.lastWatered}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Next Due</span>
                <strong className="text-slate-800 tabular-nums">{nextDue}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Interval</span>
                <div className="flex items-center gap-1.5">
                  <strong className="text-slate-800 tabular-nums">Every {tree.waterFrequencyDays}d</strong>
                  {canAdjustFrequency && (
                    <span className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleFrequencyChange(tree.id, -1)}
                        className="w-5 h-5 rounded bg-white border border-slate-200 text-slate-700 font-bold leading-none hover:bg-emerald-50"
                        aria-label="Decrease interval"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFrequencyChange(tree.id, 1)}
                        className="w-5 h-5 rounded bg-white border border-slate-200 text-slate-700 font-bold leading-none hover:bg-emerald-50"
                        aria-label="Increase interval"
                      >
                        +
                      </button>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {tree.adoptedBy ? `Guardian: ${tree.adoptedBy}` : 'Campus Care Team'}
              </span>

              <button
                type="button"
                onClick={() => handleMarkWatered(tree)}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition whitespace-nowrap shrink-0 ${
                  isUrgent
                    ? 'bg-sky-600 hover:bg-sky-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                <Droplets className="w-3.5 h-3.5" />
                Mark Watered Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredList.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-emerald-100">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h4 className="text-lg font-bold text-slate-800">No Watering Tasks Pending</h4>
          <p className="text-sm text-slate-500 mt-1">
            All campus trees in this filter are irrigated on schedule.
          </p>
        </div>
      )}
    </div>
  );
};
