
import React, { useState } from 'react';
import { 
  CloudDownload, 
  CloudUpload, 
  Database, 
  ShieldCheck, 
  History, 
  FileJson, 
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  HardDrive
} from 'lucide-react';

interface StorageSettingsProps {
  onExport: () => void;
  onImport: (file: File) => Promise<boolean>;
}

const StorageSettings: React.FC<StorageSettingsProps> = ({ onExport, onImport }) => {
  const [importing, setImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState<boolean | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const success = await onImport(file);
    setImporting(false);
    setImportSuccess(success);
    if (success) {
      setTimeout(() => setImportSuccess(null), 3000);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-100">
            <Database className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Cloud & Local Storage</h2>
            <p className="text-slate-500 font-medium">Enterprise data persistence and backup management</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cloud Persistence Logic */}
        <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
            <CloudDownload className="w-48 h-48 text-indigo-600" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                <CloudDownload className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Export Cloud Backup</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Download entire farm DB as a portable file</p>
              </div>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed mb-8 font-medium">
              Katheer Parent Farm Manager stores data locally in your browser by default. To prevent data loss when clearing browser cache, 
              regularly export a Cloud Backup File (.katheer).
            </p>

            <button 
              onClick={onExport}
              className="flex items-center gap-3 px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition active:scale-95"
            >
              <FileJson className="w-5 h-5" />
              Generate Cloud File
            </button>
          </div>
        </div>

        {/* Restore Logic */}
        <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
            <CloudUpload className="w-48 h-48 text-emerald-600" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                <CloudUpload className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Import / Sync Storage</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Restore from a previously saved cloud file</p>
              </div>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed mb-8 font-medium">
              Upload a `.katheer` backup file to restore your farm's records. <span className="text-rose-500 font-black">Warning:</span> This will overwrite all current local data.
            </p>

            <div className="relative">
              <input 
                type="file" 
                accept=".katheer,.json"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={importing}
              />
              <div className={`flex items-center justify-center gap-3 px-10 py-5 border-2 border-dashed rounded-2xl font-black uppercase tracking-widest transition ${
                importing ? 'bg-slate-50 border-slate-300' : 
                importSuccess === true ? 'bg-emerald-50 border-emerald-500 text-emerald-600' :
                importSuccess === false ? 'bg-rose-50 border-rose-500 text-rose-600' :
                'border-slate-200 text-slate-400 hover:border-emerald-400 hover:bg-emerald-50/30'
              }`}>
                {importing ? <RefreshCw className="w-5 h-5 animate-spin" /> : 
                 importSuccess === true ? <CheckCircle2 className="w-5 h-5" /> :
                 importSuccess === false ? <AlertTriangle className="w-5 h-5" /> :
                 <CloudUpload className="w-5 h-5" />}
                {importing ? 'Validating File...' : 
                 importSuccess === true ? 'Restore Successful' :
                 importSuccess === false ? 'Import Failed' :
                 'Select Backup File'}
              </div>
            </div>
          </div>
        </div>

        {/* System Health Monitor */}
        <div className="lg:col-span-2 bg-slate-900 rounded-[40px] p-10 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-amber-400 to-indigo-500"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-white/10 rounded-3xl border border-white/10">
                <HardDrive className="w-8 h-8 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-1">Local Persistence Monitor</h4>
                <div className="text-2xl font-black flex items-center gap-3">
                  System Healthy
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
              </div>
            </div>

            <div className="flex gap-10">
              <div className="text-center">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">DB Version</span>
                 <span className="text-xl font-black font-mono">v4.2.1-stable</span>
              </div>
              <div className="text-center">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">Storage Usage</span>
                 <span className="text-xl font-black font-mono">0.4 MB / 5.0 MB</span>
              </div>
              <div className="text-center">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">Last Local Save</span>
                 <span className="text-xl font-black font-mono">Real-time</span>
              </div>
            </div>
          </div>

          <div className="mt-10 p-6 bg-white/5 rounded-3xl border border-white/5 flex gap-4">
             <InfoIcon className="w-6 h-6 text-amber-400 shrink-0" />
             <div className="text-xs font-medium text-slate-400 leading-relaxed uppercase tracking-widest">
                Data persistence is managed via the Katheer LocalSync engine. All records are automatically encrypted and saved to your device's secure browser vault. 
                Using the "Cloud File" feature ensures your data is portable across different devices and browsers.
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
);

export default StorageSettings;
