
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { UserPlus, Trash2, Shield, User as UserIcon, Lock, CheckCircle2, X } from 'lucide-react';

interface UserManagementProps {
  users: User[];
  onAddUser: (user: User) => void;
  onRemoveUser: (id: string) => void;
  currentUser: User;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, onAddUser, onRemoveUser, currentUser }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    role: 'customer' as UserRole
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: crypto.randomUUID(),
      ...formData
    };
    onAddUser(newUser);
    setFormData({ name: '', username: '', password: '', role: 'customer' });
    setShowAddForm(false);
  };

  const roleColors: Record<UserRole, string> = {
    admin: 'bg-indigo-600',
    customer: 'bg-emerald-600',
    farmer: 'bg-orange-500'
  };

  const roleLabels: Record<UserRole, string> = {
    admin: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    customer: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    farmer: 'bg-orange-50 text-orange-700 border-orange-100'
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">System Access Control</h2>
          <p className="text-slate-500 font-medium">Manage farm managers, partners, and field staff access levels</p>
        </div>
        {!showAddForm && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition active:scale-95"
          >
            <UserPlus className="w-5 h-5" />
            Create User
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-indigo-600" />
              New Identity Setup
            </h3>
            <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. John Doe"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-indigo-100 outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Login Username</label>
              <div className="relative">
                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text" 
                  required
                  value={formData.username}
                  onChange={e => setFormData({...formData, username: e.target.value})}
                  placeholder="john_field"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-indigo-100 outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Initial Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="password" 
                  required
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-indigo-100 outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Access Level (Role)</label>
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, role: 'customer'})}
                  className={`py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition ${formData.role === 'customer' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                >
                  Customer
                </button>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, role: 'farmer'})}
                  className={`py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition ${formData.role === 'farmer' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-400'}`}
                >
                  Farmer
                </button>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, role: 'admin'})}
                  className={`py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition ${formData.role === 'admin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                >
                  Admin
                </button>
              </div>
            </div>
            <div className="md:col-span-2 pt-4">
              <button 
                type="submit"
                className="w-full flex items-center justify-center gap-3 py-5 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition active:scale-95"
              >
                <CheckCircle2 className="w-6 h-6" />
                Finalize Identity Creation
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
          <h3 className="text-xl font-bold text-slate-800">Verified Personnel</h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white border border-slate-100 px-4 py-1.5 rounded-full">{users.length} Active Accounts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Profile</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Username</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Authority</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Security</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white ${roleColors[user.role]}`}>
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-700">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm font-medium text-slate-500 italic">{user.username}</td>
                  <td className="px-8 py-5">
                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border ${roleLabels[user.role]}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    {user.id !== currentUser.id ? (
                      <button 
                        onClick={() => onRemoveUser(user.id)}
                        className="p-3 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    ) : (
                      <span className="text-[10px] font-black text-slate-300 uppercase italic">Primary Account</span>
                    )}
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

export default UserManagement;
