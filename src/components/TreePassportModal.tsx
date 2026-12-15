import React from 'react';
import {
  Calendar,
  Download,
  Droplets,
  HeartHandshake,
  MapPin,
  X
} from 'lucide-react';
import type { MonitoringLog, TreeRecord } from '../types';
import { addDaysToDate } from '../utils/campusHelpers';
import { HealthBadge } from './CommonUI';
import { TreeQRCode } from './TreeQRCode';

interface TreePassportModalProps {
  tree: TreeRecord;
  monitoringLogs: MonitoringLog[];
  onClose: () => void;
}

export const TreePassportModal: React.FC<TreePassportModalProps> = ({
  tree,
  monitoringLogs,
  onClose
}) => {
  const nextWateringDate = addDaysToDate(tree.lastWatered, tree.waterFrequencyDays);

  const handleDownloadTag = () => {
    const svgEl = document.getElementById(`passport-qr-${tree.id}`);
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tree.id}-Digital-Passport-QR.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-emerald-100 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48 bg-emerald-950">
          <img
            src={tree.photo}
            alt={tree.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-black/50 hover:bg-black/75 text-white transition"
            aria-label="Close Digital Passport"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-white">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-500 text-emerald-950 font-mono text-xs font-extrabold mb-1.5">
                {tree.id}
              </span>
              <h3 className="text-2xl font-extrabold leading-tight">{tree.name}</h3>
              <p className="text-xs italic text-emerald-200">{tree.species}</p>
            </div>
            <HealthBadge status={tree.healthStatus} />
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center shrink-0">
              <TreeQRCode
                id={`passport-qr-${tree.id}`}
                value={`GCMS://MGI-COET/TREE/${tree.id}`}
                size={140}
              />
              <button
                type="button"
                onClick={handleDownloadTag}
                className="mt-2.5 w-full py-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition"
              >
                <Download className="w-3.5 h-3.5" />
                Save QR SVG
              </button>
            </div>

            <div className="flex-1 w-full space-y-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Location: <strong className="text-slate-900">{tree.location}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Planted Date: <strong className="text-slate-900 tabular-nums">{tree.plantingDate}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  Last Watered: <strong className="text-slate-900 tabular-nums">{tree.lastWatered}</strong> · Next Due:{' '}
                  <strong className="text-slate-900 tabular-nums">{nextWateringDate}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Guardian:{' '}
                  <strong className="text-slate-900">
                    {tree.adoptedBy ? `${tree.adoptedBy} (${tree.adopterDept})` : 'Open for Adoption'}
                  </strong>
                </span>
              </div>

              {tree.notes && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-slate-700 leading-relaxed">
                  {tree.notes}
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Recent Monitoring History ({monitoringLogs.length})
            </h4>
            {monitoringLogs.length > 0 ? (
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {monitoringLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                    <div className="flex items-center justify-between text-xs mb-1 gap-2">
                      <span className="font-bold text-slate-900">
                        <span className="tabular-nums">{log.date}</span> · {log.updatedBy}
                      </span>
                      <HealthBadge status={log.status} />
                    </div>
                    <p className="text-xs text-slate-700">{log.remarks}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                No field inspection logs recorded yet for this tree.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
