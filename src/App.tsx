import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Droplets,
  FileBarChart2,
  HeartHandshake,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Trees,
  X,
  type LucideIcon
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { LoginScreen } from './components/LoginScreen';
import { MonitoringView } from './components/MonitoringView';
import { QRCodeSystemView } from './components/QRCodeSystemView';
import { ReportsView } from './components/ReportsView';
import { SetupAndArchitectureGuide } from './components/SetupAndArchitectureGuide';
import { TreeAdoptionView } from './components/TreeAdoptionView';
import { TreeManagementView } from './components/TreeManagementView';
import { TreePassportModal } from './components/TreePassportModal';
import { WateringManagementView } from './components/WateringManagementView';
import {
  DEMO_ACCOUNTS,
  INITIAL_ACTIVITIES,
  INITIAL_MONITORING,
  INITIAL_TREES
} from './data/campusData';
import type {
  ActivityEntry,
  ActivityType,
  CampusStats,
  MonitoringLog,
  NavTabId,
  ToastMessage,
  TreeRecord,
  UserAccount,
  UserRole
} from './types';
import { addDaysToDate, getTodayStr } from './utils/campusHelpers';

interface NavItemConfig {
  id: NavTabId;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
  badge?: number;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('gcms_user');
      return saved ? (JSON.parse(saved) as UserAccount) : null;
    } catch {
      return null;
    }
  });

  const [trees, setTrees] = useState<TreeRecord[]>(() => {
    try {
      const saved = localStorage.getItem('gcms_trees');
      return saved ? (JSON.parse(saved) as TreeRecord[]) : INITIAL_TREES;
    } catch {
      return INITIAL_TREES;
    }
  });

  const [monitoringLogs, setMonitoringLogs] = useState<MonitoringLog[]>(() => {
    try {
      const saved = localStorage.getItem('gcms_monitoring');
      return saved ? (JSON.parse(saved) as MonitoringLog[]) : INITIAL_MONITORING;
    } catch {
      return INITIAL_MONITORING;
    }
  });

  const [activities, setActivities] = useState<ActivityEntry[]>(() => {
    try {
      const saved = localStorage.getItem('gcms_activities');
      return saved ? (JSON.parse(saved) as ActivityEntry[]) : INITIAL_ACTIVITIES;
    } catch {
      return INITIAL_ACTIVITIES;
    }
  });

  const [activeTab, setActiveTab] = useState<NavTabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [passportTreeId, setPassportTreeId] = useState<string | null>(null);

  const selectedTreeForPassport = useMemo(
    () => trees.find((t) => t.id === passportTreeId) || null,
    [trees, passportTreeId]
  );

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    try {
      if (currentUser) localStorage.setItem('gcms_user', JSON.stringify(currentUser));
      else localStorage.removeItem('gcms_user');
    } catch {
      // Ignore storage error for user session
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('gcms_trees', JSON.stringify(trees));
    } catch {
      showToast('Browser storage is full. Consider using smaller photos or exporting CSV.', 'error');
    }
  }, [trees, showToast]);

  useEffect(() => {
    try {
      localStorage.setItem('gcms_monitoring', JSON.stringify(monitoringLogs));
    } catch {
      showToast('Monitoring storage quota reached. Older photos may not persist.', 'error');
    }
  }, [monitoringLogs, showToast]);

  useEffect(() => {
    try {
      localStorage.setItem('gcms_activities', JSON.stringify(activities));
    } catch {
      // Non-critical activity log
    }
  }, [activities]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const addActivity = useCallback(
    (type: ActivityType, title: string, detail: string) => {
      const entry: ActivityEntry = {
        id: `ACT-${Date.now()}`,
        type,
        title,
        detail,
        user: currentUser?.name || 'System',
        time: 'Just now'
      };
      setActivities((prev) => [entry, ...prev.slice(0, 14)]);
    },
    [currentUser?.name]
  );

  const handleResetDemoData = () => {
    setTrees(INITIAL_TREES);
    setMonitoringLogs(INITIAL_MONITORING);
    setActivities(INITIAL_ACTIVITIES);
    showToast('Demo data restored to original MGI-COET Shegaon records!', 'success');
  };

  const stats: CampusStats = useMemo(() => {
    const total = trees.length;
    const healthy = trees.filter((t) => t.healthStatus === 'Healthy').length;
    const needsCare = trees.filter((t) => t.healthStatus !== 'Healthy').length;
    const adopted = trees.filter((t) => t.adoptedBy && t.adoptedBy.trim() !== '').length;
    const today = getTodayStr();
    const pendingWatering = trees.filter((t) => {
      const nextDue = addDaysToDate(t.lastWatered, t.waterFrequencyDays);
      return nextDue <= today || t.healthStatus === 'Needs Water' || t.healthStatus === 'Critical';
    }).length;
    const survivalRate =
      total > 0
        ? Math.round(((total - trees.filter((t) => t.healthStatus === 'Critical').length * 0.5) / total) * 100)
        : 100;

    return { total, healthy, needsCare, adopted, pendingWatering, survivalRate };
  }, [trees]);

  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={(user) => {
          setCurrentUser(user);
          setActiveTab('dashboard');
          showToast(`Welcome back, ${user.name} (${user.role})!`, 'success');
        }}
      />
    );
  }

  const navItems: NavItemConfig[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'trees', label: 'Tree Directory', icon: Trees, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'qrcode', label: 'QR Code System', icon: QrCode, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'monitoring', label: 'Tree Monitoring', icon: Activity, roles: ['Admin', 'Faculty', 'Student'] },
    {
      id: 'watering',
      label: 'Watering Tasks',
      icon: Droplets,
      roles: ['Admin', 'Faculty', 'Student'],
      badge: stats.pendingWatering
    },
    { id: 'adoption', label: 'Tree Adoption', icon: HeartHandshake, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'reports', label: 'Reports & Export', icon: FileBarChart2, roles: ['Admin', 'Faculty'] },
    { id: 'setup', label: 'Firebase & Android Guide', icon: BookOpen, roles: ['Admin', 'Faculty', 'Student'] }
  ];

  const accessibleNav = navItems.filter((item) => item.roles.includes(currentUser.role));

  return (
    <div className="min-h-screen bg-emerald-50/40 text-slate-800 flex flex-col md:flex-row font-sans selection:bg-emerald-200 selection:text-emerald-950">
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm w-full transition-all duration-300 ease-out">
          <div
            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl border backdrop-blur-md ${
              toast.type === 'error'
                ? 'bg-rose-950/95 text-white border-rose-700'
                : 'bg-emerald-950/95 text-white border-emerald-700'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <aside className="hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 text-white shadow-2xl z-30 print:hidden">
        <div className="p-6 border-b border-emerald-800/70">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-950/50 shrink-0">
              <Leaf className="w-6 h-6 text-emerald-950 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-300 block">
                MGI-COET Shegaon
              </span>
              <h1 className="text-lg font-extrabold tracking-tight text-white leading-tight">
                Green Campus
              </h1>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-emerald-200/80 leading-relaxed">
            Tree Plantation & Environmental Protection · Dept. of IT
          </p>
        </div>

        <nav className="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
          {accessibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-950/40 translate-x-1'
                    : 'text-emerald-100/85 hover:bg-emerald-800/60 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-emerald-950' : 'text-emerald-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 text-xs font-bold rounded-full tabular-nums shrink-0 ${
                      active ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-400 text-amber-950'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-emerald-800/70 bg-emerald-950/60">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-emerald-800 border border-emerald-600 flex items-center justify-center font-bold text-emerald-200 shrink-0">
              {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">{currentUser.name}</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {currentUser.role}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleResetDemoData}
              title="Reset Demo Dataset"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-900/90 hover:bg-emerald-800 text-emerald-200 text-xs font-medium border border-emerald-700/60 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={() => setCurrentUser(null)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold border border-rose-500/30 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      <header className="md:hidden sticky top-0 z-30 bg-emerald-950 text-white px-4 py-3 flex items-center justify-between shadow-md print:hidden">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-400 flex items-center justify-center">
            <Leaf className="w-5 h-5 text-emerald-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-base font-extrabold leading-none">GCMS · MGI-COET</h1>
            <span className="text-[11px] text-emerald-300">{currentUser.role} Portal</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-emerald-900 text-emerald-100 hover:bg-emerald-800"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="bg-emerald-950 text-white w-4/5 max-w-xs h-full p-5 flex flex-col justify-between shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-emerald-800">
                <span className="font-extrabold text-lg text-emerald-300">Green Campus Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Menu"
                >
                  <X className="w-5 h-5 text-emerald-300" />
                </button>
              </div>
              <nav className="mt-4 space-y-1.5">
                {accessibleNav.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold ${
                        active ? 'bg-emerald-500 text-emerald-950' : 'text-emerald-100 hover:bg-emerald-900'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-5 h-5" />
                        {item.label}
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-400 text-amber-950 tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-emerald-800 space-y-2">
              <div className="text-xs text-emerald-300">
                Signed in as <strong className="text-white">{currentUser.name}</strong> ({currentUser.role})
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleResetDemoData();
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-900 text-xs font-semibold text-emerald-200"
                >
                  Reset Data
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentUser(null)}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 text-xs font-semibold text-white"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 md:pl-72 pb-24 md:pb-10">
        <div className="bg-white/80 backdrop-blur-md border-b border-emerald-100 sticky top-0 z-20 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <span>Green Campus Initiative</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span>{navItems.find((n) => n.id === activeTab)?.label}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-slate-500 hidden lg:inline">Quick Role Switch:</span>
            <div className="inline-flex rounded-xl bg-emerald-50 p-1 border border-emerald-200">
              {DEMO_ACCOUNTS.map((acc) => {
                const isCurrent = currentUser.role === acc.role;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => {
                      setCurrentUser(acc);
                      if (acc.role === 'Student' && activeTab === 'reports') {
                        setActiveTab('dashboard');
                      }
                      showToast(`Switched active session to ${acc.role} (${acc.name})`, 'success');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 ${
                      isCurrent ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    {acc.role}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              trees={trees}
              activities={activities}
              currentUser={currentUser}
              onNavigate={setActiveTab}
              onInspectTree={(tree) => setPassportTreeId(tree.id)}
            />
          )}

          {activeTab === 'trees' && (
            <TreeManagementView
              trees={trees}
              setTrees={setTrees}
              currentUser={currentUser}
              showToast={showToast}
              addActivity={addActivity}
              onInspectTree={(tree) => setPassportTreeId(tree.id)}
            />
          )}

          {activeTab === 'qrcode' && (
            <QRCodeSystemView trees={trees} monitoringLogs={monitoringLogs} showToast={showToast} />
          )}

          {activeTab === 'monitoring' && (
            <MonitoringView
              trees={trees}
              setTrees={setTrees}
              monitoringLogs={monitoringLogs}
              setMonitoringLogs={setMonitoringLogs}
              currentUser={currentUser}
              showToast={showToast}
              addActivity={addActivity}
            />
          )}

          {activeTab === 'watering' && (
            <WateringManagementView
              trees={trees}
              setTrees={setTrees}
              currentUser={currentUser}
              showToast={showToast}
              addActivity={addActivity}
            />
          )}

          {activeTab === 'adoption' && (
            <TreeAdoptionView
              trees={trees}
              setTrees={setTrees}
              currentUser={currentUser}
              showToast={showToast}
              addActivity={addActivity}
              onInspectTree={(tree) => setPassportTreeId(tree.id)}
            />
          )}

          {activeTab === 'reports' &&
            (currentUser.role === 'Admin' || currentUser.role === 'Faculty' ? (
              <ReportsView
                trees={trees}
                monitoringLogs={monitoringLogs}
                stats={stats}
                currentUser={currentUser}
                showToast={showToast}
              />
            ) : (
              <div className="bg-white rounded-3xl p-8 text-center border border-rose-200">
                <ShieldCheck className="w-10 h-10 text-rose-500 mx-auto mb-2" />
                <h3 className="text-lg font-extrabold text-slate-900">Access Restricted</h3>
                <p className="text-sm text-slate-500 mt-1">
                  NAAC/Green Audit Reports are available to Faculty and Admin accounts only.
                </p>
              </div>
            ))}

          {activeTab === 'setup' && <SetupAndArchitectureGuide showToast={showToast} />}
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-emerald-100 flex justify-around items-center py-2 px-1 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] print:hidden">
        {accessibleNav.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl min-w-[60px] transition ${
                active ? 'text-emerald-700 bg-emerald-50 font-bold' : 'text-slate-500 font-medium'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${active ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span className="text-[10px] truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {selectedTreeForPassport && (
        <TreePassportModal
          tree={selectedTreeForPassport}
          monitoringLogs={monitoringLogs.filter((m) => m.treeId === selectedTreeForPassport.id)}
          onClose={() => setPassportTreeId(null)}
        />
      )}
    </div>
  );
}
