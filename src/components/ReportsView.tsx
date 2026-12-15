import React, { useMemo } from 'react';
import {
  Download,
  FileBarChart2,
  Printer,
  ShieldCheck
} from 'lucide-react';
import type {
  CampusStats,
  MonitoringLog,
  TreeRecord,
  UserAccount
} from '../types';
import { downloadCSV, getTodayStr } from '../utils/campusHelpers';
import { HealthBadge } from './CommonUI';

interface ReportsViewProps {
  trees: TreeRecord[];
  monitoringLogs: MonitoringLog[];
  stats: CampusStats;
  currentUser: UserAccount;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  trees,
  monitoringLogs,
  stats,
  currentUser,
  showToast
}) => {
  const reportDate = getTodayStr();

  const zoneSummary = useMemo(() => {
    const map: Record<
      string,
      { total: number; healthy: number; adopted: number; needsCare: number }
    > = {};
    trees.forEach((t) => {
      if (!map[t.location]) {
        map[t.location] = { total: 0, healthy: 0, adopted: 0, needsCare: 0 };
      }
      map[t.location].total += 1;
      if (t.healthStatus === 'Healthy') map[t.location].healthy += 1;
      else map[t.location].needsCare += 1;
      if (t.adoptedBy) map[t.location].adopted += 1;
    });
    return Object.entries(map).sort((a, b) => b[1].total - a[1].total);
  }, [trees]);

  const handleExportInventoryCSV = () => {
    const headers = [
      'Tree ID',
      'Common Name',
      'Scientific Species',
      'Campus Location',
      'Planting Date',
      'Health Status',
      'Last Watered',
      'Watering Interval (Days)',
      'Adopted By',
      'Department'
    ];
    const rows = trees.map((t) => [
      t.id,
      t.name,
      t.species,
      t.location,
      t.plantingDate,
      t.healthStatus,
      t.lastWatered,
      t.waterFrequencyDays,
      t.adoptedBy || 'Unassigned',
      t.adopterDept || '-'
    ]);
    downloadCSV(`MGI-COET-Green-Campus-Inventory-${reportDate}.csv`, headers, rows);
    showToast('Exported Campus Tree Inventory CSV!', 'success');
  };

  const handleExportLogsCSV = () => {
    const headers = [
      'Log ID',
      'Tree ID',
      'Tree Name',
      'Inspection Date',
      'Assessed Status',
      'Observer',
      'Role',
      'Remarks'
    ];
    const rows = monitoringLogs.map((m) => [
      m.id,
      m.treeId,
      m.treeName,
      m.date,
      m.status,
      m.updatedBy,
      m.role,
      m.remarks
    ]);
    downloadCSV(`MGI-COET-Monitoring-Logs-${reportDate}.csv`, headers, rows);
    showToast('Exported Inspection & Monitoring Logs CSV!', 'success');
  };

  const handlePrintAudit = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <FileBarChart2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              NAAC / Green Campus Ecological Audit
            </h3>
            <p className="text-xs text-slate-500">
              Authorized for {currentUser.role} ({currentUser.name}) · Generated {reportDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportInventoryCSV}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Export Trees CSV
          </button>
          <button
            type="button"
            onClick={handleExportLogsCSV}
            className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Export Logs CSV
          </button>
          <button
            type="button"
            onClick={handlePrintAudit}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-100 shadow-sm space-y-8 print:border-none print:shadow-none print:p-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              MGI-COET, Shegaon · Dept. of Information Technology
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
              Green Campus Plantation & Survival Report
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Prepared by {currentUser.name} ({currentUser.badge}) · Audit Date:{' '}
              <span className="tabular-nums font-semibold">{reportDate}</span>
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold self-start">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Verified Campus Audit
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
            <span className="text-xs font-bold text-slate-500">Registered Flora</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">{stats.total}</p>
          </div>
          <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-100">
            <span className="text-xs font-bold text-slate-500">Survival Index</span>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
              {stats.survivalRate}%
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
            <span className="text-xs font-bold text-slate-500">Student Adoptions</span>
            <p className="text-2xl font-extrabold text-indigo-800 mt-1 tabular-nums">
              {stats.adopted} / {stats.total}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
            <span className="text-xs font-bold text-slate-500">Field Inspections</span>
            <p className="text-2xl font-extrabold text-amber-800 mt-1 tabular-nums">
              {monitoringLogs.length}
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-extrabold text-slate-900 mb-3">
            Campus Zone Breakdown
          </h4>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <th className="py-3 px-4">Campus Zone</th>
                  <th className="py-3 px-4 text-right">Total Trees</th>
                  <th className="py-3 px-4 text-right">Healthy</th>
                  <th className="py-3 px-4 text-right">Needs Care</th>
                  <th className="py-3 px-4 text-right">Adopted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {zoneSummary.map(([zone, counts]) => (
                  <tr key={zone} className="hover:bg-emerald-50/30">
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{zone}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                      {counts.total}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 font-bold">
                      {counts.healthy}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-700 font-bold">
                      {counts.needsCare}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-indigo-700 font-bold">
                      {counts.adopted}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-extrabold text-slate-900 mb-3">
            Complete Tree Inventory Ledger ({trees.length})
          </h4>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <th className="py-3 px-3">Tree ID</th>
                  <th className="py-3 px-3">Common Name & Species</th>
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Last Watered</th>
                  <th className="py-3 px-3">Guardian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trees.map((t) => (
                  <tr key={t.id} className="hover:bg-emerald-50/30">
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-900 whitespace-nowrap">
                      {t.id}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-slate-900 block">{t.name}</span>
                      <span className="italic text-slate-500">{t.species}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{t.location}</td>
                    <td className="py-2.5 px-3">
                      <HealthBadge status={t.healthStatus} />
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">
                      {t.lastWatered}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {t.adoptedBy || <span className="text-slate-400 italic">Open</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
