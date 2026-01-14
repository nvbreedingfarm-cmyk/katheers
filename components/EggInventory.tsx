
import React, { useState, useMemo } from 'react';
import { DailyEntry, EggOutEntry } from '../types';
import { 
  ShoppingCart, 
  Trash2, 
  Package, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calculator, 
  Egg, 
  XCircle,
  History,
  ArrowRight
} from 'lucide-react';

interface DailyGlobalStats {
  date: string;
  totalEggCount: number;
  eggPercentage: number;
}

interface EggInventoryProps {
  dailyEntries: DailyEntry[];
  eggOutEntries: EggOutEntry[];
  globalDailyHistory: DailyGlobalStats[];
  onAddEggOut: (entry: EggOutEntry) => void;
  onRemoveEggOut: (id: string) => void;
  isAdmin?: boolean;
}

const EggInventory: React.FC<EggInventoryProps> = ({ dailyEntries, eggOutEntries, globalDailyHistory, onAddEggOut, onRemoveEggOut, isAdmin = false }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState<number | ''>('');
  const [reason, setReason] = useState('Sale');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount <= 0) return;
    onAddEggOut({ id: crypto.randomUUID(), date, amount: Number(amount), reason });
    setAmount('');
  };

  // Unified Chronological Ledger Logic (Full Timeline for balance calculations)
  const ledgerData = useMemo(() => {
    const collectionDates = dailyEntries.map(e => e.date);
    const removalDates = eggOutEntries.map(e => e.date);
    const allDates = Array.from(new Set([...collectionDates, ...removalDates])).sort();

    let runningBalance = 0;

    return allDates.map(d => {
      const collections = dailyEntries.filter(e => e.date === d).reduce((sum, e) => sum + e.eggCount, 0);
      const removals = eggOutEntries.filter(e => e.date === d);
      const totalOut = removals.reduce((sum, r) => sum + r.amount, 0);
      
      const dailyNet = collections - totalOut;
      runningBalance += dailyNet;

      return {
        date: d,
        collections,
        totalOut,
        removals,
        dailyNet,
        runningBalance: Math.max(0, runningBalance)
      };
    });
  }, [dailyEntries, eggOutEntries]);

  // Filtered Summary Stats
  const summary = useMemo(() => {
    const start = filterStartDate || '0000-00-00';
    const end = filterEndDate || '9999-99-99';

    const inRangeCollections = dailyEntries.filter(e => e.date >= start && e.date <= end);
    const inRangeRemovals = eggOutEntries.filter(e => e.date >= start && e.date <= end);

    const totalIn = inRangeCollections.reduce((sum, e) => sum + e.eggCount, 0);
    const totalOut = inRangeRemovals.reduce((sum, e) => sum + e.amount, 0);
    
    // Balance at the end of the selected period
    const latestInPeriod = ledgerData.filter(l => l.date <= end).pop();
    const balance = latestInPeriod ? latestInPeriod.runningBalance : 0;

    return { 
      totalIn, 
      totalOut, 
      balance,
      isFiltered: filterStartDate !== '' || filterEndDate !== ''
    };
  }, [dailyEntries, eggOutEntries, filterStartDate, filterEndDate, ledgerData]);

  // Filtered view for the table
  const filteredLedger = useMemo(() => {
    const start = filterStartDate || '0000-00-00';
    const end = filterEndDate || '9999-99-99';
    return [...ledgerData]
      .filter(l => l.date >= start && l.date <= end)
      .reverse();
  }, [ledgerData, filterStartDate, filterEndDate]);

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-600 text-white rounded-2xl shadow-xl shadow-amber-100">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Egg Inventory & Outflow</h2>
            <p className="text-xs md:text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Registry of Collection vs Distribution</p>
          </div>
        </div>
      </div>

      {/* Stats Cards - Now responsive to filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">
            <Egg className="w-24 h-24 text-slate-900" />
          </div>
          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
            {summary.isFiltered ? 'Period Collection' : 'Lifetime Collection'}
          </h4>
          <div className="text-2xl md:text-3xl font-black text-slate-800">{summary.totalIn.toLocaleString()}</div>
          <div className="mt-2 text-[10px] font-bold text-emerald-500 uppercase flex items-center gap-1">
             <ArrowUpRight className="w-3 h-3" /> {summary.isFiltered ? 'Filtered Inflow' : 'Total Inflow'}
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">
            <ShoppingCart className="w-24 h-24 text-slate-900" />
          </div>
          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
            {summary.isFiltered ? 'Period Removal' : 'Total Removal'}
          </h4>
          <div className="text-2xl md:text-3xl font-black text-slate-800">{summary.totalOut.toLocaleString()}</div>
          <div className="mt-2 text-[10px] font-bold text-rose-500 uppercase flex items-center gap-1">
             <ArrowDownRight className="w-3 h-3" /> {summary.isFiltered ? 'Filtered Outflow' : 'Total Outflow'}
          </div>
        </div>

        <div className="bg-amber-600 p-6 md:p-8 rounded-[32px] text-white shadow-2xl shadow-amber-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Package className="w-24 h-24" />
          </div>
          <h4 className="text-[10px] font-black uppercase text-amber-100 tracking-widest mb-1">
            {summary.isFiltered ? 'Closing Balance (Period)' : 'Current Stock Balance'}
          </h4>
          <div className="text-3xl md:text-4xl font-black">{summary.balance.toLocaleString()}</div>
          <div className="mt-2 text-[10px] font-bold text-white/70 uppercase">Available Units</div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 p-4 md:p-6 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm no-print">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-50 rounded-xl text-slate-400">
            <Filter className="w-5 h-5" />
          </div>
          <span className="text-xs font-black uppercase text-slate-500 tracking-widest">Auditing Filters</span>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 w-full sm:w-auto">
            <span className="text-[10px] font-black text-slate-400 uppercase">From</span>
            <input 
              type="date" 
              value={filterStartDate} 
              onChange={e => setFilterStartDate(e.target.value)} 
              className="text-xs font-bold text-slate-700 outline-none bg-transparent" 
            />
          </div>
          <ArrowRight className="hidden sm:block w-4 h-4 text-slate-300" />
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 w-full sm:w-auto">
            <span className="text-[10px] font-black text-slate-400 uppercase">To</span>
            <input 
              type="date" 
              value={filterEndDate} 
              onChange={e => setFilterEndDate(e.target.value)} 
              className="text-xs font-bold text-slate-700 outline-none bg-transparent" 
            />
          </div>
          <button 
            onClick={() => { setFilterStartDate(''); setFilterEndDate(''); }}
            className="text-[10px] font-black text-slate-400 uppercase hover:text-slate-600 transition"
          >
            Clear Filter
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Removal Form */}
        {isAdmin && (
          <div className="lg:col-span-1 no-print">
            <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-200 shadow-sm sticky top-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <XCircle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Record Removal</h3>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Removal Date</label>
                  <input 
                    type="date" 
                    value={date} 
                    onChange={e => setDate(e.target.value)} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:ring-4 focus:ring-amber-100 transition" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Amount (Units)</label>
                  <input 
                    type="number" 
                    value={amount} 
                    onChange={e => setAmount(Number(e.target.value))} 
                    placeholder="e.g. 5000" 
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-xl font-black text-slate-800 outline-none focus:ring-4 focus:ring-amber-100 transition" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Removal Reason</label>
                  <select 
                    value={reason} 
                    onChange={e => setReason(e.target.value)} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:ring-4 focus:ring-amber-100 transition"
                  >
                    <option value="Sale">External Sale</option>
                    <option value="Hatchery">Internal Hatchery</option>
                    <option value="Damaged">Damaged/Broken</option>
                    <option value="Self Use">Farm/Staff Use</option>
                  </select>
                </div>
                <button 
                  type="submit" 
                  disabled={!amount}
                  className="w-full py-4 bg-amber-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-amber-100 hover:bg-amber-700 transition active:scale-95 disabled:opacity-50"
                >
                  Authorize Removal
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Ledger Table */}
        <div className={`${isAdmin ? "lg:col-span-3" : "lg:col-span-4"}`}>
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
             <div className="px-8 py-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/30">
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Unified Daily Ledger</h3>
                </div>
                <div className="flex items-center gap-3">
                   <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Inflow
                   </div>
                   <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      <div className="w-2 h-2 bg-rose-500 rounded-full"></div> Outflow
                   </div>
                </div>
             </div>
             
             <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                  <thead>
                     <tr className="bg-slate-50/50">
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-r border-slate-100">Date</th>
                        <th className="px-6 py-5 text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] text-center border-r border-slate-100">Collection (In)</th>
                        <th className="px-6 py-5 text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] text-center border-r border-slate-100">Removal (Out)</th>
                        <th className="px-8 py-5 text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] text-center bg-indigo-50/10">Closing Stock</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {filteredLedger.length === 0 ? (
                        <tr>
                           <td colSpan={4} className="px-8 py-20 text-center">
                              <div className="flex flex-col items-center gap-4 opacity-20">
                                 <Calculator className="w-16 h-16 text-slate-400" />
                                 <span className="text-lg font-black uppercase tracking-widest">No Transaction History</span>
                              </div>
                           </td>
                        </tr>
                     ) : (
                        filteredLedger.map((row, idx) => (
                           <React.Fragment key={row.date}>
                             <tr className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-8 py-5 border-r border-slate-100">
                                   <div className="font-black text-slate-700 flex items-center gap-2">
                                      {row.date}
                                   </div>
                                </td>
                                <td className="px-6 py-5 text-center border-r border-slate-100">
                                   <span className="text-base font-black text-emerald-600">{row.collections > 0 ? row.collections.toLocaleString() : '-'}</span>
                                </td>
                                <td className="px-6 py-5 text-center border-r border-slate-100">
                                   <span className="text-base font-black text-rose-600">{row.totalOut > 0 ? row.totalOut.toLocaleString() : '-'}</span>
                                </td>
                                <td className="px-8 py-5 text-center bg-indigo-50/5">
                                   <span className="text-xl font-black text-indigo-700">{row.runningBalance.toLocaleString()}</span>
                                </td>
                             </tr>
                             {/* Individual removals list if they exist */}
                             {row.removals.length > 0 && (
                               <tr className="bg-slate-50/30">
                                 <td colSpan={4} className="px-8 py-2 border-b border-slate-100">
                                    <div className="flex flex-wrap gap-2">
                                       {row.removals.map(rem => (
                                          <div key={rem.id} className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1 rounded-lg shadow-sm">
                                             <span className="text-[9px] font-black text-slate-400 uppercase">{rem.reason}</span>
                                             <span className="text-xs font-bold text-rose-500">-{rem.amount.toLocaleString()}</span>
                                             {isAdmin && (
                                                <button 
                                                   onClick={() => onRemoveEggOut(rem.id)}
                                                   className="p-1 hover:text-rose-600 text-slate-300 transition"
                                                >
                                                   <Trash2 className="w-3 h-3" />
                                                </button>
                                             )}
                                          </div>
                                       ))}
                                    </div>
                                 </td>
                               </tr>
                             )}
                           </React.Fragment>
                        ))
                     )}
                  </tbody>
               </table>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EggInventory;
