
import React, { useState, useMemo } from 'react';
import { FeedStock, DailyEntry } from '../types';
import { Scale, Plus, Trash2, Calendar, Truck, PackageCheck, TrendingDown, Info, History, FileSpreadsheet, Filter, Package, Activity } from 'lucide-react';
import { APP_CONFIG } from '../config';

interface FeedManagementProps {
  feedStocks: FeedStock[];
  onAddStock: (stock: FeedStock) => void;
  onRemoveStock: (id: string) => void;
  dailyEntries: DailyEntry[];
  isAdmin?: boolean;
}

const BUNDLE_KG = 60;

const FeedManagement: React.FC<FeedManagementProps> = ({ feedStocks, onAddStock, onRemoveStock, dailyEntries, isAdmin = false }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amountKg, setAmountKg] = useState<number | ''>('');
  const [amountBundles, setAmountBundles] = useState<number | ''>('');
  
  const [exportStartDate, setExportStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
  const [exportEndDate, setExportEndDate] = useState(new Date().toISOString().split('T')[0]);

  const today = new Date().toISOString().split('T')[0];

  const totals = useMemo(() => {
    const totalReceived = feedStocks.reduce((sum, f) => sum + f.amountKg, 0);
    const totalConsumed = dailyEntries.reduce((sum, e) => sum + (e.femaleFeed || 0) + (e.maleFeed || 0), 0);
    const todayConsumed = dailyEntries
      .filter(e => e.date === today)
      .reduce((sum, e) => sum + (e.femaleFeed || 0) + (e.maleFeed || 0), 0);
    
    const closingStock = totalReceived - totalConsumed;

    return {
      totalReceived,
      totalConsumed,
      closingStock,
      todayConsumed
    };
  }, [feedStocks, dailyEntries, today]);

  const handleKgChange = (val: number | '') => {
    setAmountKg(val);
    if (val === '' || val === 0) {
      setAmountBundles('');
    } else {
      setAmountBundles(Number((val / BUNDLE_KG).toFixed(2)));
    }
  };

  const handleBundlesChange = (val: number | '') => {
    setAmountBundles(val);
    if (val === '' || val === 0) {
      setAmountKg('');
    } else {
      setAmountKg(Number((val * BUNDLE_KG).toFixed(2)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amountKg || amountKg <= 0) return;

    onAddStock({
      id: crypto.randomUUID(),
      date,
      amountKg: Number(amountKg)
    });

    setAmountKg('');
    setAmountBundles('');
  };

  const handleExportCSV = () => {
    const start = new Date(exportStartDate).getTime();
    const end = new Date(exportEndDate).getTime();
    const stockHeader = `FEED STOCK ARRIVALS\nDate,Bundles,Amount (KG)\n`;
    const stockRows = feedStocks
      .filter(s => {
        const d = new Date(s.date).getTime();
        return d >= start && d <= end;
      })
      .map(s => `${s.date},${(s.amountKg / BUNDLE_KG).toFixed(2)},${s.amountKg}`)
      .join("\n");
    const csvContent = "\ufeff" + stockHeader + stockRows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Feed_Report.csv`);
    link.click();
  };

  const sortedStocks = [...feedStocks].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100">
            <Scale className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Feed Inventory Management</h2>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Audit of Nutritional Inflow & Consumption</p>
          </div>
        </div>
      </div>

      <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm no-print">
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">From</span>
            <input type="date" value={exportStartDate} onChange={e => setExportStartDate(e.target.value)} className="px-4 py-2 bg-white border border-emerald-100 rounded-xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">To</span>
            <input type="date" value={exportEndDate} onChange={e => setExportEndDate(e.target.value)} className="px-4 py-2 bg-white border border-emerald-100 rounded-xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <button onClick={handleExportCSV} className="w-full sm:w-auto px-8 py-3 bg-emerald-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition active:scale-95 shadow-lg shadow-emerald-100">
            Download Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <InventoryCard 
          title="Closing Daily Stock" 
          value={totals.closingStock} 
          icon={<PackageCheck className="w-6 h-6" />} 
          bgColor="bg-emerald-50" textColor="text-emerald-700" borderColor="border-emerald-100" iconColor="text-emerald-600"
        />
        <InventoryCard 
          title="Today's Consumption" 
          value={totals.todayConsumed} 
          icon={<TrendingDown className="w-6 h-6" />} 
          bgColor="bg-rose-50" textColor="text-rose-700" borderColor="border-rose-100" iconColor="text-rose-600"
        />
        <InventoryCard 
          title="Total Consumption" 
          value={totals.totalConsumed} 
          icon={<History className="w-6 h-6" />} 
          bgColor="bg-indigo-50" textColor="text-indigo-700" borderColor="border-indigo-100" iconColor="text-indigo-600"
        />
        <InventoryCard 
          title="Total Receipts" 
          value={totals.totalReceived} 
          icon={<Truck className="w-6 h-6" />} 
          bgColor="bg-amber-50" textColor="text-amber-700" borderColor="border-amber-100" iconColor="text-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {isAdmin && (
          <div className="col-span-1">
            <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm sticky top-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                  <Plus className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Receive Stock</h3>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Arrival Date</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 focus:ring-4 focus:ring-indigo-100 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Bundles</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={amountBundles} 
                      onChange={e => handleBundlesChange(e.target.value === '' ? '' : Number(e.target.value))} 
                      placeholder="0" 
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl font-black text-xl text-slate-800 focus:ring-4 focus:ring-indigo-100 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Amount (KG)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={amountKg} 
                      onChange={e => handleKgChange(e.target.value === '' ? '' : Number(e.target.value))} 
                      placeholder="0" 
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl font-black text-xl text-slate-800 focus:ring-4 focus:ring-indigo-100 outline-none" 
                    />
                  </div>
                </div>
                <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition active:scale-95">
                  Save Stock Entry
                </button>
              </form>
            </div>
          </div>
        )}

        <div className={isAdmin ? "col-span-2" : "col-span-3"}>
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden h-full">
            <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/30">
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-indigo-600" />
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Arrivals Registry</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Bundles</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">KG Quantity</th>
                    {isAdmin && <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedStocks.length === 0 ? (
                    <tr>
                      <td colSpan={isAdmin ? 4 : 3} className="px-8 py-20 text-center text-slate-400">No arrivals recorded yet.</td>
                    </tr>
                  ) : (
                    sortedStocks.map(stock => (
                      <tr key={stock.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="font-black text-slate-700">{stock.date}</div>
                        </td>
                        <td className="px-8 py-5 text-right font-black text-indigo-400 text-base">
                          {(stock.amountKg / BUNDLE_KG).toFixed(2)} <span className="text-[10px] font-bold text-slate-300 ml-1">BNDL</span>
                        </td>
                        <td className="px-8 py-5 text-right font-black text-indigo-600 text-lg">
                          {stock.amountKg.toLocaleString()} <span className="text-[10px] font-bold text-slate-300 ml-1">KG</span>
                        </td>
                        {isAdmin && (
                          <td className="px-8 py-5 text-center">
                            <button onClick={() => onRemoveStock(stock.id)} className="p-3 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </td>
                        )}
                      </tr>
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

const InventoryCard: React.FC<{title: string; value: number; icon: React.ReactNode; bgColor: string; textColor: string; borderColor: string; iconColor: string;}> = ({ title, value, icon, bgColor, textColor, borderColor, iconColor }) => {
  const bundles = value / BUNDLE_KG;
  return (
    <div className={`p-8 rounded-[32px] border ${borderColor} ${bgColor} shadow-sm relative overflow-hidden transition group hover:shadow-xl flex flex-col justify-between h-full`}>
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className={`p-2.5 bg-white rounded-2xl shadow-sm ${iconColor} transition-transform group-hover:scale-110`}>
            {icon}
          </div>
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">{title}</h4>
        </div>
        
        <div className="space-y-4">
          <div>
            <div className={`text-2xl md:text-3xl font-black ${textColor} tracking-tight leading-none`}>
              {value.toLocaleString()} <span className="text-sm font-bold opacity-60">KG</span>
            </div>
          </div>
          
          <div className="pt-4 border-t border-slate-200/50 flex items-center justify-between">
            <div className="flex flex-col">
              <span className={`text-xl font-black ${textColor}`}>{bundles.toFixed(2)}</span>
              <span className="text-[8px] font-black uppercase tracking-widest opacity-50">Bundles</span>
            </div>
            <div className={`p-1.5 bg-white/50 rounded-lg ${iconColor} opacity-50`}>
              <Package className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
      
      <div className={`absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 transition-transform ${iconColor}`}>
         {icon}
      </div>
    </div>
  );
};

export default FeedManagement;
