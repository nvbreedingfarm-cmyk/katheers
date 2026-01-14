
import React, { useState } from 'react';
import { 
  Clock, 
  MessageSquare, 
  Mail, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  BellRing, 
  UserPlus, 
  Trash2,
  AlertCircle,
  FileText,
  Send,
  Loader2,
  Calendar as CalendarIcon
} from 'lucide-react';
import { AutomationConfig } from '../types';

interface AutomationTabProps {
  config: AutomationConfig;
  setConfig: (config: AutomationConfig) => void;
  lastSync?: string;
}

const AutomationTab: React.FC<AutomationTabProps> = ({ config, setConfig, lastSync }) => {
  const [newEmail, setNewEmail] = useState('');
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  const toggleStatus = () => setConfig({ ...config, isEnabled: !config.isEnabled });

  const addEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (newEmail && !config.emailRecipients.includes(newEmail)) {
      setConfig({ ...config, emailRecipients: [...config.emailRecipients, newEmail] });
      setNewEmail('');
    }
  };

  const addWhatsapp = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWhatsapp && !config.whatsappContacts.includes(newWhatsapp)) {
      setConfig({ ...config, whatsappContacts: [...config.whatsappContacts, newWhatsapp] });
      setNewWhatsapp('');
    }
  };

  const removeEmail = (email: string) => {
    setConfig({ ...config, emailRecipients: config.emailRecipients.filter(e => e !== email) });
  };

  const removeWhatsapp = (phone: string) => {
    setConfig({ ...config, whatsappContacts: config.whatsappContacts.filter(p => p !== phone) });
  };

  const handleManualSend = () => {
    if (config.whatsappContacts.length === 0 && config.emailRecipients.length === 0) {
      alert("Please add at least one recipient first.");
      return;
    }
    
    setIsSending(true);
    // Simulate API dispatch to WhatsApp/Email cloud services
    setTimeout(() => {
      setIsSending(false);
      setSendSuccess(true);
      setTimeout(() => setSendSuccess(false), 3000);
    }, 2500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Report Automation</h2>
            <p className="text-slate-500 font-medium italic">2:00 AM Scheduled Daily Dispatcher</p>
          </div>
        </div>

        <button 
          onClick={toggleStatus}
          className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
            config.isEnabled 
            ? 'bg-emerald-600 text-white shadow-emerald-100 ring-4 ring-emerald-50' 
            : 'bg-slate-200 text-slate-600 shadow-slate-100'
          }`}
        >
          <Zap className={`w-5 h-5 ${config.isEnabled ? 'fill-white animate-pulse' : ''}`} />
          {config.isEnabled ? 'Automation Active' : 'Automation Paused'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Manual Dispatch Card - NEW FEATURE */}
          <div className="bg-gradient-to-br from-indigo-50 to-white p-8 rounded-[32px] border border-indigo-100 shadow-xl shadow-indigo-100/20 relative overflow-hidden ring-4 ring-white">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
              <Send className="w-48 h-48 text-indigo-600" />
            </div>
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
                <Send className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Manual Dispatch Control</h3>
                <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mt-1">Send records for a specific date immediately</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-end gap-6 relative z-10">
              <div className="flex-1 w-full">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Target Report Date</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                  <input 
                    type="date" 
                    value={manualDate}
                    onChange={e => setManualDate(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border border-indigo-100 rounded-2xl font-bold text-slate-700 focus:ring-4 focus:ring-indigo-100 outline-none transition"
                  />
                </div>
              </div>
              
              <button 
                onClick={handleManualSend}
                disabled={isSending}
                className={`w-full sm:w-auto flex items-center justify-center gap-3 px-10 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-2xl active:scale-95 disabled:opacity-50 ${
                  sendSuccess 
                  ? 'bg-emerald-600 text-white shadow-emerald-100' 
                  : 'bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700'
                }`}
              >
                {isSending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : sendSuccess ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                {isSending ? 'Transmitting...' : sendSuccess ? 'Dispatch Success' : 'Dispatch Now'}
              </button>
            </div>
            
            {sendSuccess && (
              <p className="mt-4 text-center text-xs font-black text-emerald-600 uppercase tracking-widest animate-in fade-in slide-in-from-top-1">
                Registry for {manualDate} has been queued for delivery.
              </p>
            )}
          </div>

          {/* WhatsApp Settings */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <MessageSquare className="w-32 h-32 text-emerald-600" />
            </div>
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">WhatsApp Recipients</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">PDF Reports sent as direct messages</p>
              </div>
            </div>

            <form onSubmit={addWhatsapp} className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <input 
                  type="text" 
                  value={newWhatsapp}
                  onChange={e => setNewWhatsapp(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-emerald-100 outline-none transition"
                />
              </div>
              <button type="submit" className="px-6 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition active:scale-95">
                <UserPlus className="w-5 h-5" />
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {config.whatsappContacts.length === 0 ? (
                <p className="col-span-2 text-center py-8 text-slate-400 text-sm italic border-2 border-dashed border-slate-100 rounded-2xl">No WhatsApp contacts configured.</p>
              ) : (
                config.whatsappContacts.map(p => (
                  <div key={p} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-emerald-200 transition-all">
                    <span className="font-bold text-slate-700">{p}</span>
                    <button onClick={() => removeWhatsapp(p)} className="p-2 text-slate-300 hover:text-rose-600 transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Email Settings */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Mail className="w-32 h-32 text-indigo-600" />
            </div>
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Email Recipients</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Daily A4 Registry attachments</p>
              </div>
            </div>

            <form onSubmit={addEmail} className="flex gap-4 mb-6">
              <input 
                type="email" 
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                placeholder="partner@example.com"
                className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-indigo-100 outline-none transition"
              />
              <button type="submit" className="px-6 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition active:scale-95">
                <UserPlus className="w-5 h-5" />
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {config.emailRecipients.length === 0 ? (
                <p className="col-span-2 text-center py-8 text-slate-400 text-sm italic border-2 border-dashed border-slate-100 rounded-2xl">No email recipients configured.</p>
              ) : (
                config.emailRecipients.map(e => (
                  <div key={e} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-all">
                    <span className="font-bold text-slate-700 truncate mr-2">{e}</span>
                    <button onClick={() => removeEmail(e)} className="p-2 text-slate-300 hover:text-rose-600 transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Status Monitor */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden ring-4 ring-indigo-500/20">
            <div className="absolute -bottom-10 -right-10 p-4 opacity-10">
              <BellRing className="w-48 h-48" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] text-indigo-400 mb-6 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              System Heartbeat
            </h3>
            
            <div className="space-y-6 relative z-10">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <span className="text-xs font-bold text-indigo-200/60 uppercase">Schedule</span>
                <span className="font-black text-xl">{config.scheduledTime} AM</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <span className="text-xs font-bold text-indigo-200/60 uppercase">Last Registry</span>
                <span className="font-black text-sm">{lastSync || 'Never'}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <span className="text-xs font-bold text-indigo-200/60 uppercase">Status</span>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${config.isEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 'bg-rose-500/20 text-rose-400 border border-rose-500/50'}`}>
                  {config.isEnabled ? 'Listening' : 'Standby'}
                </span>
              </div>
            </div>

            <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-white/10 flex gap-3">
               <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
               <p className="text-[10px] font-medium text-indigo-100/70 leading-relaxed uppercase tracking-wider">
                 Note: Web automation requires the farm console to be open. For offline 2AM automation, contact Katheer Support to activate Cloud-Relay.
               </p>
            </div>
          </div>

          {/* Sample Preview */}
          <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm text-center">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
               <FileText className="w-8 h-8 text-slate-400" />
             </div>
             <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">Report Sample</h4>
             <p className="text-[11px] text-slate-400 font-bold uppercase mb-4 mt-1">Simulate Document Send</p>
             <button className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition">
               View Dispatch Sample
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutomationTab;
