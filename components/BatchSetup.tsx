
import React, { useState, useEffect } from 'react';
import { Batch } from '../types';
import { Layers, Activity, Calendar, Users, Edit2, Power, X, Trash2 } from 'lucide-react';

interface BatchSetupProps {
  onAdd: (batch: Batch) => void;
  onUpdate: (batch: Batch) => void;
  onEnd: (id: string) => void;
  onDelete: (id: string) => void;
  existingBatches: Batch[];
}

const BatchSetup: React.FC<BatchSetupProps> = ({ onAdd, onUpdate, onEnd, onDelete, existingBatches }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    initialFemaleCount: 0,
    initialMaleCount: 0,
    startDate: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalData = {
      ...formData,
      initialFemaleCount: formData.initialFemaleCount || 0,
      initialMaleCount: formData.initialMaleCount || 0,
    };

    if (editingId) {
      const existing = existingBatches.find(b => b.id === editingId);
      if (existing) {
        onUpdate({
          ...existing,
          ...finalData
        });
        setEditingId(null);
      }
    } else {
      const newBatch: Batch = {
        id: crypto.randomUUID(),
        isActive: true,
        ...finalData
      };
      onAdd(newBatch);
    }
    
    setFormData({
      name: '',
      initialFemaleCount: 0,
      initialMaleCount: 0,
      startDate: new Date().toISOString().split('T')[0],
    });
  };

  const startEdit = (batch: Batch) => {
    setEditingId(batch.id);
    setFormData({
      name: batch.name,
      initialFemaleCount: batch.initialFemaleCount,
      initialMaleCount: batch.initialMaleCount,
      startDate: batch.startDate,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: '',
      initialFemaleCount: 0,
      initialMaleCount: 0,
      startDate: new Date().toISOString().split('T')[0],
    });
  };

  const sortedBatches = [...existingBatches].sort((a, b) => {
    if (a.isActive === b.isActive) return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
    return a.isActive ? -1 : 1;
  });

  return (
    <div className="space-y-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {editingId ? 'Edit Batch Details' : 'New Batch Setup'}
              </h2>
              <p className="text-sm text-slate-500">
                {editingId ? 'Modify existing flock parameters.' : 'Initialize a new flock batch to track performance.'}
              </p>
            </div>
            {editingId && (
              <button 
                onClick={cancelEdit}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Batch Name/Code</label>
              <div className="relative">
                <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Flock A - North Barn"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Initial Female Count <span className="text-xs font-normal text-slate-400 ml-1">(Optional)</span>
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="number" 
                    min="0"
                    placeholder="0"
                    value={formData.initialFemaleCount || ''}
                    onChange={e => setFormData(prev => ({ ...prev, initialFemaleCount: Number(e.target.value) }))}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Initial Male Count <span className="text-xs font-normal text-slate-400 ml-1">(Optional)</span>
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="number" 
                    min="0"
                    placeholder="0"
                    value={formData.initialMaleCount || ''}
                    onChange={e => setFormData(prev => ({ ...prev, initialMaleCount: Number(e.target.value) }))}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Start Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="date" 
                    required
                    value={formData.startDate}
                    onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-4 text-white font-bold rounded-2xl transition shadow-lg ${
                editingId ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-100' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
              }`}
            >
              {editingId ? 'Update Batch Details' : 'Activate New flock'}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Farm Batches</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedBatches.length === 0 ? (
            <div className="md:col-span-2 text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
              <p className="text-slate-500">No batch history found.</p>
            </div>
          ) : (
            sortedBatches.map(b => (
              <div key={b.id} className={`bg-white p-5 rounded-2xl border transition-all ${
                b.isActive ? 'border-indigo-200 bg-indigo-50/10' : 'border-slate-200 opacity-80'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${b.isActive ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-50 text-slate-400'}`}>
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 flex items-center gap-2">
                        {b.name}
                        {b.isActive ? (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-green-100 text-green-700 rounded-full">Active</span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">Ended</span>
                        )}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">Started: {b.startDate}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white border border-slate-100 p-2 rounded-lg">
                    <span className="text-slate-400 block mb-1">Initial Females</span>
                    <span className="font-bold text-slate-700">{b.initialFemaleCount}</span>
                  </div>
                  <div className="bg-white border border-slate-100 p-2 rounded-lg">
                    <span className="text-slate-400 block mb-1">Initial Males</span>
                    <span className="font-bold text-slate-700">{b.initialMaleCount}</span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button 
                    onClick={() => startEdit(b)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 transition font-medium text-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  {b.isActive && (
                    <button 
                      onClick={() => onEnd(b.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition font-medium text-xs"
                    >
                      <Power className="w-3.5 h-3.5" />
                      End
                    </button>
                  )}
                  {/* DELETE BATCH BUTTON */}
                  <button 
                    onClick={() => onDelete(b.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-xl transition"
                    title="Delete Batch Permanently"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchSetup;
