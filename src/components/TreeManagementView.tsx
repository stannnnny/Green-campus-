import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Droplets,
  Edit3,
  Eye,
  HeartHandshake,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Trees,
  Upload,
  X
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/campusData';
import type { ActivityType, HealthStatus, TreeRecord, UserAccount } from '../types';
import {
  compressImageFile,
  getBotanicalArt,
  getNextTreeId,
  getTodayStr
} from '../utils/campusHelpers';
import { HealthBadge } from './CommonUI';

interface TreeManagementViewProps {
  trees: TreeRecord[];
  setTrees: React.Dispatch<React.SetStateAction<TreeRecord[]>>;
  currentUser: UserAccount;
  showToast: (message: string, type?: 'success' | 'error') => void;
  addActivity: (type: ActivityType, title: string, detail: string) => void;
  onInspectTree: (tree: TreeRecord) => void;
}

export const TreeManagementView: React.FC<TreeManagementViewProps> = ({
  trees,
  setTrees,
  currentUser,
  showToast,
  addActivity,
  onInspectTree
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [adoptionFilter, setAdoptionFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTree, setEditingTree] = useState<TreeRecord | null>(null);
  const [deleteConfirmTree, setDeleteConfirmTree] = useState<TreeRecord | null>(null);

  const isAdmin = currentUser.role === 'Admin';
  const nextSuggestedId = useMemo(() => getNextTreeId(trees), [trees]);

  const filteredTrees = useMemo(() => {
    return trees.filter((t) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.species.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        (t.adoptedBy && t.adoptedBy.toLowerCase().includes(q));

      const matchesStatus = statusFilter === 'All' || t.healthStatus === statusFilter;
      const matchesAdoption =
        adoptionFilter === 'All' ||
        (adoptionFilter === 'Adopted' && Boolean(t.adoptedBy)) ||
        (adoptionFilter === 'Available' && !t.adoptedBy);

      return matchesSearch && matchesStatus && matchesAdoption;
    });
  }, [trees, searchQuery, statusFilter, adoptionFilter]);

  const handleSaveTree = (formData: Omit<TreeRecord, 'lastWatered'>) => {
    if (editingTree) {
      setTrees((prev) => prev.map((t) => (t.id === editingTree.id ? { ...t, ...formData } : t)));
      addActivity(
        'monitor',
        `Updated Tree Record: ${formData.name}`,
        `${editingTree.id} details updated by ${currentUser.name}`
      );
      showToast(`Tree ${editingTree.id} updated successfully!`, 'success');
    } else {
      const newId = formData.id.trim() || nextSuggestedId;
      if (trees.some((t) => t.id.toLowerCase() === newId.toLowerCase())) {
        showToast(`Tree ID ${newId} already exists. Please use a unique ID.`, 'error');
        return;
      }
      const newTree: TreeRecord = {
        ...formData,
        id: newId,
        lastWatered: formData.plantingDate || getTodayStr()
      };
      setTrees((prev) => [newTree, ...prev]);
      addActivity(
        'monitor',
        `New Tree Registered: ${newTree.name}`,
        `${newTree.id} planted at ${newTree.location}`
      );
      showToast(`Registered ${newTree.name} (${newTree.id})!`, 'success');
    }
    setIsModalOpen(false);
    setEditingTree(null);
  };

  const handleDeleteTree = () => {
    if (!deleteConfirmTree) return;
    setTrees((prev) => prev.filter((t) => t.id !== deleteConfirmTree.id));
    addActivity(
      'alert',
      `Removed Tree Record: ${deleteConfirmTree.name}`,
      `${deleteConfirmTree.id} deleted by Admin`
    );
    showToast(`Deleted tree record ${deleteConfirmTree.id}.`, 'success');
    setDeleteConfirmTree(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-emerald-100 shadow-sm flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Tree ID, Name, Species, Location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="All">All Health Statuses</option>
            <option value="Healthy">Healthy</option>
            <option value="Needs Water">Needs Water</option>
            <option value="Attention Required">Attention Required</option>
            <option value="Critical">Critical</option>
          </select>

          <select
            value={adoptionFilter}
            onChange={(e) => setAdoptionFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="All">All Adoption Status</option>
            <option value="Adopted">Adopted</option>
            <option value="Available">Available to Adopt</option>
          </select>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => {
              setEditingTree(null);
              setIsModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Register New Tree
          </button>
        ) : (
          <div className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            View Mode ({currentUser.role})
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTrees.map((tree) => (
          <div
            key={tree.id}
            className="bg-white rounded-3xl border border-emerald-100 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col"
          >
            <div className="relative h-44 bg-emerald-50 overflow-hidden">
              <img
                src={tree.photo}
                alt={tree.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-emerald-950/85 text-white font-mono text-xs font-bold backdrop-blur-sm">
                {tree.id}
              </div>
              <div className="absolute top-3 right-3">
                <HealthBadge status={tree.healthStatus} />
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">{tree.name}</h3>
                <p className="text-xs italic text-emerald-700 font-medium">{tree.species}</p>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate font-medium">{tree.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Planted: <strong className="tabular-nums">{tree.plantingDate}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>
                      Last Watered: <strong className="tabular-nums">{tree.lastWatered}</strong> (Every{' '}
                      <span className="tabular-nums">{tree.waterFrequencyDays}d</span>)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-indigo-600 shrink-0" />
                    {tree.adoptedBy ? (
                      <span className="text-indigo-700 font-semibold truncate">Adopted by {tree.adoptedBy}</span>
                    ) : (
                      <span className="text-slate-400 italic">Available for adoption</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onInspectTree(tree)}
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Eye className="w-3.5 h-3.5" />
                  QR & Details
                </button>

                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTree(tree);
                        setIsModalOpen(true);
                      }}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800 transition"
                      title="Edit Tree"
                      aria-label={`Edit ${tree.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmTree(tree)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 transition"
                      title="Delete Tree"
                      aria-label={`Delete ${tree.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTrees.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-emerald-100">
          <Trees className="w-12 h-12 text-emerald-300 mx-auto mb-3" />
          <h4 className="text-lg font-bold text-slate-800">No matching trees found</h4>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your search filters or register a new tree.
          </p>
        </div>
      )}

      {isModalOpen && (
        <TreeFormModal
          initialData={editingTree}
          suggestedId={nextSuggestedId}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTree(null);
          }}
          onSave={handleSaveTree}
        />
      )}

      {deleteConfirmTree && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-100">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">Delete Tree Record?</h3>
            <p className="text-sm text-slate-600 mt-1.5">
              Are you sure you want to permanently remove <strong>{deleteConfirmTree.name}</strong> (
              {deleteConfirmTree.id}) from the Green Campus database?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmTree(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-sm text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTree}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 font-bold text-sm text-white shadow-md"
              >
                Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface TreeFormModalProps {
  initialData: TreeRecord | null;
  suggestedId: string;
  onClose: () => void;
  onSave: (formData: Omit<TreeRecord, 'lastWatered'>) => void;
}

const TreeFormModal: React.FC<TreeFormModalProps> = ({
  initialData,
  suggestedId,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<Omit<TreeRecord, 'lastWatered'>>({
    id: initialData?.id || suggestedId,
    name: initialData?.name || '',
    species: initialData?.species || '',
    plantingDate: initialData?.plantingDate || getTodayStr(),
    location: initialData?.location || CAMPUS_LOCATIONS[0],
    healthStatus: initialData?.healthStatus || 'Healthy',
    waterFrequencyDays: initialData?.waterFrequencyDays || 3,
    adoptedBy: initialData?.adoptedBy || '',
    adopterDept: initialData?.adopterDept || '',
    notes: initialData?.notes || '',
    photo: initialData?.photo || getBotanicalArt(Math.floor(Math.random() * 4))
  });
  const [formError, setFormError] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setFormData((prev) => ({ ...prev, photo: compressed }));
      setFormError('');
    } catch {
      setFormError('Could not process the selected image. Please choose a valid JPG or PNG file.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.species.trim() || !formData.location.trim()) {
      setFormError('Tree Name, Botanical Species, and Campus Location are required.');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-emerald-100 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              {initialData ? `Edit Tree · ${initialData.id}` : 'Register New Campus Tree'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              A unique scannable QR code will be generated automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Unique Tree ID</label>
              <input
                type="text"
                disabled={Boolean(initialData)}
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm font-bold text-emerald-900 disabled:opacity-70"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Planting Date *</label>
              <input
                type="date"
                value={formData.plantingDate}
                onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tree Common Name *</label>
              <input
                type="text"
                placeholder="e.g., Neem Tree (Kadulimb)"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Scientific Species *</label>
              <input
                type="text"
                placeholder="e.g., Azadirachta indica"
                value={formData.species}
                onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm italic"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Campus Location *</label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Initial Health Status</label>
              <select
                value={formData.healthStatus}
                onChange={(e) =>
                  setFormData({ ...formData, healthStatus: e.target.value as HealthStatus })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Healthy">Healthy</option>
                <option value="Needs Water">Needs Water</option>
                <option value="Attention Required">Attention Required</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Watering Interval (Days)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={formData.waterFrequencyDays}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    waterFrequencyDays: Math.max(1, Number(e.target.value) || 1)
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tree Photograph (Auto-Compressed)
              </label>
              <label className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/60 hover:bg-emerald-100/70 text-emerald-800 text-xs font-bold cursor-pointer transition">
                <Upload className="w-4 h-4" />
                Upload Photo (JPG/PNG)
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center pt-1">
            <div className="h-24 rounded-2xl overflow-hidden border border-emerald-100 bg-emerald-50">
              <img
                src={formData.photo}
                alt="Preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Botanical / Plantation Notes
              </label>
              <textarea
                rows={2}
                placeholder="Soil condition, sapling height, guard installation..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md"
            >
              {initialData ? 'Save Changes' : 'Register Tree & Generate QR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
