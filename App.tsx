
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Settings, 
  FileText,
  Bird,
  Scale, 
  History,
  ShoppingCart,
  LogOut,
  Users as UsersIcon,
  Sun,
  CloudSun,
  Moon,
  Sparkles,
  CloudCog,
  ShieldCheck,
  Database,
  Menu,
  X,
  Skull
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import DataEntry from './components/DataEntry';
import BatchSetup from './components/BatchSetup';
import Reports from './components/Reports';
import FeedManagement from './components/FeedManagement';
import ConsumptionRegistry from './components/ConsumptionRegistry';
import EggInventory from './components/EggInventory';
import MortalityRegistry from './components/MortalityRegistry';
import Login from './components/Login';
import UserManagement from './components/UserManagement';
import StorageSettings from './components/StorageSettings';
import { Batch, DailyEntry, FeedStock, EggOutEntry, User } from './types';
import { APP_CONFIG } from './config';
import { db } from './services/database';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entry' | 'batch' | 'reports' | 'feed' | 'consumption' | 'eggOut' | 'mortality' | 'users' | 'storage'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('poultry_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showWelcomeSplash, setShowWelcomeSplash] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string>(new Date().toLocaleTimeString());

  // Core Data State
  const [users, setUsers] = useState<User[]>(() => db.getInitialUsers());
  const [batches, setBatches] = useState<Batch[]>(() => db.getInitialBatches());
  const [entries, setEntries] = useState<DailyEntry[]>(() => db.getInitialEntries());
  const [feedStocks, setFeedStocks] = useState<FeedStock[]>(() => db.getInitialFeed());
  const [eggOutEntries, setEggOutEntries] = useState<EggOutEntry[]>(() => db.getInitialEggs());

  const isInitialized = useRef(false);

  useEffect(() => {
    if (currentUser?.role === 'farmer') setActiveTab('entry');
    const firstActive = batches.find(x => x.isActive);
    if (firstActive) setSelectedBatchId(firstActive.id);
    isInitialized.current = true;
  }, [currentUser, batches]);

  useEffect(() => { if(isInitialized.current) { db.saveBatches(batches); setLastSaved(new Date().toLocaleTimeString()); } }, [batches]);
  useEffect(() => { if(isInitialized.current) { db.saveEntries(entries); setLastSaved(new Date().toLocaleTimeString()); } }, [entries]);
  useEffect(() => { if(isInitialized.current) { db.saveFeed(feedStocks); setLastSaved(new Date().toLocaleTimeString()); } }, [feedStocks]);
  useEffect(() => { if(isInitialized.current) { db.saveEggs(eggOutEntries); setLastSaved(new Date().toLocaleTimeString()); } }, [eggOutEntries]);
  useEffect(() => { if(isInitialized.current) { db.saveUsers(users); setLastSaved(new Date().toLocaleTimeString()); } }, [users]);

  // Close sidebar on tab change (mobile)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [activeTab]);

  const farmData = useMemo(() => db.getFarmSummary(batches, entries, feedStocks), [batches, entries, feedStocks]);
  const activeBatches = useMemo(() => batches.filter(b => b.isActive), [batches]);
  const selectedBatch = useMemo(() => batches.find(b => b.id === selectedBatchId), [batches, selectedBatchId]);
  
  const selectedBatchStats = useMemo(() => {
    if (!selectedBatch) return [];
    return db.calculateBatchStats(selectedBatch, entries);
  }, [selectedBatch, entries]);

  const globalDailyHistory = useMemo(() => {
    const allUniqueDates = Array.from(new Set(entries.map(e => e.date))).sort();
    
    const history = allUniqueDates.map(date => {
      let totalFemales = 0;
      let totalMales = 0;
      let totalFeedKg = 0;
      let femaleFeedKg = 0;
      let maleFeedKg = 0;
      let eggCount = 0;
      let damagedCount = 0;
      let mortF = 0;
      let mortM = 0;
      let dayEntries: DailyEntry[] = [];

      batches.forEach(batch => {
        if (batch.startDate > date) return;

        const priorMortality = entries
          .filter(e => e.batchId === batch.id && e.date < date)
          .reduce((acc, e) => ({
            f: acc.f + (e.mortalityFemale || 0),
            m: acc.m + (e.mortalityMale || 0)
          }), { f: 0, m: 0 });

        const batchPopF = (batch.initialFemaleCount || 0) - priorMortality.f;
        const batchPopM = (batch.initialMaleCount || 0) - priorMortality.m;

        totalFemales += batchPopF;
        totalMales += batchPopM;

        const currentEntry = entries.find(e => e.batchId === batch.id && e.date === date);
        if (currentEntry) {
          femaleFeedKg += currentEntry.femaleFeed || 0;
          maleFeedKg += currentEntry.maleFeed || 0;
          totalFeedKg += ((currentEntry.femaleFeed || 0) + (currentEntry.maleFeed || 0));
          eggCount += currentEntry.eggCount || 0;
          damagedCount += currentEntry.damagedEggCount || 0;
          mortF += currentEntry.mortalityFemale || 0;
          mortM += currentEntry.mortalityMale || 0;
          dayEntries.push(currentEntry);
        }
      });

      const rawReasons = dayEntries.map(e => e.mortalityReason?.trim()).filter(Boolean);
      const aggregatedReasons = Array.from(new Set(rawReasons)).join(", ");

      const rawNotes = dayEntries.map(e => e.notes?.trim()).filter(Boolean);
      const uniqueNotes = Array.from(new Set(rawNotes));
      const aggregatedNotes = uniqueNotes.join("\n\n");

      return {
        date,
        currentFemaleCount: totalFemales,
        currentMaleCount: totalMales,
        femaleFeedKg,
        maleFeedKg,
        totalFeedKg,
        totalEggCount: eggCount,
        totalDamagedEggCount: damagedCount,
        mortalityFemale: mortF,
        mortalityMale: mortM,
        mortalityReason: aggregatedReasons,
        femaleAvgG: totalFemales > 0 ? (femaleFeedKg / totalFemales) * 1000 : 0,
        maleAvgG: totalMales > 0 ? (maleFeedKg / totalMales) * 1000 : 0,
        totalAvgG: (totalFemales + totalMales) > 0 ? (totalFeedKg / (totalFemales + totalMales)) * 1000 : 0,
        eggPercentage: totalFemales > 0 ? (eggCount / totalFemales) * 100 : 0,
        notes: aggregatedNotes
      };
    });

    return history.sort((a: any, b: any) => b.date.localeCompare(a.date));
  }, [batches, entries]);

  const handleSaveEntries = (newEntries: DailyEntry[]) => {
    setEntries(prev => {
      const filtered = prev.filter(p => !newEntries.find(n => n.batchId === p.batchId && n.date === p.date));
      return [...filtered, ...newEntries];
    });
    if (currentUser?.role !== 'farmer') setActiveTab('dashboard');
  };

  const handleDeleteBatch = (id: string) => {
    if (window.confirm("CRITICAL ACTION: Deleting this batch will permanently remove all associated daily performance records and logs. Are you sure?")) {
      setBatches(prev => prev.filter(b => b.id !== id));
      setEntries(prev => prev.filter(e => e.batchId !== id));
      if (selectedBatchId === id) setSelectedBatchId(null);
    }
  };

  const handleLogout = () => { setCurrentUser(null); localStorage.removeItem('poultry_user'); };
  
  const handleLogin = (user: User) => { 
    setCurrentUser(user); 
    setShowWelcomeSplash(true); 
    if (user.role === 'farmer') setActiveTab('entry'); 
    else setActiveTab('dashboard'); 
    localStorage.setItem('poultry_user', JSON.stringify(user)); 
    setTimeout(() => { setShowWelcomeSplash(false); }, 1500);
  };

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return { text: "Good Morning", icon: <Sun className="w-16 h-16 text-amber-400" /> };
    if (hour >= 12 && hour < 17) return { text: "Good Afternoon", icon: <CloudSun className="w-16 h-16 text-amber-500" /> };
    if (hour >= 17 && hour < 21) return { text: "Good Evening", icon: <CloudSun className="w-16 h-16 text-indigo-300" /> };
    return { text: "Good Night", icon: <Moon className="w-16 h-16 text-slate-300" /> };
  };

  if (!currentUser) return <Login onLogin={handleLogin} users={users} />;

  if (showWelcomeSplash) {
    const greeting = getTimeBasedGreeting();
    return (
      <div className="fixed inset-0 z-[100] bg-indigo-600 flex items-center justify-center animate-in fade-in duration-300">
        <div className="text-center p-12 bg-white/10 backdrop-blur-3xl rounded-[40px] border border-white/20 shadow-2xl scale-in-center mx-4">
          <div className="flex justify-center mb-8 animate-bounce">{greeting.icon}</div>
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-4 uppercase">
            {greeting.text}
          </h2>
          <div className="flex items-center justify-center gap-3 text-indigo-100 font-bold uppercase tracking-[0.4em] text-xs">
            <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300" />
            KATHEER PARENT SYSTEM READY
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const isFarmer = currentUser.role === 'farmer';
  const roleColors = APP_CONFIG.THEME.ROLES;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row w-full overflow-x-hidden">
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 sticky top-0 z-40 no-print">
        <div className="flex items-center gap-2">
          <Bird className="w-6 h-6 text-indigo-600" />
          <h1 className="text-lg font-black text-slate-800 uppercase tracking-tight">{APP_CONFIG.FARM_NAME}</h1>
        </div>
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition">
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Backdrop for mobile menu */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Drawer on mobile, Fixed on Desktop */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 h-screen no-print transition-transform duration-300 ease-in-out flex-shrink-0 flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
              <Bird className="w-6 h-6" />{APP_CONFIG.FARM_NAME}
            </h1>
            <p className="text-xs text-slate-500 mt-1">{APP_CONFIG.FARM_SUBTITLE}</p>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4">
           <div className="flex flex-col gap-2 p-3 bg-emerald-50 rounded-2xl border border-emerald-100 shadow-sm">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Active Persistence</span>
                 </div>
                 <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="flex items-center gap-1.5 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                 <Database className="w-2.5 h-2.5" />
                 Last Sync: {lastSaved}
              </div>
           </div>
        </div>

        <div className="px-6 py-4 border-b border-slate-50">
           <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm ${roleColors[currentUser.role].color}`}>{currentUser.name.charAt(0)}</div>
              <div className="flex-1 overflow-hidden"><p className="text-xs font-black uppercase text-slate-700 truncate">{currentUser.name}</p></div>
              <button onClick={handleLogout} className="p-1.5 text-slate-400 hover:text-rose-600"><LogOut className="w-4 h-4" /></button>
           </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" disabled={activeBatches.length === 0 && currentUser.role !== 'admin'} />
          {(isAdmin || currentUser.role === 'farmer') && <NavItem active={activeTab === 'entry'} onClick={() => setActiveTab('entry')} icon={<PlusCircle className="w-5 h-5" />} label="Daily Entry" disabled={activeBatches.length === 0} />}
          {!isFarmer && (
            <>
              <NavItem active={activeTab === 'feed'} onClick={() => setActiveTab('feed')} icon={<Scale className="w-5 h-5" />} label="Feed Stock" />
              <NavItem active={activeTab === 'eggOut'} onClick={() => setActiveTab('eggOut')} icon={<ShoppingCart className="w-5 h-5" />} label="Egg Out" disabled={entries.length === 0} />
              <NavItem active={activeTab === 'consumption'} onClick={() => setActiveTab('consumption')} icon={<History className="w-5 h-5" />} label="Consumption" disabled={entries.length === 0} />
              <NavItem active={activeTab === 'mortality'} onClick={() => setActiveTab('mortality')} icon={<Skull className="w-5 h-5" />} label="Mortality" disabled={entries.length === 0} />
              <NavItem active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} icon={<FileText className="w-5 h-5" />} label="Farm Reports" disabled={!selectedBatch} />
            </>
          )}
          {isAdmin && (
            <>
              <div className="h-px bg-slate-100 my-4" />
              <NavItem active={activeTab === 'batch'} onClick={() => setActiveTab('batch')} icon={<Settings className="w-5 h-5" />} label="Batch Setup" />
              <NavItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<UsersIcon className="w-5 h-5" />} label="User Page" />
              <NavItem active={activeTab === 'storage'} onClick={() => setActiveTab('storage')} icon={<CloudCog className="w-5 h-5" />} label="Storage & Cloud" />
            </>
          )}
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto h-full relative bg-slate-50">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          {activeBatches.length === 0 && !['batch', 'users', 'storage'].includes(activeTab) ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 bg-white rounded-[40px] border border-slate-100">
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6"><Settings className="w-10 h-10 text-indigo-600" /></div>
              <h2 className="text-3xl font-black text-slate-900 mb-2">Ready to Start?</h2>
              <p className="text-slate-500 max-w-sm mb-8">Initialize your first batch to begin tracking performance data across the farm.</p>
              {isAdmin && <button onClick={() => setActiveTab('batch')} className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100">Create First Batch</button>}
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard 
                  globalDailyHistory={globalDailyHistory} 
                  globalStats={farmData.globalActiveStats} 
                  farmSummary={farmData} 
                  onNavigate={(tab) => setActiveTab(tab as any)} 
                />
              )}
              {activeTab === 'entry' && <DataEntry activeBatches={activeBatches} batchSummaries={farmData.globalActiveStats} preSelectedBatchId={selectedBatchId} entries={entries} onAddEntries={handleSaveEntries} />}
              {activeTab === 'feed' && <FeedManagement feedStocks={feedStocks} onAddStock={(s) => setFeedStocks(p => [...p, s])} onRemoveStock={(id) => setFeedStocks(p => p.filter(x => x.id !== id))} dailyEntries={entries} isAdmin={isAdmin} />}
              {activeTab === 'eggOut' && <EggInventory dailyEntries={entries} eggOutEntries={eggOutEntries} globalDailyHistory={globalDailyHistory} onAddEggOut={(e) => setEggOutEntries(p => [...p, e])} onRemoveEggOut={(id) => setEggOutEntries(p => p.filter(x => x.id !== id))} isAdmin={isAdmin} />}
              {activeTab === 'consumption' && <ConsumptionRegistry history={globalDailyHistory} globalActiveStats={farmData.globalActiveStats} currentBatchId={selectedBatchId} />}
              {activeTab === 'mortality' && <MortalityRegistry history={globalDailyHistory} farmSummary={farmData} />}
              {activeTab === 'reports' && selectedBatch && <Reports batch={selectedBatch} stats={selectedBatchStats} allEntries={entries} feedStocks={feedStocks} eggOutEntries={eggOutEntries} globalDailyHistory={globalDailyHistory} defaultMode="daily" />}
              {activeTab === 'batch' && isAdmin && <BatchSetup onAdd={(b) => { setBatches(prev => [...prev, b]); setSelectedBatchId(b.id); setActiveTab('dashboard'); }} onUpdate={(b) => setBatches(prev => prev.map(x => x.id === b.id ? b : x))} onEnd={(id) => setBatches(prev => prev.map(b => b.id === id ? { ...b, isActive: false } : b))} onDelete={handleDeleteBatch} existingBatches={batches} />}
              {activeTab === 'users' && isAdmin && <UserManagement users={users} currentUser={currentUser} onAddUser={(u) => setUsers(prev => [...prev, u])} onRemoveUser={(id) => setUsers(prev => prev.filter(u => u.id !== id))} />}
              {activeTab === 'storage' && isAdmin && <StorageSettings onExport={() => db.exportCloudFile()} onImport={(file) => db.importCloudFile(file)} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{active: boolean, onClick: () => void, icon: React.ReactNode, label: string, disabled?: boolean}> = ({ active, onClick, icon, label, disabled }) => (
  <button 
    onClick={onClick} 
    disabled={disabled} 
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 scale-[1.02]' : 'text-slate-600 hover:bg-slate-50'} ${disabled ? 'opacity-30 cursor-not-allowed grayscale' : ''}`}
  >
    {icon} <span className="font-black uppercase tracking-widest text-[10px]">{label}</span>
  </button>
);

export default App;
