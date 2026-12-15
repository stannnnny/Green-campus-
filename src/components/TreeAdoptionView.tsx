import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  HeartHandshake,
  MapPin,
  Search,
  Sparkles,
  UserCheck
} from 'lucide-react';
import type { ActivityType, TreeRecord, UserAccount } from '../types';
import { HealthBadge } from './CommonUI';

interface TreeAdoptionViewProps {
  trees: TreeRecord[];
  setTrees: React.Dispatch<React.SetStateAction<TreeRecord[]>>;
  currentUser: UserAccount;
  showToast: (message: string, type?: 'success' | 'error') => void;
  addActivity: (type: ActivityType, title: string, detail: string) => void;
  onInspectTree: (tree: TreeRecord) => void;
}

export const TreeAdoptionView: React.FC<TreeAdoptionViewProps> = ({
  trees,
  setTrees,
  currentUser,
  showToast,
  addActivity,
  onInspectTree
}) => {
  const [tab, setTab] = useState<'available' | 'mine' | 'all'>('available');
  const [search, setSearch] = useState('');
  const [adoptingTree, setAdoptingTree] = useState<TreeRecord | null>(null);
  const [guardianName, setGuardianName] = useState(currentUser.name);
  const [guardianDept, setGuardianDept] = useState('Information Technology');

  const availableTrees = useMemo(() => trees.filter((t) => !t.adoptedBy), [trees]);
  const myAdoptedTrees = useMemo(
    () =>
      trees.filter(
        (t) =>
          t.adoptedBy &&
          t.adoptedBy.toLowerCase().includes(currentUser.name.split(' ')[0].toLowerCase())
      ),
    [trees, currentUser.name]
  );

  const displayedTrees = useMemo(() => {
    const base =
      tab === 'available' ? availableTrees : tab === 'mine' ? myAdoptedTrees : trees;
    const q = search.toLowerCase();
    return base.filter(
      (t) =>
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        (t.adoptedBy && t.adoptedBy.toLowerCase().includes(q))
    );
  }, [tab, availableTrees, myAdoptedTrees, trees, search]);

  const confirmAdoption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adoptingTree || !guardianName.trim()) return;

    setTrees((prev) =>
      prev.map((t) =>
        t.id === adoptingTree.id
          ? {
              ...t,
              adoptedBy: guardianName.trim(),
              adopterDept: guardianDept.trim() || 'Information Technology'
            }
          : t
      )
    );
    addActivity(
      'adopt',
      `New Tree Adoption: ${adoptingTree.name}`,
      `${guardianName.trim()} adopted ${adoptingTree.id} (${adoptingTree.location})`
    );
    showToast(`Thank you! ${adoptingTree.name} (${adoptingTree.id}) is now adopted.`, 'success');
    setAdoptingTree(null);
  };

  const releaseAdoption = (tree: TreeRecord) => {
    setTrees((prev) =>
      prev.map((t) => (t.id === tree.id ? { ...t, adoptedBy: '', adopterDept: '' } : t))
    );
    addActivity(
      'monitor',
      `Adoption Reopened: ${tree.name}`,
      `${tree.id} returned to open campus adoption pool`
    );
    showToast(`${tree.id} is now available for adoption again.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-900 via-emerald-900 to-teal-900 rounded-3xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 mb-1">
            <Sparkles className="w-4 h-4" />
            NSS & Student Green Pledge Program
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold">Adopt a Campus Tree</h3>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-2xl">
            Students and faculty can adopt any unassigned tree on campus, committing to weekly watering checks and seasonal growth monitoring.
          </p>
        </div>
        <div className="flex gap-4 shrink-0 text-center">
          <div className="bg-white/10 rounded-2xl px-4 py-2.5 border border-white/15">
            <span className="block text-2xl font-extrabold tabular-nums">{availableTrees.length}</span>
            <span className="text-[11px] text-emerald-200">Available</span>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-2.5 border border-white/15">
            <span className="block text-2xl font-extrabold tabular-nums">
              {trees.length - availableTrees.length}
            </span>
            <span className="text-[11px] text-emerald-200">Adopted</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-emerald-100 shadow-sm flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="inline-flex rounded-xl bg-emerald-50 p-1 border border-emerald-200">
          {[
            { id: 'available' as const, label: `Available (${availableTrees.length})` },
            { id: 'mine' as const, label: `My Adopted (${myAdoptedTrees.length})` },
            { id: 'all' as const, label: `All Campus (${trees.length})` }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search trees or guardians..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {displayedTrees.map((tree) => {
          const isAdopted = Boolean(tree.adoptedBy);
          const canRelease =
            currentUser.role === 'Admin' ||
            (tree.adoptedBy &&
              tree.adoptedBy.toLowerCase().includes(currentUser.name.split(' ')[0].toLowerCase()));

          return (
            <div
              key={tree.id}
              className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden flex flex-col"
            >
              <div className="relative h-40 bg-emerald-50">
                <img
                  src={tree.photo}
                  alt={tree.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-emerald-950/85 text-white font-mono text-xs font-bold">
                  {tree.id}
                </div>
                <div className="absolute top-3 right-3">
                  <HealthBadge status={tree.healthStatus} />
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-lg font-extrabold text-slate-900">{tree.name}</h4>
                  <p className="text-xs italic text-emerald-700 font-medium">{tree.species}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {tree.location}
                  </p>

                  <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                    {isAdopted ? (
                      <div className="flex items-center gap-2 text-indigo-800 font-semibold">
                        <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                        <div className="min-w-0">
                          <span className="block truncate">{tree.adoptedBy}</span>
                          {tree.adopterDept && (
                            <span className="text-[11px] text-slate-500 font-normal">
                              Dept. of {tree.adopterDept}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        Ready for student guardian adoption
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectTree(tree)}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Passport
                  </button>

                  {!isAdopted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAdoptingTree(tree);
                        setGuardianName(currentUser.name);
                      }}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition"
                    >
                      <HeartHandshake className="w-4 h-4" />
                      Adopt This Tree
                    </button>
                  ) : (
                    canRelease && (
                      <button
                        type="button"
                        onClick={() => releaseAdoption(tree)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition"
                      >
                        Release Adoption
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {displayedTrees.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-emerald-100">
          <HeartHandshake className="w-12 h-12 text-emerald-300 mx-auto mb-3" />
          <h4 className="text-lg font-bold text-slate-800">No trees in this category</h4>
          <p className="text-sm text-slate-500 mt-1">
            Switch tabs above to view available trees or all campus guardians.
          </p>
        </div>
      )}

      {adoptingTree && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={confirmAdoption}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-100 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-extrabold text-slate-900">Confirm Tree Adoption</h4>
                <p className="text-xs text-slate-500">
                  {adoptingTree.id} · {adoptingTree.name}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student / Guardian Name *
              </label>
              <input
                type="text"
                required
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Department / Class</label>
              <input
                type="text"
                value={guardianDept}
                onChange={(e) => setGuardianDept(e.target.value)}
                placeholder="e.g., Information Technology"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900">
              By adopting this tree, you commit to checking soil moisture every{' '}
              <strong className="tabular-nums">{adoptingTree.waterFrequencyDays} days</strong> and
              logging monthly growth updates.
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAdoptingTree(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md"
              >
                Confirm Pledge
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
