
import React, { useState, useEffect, useMemo } from 'react';
import { Batch, CalculatedDailyStats, FeedStock, EggOutEntry, DailyEntry } from '../types';
import { 
  Printer, 
  FileText, 
  Calendar, 
  FileCheck, 
  LayoutList, 
  Bird, 
  Egg, 
  Scale, 
  Skull, 
  Award, 
  Users, 
  PenTool, 
  Filter, 
  XCircle, 
  Package,
  TrendingUp,
  ChevronRight
} from 'lucide-react';
// Import APP_CONFIG to provide access to versioning and farm details
import { APP_CONFIG } from '../config';

interface ReportsProps {
  batch: Batch;
  stats: CalculatedDailyStats[];
  allEntries?: DailyEntry[];
  feedStocks?: FeedStock[];
  eggOutEntries?: EggOutEntry[];
  globalDailyHistory?: any[];
  defaultMode?: 'history' | 'daily';
}

const Reports: React.FC<ReportsProps> = ({ 
  batch, 
  stats, 
  allEntries = [], 
  feedStocks = [], 
  eggOutEntries = [], 
  globalDailyHistory = [], 
  defaultMode = 'daily'
}) => {
  const [reportMode, setReportMode] = useState<'history' | 'daily'>(defaultMode);
  
  const [selectedDate, setSelectedDate] = useState(
    globalDailyHistory.length > 0 ? globalDailyHistory[0].date : new Date().toISOString().split('T')[0]
  );

  const [filterStartDate, setFilterStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [filterEndDate, setFilterEndDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setReportMode(defaultMode);
  }, [defaultMode]);

  const currentFarmDayStats = globalDailyHistory.find(s => s.date === selectedDate);
  
  const inventoryAsOfSelectedDate = useMemo(() => {
    if (!selectedDate) return { feedClosing: 0, eggBalance: 0 };
    const totalFeedReceived = feedStocks.filter(s => s.date <= selectedDate).reduce((sum, s) => sum + s.amountKg, 0);
    const totalFeedConsumed = allEntries.filter(e => e.date <= selectedDate).reduce((sum, e) => sum + e.femaleFeed + e.maleFeed, 0);
    const feedClosing = totalFeedReceived - totalFeedConsumed;
    const totalEggsProduced = allEntries.filter(e => e.date <= selectedDate).reduce((sum, e) => sum + e.eggCount, 0);
    const totalEggsRemoved = eggOutEntries.filter(e => e.date <= selectedDate).reduce((sum, e) => sum + e.amount, 0);
    const eggBalance = totalEggsProduced - totalEggsRemoved;
    return { feedClosing: Number(feedClosing.toFixed(2)), eggBalance };
  }, [selectedDate, feedStocks, allEntries, eggOutEntries]);

  const filteredBatchHistoryStats = useMemo(() => {
    return [...stats]
      .filter(s => s.date >= filterStartDate && s.date <= filterEndDate)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [stats, filterStartDate, filterEndDate]);

  const handlePrint = () => {
    if (reportMode !== 'daily') {
      setReportMode('daily');
      setTimeout(() => window.print(), 300);
    } else window.print();
  };

  const formattedDateDisplay = useMemo(() => {
    if (!selectedDate) return '';
    const [y, m, d] = selectedDate.split('-');
    const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
    const day = dateObj.getDate().toString().padStart(2, '0');
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const year = dateObj.getFullYear();
    const dayName = dateObj.toLocaleDateString('en-GB', { weekday: 'long' });
    return `${day}-${month}-${year} (${dayName})`;
  }, [selectedDate]);

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-[#4a3728] tracking-tight flex items-center gap-3">
            <div className="p-2 bg-[#d4af37] rounded-lg shadow-lg shadow-amber-100">
              <Award className="w-6 h-6 text-white" />
            </div>
            Farm Intelligence Registry
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Overall Farm & Batch Performance Analytics</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-slate-100 p-1.5 rounded-xl mr-2">
            <button onClick={() => setReportMode('daily')} className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${reportMode === 'daily' ? 'bg-white text-[#8b6b23] shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>
              <FileCheck className="w-3.5 h-3.5" />Farm Overall Daily
            </button>
            <button onClick={() => setReportMode('history')} className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${reportMode === 'history' ? 'bg-white text-[#8b6b23] shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>
              <LayoutList className="w-3.5 h-3.5" />Batch Specific History
            </button>
          </div>
          
          <button onClick={handlePrint} className="flex items-center gap-3 px-8 py-2.5 bg-[#4a3728] text-white rounded-xl font-bold hover:bg-[#32251b] transition shadow-xl">
            <Printer className="w-4 h-4" />Print Registry
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="no-print bg-[#fdfbf7] p-4 rounded-2xl border border-[#e5dcc3] flex flex-col md:flex-row md:items-center gap-6">
        {reportMode === 'daily' ? (
          <>
            <div className="flex items-center gap-2 text-[#8b6b23]">
              <Calendar className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-widest">Select Sheet Date:</span>
            </div>
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="px-4 py-2 border border-[#d4af37]/30 rounded-xl text-sm font-bold focus:ring-2 focus:ring-[#d4af37] outline-none w-full md:max-w-[220px] bg-white shadow-sm" />
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 text-[#8b6b23]"><Filter className="w-5 h-5" /><span className="text-sm font-bold uppercase tracking-widest">Archive Range:</span></div>
            <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-[#d4af37]/20 shadow-sm w-full sm:w-auto">
                <span className="text-[10px] font-black text-slate-400 uppercase">From</span>
                <input type="date" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} className="text-sm font-bold text-[#4a3728] outline-none bg-transparent" />
              </div>
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-[#d4af37]/20 shadow-sm w-full sm:w-auto">
                <span className="text-[10px] font-black text-slate-400 uppercase">To</span>
                <input type="date" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} className="text-sm font-bold text-[#4a3728] outline-none bg-transparent" />
              </div>
              <button onClick={() => { setFilterStartDate(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]); setFilterEndDate(new Date().toISOString().split('T')[0]); }} className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase text-[#8b6b23] hover:text-[#4a3728] transition-colors"><XCircle className="w-3.5 h-3.5" />Reset</button>
            </div>
          </>
        )}
      </div>

      <div className="bg-[#f2efe9] p-4 md:p-8 rounded-[40px] overflow-hidden print:p-0 print:bg-white flex flex-col items-center">
        {reportMode === 'daily' && (
          <div className="a4-sheet-preview bg-[#fffdfa] shadow-2xl print:shadow-none print:w-[210mm] print:h-[297mm] relative border-[20px] border-[#f4ead5] print:border-[16px] flex flex-col">
            {/* Elegant Background Accents */}
            <div className="absolute top-4 right-4 w-32 h-32 border-t-2 border-r-2 border-[#d4af37] opacity-20"></div>
            <div className="absolute bottom-4 left-4 w-32 h-32 border-b-2 border-l-2 border-[#d4af37] opacity-20"></div>
            
            {currentFarmDayStats ? (
              <div className="flex-1 flex flex-col p-[12mm] relative z-10 space-y-6">
                {/* Grand Header */}
                <div className="text-center border-b-2 border-[#d4af37]/30 pb-6 mb-2">
                  <div className="inline-flex items-center justify-center p-3.5 bg-[#4a3728] rounded-full border-2 border-[#d4af37] mb-3 shadow-xl">
                    <Award className="w-8 h-8 text-[#d4af37]" />
                  </div>
                  <h1 className="text-4xl font-black text-[#4a3728] tracking-[0.15em] uppercase leading-tight mb-1">KATHEER PARENT</h1>
                  <div className="flex items-center justify-center gap-4">
                    <div className="h-[2px] w-16 bg-gradient-to-r from-transparent to-[#d4af37]"></div>
                    <span className="text-[10px] font-black tracking-[0.4em] text-[#8b6b23] uppercase">Consolidated Daily Registry</span>
                    <div className="h-[2px] w-16 bg-gradient-to-l from-transparent to-[#d4af37]"></div>
                  </div>
                </div>

                {/* Scope & Date Info */}
                <div className="flex justify-between items-end border-b border-[#f4ead5] pb-3 px-2">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-[#8b6b23] uppercase tracking-[0.2em] block">Reporting Context</span>
                    <div className="text-2xl font-black text-[#4a3728] flex items-center gap-2">
                      <span className="w-1 h-6 bg-[#d4af37] rounded-full"></span>
                      Farm Overview
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="text-[9px] font-black text-[#8b6b23] uppercase tracking-[0.2em] block">Registry Timestamp</span>
                    <div className="text-2xl font-black text-[#4a3728]">{formattedDateDisplay}</div>
                  </div>
                </div>

                {/* Core Metrics Grid */}
                <div className="grid grid-cols-2 gap-6">
                  {/* Global Population Card */}
                  <div className="bg-[#fdfbf7] border-2 border-[#f4ead5] rounded-[24px] p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 border-b border-[#f4ead5] pb-2">
                      <Users className="w-4 h-4 text-[#8b6b23]" />
                      <h3 className="text-[10px] font-black text-[#4a3728] uppercase tracking-[0.2em]">Population Inventory</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center bg-white/50 p-2 rounded-lg border border-[#f4ead5]/50">
                        <span className="text-[11px] font-bold text-slate-500 uppercase">Female Flock</span>
                        <span className="text-xl font-black text-[#4a3728]">{currentFarmDayStats.currentFemaleCount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center bg-white/50 p-2 rounded-lg border border-[#f4ead5]/50">
                        <span className="text-[11px] font-bold text-slate-500 uppercase">Male Flock</span>
                        <span className="text-xl font-black text-[#4a3728]">{currentFarmDayStats.currentMaleCount.toLocaleString()}</span>
                      </div>
                      <div className="pt-2 border-t-2 border-[#d4af37]/20 flex justify-between items-center px-1">
                        <span className="text-[9px] font-black text-[#8b6b23] uppercase">Consolidated Total</span>
                        <span className="text-2xl font-black text-[#8b6b23]">{(currentFarmDayStats.currentFemaleCount + currentFarmDayStats.currentMaleCount).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Production Yield Card */}
                  <div className="bg-[#fdfbf7] border-2 border-[#f4ead5] rounded-[24px] p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 border-b border-[#f4ead5] pb-2">
                      <Egg className="w-4 h-4 text-[#d4af37]" />
                      <h3 className="text-[10px] font-black text-[#4a3728] uppercase tracking-[0.2em]">Production Yield</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-slate-500 uppercase">Daily Collection</span>
                        <span className="text-3xl font-black text-[#4a3728] tracking-tight">{currentFarmDayStats.totalEggCount.toLocaleString()} <span className="text-[11px] font-bold text-slate-400">UNITS</span></span>
                      </div>
                      <div className="flex justify-between items-center text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
                        <span className="text-[10px] font-black uppercase">Damaged Count</span>
                        <span className="text-lg font-black">{currentFarmDayStats.totalDamagedEggCount.toLocaleString()}</span>
                      </div>
                      <div className="pt-2 border-t-2 border-[#d4af37]/30 flex justify-between items-center px-1">
                        <span className="text-[9px] font-black text-[#8b6b23] uppercase">Aggregate Yield %</span>
                        <span className="text-3xl font-black text-[#d4af37]">{currentFarmDayStats.eggPercentage.toFixed(2)}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Combined Nutrition Section - Refactored for Sophistication */}
                  <div className="col-span-2 bg-[#fdfbf7] border-2 border-[#d4af37]/20 rounded-[32px] p-6 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#d4af37]"></div>
                    <div className="flex items-center justify-between mb-6 border-b border-[#f4ead5] pb-3">
                      <div className="flex items-center gap-3">
                        <Scale className="w-5 h-5 text-[#8b6b23]" />
                        <h3 className="text-[11px] font-black text-[#4a3728] uppercase tracking-[0.3em]">Nutritional Distribution Audit</h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      {/* Farm-Wide Nutrition (Blue Theme for consistency) */}
                      <div className="bg-white border border-[#f4ead5] p-4 rounded-2xl flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 mb-1">
                            <div className="p-1 bg-blue-600 rounded-md">
                              <TrendingUp className="w-3 h-3 text-white" />
                            </div>
                            <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest block">Farm-Wide (KG)</span>
                          </div>
                          <span className="text-2xl font-black text-[#4a3728]">{currentFarmDayStats.totalFeedKg.toLocaleString()}</span>
                        </div>
                        <div className="bg-[#f4ead5] px-4 py-2 rounded-xl text-center border border-[#d4af37]/20">
                          <span className="text-[20px] font-black text-[#4a3728] block leading-none">{currentFarmDayStats.totalAvgG.toFixed(2)}</span>
                          <span className="text-[8px] font-black text-[#8b6b23] uppercase tracking-widest">g / bird</span>
                        </div>
                      </div>

                      {/* Female Nutrition */}
                      <div className="bg-white border border-[#f4ead5] p-4 rounded-2xl flex items-center justify-between">
                        <div className="space-y-1">
                          <span className="text-[8px] font-black text-[#8b6b23] uppercase tracking-widest block mb-1">Female Intake (KG)</span>
                          <span className="text-2xl font-black text-[#4a3728]">{currentFarmDayStats.femaleFeedKg.toLocaleString()}</span>
                        </div>
                        <div className="bg-[#f4ead5] px-4 py-2 rounded-xl text-center border border-[#d4af37]/20">
                          <span className="text-[20px] font-black text-[#4a3728] block leading-none">{currentFarmDayStats.femaleAvgG.toFixed(2)}</span>
                          <span className="text-[8px] font-black text-[#8b6b23] uppercase tracking-widest">g / bird</span>
                        </div>
                      </div>

                      {/* Male Nutrition */}
                      <div className="bg-white border border-[#f4ead5] p-4 rounded-2xl flex items-center justify-between">
                        <div className="space-y-1">
                          <span className="text-[8px] font-black text-[#8b6b23] uppercase tracking-widest block mb-1">Male Intake (KG)</span>
                          <span className="text-2xl font-black text-[#4a3728]">{currentFarmDayStats.maleFeedKg.toLocaleString()}</span>
                        </div>
                        <div className="bg-[#f4ead5] px-4 py-2 rounded-xl text-center border border-[#d4af37]/20">
                          <span className="text-[20px] font-black text-[#4a3728] block leading-none">{currentFarmDayStats.maleAvgG.toFixed(2)}</span>
                          <span className="text-[8px] font-black text-[#8b6b23] uppercase tracking-widest">g / bird</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Health & Inventory Balance Summary */}
                  <div className="col-span-2 grid grid-cols-2 gap-6">
                    <div className="bg-white border border-[#f4ead5] rounded-[24px] p-5">
                       <div className="flex items-center gap-2 mb-3 border-b border-rose-100 pb-1">
                         <Skull className="w-4 h-4 text-rose-400" />
                         <h3 className="text-[9px] font-black text-[#4a3728] uppercase tracking-widest">Population Mortality</h3>
                       </div>
                       <div className="flex items-center justify-between">
                          <div className="flex gap-6">
                             <div><span className="text-[8px] font-bold text-slate-400 uppercase">Fem Loss</span><span className="text-xl font-black text-[#4a3728]">{currentFarmDayStats.mortalityFemale}</span></div>
                             <div><span className="text-[8px] font-bold text-slate-400 uppercase">Male Loss</span><span className="text-xl font-black text-[#4a3728]">{currentFarmDayStats.mortalityMale}</span></div>
                          </div>
                          <div className="text-right">
                             <span className="text-[10px] font-black text-rose-600 uppercase block tracking-tighter">Daily Total</span>
                             <span className="text-3xl font-black text-rose-700 leading-none">{currentFarmDayStats.mortalityFemale + currentFarmDayStats.mortalityMale}</span>
                          </div>
                       </div>
                    </div>

                    <div className="bg-white border border-[#f4ead5] rounded-[24px] p-5">
                       <div className="flex items-center gap-2 mb-3 border-b border-indigo-100 pb-1">
                         <Package className="w-4 h-4 text-[#8b6b23]" />
                         <h3 className="text-[9px] font-black text-[#4a3728] uppercase tracking-widest">Closing Inventory Balance</h3>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="border-r border-[#f4ead5] pr-2">
                             <span className="text-[7px] font-black text-[#8b6b23] uppercase tracking-widest block mb-0.5">Feed (KG)</span>
                             <span className="text-lg font-black text-[#4a3728]">{inventoryAsOfSelectedDate.feedClosing.toLocaleString()}</span>
                          </div>
                          <div className="pl-1">
                             <span className="text-[7px] font-black text-[#8b6b23] uppercase tracking-widest block mb-0.5">Eggs (Units)</span>
                             <span className="text-lg font-black text-[#4a3728]">{inventoryAsOfSelectedDate.eggBalance.toLocaleString()}</span>
                          </div>
                       </div>
                    </div>
                  </div>
                </div>

                {/* Log Section */}
                <div className="flex-grow min-h-0 flex flex-col pt-2">
                  <div className="flex items-center gap-3 mb-2 px-2">
                    <PenTool className="w-4 h-4 text-[#8b6b23]" />
                    <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-[#8b6b23]">Field Intelligence & Observations</h4>
                  </div>
                  <div 
                    className="flex-grow bg-[#fdfbf7] border-2 border-[#f4ead5] rounded-[24px] p-6 text-[#4a3728] text-lg leading-relaxed whitespace-pre-wrap font-serif italic shadow-inner"
                    style={{ fontFamily: "'Times New Roman', Times, serif" }}
                  >
                    {currentFarmDayStats.notes ? currentFarmDayStats.notes : <span className="text-slate-300">No field notes documented for this cycle.</span>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center h-full text-[#d4af37] gap-4 opacity-30">
                <XCircle className="w-24 h-24" />
                <span className="text-2xl font-black uppercase tracking-[0.3em]">Registry Access Denied</span>
                <p className="text-slate-400 font-bold uppercase text-xs">No records found for the requested date {selectedDate}</p>
              </div>
            )}
          </div>
        )}

        {reportMode === 'history' && (
          <div className="bg-[#fffdfa] rounded-[40px] shadow-2xl border border-[#e5dcc3] overflow-hidden w-full max-w-6xl no-print p-10">
            <div className="mb-10 flex justify-between items-end border-b-2 border-[#f4ead5] pb-6"><div><h3 className="text-3xl font-black text-[#4a3728] uppercase tracking-tight">Batch: {batch.name} Archive</h3><p className="text-[#8b6b23] font-serif italic text-sm mt-1">Specific flock chronological performance audit</p></div><div className="bg-[#4a3728] text-[#d4af37] px-5 py-2.5 rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-lg">{filteredBatchHistoryStats.length} Days Recorded</div></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-[#fdfbf7]"><th className="px-6 py-5 text-[10px] font-black text-[#8b6b23] uppercase tracking-widest border-b-2 border-[#d4af37]">Log Date</th><th colSpan={3} className="px-6 py-3 text-[10px] font-black text-[#4a3728] uppercase tracking-widest text-center border-b-2 border-[#f4ead5]">Batch Population</th><th colSpan={3} className="px-6 py-3 text-[10px] font-black text-[#4a3728] uppercase tracking-widest text-center border-b-2 border-[#f4ead5]">Nutrition (KG)</th><th colSpan={3} className="px-6 py-3 text-[10px] font-black text-[#d4af37] uppercase tracking-widest text-center border-b-2 border-[#d4af37]">Yield</th><th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center border-b-2 border-[#f4ead5]">Print</th></tr></thead>
                <tbody className="divide-y divide-[#f4ead5]">
                  {filteredBatchHistoryStats.length === 0 ? (<tr><td colSpan={11} className="px-6 py-20 text-center"><div className="flex flex-col items-center gap-3 opacity-30 text-[#8b6b23]"><Calendar className="w-12 h-12" /><span className="text-lg font-black uppercase tracking-widest">No Batch History Found</span></div></td></tr>) : (
                    filteredBatchHistoryStats.map((day, idx) => (<tr key={idx} className="hover:bg-[#fdfbf7] group transition-all"><td className="px-6 py-5 font-black text-[#4a3728] text-sm whitespace-nowrap">{day.date}</td><td className="px-2 py-5 text-center text-slate-500 text-xs">{day.currentFemaleCount}</td><td className="px-2 py-5 text-center text-slate-500 text-xs">{day.currentMaleCount}</td><td className="px-2 py-5 text-center font-black text-[#4a3728] text-sm">{day.currentFemaleCount + day.currentMaleCount}</td><td className="px-2 py-5 text-center text-[#8b6b23] text-xs font-bold">{day.femaleFeed}</td><td className="px-2 py-5 text-center text-[#8b6b23] text-xs font-bold">{day.maleFeed}</td><td className="px-2 py-5 text-center font-black text-[#4a3728] text-sm">{day.feedAverage}g</td><td className="px-2 py-5 text-center text-[#d4af37] font-bold text-sm">{day.eggCount}</td><td className="px-2 py-5 text-center text-rose-400 font-bold text-xs">{day.damagedEggCount}</td><td className="px-2 py-5 text-center text-[#8b6b23] font-black text-sm">{day.eggPercentage}%</td><td className="px-2 py-5 text-center"><button onClick={() => { setSelectedDate(day.date); setReportMode('daily'); setTimeout(() => window.print(), 100); }} className="p-3 text-[#d4af37] hover:text-[#4a3728] hover:bg-[#f4ead5] rounded-xl transition"><Printer className="w-4 h-4" /></button></td></tr>))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      <style>{` @media screen { .a4-sheet-preview { width: 210mm; height: 297mm; min-height: 297mm; border-radius: 4px; } } @media print { @page { size: A4; margin: 0; } body { margin: 0 !important; padding: 0 !important; background: white !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } .no-print { display: none !important; } #root { padding: 0 !important; margin: 0 !important; } main { padding: 0 !important; margin: 0 !important; } .a4-sheet-preview { width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; box-shadow: none !important; border: none !important; border-radius: 0 !important; } } `}</style>
    </div>
  );
};

export default Reports;
