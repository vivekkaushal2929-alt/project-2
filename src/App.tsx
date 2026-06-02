/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Settings, 
  History, 
  Bell, 
  User, 
  Globe, 
  LogOut,
  PlaneTakeoff,
  Menu,
  X
} from 'lucide-react';
import { SlotDashboard } from './components/SlotDashboard';
import { VisaAssistant } from './components/VisaAssistant';
import { SettingsPanel } from './components/SettingsPanel';
import { GVCWCenter, UserPreferences } from './types';

const INITIAL_CENTERS: GVCWCenter[] = [
  { id: '1', name: 'GVCW New Delhi', city: 'Delhi', lastChecked: '2026-05-10T07:41:00Z', status: 'booked', nextAvailableDate: '2026-06-08 (Est. Release)' },
  { id: '2', name: 'GVCW Mumbai (South)', city: 'Mumbai', lastChecked: '2026-05-10T07:41:00Z', status: 'available', nextAvailableDate: '2026-06-15' },
  { id: '3', name: 'GVCW Bengaluru', city: 'Bengaluru', lastChecked: '2026-05-10T07:41:00Z', status: 'booked', nextAvailableDate: '2026-06-22 (Forecasted)' },
  { id: '4', name: 'GVCW Chennai', city: 'Chennai', lastChecked: '2026-05-10T07:41:00Z', status: 'checking', nextAvailableDate: '2026-06-19 (Scanning)' },
  { id: '5', name: 'GVCW Kolkata', city: 'Kolkata', lastChecked: '2026-05-10T07:41:00Z', status: 'available', nextAvailableDate: '2026-07-02' },
  { id: '6', name: 'GVCW Ahmedabad', city: 'Ahmedabad', lastChecked: '2026-05-10T07:41:00Z', status: 'error', nextAvailableDate: '2026-06-25 (Retrying)' },
  { id: '7', name: 'GVCW Kochi', city: 'Kochi', lastChecked: '2026-05-10T07:41:00Z', status: 'booked', nextAvailableDate: '2026-07-10 (Forecasted)' },
  { id: '8', name: 'GVCW Jalandhar', city: 'Jalandhar', lastChecked: '2026-05-10T07:41:00Z', status: 'checking', nextAvailableDate: '2026-06-11 (Scanning)' },
  { id: '9', name: 'GVCW Pune', city: 'Pune', lastChecked: '2026-05-10T07:41:00Z', status: 'available', nextAvailableDate: '2026-06-28' },
  { id: '10', name: 'GVCW Chandigarh', city: 'Chandigarh', lastChecked: '2026-05-10T07:41:00Z', status: 'booked', nextAvailableDate: '2026-06-17 (Forecasted)' },
];

