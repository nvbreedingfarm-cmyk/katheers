
import React, { useState, useMemo } from 'react';
import { Skull, Filter, Calendar, Activity, Bird, ArrowRight, ArrowDownRight, Users, Info, TrendingUp } from 'lucide-react';

interface MortalityRegistryProps {
  history: any[];
  farmSummary: any;
}

const MortalityRegistry: React.FC<MortalityRegistryProps> = ({ history, farmSummary }) => {
  const [startDate, setStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const filteredHistory = useMemo(() => {
    return history
      .filter(h => h.date >= startDate && h.date <= endDate)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [history, startDate, endDate]);

  const periodStats = useMemo(() => {
    return filteredHistory.reduce((acc, curr) => ({
      females: acc.females + (curr.mortalityFemale || 0),
      males: acc.males + (curr.mortalityMale || 0),
    }), { females: 0, males: 0 });
  }, [filteredHistory]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 pb-12 space-y-6">
      
      {/* SECTION 1: REGISTRY CONTROLS CARD */}
      <div className="bg-white border border-slate-200 p-5 rounded-3xl flex flex-col lg:flex-row items-center justify-between gap-4 shadow-sm no-print">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
            <Filter className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-400">Health Filters</h4>
            <p className="text-xs text-slate-700 font-bold">Audit History Range</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 w-full sm:w-auto">
            <span className="text-[9px] font-black text-slate-400 uppercase">From</span>
            <input 
              type="date" 
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="text-xs font-bold text-slate-700 outline-none bg-transparent"
            />
          </div>
          <ArrowRight className="hidden sm:block w-3 h-3 text-slate-300" />
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 w-full sm:w-auto">
            <span className="text-[9px] font-black text-slate-400 uppercase">To</span>
            <input 
              type="date" 
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="text-xs font-bold text-slate-700 outline-none bg-transparent"
            />
          </div>
          <div className="px-4 py-1.5 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" />
            {filteredHistory.length} Days
          </div>
        </div>
      </div>

      {/* LINE 1: LIVE TOTAL TAB */}
      <div className="max-w-md">
        <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between shadow-sm group hover:border-indigo-300 transition-colors">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="p-1.5 bg-indigo-50 rounded-lg group-hover:bg-indigo-600 transition-colors">
                <Bird className="w-3.5 h-3.5 text-indigo-600 group-hover:text-white" />
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Live Total</span>
            </div>
            <span className="text-2xl font-black text-slate-800">{farmSummary.totalBirds.toLocaleString()}</span>
          </div>
          <div className="bg-indigo-50 px-3 py-1.5 rounded-xl text-center border border-indigo-100">
            <span className="text-[14px] font-black text-indigo-600 block leading-none">Flock</span>
            <span className="text-[7px] font-black text-indigo-400 uppercase tracking-widest">Active</span>
          </div>
        </div>
      </div>

      {/* LINE 2: LIVE FEMALES & MALES SIDE BY SIDE */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
        <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between shadow-sm group hover:border-pink-300 transition-colors">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="p-1.5 bg-pink-50 rounded-lg group-hover:bg-pink-500 transition-colors">
                <Users className="w-3.5 h-3.5 text-pink-500 group-hover:text-white" />
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Live Females</span>
            </div>
            <span className="text-2xl font-black text-slate-800">{farmSummary.totalFemales.toLocaleString()}</span>
          </div>
          <div className="bg-pink-50 px-3 py-1.5 rounded-xl text-center border border-pink-100">
             <span className="text-[14px] font-black text-pink-600 block leading-none">F</span>
             <span className="text-[7px] font-black text-pink-400 uppercase tracking-widest">Birds</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between shadow-sm group hover:border-blue-300 transition-colors">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="p-1.5 bg-blue-50 rounded-lg group-hover:bg-blue-500 transition-colors">
                <Users className="w-3.5 h-3.5 text-blue-500 group-hover:text-white" />
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Live Males</span>
            </div>
            <span className="text-2xl font-black text-slate-800">{farmSummary.totalMales.toLocaleString()}</span>
          </div>
          <div className="bg-blue-50 px-3 py-1.5 rounded-xl text-center border border-blue-100">
             <span className="text-[14px] font-black text-blue-600 block leading-none">M</span>
             <span className="text-[7px] font-black text-blue-400 uppercase tracking-widest">Birds</span>
          </div>
        </div>
      </div>

      {/* LINE 3: INDIVIDUAL MORTALITY STATS (Detail Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">
            <Skull className="w-16 h-16 text-pink-600" />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-pink-50 text-pink-600 rounded-xl">
              <Activity className="w-4 h-4" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Female Mortality (Period)</h4>
          </div>
          <div className="text-4xl font-black text-slate-800 mb-1">{periodStats.females.toLocaleString()}</div>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Documented Losses</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">
            <Skull className="w-16 h-16 text-blue-600" />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Activity className="w-4 h-4" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Male Mortality (Period)</h4>
          </div>
          <div className="text-4xl font-black text-slate-800 mb-1">{periodStats.males.toLocaleString()}</div>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Documented Losses</p>
        </div>
      </div>

      {/* LINE 4: PERIOD LOSS TAB */}
      <div className="max-w-md">
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center justify-between shadow-sm group hover:bg-rose-600 transition-all duration-300">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="p-1.5 bg-white rounded-lg group-hover:bg-rose-100 transition-colors">
                <Skull className="w-3.5 h-3.5 text-rose-600" />
              </div>
              <span className="text-[8px] font-black text-rose-400 group-hover:text-rose-100 uppercase tracking-widest block">Period Loss</span>
            </div>
            <span className="text-2xl font-black text-rose-700 group-hover:text-white transition-colors">
              {(periodStats.females + periodStats.males).toLocaleString()}
            </span>
          </div>
          <div className="bg-rose-100 px-3 py-1.5 rounded-xl text-center border border-rose-200 group-hover:bg-rose-700 group-hover:border-rose-500">
             <span className="text-[14px] font-black text-rose-600 group-hover:text-white block leading-none">RIP</span>
             <span className="text-[7px] font-black text-rose-400 group-hover:text-rose-200 uppercase tracking-widest text-center">Loss</span>
          </div>
        </div>
      </div>

      {/* SECTION 4: MORTALITY LEDGER TABLE */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
              <Skull className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Daily Mortality Registry</h3>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Detailed Health & Attrition Audit</p>
            </div>
          </div>
          <span className="text-[9px] font-black text-rose-600 bg-rose-50 border border-rose-100 px-4 py-1.5 rounded-full uppercase tracking-widest">Verified Records</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-r border-slate-100">Reporting Date</th>
                <th className="px-6 py-4 text-[10px] font-black text-pink-500 uppercase tracking-[0.2em] text-center border-r border-slate-100">Female Loss</th>
                <th className="px-6 py-4 text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] text-center border-r border-slate-100">Male Loss</th>
                <th className="px-6 py-4 text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] text-center">Reason for Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                     <div className="flex flex-col items-center gap-4 opacity-20">
                        <Skull className="w-14 h-14 text-slate-400" />
                        <span className="text-base font-black uppercase tracking-widest">No Health Records Found</span>
                     </div>
                  </td>
                </tr>
              ) : (
                filteredHistory.map((entry, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5 border-r border-slate-100">
                      <div className="font-black text-slate-700 text-sm">{entry.date}</div>
                    </td>
                    <td className="px-6 py-5 text-center border-r border-slate-100 bg-pink-50/5">
                      <span className={`text-lg font-black ${entry.mortalityFemale > 0 ? 'text-pink-600' : 'text-slate-200'}`}>
                        {entry.mortalityFemale || 0}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-center border-r border-slate-100 bg-blue-50/5">
                      <span className={`text-lg font-black ${entry.mortalityMale > 0 ? 'text-blue-600' : 'text-slate-200'}`}>
                        {entry.mortalityMale || 0}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {entry.mortalityReason ? (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 border border-rose-100 rounded-full text-[10px] font-black text-rose-600 uppercase">
                            <Info className="w-3 h-3" />
                            {entry.mortalityReason}
                          </div>
                        ) : (
                          <span className="text-slate-200 font-bold uppercase text-[8px]">Unspecified</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default MortalityRegistry;
