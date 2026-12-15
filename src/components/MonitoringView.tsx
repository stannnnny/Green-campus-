import React, { useMemo, useState } from 'react';
import { Activity, Calendar, Plus, Search, Upload, UserCheck } from 'lucide-react';
import type {
  ActivityType,
  HealthStatus,
  MonitoringLog,
  TreeRecord,
  UserAccount
} from '../types';
import { compressImageFile, getTodayStr } from '../utils/campusHelpers';
import { HealthBadge } from './CommonUI';

interface MonitoringViewProps {
  trees: TreeRecord[];
  setTrees: React.Dispatch<React.SetStateAction<TreeRecord[]>>;
  monitoringLogs: MonitoringLog[];
  setMonitoringLogs: React.Dispatch<React.SetStateAction<MonitoringLog[]>>;
  currentUser: UserAccount;
  showToast: (message: string, type?: 'success' | 'error') => void;
  addActivity: (type: ActivityType, title: string, detail: string) => void;
}

export const MonitoringView: React.FC<MonitoringViewProps> = ({
  trees,
  setTrees,
  monitoringLogs,
  setMonitoringLogs,
  currentUser,
  showToast,
  addActivity
}) => {
  const [selectedTreeId, setSelectedTreeId] = useState(trees[0]?.id || '');
  const [status, setStatus] = useState<HealthStatus>('Healthy');
  const [remarks, setRemarks] = useState('');
  const [photo, setPhoto] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const selectedTree = useMemo(
    () => trees.find((t) => t.id === selectedTreeId) || trees[0],
    [trees, selectedTreeId]
  );

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPhoto(compressed);
      showToast('Inspection photo compressed and attached.', 'success');
    } catch {
      showToast('Failed to process selected image.', 'error');
    }
  };

  const handleLogInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTree) {
      showToast('Please select a tree to inspect.', 'error');
      return;
    }
    if (!remarks.trim()) {
      showToast('Please enter field inspection observations.', 'error');
      return;
    }

    const today = getTodayStr();
    const newLog: MonitoringLog = {
      id: `MON-${Date.now().toString().slice(-5)}`,
      treeId: selectedTree.id,
      treeName: selectedTree.name,
      date: today,
      status,
      remarks: remarks.trim(),
      updatedBy: currentUser.name,
      role: currentUser.role,
      photo: photo || selectedTree.photo
    };

    setMonitoringLogs((prev) => [newLog, ...prev]);
    setTrees((prev) =>
      prev.map((t) => (t.id === selectedTree.id ? { ...t, healthStatus: status } : t))
    );

    const activityType: ActivityType =
      status === 'Critical' || status === 'Attention Required' ? 'alert' : 'monitor';
    addActivity(
      activityType,
      `Health Inspection: ${selectedTree.name}`,
      `${selectedTree.id} updated to ${status} by ${currentUser.name}`
    );

    setRemarks('');
    setPhoto('');
    showToast(`Inspection logged and ${selectedTree.id} status set to ${status}.`, 'success');
  };

  const filteredLogs = useMemo(() => {
    return monitoringLogs.filter((log) => {
      const q = searchFilter.toLowerCase();
      const matchesSearch =
        log.treeId.toLowerCase().includes(q) ||
        log.treeName.toLowerCase().includes(q) ||
        log.remarks.toLowerCase().includes(q) ||
        log.updatedBy.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [monitoringLogs, searchFilter, statusFilter]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm h-fit">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Log Field Inspection</h3>
            <p className="text-xs text-slate-500">Updates tree health status & history immediately</p>
          </div>
        </div>

        <form onSubmit={handleLogInspection} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Tree</label>
            <select
              value={selectedTree?.id || ''}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedTreeId(nextId);
                const found = trees.find((t) => t.id === nextId);
                if (found) setStatus(found.healthStatus);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800"
            >
              {trees.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} — {t.name} ({t.location})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Assessed Health Status</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Healthy', 'Needs Water', 'Attention Required', 'Critical'] as HealthStatus[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition text-left ${
                      status === st
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Field Observations & Action Taken *
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Note foliage condition, soil moisture, pest checks, or mulch/fertilizer added..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Attach Field Photo (Optional, Auto-Compressed)
            </label>
            <label className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/60 hover:bg-emerald-100/70 text-emerald-800 text-xs font-bold cursor-pointer transition">
              <Upload className="w-4 h-4" />
              {photo ? 'Replace Attached Photo' : 'Upload Field Photo'}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            {photo && (
              <div className="mt-2 h-24 rounded-2xl overflow-hidden border border-emerald-100">
                <img src={photo} alt="Field inspection preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            Save Monitoring Log
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-emerald-100 shadow-sm flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search logs by Tree ID, species, or observer..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-emerald-500 outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Healthy">Healthy</option>
            <option value="Needs Water">Needs Water</option>
            <option value="Attention Required">Attention Required</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm flex flex-col sm:flex-row gap-4"
            >
              <img
                src={log.photo}
                alt={log.treeName}
                referrerPolicy="no-referrer"
                className="w-full sm:w-28 h-28 rounded-2xl object-cover border border-emerald-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-900 text-white font-mono text-xs font-bold">
                      {log.treeId}
                    </span>
                    <h4 className="text-base font-extrabold text-slate-900">{log.treeName}</h4>
                  </div>
                  <HealthBadge status={log.status} />
                </div>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{log.remarks}</p>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    {log.date}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    {log.updatedBy} ({log.role})
                  </span>
                </div>
              </div>
            </div>
          ))}

          {filteredLogs.length === 0 && (
            <div className="bg-white rounded-3xl p-10 text-center border border-emerald-100">
              <Activity className="w-10 h-10 text-emerald-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No monitoring logs match your filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
