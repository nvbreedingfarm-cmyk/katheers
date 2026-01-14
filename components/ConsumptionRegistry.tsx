
import React, { useState, useMemo } from 'react';
import { Activity, Package, Info, Filter, Calendar, Zap, Sparkles } from 'lucide-react';

interface BatchSummary {
  batchId: string;
  name: string;
  currentFemale: number;
  currentMale: number;
  currentBirds: number;
  latestFeedAverage: number;
  latestFemaleFeedAverage: number;
  latestMaleFeedAverage: number;
  latestEggPercentage: number;
  latestEggCount: number;
  latestMortalityFemale: number;
  latestMortalityMale: number;
}

interface DailyGlobalStats {
  date: string;
  femaleFeedKg: number;
  maleFeedKg: number;
  totalFeedKg: number;
  femaleAvgG: number;
  maleAvgG: number;
  totalAvgG: number;
  totalEggCount: number;
  eggPercentage: number;
}

interface ConsumptionRegistryProps {
  history: DailyGlobalStats[];
  globalActiveStats: BatchSummary[];
  currentBatchId?: string | null;
}

const BUNDLE_CONVERSION = 60;

const ConsumptionRegistry: React.FC<ConsumptionRegistryProps> = ({ history, globalActiveStats, currentBatchId }) => {
  const [startDate, setStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const filteredHistory = useMemo(() => {
    return history.filter(h => h.date >= startDate && h.date <= endDate);
  }, [history, startDate, endDate]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 pb-12 space-y-12">
      
      {/* SECTION 1: REGISTRY CONTROLS CARD (TOP) */}
      <div className="bg-white border border-slate-200 p-6 rounded-[32px] flex flex-col lg:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
            <Filter className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Registry Filters</h4>
            <p className="text-sm text-slate-700 font-bold">Audit History Date Range</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 w-full sm:w-auto">
            <span className="text-[10px] font-black text-slate-400 uppercase">From</span>
            <input 
              type="date" 
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="text-sm font-bold text-slate-700 outline-none bg-transparent"
            />
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 w-full sm:w-auto">
            <span className="text-[10px] font-black text-slate-400 uppercase">To</span>
            <input 
              type="date" 
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="text-sm font-bold text-slate-700 outline-none bg-transparent"
            />
          </div>
          <div className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {filteredHistory.length} Days Found
          </div>
        </div>
      </div>

      {/* SECTION 2: GLOBAL FEED AUDIT LOG (SECOND) */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-8 py-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Global Feed Audit Log</h3>
              <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Unified nutritional history for all farm locations</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-[10px] font-black text-rose-500 bg-rose-50 border border-rose-100 px-4 py-2 rounded-full uppercase tracking-widest">Aggregate Feed Log</span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th rowSpan={2} className="px-8 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] border-r border-slate-100">Consumption Date</th>
                <th colSpan={3} className="px-6 py-4 text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] text-center border-b border-slate-100 bg-slate-100/30">Total Daily Support</th>
                <th colSpan={2} className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] text-center border-b border-slate-100 bg-pink-50/10">Female Profile</th>
                <th colSpan={2} className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] text-center border-b border-slate-100 bg-blue-50/10">Male Profile</th>
              </tr>
              <tr className="bg-white border-b border-slate-100">
                <th className="px-4 py-4 text-[10px] font-black text-rose-600 uppercase tracking-widest text-center">KG Mass</th>
                <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Bundles</th>
                <th className="px-4 py-4 text-[10px] font-black text-slate-700 uppercase tracking-widest text-center bg-slate-100/20">Total Avg (g)</th>
                
                <th className="px-4 py-4 text-[10px] font-black text-pink-500 uppercase tracking-widest text-center">KG Feed</th>
                <th className="px-4 py-4 text-[10px] font-black text-pink-600 uppercase tracking-widest text-center border-l border-pink-50">Avg g/Bird</th>
                
                <th className="px-4 py-4 text-[10px] font-black text-blue-500 uppercase tracking-widest text-center">KG Feed</th>
                <th className="px-4 py-4 text-[10px] font-black text-blue-600 uppercase tracking-widest text-center border-l border-blue-50">Avg g/Bird</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-8 py-20 text-center">
                     <div className="flex flex-col items-center gap-4 opacity-20">
                        <Package className="w-16 h-16 text-slate-400" />
                        <span className="text-lg font-black uppercase tracking-widest">No Records Found for Selected Range</span>
                     </div>
                  </td>
                </tr>
              ) : (
                filteredHistory.map((entry, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6 border-r border-slate-100">
                      <div className="font-black text-slate-700">{entry.date}</div>
                    </td>
                    <td className="px-4 py-6 text-center">
                      <span className="text-xl font-black text-rose-600">{entry.totalFeedKg.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-6 text-center">
                      <span className="text-base font-black text-slate-400">{(entry.totalFeedKg / BUNDLE_CONVERSION).toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-6 text-center bg-slate-100/10">
                      <span className="text-base font-black text-slate-800">{entry.totalAvgG.toFixed(2)}<span className="text-[10px] font-bold text-slate-400 ml-1">g</span></span>
                    </td>
                    
                    <td className="px-4 py-6 text-center text-pink-500 font-bold bg-pink-50/5">
                      {entry.femaleFeedKg.toLocaleString()}
                    </td>
                    <td className="px-4 py-6 text-center border-l border-pink-50 bg-pink-50/20">
                      <span className="text-lg font-black text-pink-600">{entry.femaleAvgG.toFixed(2)}<span className="text-[10px] font-bold ml-1">g</span></span>
                    </td>
                    
                    <td className="px-4 py-6 text-center text-blue-500 font-bold bg-blue-50/5">
                      {entry.maleFeedKg.toLocaleString()}
                    </td>
                    <td className="px-4 py-6 text-center border-l border-blue-50 bg-blue-50/20">
                      <span className="text-lg font-black text-blue-600">{entry.maleAvgG.toFixed(2)}<span className="text-[10px] font-bold ml-1">g</span></span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 3: BATCH PERFORMANCE MATRIX (THIRD) */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl shadow-slate-200/50 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
               <Zap className="w-5 h-5 fill-amber-500" />
             </div>
             <h3 className="font-black text-slate-800 tracking-tight uppercase text-sm">Active Batch Performance Matrix</h3>
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-white border border-slate-200 px-4 py-2 rounded-full shadow-sm">Live Flock Auditing</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th rowSpan={2} className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-r border-slate-100">Flock Identifier</th>
                <th colSpan={2} className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center border-b border-slate-100 bg-indigo-50/20">Active Birds</th>
                <th colSpan={2} className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center border-b border-slate-100 bg-emerald-50/20">Feed Avg (G)</th>
                <th colSpan={2} className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center border-b border-slate-100 bg-rose-50/20">Today Mortality</th>
                <th rowSpan={2} className="px-8 py-6 text-[10px] font-black text-[#d4af37] uppercase tracking-[0.2em] text-center border-l border-slate-100">Production Yield</th>
              </tr>
              <tr className="bg-white border-b border-slate-100">
                <th className="px-4 py-3 text-[9px] font-black text-pink-500 uppercase tracking-widest text-center">Female</th>
                <th className="px-4 py-3 text-[9px] font-black text-blue-500 uppercase tracking-widest text-center">Male</th>
                <th className="px-4 py-3 text-[9px] font-black text-emerald-600 uppercase tracking-widest text-center">Female</th>
                <th className="px-4 py-3 text-[9px] font-black text-emerald-600 uppercase tracking-widest text-center">Male</th>
                <th className="px-4 py-3 text-[9px] font-black text-rose-500 uppercase tracking-widest text-center">Female</th>
                <th className="px-4 py-3 text-[9px] font-black text-rose-500 uppercase tracking-widest text-center">Male</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-center">
              {globalActiveStats.map(item => (
                <tr key={item.batchId} className={`${item.batchId === currentBatchId ? "bg-amber-50/20 border-l-4 border-l-amber-400" : "hover:bg-slate-50/50"} transition-all group`}>
                  <td className="px-8 py-6 text-left border-r border-slate-100">
                    <div className="font-black text-slate-700 group-hover:text-indigo-600 transition-colors">{item.name}</div>
                  </td>
                  <td className="px-4 py-6 text-xs font-black text-pink-600">{item.currentFemale.toLocaleString()}</td>
                  <td className="px-4 py-6 text-xs font-black text-blue-600">{item.currentMale.toLocaleString()}</td>
                  <td className="px-4 py-6 text-xs font-black text-slate-700 bg-emerald-50/10">{item.latestFemaleFeedAverage}g</td>
                  <td className="px-4 py-6 text-xs font-black text-slate-700 bg-emerald-50/10">{item.latestMaleFeedAverage}g</td>
                  <td className="px-4 py-6">
                    <span className={`text-xs font-black px-3 py-1 rounded-lg ${item.latestMortalityFemale > 0 ? 'bg-rose-50 text-rose-600' : 'text-slate-300'}`}>
                      {item.latestMortalityFemale}
                    </span>
                  </td>
                  <td className="px-4 py-6">
                    <span className={`text-xs font-black px-3 py-1 rounded-lg ${item.latestMortalityMale > 0 ? 'bg-rose-50 text-rose-600' : 'text-slate-300'}`}>
                      {item.latestMortalityMale}
                    </span>
                  </td>
                  <td className="px-8 py-6 border-l border-slate-100">
                    <span className={`text-sm font-black flex items-center justify-center gap-1 ${item.latestEggPercentage > 85 ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {item.latestEggPercentage}%
                      {item.latestEggPercentage > 90 && <Sparkles className="w-3 h-3 text-amber-400" />}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default ConsumptionRegistry;
