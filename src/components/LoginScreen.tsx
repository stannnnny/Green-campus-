import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Droplets,
  GraduationCap,
  HeartHandshake,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trees
} from 'lucide-react';
import { DEMO_ACCOUNTS } from '../data/campusData';
import type { UserAccount } from '../types';

interface LoginScreenProps {
  onLogin: (user: UserAccount) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('admin@gcms.edu');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email address and password.');
      return;
    }
    const matched = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase() && acc.password === password
    );
    if (matched) {
      onLogin(matched);
    } else {
      setError('Invalid credentials. Use one of the verified MGI-COET demo accounts below.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-emerald-800/30">
        <div className="lg:col-span-6 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold mb-6">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              MGI-COET, Shegaon · Dept. of Information Technology
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400 flex items-center justify-center shadow-lg shrink-0">
                <Trees className="w-7 h-7 text-emerald-950" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">
                Green Campus Initiative
              </h1>
            </div>
            <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed mb-6">
              Tree Plantation and Environmental Protection System — A smart QR-enabled platform for tracking campus flora, student tree adoptions, scheduled irrigation, and ecological survival reports.
            </p>

            <div className="space-y-3 text-sm text-emerald-100/90">
              <div className="flex items-center gap-3 bg-emerald-950/40 p-3 rounded-xl border border-emerald-700/40">
                <QrCode className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>ISO-standard scannable QR Digital Passports for every tree</span>
              </div>
              <div className="flex items-center gap-3 bg-emerald-950/40 p-3 rounded-xl border border-emerald-700/40">
                <Droplets className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Automated watering schedules & health monitoring logs</span>
              </div>
              <div className="flex items-center gap-3 bg-emerald-950/40 p-3 rounded-xl border border-emerald-700/40">
                <HeartHandshake className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Student tree adoption & NAAC/Green Audit CSV/PDF reports</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-emerald-700/50 text-xs text-emerald-300 flex items-center justify-between">
            <span>Web & Android Capacitor Ready</span>
            <span>MGI-COET Environmental Cell</span>
          </div>
        </div>

        <div className="lg:col-span-6 p-8 sm:p-10 bg-white flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Sign in to GCMS</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your institutional credentials or use one-click Demo Login below.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Campus Email ID
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gcms.edu"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm font-medium transition"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm font-medium transition"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-slate-100">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Instant One-Click Demo Login (Role-Based Access)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.role === 'Admin' ? ShieldCheck : acc.role === 'Faculty' ? BookOpen : GraduationCap;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => onLogin(acc)}
                    className="p-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 hover:bg-emerald-100/80 hover:border-emerald-300 text-left transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold text-emerald-900">{acc.role}</span>
                      <Icon className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition" />
                    </div>
                    <p className="text-[11px] text-slate-600 truncate">{acc.email}</p>
                    <p className="text-[10px] font-mono text-emerald-700 mt-0.5">{acc.password}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