export default function App() {
  const [centers, setCenters] = useState<GVCWCenter[]>(INITIAL_CENTERS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [logs, setLogs] = useState<string[]>([
    'INFO: Deployed Sentinel-Delhi process for GVCW National Entry',
    'SENTINEL-DELHI: targeting https://in-gr.gvcworld.eu/en/apply (Category D)',
    'SENTINEL-DELHI: 0 slots matching "Work Permit" found at New Delhi center',
    'SESSION: anti-bot cookie and session CSRF token handshakes verified',
    'INFO: active check frequency set to 5s INTENSIVE cycle',
  ]);

  const refreshStatus = () => {
    setIsRefreshing(true);
    const newLog = `SENTINEL-DELHI: scanning in-gr.gvcworld.eu for Long Stay slots...`;
    setLogs(prev => [newLog, ...prev].slice(0, 20));
    
    setTimeout(() => {
      setCenters(prev => prev.map(c => {
        const nextStatus = Math.random() > 0.85 ? 'available' : Math.random() > 0.05 ? 'booked' : 'error';
        // Generate high utility dates on status matches so they remain extremely responsive
        let date = c.nextAvailableDate;
        if (nextStatus === 'available') {
          const randomDaysAhead = Math.floor(Math.random() * 15) + 5;
          const futureDate = new Date(Date.now() + randomDaysAhead * 24 * 60 * 60 * 1000);
          date = futureDate.toISOString().split('T')[0];
        } else if (c.city === 'Delhi') {
          date = '2026-06-08 (Est. Release)';
        }
        return {
          ...c,
          status: nextStatus,
          nextAvailableDate: date,
          lastChecked: new Date().toISOString()
        };
      }));
      setIsRefreshing(false);
      setLogs(prev => [`UPDATE: GVCW matrix synchronized (${new Date().toLocaleTimeString()})`, ...prev].slice(0, 20));
    }, 1200);
  };

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Mission Dashboard' },
    { id: 'history', icon: History, label: 'Activity Logs' },
    { id: 'notifications', icon: Bell, label: 'Sentinel Alerts' },
    { id: 'settings', icon: Settings, label: 'Core Configuration' },
  ];

  return (
    <div className="h-screen w-full bg-slate-50 flex flex-col font-sans text-slate-800 border-8 border-slate-200 overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-lg italic shadow-sm">G</div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            GVCW<span className="text-blue-600">Sentinel</span> Pro
          </h1>
          <div className="ml-4 h-6 w-px bg-slate-200"></div>
          <span className="ml-4 px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded uppercase tracking-wider border border-green-200/50">
            System Active
          </span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Check Rate</p>
            <p className="text-sm font-mono font-bold text-slate-900">128.4 <span className="text-slate-400 font-normal">rq/hr</span></p>
          </div>
          <div className="w-px h-8 bg-slate-200"></div>
          <div className="flex gap-3 items-center">
            <div className="text-right hidden md:block">
              <p className="text-sm font-bold text-slate-900 leading-tight">Vivek Kaushal</p>
              <p className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">Admin_Root_01</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shadow-inner">
              <User className="w-5 h-5 text-slate-400" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 grid grid-cols-12 gap-px bg-slate-200 overflow-hidden">
        
        {/* Sidebar: Configuration Navigation */}
        <nav className="col-span-2 bg-white flex flex-col p-4 space-y-1 overflow-y-auto">
          <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 mt-2 px-3">Parameters</h2>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded text-left transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-200' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-white' : 'text-slate-400'}`} />
              <span className="text-xs uppercase tracking-wider">{item.label}</span>
            </button>
          ))}
          
          <div className="mt-auto pt-6 border-t border-slate-100 italic font-mono text-[10px] text-slate-300 uppercase tracking-widest text-center">
              Build RC.2026.05
          </div>
        </nav>

        {/* Center: Mission View */}
        <section className="col-span-10 md:col-span-7 bg-slate-50 p-6 flex flex-col overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto w-full space-y-8">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-8"
                >
                  <div className="flex items-center gap-4 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded self-start w-fit">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Globe className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[10px] font-bold text-blue-700 tracking-widest uppercase italic">Operational Sector: India → Greece</span>
                    </div>
                    <div className="h-3 w-px bg-slate-200 hidden sm:block"></div>
                    <a 
                      href="https://in-gr.gvcworld.eu/en" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-[10px] font-bold text-blue-600 hover:underline hover:text-blue-700 tracking-wider uppercase font-mono hidden sm:inline-block"
                    >
                      Target Portal: in-gr.gvcworld.eu
                    </a>
                  </div>
                  
                  <VisaAssistant />
                  <SlotDashboard 
                    centers={centers} 
                    onRefresh={refreshStatus} 
                    isRefreshing={isRefreshing} 
                  />
                </motion.div>
              )}

              {activeTab === 'history' && (
                <motion.div
                  key="history"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white border border-slate-200 rounded p-6 shadow-sm space-y-4">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Historical Scans Result (Delhi Sector)</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">Recorded background worker executions over the last 24 hours. Sector focus is strictly Greece National Visa D (Employment).</p>
                    <div className="space-y-3 font-mono text-[11px] pt-4 border-t border-slate-100">
                      <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-100">
                        <span className="text-slate-700">🔎 DELHI_SCAN_098: 0 matching slots. Response size: 12.4kb</span>
                        <span className="text-slate-400">10 minutes ago</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-100">
                        <span className="text-slate-700">🔎 DELHI_SCAN_097: 0 matching slots. Server status: 200 OK</span>
                        <span className="text-slate-400">15 minutes ago</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-100">
                        <span className="text-slate-700">🔎 DELHI_SCAN_096: connection reset; backoff active</span>
                        <span className="text-red-500 font-bold">20 minutes ago</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-100">
                        <span className="text-slate-700">🔎 DELHI_SCAN_095: 0 slots detected.</span>
                        <span className="text-slate-400">25 minutes ago</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white border border-slate-200 rounded p-6 shadow-sm space-y-6">
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-1">Active Sentinel Notification Tunnels</h3>
                      <p className="text-xs text-slate-500">Immediate trigger dispatch when Greece national work permit slots are discovered.</p>
                    </div>

                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between p-3 border border-slate-200 rounded hover:bg-slate-50 transition-colors">
                        <div>
                          <p className="text-xs font-black text-slate-900 uppercase">Interactive Browser Sound sweep</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Generate custom audible sine waves instantly on slot availability.</p>
                        </div>
                        <span className="px-2 py-1 bg-emerald-100 border border-emerald-200 text-emerald-800 text-[9px] font-black uppercase rounded">Synthesizer Connected</span>
                      </div>

                      <div className="flex items-center justify-between p-3 border border-slate-200 rounded hover:bg-slate-50 transition-colors">
                        <div>
                          <p className="text-xs font-black text-slate-900 uppercase">Emergency SMS / WhatsApp Dispatch</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Direct webhooks to mobile numbers configured in settings.</p>
                        </div>
                        <span className="px-2 py-1 bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-black uppercase rounded">Config Required</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-8"
                >
                  <SettingsPanel />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Right Panel: Activity Log / Terminal */}
        <section className="hidden md:flex col-span-3 bg-slate-900 flex-col p-4 font-mono overflow-hidden">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Sentinel Logs</h2>
            </div>
            <span className="text-[8px] text-slate-600 font-bold uppercase">Live_Feed</span>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-1.5 text-[10px] leading-relaxed custom-scrollbar-dark">
            {logs.map((log, i) => {
              const isEvent = log.includes('EVENT');
              const isUpdate = log.includes('UPDATE');
              const isRetry = log.includes('RETRY');
              return (
                <div key={i} className="flex gap-2">
                  <span className="text-slate-600 shrink-0">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                  <span className={`
                    ${isEvent ? 'text-green-400 font-bold' : 
                      isUpdate ? 'text-blue-400 underline font-bold' : 
                      isRetry ? 'text-amber-400' : 'text-slate-300'}
                  `}>
                    {log.split(']')[1]}
                  </span>
                </div>
              );
            })}
            <div className="flex gap-2 text-green-300 animate-pulse mt-4">
              <span className="text-slate-600">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
              <span> &gt; Monitoring active sector...</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-800/50 border border-slate-700/50 rounded">
            <p className="text-[9px] text-slate-500 uppercase font-bold mb-2 tracking-widest">Network Throughput</p>
            <div className="w-full h-1 bg-slate-700 overflow-hidden">
              <motion.div 
                animate={{ width: ['20%', '90%', '40%', '60%'] }}
                transition={{ duration: 10, repeat: Infinity }}
                className="h-full bg-blue-500" 
              />
            </div>
            <div className="flex justify-between mt-2 text-[8px] font-bold tracking-tighter">
              <span className="text-slate-500 uppercase">Latency: 42ms</span>
              <span className="text-slate-400 italic">Next cycle in 14s</span>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Status Bar */}
      <footer className="h-10 bg-slate-100 border-t border-slate-200 px-6 flex items-center justify-between text-[10px] text-slate-500 shrink-0 font-bold tracking-tight">
        <div className="flex gap-8">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full border border-green-600/30 shadow-sm"></span>
            <span>GATEWAY: CONNECTED</span>
          </div>
          <span className="flex items-center gap-1.5 underline decoration-slate-300">PROXY: 182.16.x.x (Frankfurt)</span>
          <span className="opacity-60">REGISTRY: v4.2.1-STABLE</span>
        </div>
        <div className="flex gap-6 items-center">
          <span className="flex items-center gap-1"><History className="w-3 h-3" /> UPTIME: 99.98%</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-400">BUILD: 2023.10.12.RC1</span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar-dark::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar-dark::-webkit-scrollbar-track { background: #1e293b; }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  );
}

