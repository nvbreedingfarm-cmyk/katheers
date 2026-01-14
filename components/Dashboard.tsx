
import React, { useState, useMemo } from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  ComposedChart
} from 'recharts';
import { 
  Scale, 
  Egg, 
  Zap, 
  Skull, 
  Lightbulb,
  TrendingUp,
  Bird,
  PackageSearch,
  Sparkles,
  Trophy,
  Printer,
  Calendar,
  Filter,
  ArrowRight,
  ChevronDown
} from 'lucide-react';
import { Batch, CalculatedDailyStats } from '../types';
import { getGlobalAIInsights } from '../services/geminiService';
import { APP_CONFIG } from '../config';

interface GlobalBatchSummary {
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

interface FarmSummary {
  totalBirds: number;
  totalFemales: number;
  totalMales: number;
  totalEggs: number;
  totalMortality: number;
  mortalityFemale: number;
  mortalityMale: number;
  farmFeedAverage: number;
  farmFemaleFeedAvg: number;
  farmMaleFeedAvg: number;
  farmEggPercentage: number;
  closingStock: number;
}

interface DashboardProps {
  batch?: Batch;
  stats?: CalculatedDailyStats[];
  globalDailyHistory: any[];
  globalStats: GlobalBatchSummary[];
  farmSummary: FarmSummary;
  onNavigate?: (tab: 'dashboard' | 'entry' | 'batch' | 'reports' | 'feed' | 'consumption' | 'eggOut' | 'mortality') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ globalDailyHistory, globalStats, farmSummary, onNavigate }) => {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  
  const [selectedDashboardDate, setSelectedDashboardDate] = useState(
    globalDailyHistory.length > 0 ? globalDailyHistory[0].date : new Date().toISOString().split('T')[0]
  );

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const filteredChartData = useMemo(() => {
    return [...globalDailyHistory]
      .filter(h => h.date >= startDate && h.date <= endDate)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [globalDailyHistory, startDate, endDate]);

  const selectedDayData = useMemo(() => {
    return globalDailyHistory.find(h => h.date === selectedDashboardDate);
  }, [globalDailyHistory, selectedDashboardDate]);

  const fetchGlobalInsights = async () => {
    if (globalDailyHistory.length === 0) return;
    setLoadingInsight(true);
    const insight = await getGlobalAIInsights(globalDailyHistory);
    setAiInsight(insight);
    setLoadingInsight(false);
  };

  /**
   * Triggers the system printer.
   * Uses a small timeout to ensure the browser's main thread is clear
   * and any click event bubbles are resolved.
   */
  const handlePrintAudit = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  const getPerformanceLabel = (percentage: number) => {
    if (percentage >= 60) return { label: 'Excellent', color: 'text-emerald-600' };
    if (percentage >= 50) return { label: 'Good', color: 'text-emerald-500' };
    if (percentage >= 40) return { label: 'Standard', color: 'text-amber-500' };
    if (percentage >= 30) return { label: 'Moderate', color: 'text-amber-600' };
    if (percentage >= 20) return { label: 'Poor', color: 'text-rose-500' };
    return { label: 'Very Poor', color: 'text-rose-600' };
  };

  const currentPerformance = selectedDayData 
    ? getPerformanceLabel(selectedDayData.eggPercentage)
    : { label: 'N/A', color: 'text-slate-400' };

  const formatNum = (val: number, decimals: number = 0) => {
    if (val === undefined || val === null) return '0';
    return val.toLocaleString(undefined, { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  };

  const getDayName = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-12">
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Top Header Row with Date/Day Display */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8 no-print">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-[#d4af37] to-[#8b6b23] text-white rounded-2xl shadow-xl shadow-amber-100 ring-2 ring-white">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight flex items-center gap-2 uppercase">
                KATHEER PARENT DASHBOARD
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" />
              </h2>
              <p className="text-[10px] md:text-xs text-slate-400 uppercase tracking-[0.2em] font-black">Consolidated Farm Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div 
              onClick={() => onNavigate?.('feed')}
              className="hidden lg:flex flex-1 md:flex-none bg-sky-50 border border-sky-100 rounded-[28px] px-6 py-4 md:px-8 md:py-5 items-center gap-6 shadow-xl shadow-sky-100/50 relative overflow-hidden group cursor-pointer hover:shadow-2xl transition-all active:scale-95"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-200/20 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              <div className="p-3 bg-white rounded-2xl text-sky-600 shadow-sm border border-sky-100 ring-4 ring-sky-50/50 shrink-0">
                <PackageSearch className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black text-sky-500 uppercase tracking-[0.2em] block mb-1">Live Feed Inventory</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl md:text-2xl font-black text-slate-800">
                    {formatNum(farmSummary.closingStock, 3)}
                  </span>
                  <span className="text-[10px] font-bold text-sky-400 uppercase">KG Available</span>
                </div>
              </div>
            </div>

            <div className="flex-1 md:flex-none bg-white border border-slate-200 p-4 rounded-[28px] shadow-sm flex items-center gap-4">
              <div className="hidden sm:block text-right border-r border-slate-100 pr-4">
                <div className="text-xs font-black text-indigo-600 uppercase tracking-widest">{getDayName(selectedDashboardDate)}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Reporting Period</div>
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500 pointer-events-none" />
                <input 
                  type="date" 
                  value={selectedDashboardDate}
                  onChange={(e) => setSelectedDashboardDate(e.target.value)}
                  className="pl-9 pr-8 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-black text-slate-700 focus:ring-2 focus:ring-indigo-500 appearance-none cursor-pointer"
                />
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Print Only Header */}
        <div className="hidden print:block text-center border-b-4 border-slate-800 pb-10 mb-10">
          <div className="inline-block p-4 bg-slate-900 text-white rounded-2xl mb-4">
             <Trophy className="w-10 h-10" />
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-widest uppercase mb-4">KATHEER PARENT FARM AUDIT</h1>
          <div className="flex justify-center gap-12 text-lg font-black text-slate-600 uppercase tracking-[0.3em]">
            <span className="flex items-center gap-2"><Bird className="w-5 h-5"/> ASSEL ORIGINAL BREED</span>
            <span>DATE: {selectedDashboardDate}</span>
            <span>DAY: {getDayName(selectedDashboardDate)}</span>
          </div>
          <p className="mt-4 text-xs font-bold text-slate-400 tracking-widest italic">Confidential Performance Analysis Report Generated via AI Insight Engine</p>
        </div>
        
        {/* Dynamic Metric Grid Based on Selected Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <SummaryGroupCard 
            title="Egg Production"
            icon={<Egg className="w-5 h-5" />}
            mainValue={`${formatNum(selectedDayData?.eggPercentage || 0, 2)}%`}
            mainLabel="Yield For Day"
            themeColor="golden-premium"
            accentColor="#d4af37"
            onClick={() => onNavigate?.('eggOut')}
            items={[
              { label: 'Units Collected', value: formatNum(selectedDayData?.totalEggCount || 0), color: 'text-amber-700' },
              { label: 'Performance', value: currentPerformance.label, color: currentPerformance.color }
            ]}
          />

          <SummaryGroupCard 
            title="Feed Efficiency"
            icon={<Scale className="w-5 h-5" />}
            mainValue={`${formatNum(selectedDayData?.totalAvgG || 0, 2)}g`}
            mainLabel="Day Avg"
            themeColor="emerald"
            accentColor="#10b981"
            onClick={() => onNavigate?.('consumption')}
            items={[
              { label: 'Female Intake', value: `${formatNum(selectedDayData?.femaleAvgG || 0, 2)}g`, color: 'text-emerald-600' },
              { label: 'Male Intake', value: `${formatNum(selectedDayData?.maleAvgG || 0, 2)}g`, color: 'text-emerald-600' }
            ]}
          />

          <SummaryGroupCard 
            title="Daily Health"
            icon={<Skull className="w-5 h-5" />}
            mainValue={formatNum((selectedDayData?.mortalityFemale || 0) + (selectedDayData?.mortalityMale || 0))}
            mainLabel="Units Lost"
            themeColor="rose"
            accentColor="#f43f5e"
            onClick={() => onNavigate?.('mortality')}
            items={[
              { label: 'Fem Deaths', value: formatNum(selectedDayData?.mortalityFemale || 0), color: 'text-rose-600' },
              { label: 'Male Deaths', value: formatNum(selectedDayData?.mortalityMale || 0), color: 'text-rose-600' }
            ]}
          />

          <SummaryGroupCard 
            title="Live Population"
            icon={<Bird className="w-5 h-5" />}
            mainValue={formatNum((selectedDayData?.currentFemaleCount || 0) + (selectedDayData?.currentMaleCount || 0))}
            mainLabel="Day Inventory"
            themeColor="indigo"
            accentColor="#6366f1"
            items={[
              { label: 'Females', value: formatNum(selectedDayData?.currentFemaleCount || 0), color: 'text-pink-500' },
              { label: 'Males', value: formatNum(selectedDayData?.currentMaleCount || 0), color: 'text-blue-500' }
            ]}
          />
        </div>
      </div>

      <div className="pt-10 border-t border-slate-200">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-10 no-print">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-10 bg-indigo-600 rounded-full shrink-0"></div>
            <div>
              <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">Global Production Intelligence</h3>
              <p className="text-xs md:text-sm text-slate-400 font-bold uppercase tracking-widest">ASSEL ORIGINAL BREED Historical Performance</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm w-full sm:w-auto">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl flex-1 sm:flex-none min-w-[120px]">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={e => setStartDate(e.target.value)} 
                  className="text-xs font-black text-slate-700 outline-none bg-transparent w-full"
                />
              </div>
              <ArrowRight className="hidden sm:block w-4 h-4 text-slate-300" />
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl flex-1 sm:flex-none min-w-[120px]">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={e => setEndDate(e.target.value)} 
                  className="text-xs font-black text-slate-700 outline-none bg-transparent w-full"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={fetchGlobalInsights}
                disabled={loadingInsight || globalDailyHistory.length === 0}
                className="flex-1 sm:flex-none group flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-2xl hover:shadow-xl hover:shadow-amber-100 transition-all font-black text-sm disabled:opacity-50 relative overflow-hidden active:scale-95 whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 group-hover:animate-pulse" />
                {loadingInsight ? 'Consulting AI...' : 'AI Audit (Full Hist.)'}
              </button>

              <button
                onClick={(e) => handlePrintAudit(e)}
                className="flex-1 sm:flex-none group flex items-center justify-center gap-3 px-8 py-4 bg-slate-800 text-white rounded-2xl hover:shadow-xl hover:shadow-slate-600 transition-all font-black text-sm relative overflow-hidden active:scale-95 whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                Print Analysis
              </button>
            </div>
          </div>
        </div>

        {aiInsight && (
          <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] text-white rounded-[32px] p-6 md:p-10 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] mb-12 border border-white/5 relative overflow-hidden ring-4 ring-amber-400/20 print:bg-white print:text-slate-900 print:shadow-none print:ring-0 print:border-slate-200 print:p-8 print:rounded-none">
            <div className="flex items-center gap-3 mb-6 font-black relative z-10 text-amber-400 uppercase tracking-[0.3em] text-xs print:text-slate-900 print:border-b-2 print:border-slate-800 print:pb-4">
              <div className="p-2 bg-amber-400/20 rounded-lg print:hidden">
                <Zap className="w-6 h-6 fill-amber-400" />
              </div>
              Assel Original Breed Performance Intelligence
            </div>
            <div className="text-indigo-50/90 whitespace-pre-wrap leading-relaxed text-sm md:text-lg relative z-10 font-medium print:text-slate-800 print:text-sm print:leading-relaxed">
              {aiInsight}
            </div>
            <div className="flex items-center gap-4 mt-8 no-print">
              <button 
                onClick={(e) => handlePrintAudit(e)}
                className="flex items-center gap-3 px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-colors border border-white/10 shadow-lg"
              >
                <Printer className="w-4 h-4" />
                Print This Intelligence Report
              </button>
            </div>
          </div>
        )}

        <div className="max-w-5xl mx-auto no-print">
          <div className="bg-white p-4 md:p-8 rounded-[32px] md:rounded-[40px] border border-slate-200 shadow-2xl shadow-slate-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-amber-400 to-indigo-500"></div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
              <h3 className="text-xs md:text-sm font-black text-slate-800 flex items-center gap-3 uppercase tracking-[0.2em]">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                Egg Yield Timeline (%)
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">
                <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></div> Yield %</div>
                <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-amber-400 rounded-full"></div> Count</div>
              </div>
            </div>
            <div className="h-[300px] md:h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={filteredChartData}>
                  <defs>
                    <linearGradient id="colorEgg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 'bold', fill: '#94a3b8' }} />
                  <YAxis yAxisId="left" unit="%" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#6366f1' }} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#f59e0b' }} />
                  <Tooltip 
                    formatter={(value: any, name: string) => {
                      if (name === 'eggPercentage') return [Number(value).toFixed(2) + '%', 'Yield %'];
                      if (name === 'totalEggCount') return [Number(value).toLocaleString(), 'Total Eggs'];
                      return [value, name];
                    }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', padding: '12px', fontWeight: 'bold' }}
                    cursor={{ stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '4 4' }}
                  />
                  <Area yAxisId="left" type="monotone" dataKey="eggPercentage" stroke="none" fillOpacity={1} fill="url(#colorEgg)" animationDuration={1500} />
                  <Line yAxisId="left" type="monotone" dataKey="eggPercentage" stroke="#6366f1" strokeWidth={4} dot={{ r: 3, fill: '#6366f1', stroke: '#fff', strokeWidth: 1.5 }} animationDuration={1500} />
                  <Line yAxisId="right" type="step" dataKey="totalEggCount" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" dot={false} animationDuration={1500} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @media print {
          @page { 
            size: A4; 
            margin: 10mm; 
          }
          /* Ensure the browser expands all scroll containers for the system printer */
          body, html, #root, main, .max-w-6xl, .space-y-6, .space-y-8 {
            height: auto !important;
            min-height: auto !important;
            overflow: visible !important;
            display: block !important;
            position: relative !important;
          }
          body { 
            background: white !important; 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact; 
          }
          .no-print { display: none !important; }
          main { 
            padding: 0 !important; 
            margin: 0 !important;
          }
          .grid { 
            display: grid !important; 
          }
          .lg\\:grid-cols-4 { 
            grid-template-columns: repeat(2, 1fr) !important; 
            gap: 20px !important; 
          }
          /* Reset decorative rounds for better paper compatibility */
          .rounded-\\[32px\\], .rounded-\\[40px\\] {
            border-radius: 4px !important;
          }
          /* High contrast for AI Audit output on paper */
          .bg-gradient-to-br {
            background: #ffffff !important;
            color: #000000 !important;
            border: 2px solid #e2e8f0 !important;
            box-shadow: none !important;
          }
          .text-indigo-50\\/90 {
            color: #1e293b !important;
          }
          .text-amber-400 {
            color: #8b6b23 !important;
          }
        }
      `}</style>
    </div>
  );
};

interface SummaryGroupCardProps {
  title: string;
  icon: React.ReactNode;
  mainValue: React.ReactNode;
  mainLabel: string;
  themeColor: 'amber' | 'emerald' | 'rose' | 'indigo' | 'golden-premium';
  accentColor: string;
  items: { label: string; value: React.ReactNode; color: string }[];
  onClick?: () => void;
}

const SummaryGroupCard: React.FC<SummaryGroupCardProps> = ({ title, icon, mainValue, mainLabel, themeColor, accentColor, items, onClick }) => {
  const colorMap = {
    amber: { bg: 'bg-amber-50/50', border: 'border-amber-100', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', textMain: 'text-amber-600' },
    emerald: { bg: 'bg-emerald-50/50', border: 'border-emerald-100', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', textMain: 'text-emerald-600' },
    rose: { bg: 'bg-rose-50/50', border: 'border-rose-100', iconBg: 'bg-rose-100', iconColor: 'text-rose-600', textMain: 'text-rose-600' },
    indigo: { bg: 'bg-indigo-50/50', border: 'border-indigo-100', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', textMain: 'text-indigo-600' },
    'golden-premium': { bg: 'bg-gradient-to-br from-[#fdfbf7] to-[#fefce8]', border: 'border-[#d4af37]/30', iconBg: 'bg-gradient-to-br from-[#d4af37] to-[#8b6b23]', iconColor: 'text-white', textMain: 'text-[#8b6b23]' }
  };
  const current = colorMap[themeColor];
  return (
    <div onClick={onClick} className={`group p-6 md:p-8 rounded-[32px] md:rounded-[40px] border ${current.border} ${current.bg} shadow-sm transition-all duration-500 hover:shadow-2xl relative overflow-hidden h-full flex flex-col ${onClick ? 'cursor-pointer active:scale-95' : ''} print:shadow-none print:border-slate-300 print:bg-white`}>
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className={`p-2.5 ${current.iconBg} ${current.iconColor} rounded-2xl shadow-sm transition-all duration-500 group-hover:scale-110 print:bg-slate-100 print:text-slate-600`}>{icon}</div>
        <h4 className={`text-[10px] font-black uppercase tracking-[0.2em] ${themeColor === 'golden-premium' ? 'text-[#8b6b23]/70' : 'text-slate-400'} print:text-slate-500`}>{title}</h4>
      </div>
      <div className="mb-8 relative z-10 flex-grow">
        <div className={`text-3xl md:text-4xl font-black tracking-tight block leading-none mb-1 group-hover:translate-x-1 transition-transform duration-500 ${current.textMain} print:text-slate-900`}>{mainValue}</div>
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] print:text-slate-500">{mainLabel}</span>
      </div>
      <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 relative z-10 print:border-slate-300">
        {items.map((item, idx) => (
          <div key={idx} className={idx === 0 ? "border-r border-slate-50 pr-4 print:border-slate-300" : "pl-2"}>
            <span className="text-[10px] md:text-[12px] font-black text-slate-400 uppercase tracking-[0.1em] block mb-1.5 print:text-slate-500">{item.label}</span>
            <div className={`text-xl md:text-2xl font-black ${item.color} tracking-tight leading-tight print:text-slate-900`}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
