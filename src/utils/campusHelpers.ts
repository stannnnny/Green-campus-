import type { TreeRecord } from '../types';

export function getBotanicalArt(variant = 0): string {
  const palettes = [
    { bg1: '#ecfdf5', bg2: '#d1fae5', canopy1: '#059669', canopy2: '#10b981', trunk: '#78350f', accent: '#34d399' },
    { bg1: '#f0fdf4', bg2: '#dcfce7', canopy1: '#15803d', canopy2: '#22c55e', trunk: '#713f12', accent: '#86efac' },
    { bg1: '#ecfdf5', bg2: '#ccfbf1', canopy1: '#047857', canopy2: '#0d9488', trunk: '#5c2d16', accent: '#5eead4' },
    { bg1: '#f7fee7', bg2: '#ecfccb', canopy1: '#3f6212', canopy2: '#65a30d', trunk: '#78350f', accent: '#bef264' }
  ];
  const p = palettes[variant % palettes.length];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260">
      <defs>
        <linearGradient id="sky${variant}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.bg1}"/>
          <stop offset="100%" stop-color="${p.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="url(#sky${variant})"/>
      <circle cx="335" cy="52" r="24" fill="#fef08a" opacity="0.8"/>
      <ellipse cx="200" cy="232" rx="155" ry="18" fill="${p.canopy1}" opacity="0.22"/>
      <path d="M190 225 L193 135 L207 135 L210 225 Z" fill="${p.trunk}"/>
      <path d="M196 165 L168 138 L174 133 L198 156 Z" fill="${p.trunk}"/>
      <path d="M204 158 L234 130 L228 125 L202 150 Z" fill="${p.trunk}"/>
      <circle cx="155" cy="122" r="46" fill="${p.canopy1}"/>
      <circle cx="245" cy="120" r="44" fill="${p.canopy1}"/>
      <circle cx="200" cy="92" r="56" fill="${p.canopy2}"/>
      <circle cx="178" cy="84" r="22" fill="${p.accent}" opacity="0.45"/>
      <circle cx="226" cy="104" r="18" fill="${p.accent}" opacity="0.35"/>
      <rect x="14" y="14" rx="8" ry="8" width="126" height="26" fill="#064e3b" opacity="0.82"/>
      <text x="24" y="31" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="#ecfdf5">MGI-COET CAMPUS</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function compressImageFile(file: File, maxDimension = 640, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDate(dateStr: string, days: number): string {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return getTodayStr();
  }
  const [y, m, d] = parts;
  const utcDate = new Date(Date.UTC(y, m - 1, d + Number(days || 3)));
  return utcDate.toISOString().split('T')[0];
}

export function diffDaysBetween(fromDateStr: string, toDateStr: string): number {
  const fromParts = String(fromDateStr || '').split('-').map(Number);
  const toParts = String(toDateStr || '').split('-').map(Number);
  if (fromParts.length !== 3 || toParts.length !== 3) return 0;
  const fromMs = Date.UTC(fromParts[0], fromParts[1] - 1, fromParts[2]);
  const toMs = Date.UTC(toParts[0], toParts[1] - 1, toParts[2]);
  return Math.round((toMs - fromMs) / 86400000);
}

export function getNextTreeId(trees: TreeRecord[]): string {
  let maxNum = 0;
  for (const t of trees) {
    const match = String(t.id).match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `GCMS-2026-${String(maxNum + 1).padStart(3, '0')}`;
}

export function downloadCSV(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
