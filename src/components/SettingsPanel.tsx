import React from 'react';
import { motion } from 'motion/react';
import { User, Bell, Shield, Globe, CreditCard } from 'lucide-react';

export function SettingsPanel() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-200 pb-2">System Config</h3>
          <p className="text-xs font-bold text-slate-500 uppercase leading-relaxed">Modify autonomous monitoring parameters and alerting logic.</p>
        </div>
        
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded border border-slate-200 shadow-sm space-y-6">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-700 uppercase tracking-[0.1em]">Target Portal URL</label>
              <input 
                type="text" 
                readOnly 
                value="https://in-gr.gvcworld.eu/en" 
                className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded text-xs font-bold font-mono text-slate-500 cursor-not-allowed outline-none"
              />
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-700 uppercase tracking-[0.1em]">Target Mission Type</label>
              <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded text-xs font-bold font-mono focus:ring-1 focus:ring-blue-500 outline-none transition-all" defaultValue="NATIONAL_WORK_PERMIT_LONG">
                <option value="NATIONAL_WORK_PERMIT_LONG">NATIONAL_WORK_PERMIT_LONG (Category D)</option>
                <option value="SCHENGEN_TOURIST_SHORT_STAY">SCHENGEN_TOURIST_SHORT_STAY (Category C)</option>
                <option value="STUDENT_RESIDENCE_ENTRY">STUDENT_RESIDENCE_ENTRY</option>
              </select>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-700 uppercase tracking-[0.1em]">Monitoring Cycle Frequency</label>
              <div className="grid grid-cols-3 gap-3">
                {['5m_INTENSIVE', '15m_STANDARD', '1h_ECONOMY'].map((freq) => (
                  <button key={freq} className={`px-4 py-2 text-[10px] font-black rounded border transition-all ${freq.includes('5m') ? 'bg-blue-600 border-blue-700 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <div className="space-y-0.5">
                <p className="text-xs font-black text-slate-900 uppercase">Emergency Push Alerts</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Immediate execution notification on slot discovery.</p>
              </div>
              <div className="w-10 h-5 bg-blue-600 rounded relative cursor-pointer shadow-inner">
                <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded shadow-sm"></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded p-6 text-white relative overflow-hidden shadow-xl border-l-4 border-l-amber-500">
             <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-500" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Registry Status</span>
                </div>
                <div>
                  <h4 className="text-lg font-black italic uppercase tracking-tighter">SENTINEL_PRO_LICENSE</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Multi-Sector scanning enabled. Priority API hooks active.</p>
                </div>
                <button className="px-6 py-2 bg-white text-slate-900 text-[10px] font-black rounded hover:bg-blue-50 transition-colors uppercase tracking-widest">
                  Renew_Uptime_Auth
                </button>
             </div>
             <div className="absolute -right-8 -bottom-8 opacity-5">
                <Shield className="w-32 h-32" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
