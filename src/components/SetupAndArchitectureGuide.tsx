import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Database,
  ShieldCheck,
  Smartphone
} from 'lucide-react';

interface SetupAndArchitectureGuideProps {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const FIRESTORE_SCHEMA = `// Firestore Collections Schema (Production Deployment)
trees/{treeId}: {
  id: "GCMS-2026-001",
  name: "Indian Banyan (Vad)",
  species: "Ficus benghalensis",
  location: "Main Academic Block Front Lawn",
  plantingDate: "2025-07-15",
  healthStatus: "Healthy",
  waterFrequencyDays: 4,
  lastWatered: "2026-12-03",
  adoptedBy: "Aarav Patil (TE-IT)"
}

monitoringLogs/{logId}: {
  treeId: "GCMS-2026-001",
  date: "2026-12-03",
  status: "Healthy",
  remarks: "Strong canopy expansion",
  updatedByUid: "uid_123"
}`;

const CAPACITOR_COMMANDS = `# Build Web Bundle & Wrap as Android APK with Capacitor
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Green Campus GCMS" "edu.mgicoet.gcms" --web-dir=dist
npx cap add android
npx cap sync android
npx cap open android`;

export const SetupAndArchitectureGuide: React.FC<SetupAndArchitectureGuideProps> = ({
  showToast
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast('Copied snippet to clipboard!', 'success');
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast('Clipboard permission unavailable in this context.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              System Architecture, Firebase & Android Packaging Guide
            </h3>
            <p className="text-xs text-slate-500">
              Reference guide for MGI-COET IT Department deployment & mobile packaging
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
            <ShieldCheck className="w-5 h-5 text-emerald-700 mb-2" />
            <h4 className="text-sm font-extrabold text-slate-900">ISO/IEC 18004 Pure-JS QR</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Version 3-L & 4-L encoder with GF(256) Reed–Solomon ECC and live browser{' '}
              <code className="font-mono text-emerald-800">BarcodeDetector</code> scanning.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100">
            <Database className="w-5 h-5 text-sky-700 mb-2" />
            <h4 className="text-sm font-extrabold text-slate-900">Offline-First Persistence</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Canvas image resizing (<code className="font-mono text-sky-800">max 640px</code>)
              with LocalStorage persistence; ready to swap to Cloud Firestore.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
            <Smartphone className="w-5 h-5 text-indigo-700 mb-2" />
            <h4 className="text-sm font-extrabold text-slate-900">Android Capacitor Ready</h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Responsive bottom navigation and <code className="font-mono text-indigo-800">getUserMedia</code>{' '}
              camera workflow compatible with Android WebView.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-extrabold text-slate-900">
              1. Cloud Firestore Data Model
            </h4>
            <button
              type="button"
              onClick={() => handleCopy('firestore', FIRESTORE_SCHEMA)}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 transition"
            >
              {copiedKey === 'firestore' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'firestore' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-100 text-xs font-mono overflow-x-auto leading-relaxed">
            {FIRESTORE_SCHEMA}
          </pre>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-extrabold text-slate-900">
              2. Capacitor Android Build Commands
            </h4>
            <button
              type="button"
              onClick={() => handleCopy('capacitor', CAPACITOR_COMMANDS)}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 transition"
            >
              {copiedKey === 'capacitor' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'capacitor' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 rounded-2xl bg-slate-900 text-sky-100 text-xs font-mono overflow-x-auto leading-relaxed">
            {CAPACITOR_COMMANDS}
          </pre>
          <p className="text-xs text-slate-500 mt-3 leading-relaxed">
            Note: Add <code className="font-mono text-slate-700">android.permission.CAMERA</code> in{' '}
            <code className="font-mono text-slate-700">AndroidManifest.xml</code> for QR scanning inside native Android builds.
          </p>
        </div>
      </div>
    </div>
  );
};
