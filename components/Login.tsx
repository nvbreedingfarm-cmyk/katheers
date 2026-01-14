
import React, { useState } from 'react';
import { Bird, Lock, ShieldCheck, User as UserIcon, AlertCircle, Loader2 } from 'lucide-react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, users }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Authentication Logic against provided users
    setTimeout(() => {
      const foundUser = users.find(u => u.username === username && u.password === password);
      
      if (foundUser) {
        onLogin(foundUser);
      } else {
        setError('Unauthorized credentials. Check username and password or contact administrator.');
        setLoading(false);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-[40px] shadow-2xl border border-slate-200 overflow-hidden relative">
          {/* Header Banner */}
          <div className="bg-indigo-600 p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Bird className="w-48 h-48 text-white" />
            </div>
            <div className="relative z-10">
              <div className="inline-flex p-4 bg-white/10 rounded-3xl backdrop-blur-xl mb-4 border border-white/20">
                <Bird className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-black text-white tracking-tight uppercase">Katheer Parent</h1>
              <p className="text-indigo-100 text-sm font-bold uppercase tracking-[0.2em] mt-1">Farm Management System</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-10 space-y-6">
            <div className="space-y-4">
              <div className="relative">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Identity Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="text" 
                    required
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="admin"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Security Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-3 p-4 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 text-xs font-bold animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5" />
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-5 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Securing Connection...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  Identity Verification
                </>
              )}
            </button>

            <div className="pt-6 border-t border-slate-100">
               <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 opacity-60 grayscale hover:grayscale-0 transition-all">
                  <div className="p-2 bg-white rounded-xl shadow-sm">
                    <UserIcon className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                    Katheer Enterprise Security Portal v4.2
                  </div>
               </div>
            </div>
          </form>
        </div>
        
        <p className="text-center text-slate-400 text-xs font-bold mt-8 uppercase tracking-[0.2em]">
          © 2025 Katheer Poultry Farms Ltd.
        </p>
      </div>
    </div>
  );
};

export default Login;
