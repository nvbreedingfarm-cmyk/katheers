
import React, { useState, useEffect, useRef } from 'react';
import { Batch, DailyEntry } from '../types';
import { Calendar, CheckCircle2, Egg, ChevronDown, Layers, Scale, Skull, RefreshCw, MessageSquare, ClipboardList, ThermometerSnowflake, Activity } from 'lucide-react';

interface BatchSummary {
  batchId: string;
  name: string;
  currentFemale: number;
  currentMale: number;
  currentBirds: number;
}

interface DataEntryProps {
  activeBatches: Batch[];
  batchSummaries: BatchSummary[];
  preSelectedBatchId: string | null;
  entries: DailyEntry[];
  onAddEntries: (entries: DailyEntry[]) => void;
}

interface EntryData {
  femaleFeed: number;
  maleFeed: number;
  eggCount: number;
  damagedEggCount: number;
  mortalityFemale: number;
  mortalityMale: number;
  mortalityReason: string;
  notes: string;
}

const DataEntry: React.FC<DataEntryProps> = ({ activeBatches, batchSummaries, preSelectedBatchId, entries, onAddEntries }) => {
  const [entryMode, setEntryMode] = useState<'overall' | 'single'>('overall');
  const [selectedSingleId, setSelectedSingleId] = useState<string>(activeBatches[0]?.id || '');
  const [recordDate, setRecordDate] = useState(new Date().toISOString().split('T')[0]);
  const [isEditing, setIsEditing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  
  const [farmData, setFarmData] = useState<EntryData>({
    femaleFeed: 0,
    maleFeed: 0,
    eggCount: 0,
    damagedEggCount: 0,
    mortalityFemale: 0,
    mortalityMale: 0,
    mortalityReason: '',
    notes: ''
  });

  const [singleData, setSingleData] = useState<EntryData>({
    femaleFeed: 0,
    maleFeed: 0,
    eggCount: 0,
    damagedEggCount: 0,
    mortalityFemale: 0,
    mortalityMale: 0,
    mortalityReason: '',
    notes: ''
  });

  useEffect(() => {
    if (entryMode === 'single') {
      const existing = entries.find(e => e.date === recordDate && e.batchId === selectedSingleId);
      if (existing) {
        setSingleData({
          femaleFeed: existing.femaleFeed,
          maleFeed: existing.maleFeed,
          eggCount: existing.eggCount,
          damagedEggCount: existing.damagedEggCount || 0,
          mortalityFemale: existing.mortalityFemale,
          mortalityMale: existing.mortalityMale,
          mortalityReason: existing.mortalityReason || '',
          notes: existing.notes || ''
        });
        setIsEditing(true);
      } else {
        setSingleData({ femaleFeed: 0, maleFeed: 0, eggCount: 0, damagedEggCount: 0, mortalityFemale: 0, mortalityMale: 0, mortalityReason: '', notes: '' });
        setIsEditing(false);
      }
    } else {
      const dayEntries = entries.filter(e => e.date === recordDate && activeBatches.some(b => b.id === e.batchId));
      if (dayEntries.length > 0) {
        setFarmData({
          femaleFeed: Number(dayEntries.reduce((s, e) => s + e.femaleFeed, 0).toFixed(3)),
          maleFeed: Number(dayEntries.reduce((s, e) => s + e.maleFeed, 0).toFixed(3)),
          eggCount: Number(dayEntries.reduce((s, e) => s + e.eggCount, 0).toFixed(2)),
          damagedEggCount: Number(dayEntries.reduce((s, e) => s + (e.damagedEggCount || 0), 0).toFixed(2)),
          mortalityFemale: dayEntries.reduce((s, e) => s + e.mortalityFemale, 0),
          mortalityMale: dayEntries.reduce((s, e) => s + e.mortalityMale, 0),
          mortalityReason: dayEntries[0]?.mortalityReason || '',
          notes: dayEntries[0]?.notes || ''
        });
        setIsEditing(true);
      } else {
        setFarmData({ femaleFeed: 0, maleFeed: 0, eggCount: 0, damagedEggCount: 0, mortalityFemale: 0, mortalityMale: 0, mortalityReason: '', notes: '' });
        setIsEditing(false);
      }
    }
  }, [recordDate, entryMode, selectedSingleId, entries, activeBatches]);

  useEffect(() => {
    if (preSelectedBatchId) setSelectedSingleId(preSelectedBatchId);
  }, [preSelectedBatchId]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const entriesToSave: DailyEntry[] = [];

    if (entryMode === 'overall') {
      const totalFemales = batchSummaries.reduce((sum, b) => sum + b.currentFemale, 0);
      const totalMales = batchSummaries.reduce((sum, b) => sum + b.currentMale, 0);

      let distributedFemFeed = 0;
      let distributedMaleFeed = 0;
      let distributedEggs = 0;
      let distributedDamaged = 0;
      let distributedFemMort = 0;
      let distributedMaleMort = 0;

      batchSummaries.forEach((batch, index) => {
        const isLast = index === batchSummaries.length - 1;
        const femaleRatio = totalFemales > 0 ? batch.currentFemale / totalFemales : 0;
        const maleRatio = totalMales > 0 ? batch.currentMale / totalMales : 0;

        let fFeed, mFeed, eCount, dCount, fMort, mMort;

        if (isLast) {
          fFeed = Number((farmData.femaleFeed - distributedFemFeed).toFixed(3));
          mFeed = Number((farmData.maleFeed - distributedMaleFeed).toFixed(3));
          eCount = Number((farmData.eggCount - distributedEggs).toFixed(2));
          dCount = Number((farmData.damagedEggCount - distributedDamaged).toFixed(2));
          fMort = farmData.mortalityFemale - distributedFemMort;
          mMort = farmData.mortalityMale - distributedMaleMort;
        } else {
          fFeed = Number((farmData.femaleFeed * femaleRatio).toFixed(3));
          mFeed = Number((farmData.maleFeed * maleRatio).toFixed(3));
          eCount = Number((farmData.eggCount * femaleRatio).toFixed(2));
          dCount = Number((farmData.damagedEggCount * femaleRatio).toFixed(2));
          fMort = Math.round(farmData.mortalityFemale * femaleRatio);
          mMort = Math.round(farmData.mortalityMale * maleRatio);

          distributedFemFeed += fFeed;
          distributedMaleFeed += mFeed;
          distributedEggs += eCount;
          distributedDamaged += dCount;
          distributedFemMort += fMort;
          distributedMaleMort += mMort;
        }

        entriesToSave.push({
          id: crypto.randomUUID(), 
          batchId: batch.batchId,
          date: recordDate,
          femaleFeed: fFeed,
          maleFeed: mFeed,
          eggCount: eCount,
          damagedEggCount: dCount,
          mortalityFemale: fMort,
          mortalityMale: mMort,
          mortalityReason: farmData.mortalityReason,
          notes: farmData.notes
        });
      });
    } else {
      entriesToSave.push({
        id: crypto.randomUUID(),
        batchId: selectedSingleId,
        date: recordDate,
        ...singleData
      });
    }

    onAddEntries(entriesToSave);
    setShowSuccess(true);
    setTimeout(() => { setShowSuccess(false); }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const target = e.target as any;
      if (target.tagName === 'TEXTAREA' && e.shiftKey) return;
      if (target && target.tagName === 'BUTTON') return;

      const form = formRef.current;
      if (!form) return;

      const elements = Array.from(form.elements).filter((el: any) => 
        (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') && 
        !el.disabled && 
        el.offsetParent !== null
      ) as HTMLElement[];

      const currentIndex = elements.indexOf(target);
      if (currentIndex > -1 && currentIndex < elements.length - 1) {
        e.preventDefault();
        elements[currentIndex + 1].focus();
      } else if (currentIndex === elements.length - 1) {
        e.preventDefault();
        handleSubmit();
      }
    }
  };

  return (
    <>
      {showSuccess && (
        <div className="fixed top-6 right-6 z-[100] animate-in fade-in slide-in-from-right-4 duration-300">
           <div className="flex items-center gap-3 px-6 py-4 bg-emerald-600 text-white rounded-2xl shadow-2xl border border-emerald-500 font-bold">
              <CheckCircle2 className="w-5 h-5" />
              Data Submitted Successfully
           </div>
        </div>
      )}
      <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="max-w-6xl mx-auto space-y-4 md:space-y-6 pb-20">
        <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
            <Activity className="w-48 h-48 text-indigo-600" />
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-2xl transition-all duration-500 ${entryMode === 'overall' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-slate-100 text-slate-500'}`}>
                <Layers className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">Daily Record Entry</h2>
                  {isEditing && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-amber-200">
                      <RefreshCw className="w-3 h-3 animate-spin-slow" /> Editing Existing Record
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Farm-wide performance capture</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex bg-slate-100 p-1.5 rounded-[20px] w-full sm:w-auto shadow-inner">
                <button 
                  type="button"
                  onClick={() => setEntryMode('overall')}
                  className={`flex-1 sm:flex-none px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${entryMode === 'overall' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Global Farm
                </button>
                <button 
                  type="button"
                  onClick={() => setEntryMode('single')}
                  className={`flex-1 sm:flex-none px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${entryMode === 'single' ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Specific Batch
                </button>
              </div>
              <div className="relative w-full sm:w-auto">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input 
                  type="date" 
                  value={recordDate}
                  onChange={e => setRecordDate(e.target.value)}
                  className="pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black text-slate-700 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all w-full"
                />
              </div>
            </div>
          </div>

          {entryMode === 'single' && (
            <div className="mt-8 pt-8 border-t border-slate-100 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="max-w-md">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Selected Target Batch</label>
                <div className="relative">
                  <select 
                    value={selectedSingleId}
                    onChange={e => setSelectedSingleId(e.target.value)}
                    className="w-full pl-5 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-base font-black text-slate-700 appearance-none focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all shadow-sm"
                  >
                    {activeBatches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-[40px] border border-slate-200 shadow-xl p-6 md:p-12 relative overflow-hidden">
          <div className="relative z-10">
            <EntryFields 
              data={entryMode === 'overall' ? farmData : singleData} 
              onUpdate={(field, val) => {
                if(entryMode === 'overall') setFarmData(prev => ({...prev, [field]: val}));
                else setSingleData(prev => ({...prev, [field]: val}));
              }} 
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 pt-4">
          <button
            type="submit"
            className={`group flex items-center justify-center gap-4 w-full md:w-auto px-20 py-6 text-white font-black uppercase tracking-widest rounded-[28px] transition shadow-2xl hover:scale-[1.02] active:scale-95 ${
              isEditing 
              ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-200' 
              : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            {isEditing ? <RefreshCw className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
            <span className="text-lg">{isEditing ? 'Sync Updated Record' : 'Submit Performance Data'}</span>
          </button>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enterprise Cloud-Safe Encryption Active</p>
        </div>
      </form>
    </>
  );
};

interface EntryFieldsProps {
  data: EntryData;
  onUpdate: (field: keyof EntryData, value: any) => void;
}

const EntryFields: React.FC<EntryFieldsProps> = ({ data, onUpdate }) => {
  const hasMortality = data.mortalityFemale > 0 || data.mortalityMale > 0;

  return (
    <div className="space-y-12">
      {/* Primary Metrics: Feed & Mortality (2-Column Refactored) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Feed Section */}
        <div className="space-y-8 bg-indigo-50/20 p-8 rounded-[32px] border border-indigo-100/50">
          <div className="flex items-center gap-3 border-b border-indigo-100 pb-4">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-600">Nutritional Intake</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Feed Consumption in Kilograms (KG)</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InputField 
              label="Female (KG)" 
              value={data.femaleFeed} 
              onChange={val => onUpdate('femaleFeed', val)} 
              placeholder="0.000" 
              step="0.001"
              color="pink"
            />
            <InputField 
              label="Male (KG)" 
              value={data.maleFeed} 
              onChange={val => onUpdate('maleFeed', val)} 
              placeholder="0.000" 
              step="0.001"
              color="blue"
            />
          </div>
        </div>

        {/* Mortality Section */}
        <div className={`space-y-8 p-8 rounded-[32px] border transition-all duration-500 ${hasMortality ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-100'}`}>
          <div className={`flex items-center gap-3 border-b pb-4 transition-colors ${hasMortality ? 'border-rose-200' : 'border-slate-200'}`}>
            <div className={`p-3 rounded-2xl shadow-lg transition-colors ${hasMortality ? 'bg-rose-600 text-white shadow-rose-100' : 'bg-slate-300 text-white'}`}>
              <Skull className="w-5 h-5" />
            </div>
            <div>
              <h4 className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${hasMortality ? 'text-rose-600' : 'text-slate-400'}`}>Health Monitoring</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Daily Population Attrition (Deaths)</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InputField 
              label="Females" 
              value={data.mortalityFemale} 
              onChange={val => onUpdate('mortalityFemale', Math.round(val))} 
              placeholder="0" 
              color="rose"
            />
            <InputField 
              label="Males" 
              value={data.mortalityMale} 
              onChange={val => onUpdate('mortalityMale', Math.round(val))} 
              placeholder="0" 
              color="rose"
            />
          </div>
          
          {hasMortality && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-500 pt-2">
              <label className="block text-[10px] font-black text-rose-400 uppercase tracking-widest mb-2 px-1 flex items-center gap-2">
                <ClipboardList className="w-3.5 h-3.5" />
                Diagnostic Notes / Reason for Loss
              </label>
              <input 
                type="text" 
                value={data.mortalityReason}
                onChange={e => onUpdate('mortalityReason', e.target.value)}
                placeholder="e.g. Environmental stress, Respiratory symptoms..."
                className="w-full px-6 py-4 bg-white border border-rose-200 rounded-2xl text-slate-900 font-bold focus:outline-none focus:ring-4 focus:ring-rose-200 transition-all text-sm placeholder:text-rose-200 shadow-inner"
              />
            </div>
          )}
        </div>
      </div>

      {/* Production & Observations Grid (Secondary Columnar Refactor) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Egg Production (Span 3 Columns) */}
        <div className="lg:col-span-3 space-y-8 bg-amber-50/30 p-8 rounded-[32px] border border-amber-100">
          <div className="flex items-center gap-3 border-b border-amber-200 pb-4">
            <div className="p-3 bg-[#d4af37] text-white rounded-2xl shadow-lg shadow-amber-100">
              <Egg className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#8b6b23]">Production Collection</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Daily Egg Harvest Records</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <InputField 
              label="Total Good Eggs" 
              value={data.eggCount} 
              onChange={val => onUpdate('eggCount', val)} 
              placeholder="0" 
              color="amber"
              step="0.01"
              large
            />
            <InputField 
              label="Damaged / Broken" 
              value={data.damagedEggCount} 
              onChange={val => onUpdate('damagedEggCount', val)} 
              placeholder="0" 
              color="rose"
              step="0.01"
              large
            />
          </div>
        </div>

        {/* Observations (Span 2 Columns) */}
        <div className="lg:col-span-2 space-y-8 bg-slate-50 p-8 rounded-[32px] border border-slate-200">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
            <div className="p-3 bg-slate-700 text-white rounded-2xl shadow-lg shadow-slate-100">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-700">Field Intelligence</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Observations & Incident Reports</p>
            </div>
          </div>
          <div>
            <textarea 
              value={data.notes}
              onChange={e => onUpdate('notes', e.target.value)}
              placeholder="Record any significant flock behavior, weather changes, or equipment status..."
              className="w-full px-6 py-5 bg-white border border-slate-200 rounded-[24px] text-slate-800 font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all min-h-[160px] resize-none text-sm placeholder:text-slate-300 shadow-inner"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const InputField: React.FC<{label: string, value: number, onChange: (val: number) => void, placeholder: string, step?: string, color: string, large?: boolean}> = ({ label, value, onChange, placeholder, step = "1", color, large }) => {
  const colorClasses = {
    indigo: 'focus:ring-indigo-400 border-indigo-100 bg-indigo-50/30',
    pink: 'focus:ring-pink-400 border-pink-100 bg-pink-50/20 text-pink-700',
    blue: 'focus:ring-blue-400 border-blue-100 bg-blue-50/20 text-blue-700',
    amber: 'focus:ring-[#d4af37] border-amber-200 bg-white text-[#8b6b23]',
    rose: 'focus:ring-rose-400 border-rose-100 bg-rose-50/20 text-rose-700'
  };

  return (
    <div className="flex-1 group/input">
      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 px-1 group-focus-within/input:text-indigo-500 transition-colors">
        {label}
      </label>
      <input 
        type="number" 
        step={step}
        value={value || ''}
        onChange={e => onChange(Number(e.target.value))}
        placeholder={placeholder}
        className={`w-full px-6 py-4 border rounded-[22px] font-black outline-none transition-all shadow-inner hover:shadow-md ${colorClasses[color as keyof typeof colorClasses]} ${large ? 'text-2xl md:text-3xl py-6 md:py-8' : 'text-lg'}`}
      />
    </div>
  );
};

export default DataEntry;
