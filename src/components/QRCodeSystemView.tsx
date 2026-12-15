import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Download,
  QrCode,
  ScanLine
} from 'lucide-react';
import type { MonitoringLog, TreeRecord } from '../types';
import { HealthBadge } from './CommonUI';
import { TreeQRCode } from './TreeQRCode';

interface BarcodeResult {
  rawValue?: string;
}

interface BarcodeDetectorInstance {
  detect: (source: ImageBitmapSource) => Promise<BarcodeResult[]>;
}

interface BarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): BarcodeDetectorInstance;
}

interface QRCodeSystemViewProps {
  trees: TreeRecord[];
  monitoringLogs: MonitoringLog[];
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export const QRCodeSystemView: React.FC<QRCodeSystemViewProps> = ({
  trees,
  monitoringLogs,
  showToast
}) => {
  const [selectedTreeId, setSelectedTreeId] = useState(trees[0]?.id || '');
  const [scanInput, setScanInput] = useState('');
  const [scannedTreeId, setScannedTreeId] = useState(trees[0]?.id || '');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const selectedTree = useMemo(
    () => trees.find((t) => t.id === selectedTreeId) || trees[0],
    [trees, selectedTreeId]
  );

  const scannedTree = useMemo(
    () => trees.find((t) => t.id === scannedTreeId) || trees[0] || null,
    [trees, scannedTreeId]
  );

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (!cameraActive || !streamRef.current) return;

    if (videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }

    let cancelled = false;
    let rafId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const win = window as Window & { BarcodeDetector?: BarcodeDetectorConstructor };
    const DetectorCtor = typeof window !== 'undefined' ? win.BarcodeDetector : undefined;

    if (DetectorCtor) {
      let detector: BarcodeDetectorInstance | null = null;
      try {
        detector = new DetectorCtor({ formats: ['qr_code'] });
      } catch {
        detector = null;
      }

      if (detector) {
        const scanFrame = async () => {
          if (cancelled || !videoRef.current || !detector) return;
          try {
            if (videoRef.current.readyState >= 2) {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes && barcodes.length > 0) {
                const raw = String(barcodes[0].rawValue || '').trim().toUpperCase();
                const extractedId = raw.includes('/') ? raw.split('/').pop() || raw : raw;
                const found = trees.find((t) => t.id.toUpperCase() === extractedId);
                if (found) {
                  setScannedTreeId(found.id);
                  setScanInput(found.id);
                  stopCameraStream();
                  setCameraStatus(`Decoded ${found.id} via live camera!`);
                  showToast(`QR Scanned: ${found.name} (${found.id})`, 'success');
                  return;
                }
              }
            }
          } catch {
            // Ignore transient frame decode errors
          }
          timerId = setTimeout(() => {
            if (!cancelled) rafId = requestAnimationFrame(scanFrame);
          }, 250);
        };
        rafId = requestAnimationFrame(scanFrame);
      }
    }

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [cameraActive, trees, showToast, stopCameraStream]);

  useEffect(() => {
    return () => stopCameraStream();
  }, [stopCameraStream]);

  const toggleCameraScanner = async () => {
    if (cameraActive) {
      stopCameraStream();
      setCameraStatus('');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('Camera API is unavailable in this browser context. Use Instant QR Lookup below.');
      showToast('Camera unavailable here. Use Instant Tree ID lookup below.', 'error');
      return;
    }

    try {
      setCameraStatus('Requesting device camera...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      setCameraActive(true);
      const supportsNativeDetector = 'BarcodeDetector' in window;
      setCameraStatus(
        supportsNativeDetector
          ? 'Live QR scanner active — point camera at any MGI-COET Tree QR Tag.'
          : 'Camera preview active (native BarcodeDetector unsupported in this browser — use Instant Lookup or Simulate Scan).'
      );
    } catch {
      stopCameraStream();
      setCameraStatus('Camera permission denied or unavailable — use Instant QR Lookup below.');
      showToast('Camera permission blocked. Use Instant Tree ID / QR Lookup below.', 'error');
    }
  };

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = scanInput.trim().toUpperCase();
    if (!cleaned) return;
    const extractedId = cleaned.includes('/') ? cleaned.split('/').pop() || cleaned : cleaned;
    const found = trees.find(
      (t) => t.id.toUpperCase() === extractedId || t.name.toUpperCase().includes(extractedId)
    );
    if (found) {
      setScannedTreeId(found.id);
      showToast(`QR Decoded: Opened Digital Passport for ${found.name} (${found.id})`, 'success');
    } else {
      showToast(`No tree found matching "${scanInput}". Try GCMS-2026-001.`, 'error');
    }
  };

  const downloadQRCodeSVG = (tree: TreeRecord) => {
    const svgEl = document.getElementById(`qr-svg-${tree.id}`);
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tree.id}-QR-Tag.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded printable QR tag for ${tree.id}!`, 'success');
  };

  const treeHistory = useMemo(() => {
    if (!scannedTree) return [];
    return monitoringLogs.filter((m) => m.treeId === scannedTree.id);
  }, [scannedTree, monitoringLogs]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Tree QR Tag Generator</h3>
              <p className="text-xs text-slate-500">ISO-standard scannable QR tags for campus trees</p>
            </div>
          </div>

          <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Registered Tree</label>
          <select
            value={selectedTree?.id || ''}
            onChange={(e) => setSelectedTreeId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 mb-5"
          >
            {trees.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} — {t.name} ({t.location})
              </option>
            ))}
          </select>

          {selectedTree && (
            <div className="p-6 rounded-3xl bg-gradient-to-b from-emerald-50 to-white border-2 border-dashed border-emerald-300 text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-900 text-white text-[10px] font-extrabold tracking-widest uppercase mb-3">
                MGI-COET SHEGAON · GREEN CAMPUS
              </span>

              <div className="flex justify-center my-2">
                <TreeQRCode
                  id={`qr-svg-${selectedTree.id}`}
                  value={`GCMS://MGI-COET/TREE/${selectedTree.id}`}
                  size={184}
                />
              </div>

              <p className="mt-3 font-mono text-base font-extrabold text-emerald-950">{selectedTree.id}</p>
              <p className="text-sm font-bold text-slate-800">{selectedTree.name}</p>
              <p className="text-xs italic text-emerald-700">{selectedTree.species}</p>
              <p className="text-[11px] text-slate-500 mt-1">{selectedTree.location}</p>
            </div>
          )}
        </div>

        {selectedTree && (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => downloadQRCodeSVG(selectedTree)}
              className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Download QR SVG
            </button>
            <button
              type="button"
              onClick={() => {
                setScannedTreeId(selectedTree.id);
                setScanInput(selectedTree.id);
                showToast(`Simulated QR Scan for ${selectedTree.id}`, 'success');
              }}
              className="py-2.5 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap shrink-0"
            >
              <ScanLine className="w-4 h-4" />
              Simulate Scan
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Scan QR Code / Tree Passport Lookup</h3>
              <p className="text-xs text-slate-500">
                Use live camera scanner or enter/tap any Tree ID to open care history
              </p>
            </div>
            <button
              type="button"
              onClick={toggleCameraScanner}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap shrink-0 ${
                cameraActive ? 'bg-rose-600 text-white' : 'bg-emerald-900 hover:bg-emerald-800 text-white'
              }`}
            >
              <Camera className="w-4 h-4" />
              {cameraActive ? 'Stop Camera' : 'Open Camera Scanner'}
            </button>
          </div>

          {cameraActive && (
            <div className="mb-4 relative rounded-2xl overflow-hidden bg-slate-950 aspect-video max-h-60 flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-2 border-emerald-400/70 m-8 rounded-2xl pointer-events-none flex items-center justify-center">
                <span className="px-3 py-1 rounded-full bg-black/70 text-emerald-300 text-xs font-semibold">
                  Align QR Code Inside Frame
                </span>
              </div>
            </div>
          )}

          {cameraStatus && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl mb-4">
              {cameraStatus}
            </p>
          )}

          <form onSubmit={handleManualLookup} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Enter Tree ID (e.g., GCMS-2026-003)..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase focus:border-emerald-500 outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition whitespace-nowrap shrink-0"
            >
              Decode & Open
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 py-1 pr-1">Quick Scan Tags:</span>
            {trees.slice(0, 5).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setScannedTreeId(t.id);
                  setScanInput(t.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition ${
                  scannedTree?.id === t.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                {t.id}
              </button>
            ))}
          </div>
        </div>

        {scannedTree && (
          <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-5 items-start pb-5 border-b border-slate-100">
              <img
                src={scannedTree.photo}
                alt={scannedTree.name}
                referrerPolicy="no-referrer"
                className="w-full sm:w-36 h-32 rounded-2xl object-cover border border-emerald-100 shrink-0"
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-900 text-white font-mono text-xs font-bold">
                    {scannedTree.id}
                  </span>
                  <HealthBadge status={scannedTree.healthStatus} />
                </div>
                <h4 className="text-xl font-extrabold text-slate-900 mt-1.5">{scannedTree.name}</h4>
                <p className="text-xs italic text-emerald-700 font-medium">{scannedTree.species}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs text-slate-600">
                  <div>
                    Location: <strong>{scannedTree.location}</strong>
                  </div>
                  <div>
                    Planted: <strong className="tabular-nums">{scannedTree.plantingDate}</strong>
                  </div>
                  <div>
                    Last Watered: <strong className="tabular-nums">{scannedTree.lastWatered}</strong>
                  </div>
                  <div>
                    Guardian: <strong>{scannedTree.adoptedBy || 'Open for Adoption'}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                Verified Care & Monitoring History ({treeHistory.length})
              </h5>
              {treeHistory.length > 0 ? (
                <div className="space-y-3">
                  {treeHistory.map((log) => (
                    <div key={log.id} className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                      <div className="flex items-center justify-between text-xs mb-1 gap-2">
                        <span className="font-bold text-slate-900">
                          <span className="tabular-nums">{log.date}</span> · By {log.updatedBy}
                        </span>
                        <HealthBadge status={log.status} />
                      </div>
                      <p className="text-xs text-slate-700">{log.remarks}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  No field inspection logs recorded for {scannedTree.id} yet. Visit Tree Monitoring to log an update.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
