
import React from 'react';
import { DailyEntry } from '../types';
import { Trash2 } from 'lucide-react';

interface HistoryTableProps {
  entries: DailyEntry[];
  onDelete: (id: string) => void;
}

const HistoryTable: React.FC<HistoryTableProps> = ({ entries, onDelete }) => {
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800">Data Entry History</h2>
        <p className="text-sm text-slate-500">View and manage daily records.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Feed (F/M)</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Eggs</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Mortality (F/M)</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedEntries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">No entries recorded yet.</td>
              </tr>
            ) : (
              sortedEntries.map(entry => (
                <tr key={entry.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-medium text-slate-900">{entry.date}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <span className="text-pink-600 font-medium">{entry.femaleFeed}kg</span> / <span className="text-blue-600 font-medium">{entry.maleFeed}kg</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-indigo-600">{entry.eggCount}</td>
                  <td className="px-6 py-4 text-sm text-rose-600 font-medium">
                    {entry.mortalityFemale} / {entry.mortalityMale}
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => onDelete(entry.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryTable;
