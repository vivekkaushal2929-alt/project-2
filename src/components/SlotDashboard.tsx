import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, Calendar, Clock, AlertTriangle, AlertCircle, CheckCircle2, RefreshCw, Volume2, VolumeX, ShieldCheck, Zap, ToggleLeft, ToggleRight, Target } from 'lucide-react';
import { GVCWCenter, SlotStatus } from '../types';

interface SlotDashboardProps {
  centers: GVCWCenter[];
  onRefresh: () => void;
  isRefreshing: boolean;
}

const StatusIcon = ({ status }: { status: SlotStatus }) => {
  switch (status) {
    case 'available': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    case 'booked': return <AlertCircle className="w-4 h-4 text-slate-400" />;
    case 'checking': return <RefreshCw className="w-4 h-4 text-amber-500 animate-spin" />;
    case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />;
  }
};

// Pure client-side beep synthesizer using browser Web Audio API
const playSound = (freq: number, type: OscillatorType = 'sine', duration = 0.15) => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.value = freq;
    
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.warn('Audio play restricted or unsupported:', err);
  }
};

export function SlotDashboard({ centers, onRefresh, isRefreshing }: SlotDashboardProps) {
  const [filterNewDelhiOnly, setFilterNewDelhiOnly] = useState<boolean>(true);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(5); // Default to 5 seconds for "quick refreshes"
  const [secondsLeft, setSecondsLeft] = useState<number>(5);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [slotDetected, setSlotDetected] = useState<boolean>(false);
  const [scanPulse, setScanPulse] = useState<boolean>(false);
  
  // Keep track of Delhi status explicitly for simulated slot triggers
  const [localDelhDate, setLocalDelhiDate] = useState<string | null>(null);

  // Counter and Timer for Quick Auto-Refresher
  useEffect(() => {
    if (autoRefreshInterval === 0) return;
    
    setSecondsLeft(autoRefreshInterval);
    const intervalId = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          // Trigger scan!
          handleAutoScanTrigger();
          return autoRefreshInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [autoRefreshInterval]);

  const handleAutoScanTrigger = () => {
    setScanPulse(true);
    setTimeout(() => setScanPulse(false), 800);
    
    if (soundEnabled) {
      playSound(660, 'triangle', 0.08);
    }
    
    onRefresh();
  };

  const handleManualQuickRefresh = () => {
    playSound(880, 'sine', 0.12);
    setScanPulse(true);
    setTimeout(() => setScanPulse(false), 800);
    setSecondsLeft(autoRefreshInterval > 0 ? autoRefreshInterval : 10);
    onRefresh();
  };

  // Safe simulation trigger to test "slot available" alerts
  const triggerSlotSimulation = () => {
    playSound(523.25, 'sine', 0.2); // C5
    setTimeout(() => playSound(659.25, 'sine', 0.2), 150); // E5
    setTimeout(() => playSound(783.99, 'sine', 0.3), 300); // G5
    
    setSlotDetected(true);
    setLocalDelhiDate(new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]); // 10 days from now
  };

  const resetAllSimulations = () => {
    setSlotDetected(false);
    setLocalDelhiDate(null);
  };

  // Modify centers list if Delhi is simulated
  const processedCenters = centers.map(c => {
    if (c.city === 'Delhi') {
      return {
        ...c,
        status: slotDetected ? ('available' as const) : c.status,
        name: 'GVCW New Delhi (Embassy of Greece, Delhi Jurisdiction)',
        nextAvailableDate: localDelhDate || (slotDetected ? '2026-06-08' : c.nextAvailableDate)
      };
    }
    return c;
  });

  // Filter down to only New Delhi if requested
  const filteredCenters = filterNewDelhiOnly 
    ? processedCenters.filter(c => c.city === 'Delhi') 
    : processedCenters;

  return (
    <div className="space-y-6" id="gvcw-dashboard-matrix">
      
      {/* Simulation Banner & Urgent Notification on Available Slot Detection */}
      <AnimatePresence>
        {slotDetected && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-5 bg-emerald-500 text-white rounded shadow-2xl border-2 border-emerald-400 relative overflow-hidden"
            id="emergency-alarm-banner"
          >
            <div className="absolute right-0 top-0 text-9xl font-black text-emerald-600 opacity-20 transform translate-x-12 translate-y-2 pointer-events-none italic">
              ALARM
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-white text-emerald-800 text-[9px] font-black tracking-widest uppercase rounded">
                    SLOT_DETECTED 🚨
                  </span>
                  <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-100 font-bold">
                    Target: Delhi National Employment D-Visa
                  </span>
                </div>
                <h3 className="text-lg font-black uppercase tracking-tight">
                  IMMEDIATE APPOINTMENT OPENING IN GVCW NEW DELHI
                </h3>
                <p className="text-xs text-emerald-500 font-bold bg-white px-2 py-1 inline-block rounded font-mono uppercase">
                  Earliest Match: {localDelhDate || '2026-06-08'} at New Delhi Center
                </p>
              </div>
              <div className="flex gap-2">
                <a 
                  href="https://in-gr.gvcworld.eu/en" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-6 py-2 bg-slate-950 hover:bg-slate-900 text-white text-[10px] font-black rounded uppercase tracking-wider transition-all"
                >
                  Book on GVCW Now
                </a>
                <button 
                  onClick={resetAllSimulations}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black rounded uppercase tracking-wider transition-all"
                >
                  Clear Status
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header with quick refresh controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between border-b border-slate-200 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-1.5 py-0.5 bg-amber-500 text-slate-950 font-black text-[9px] uppercase tracking-wider rounded">
              National D-Visa Focused
            </span>
            <Target className="w-4 h-4 text-blue-600" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 uppercase">GVCW Slot Command Center</h2>
          <p className="text-xs text-slate-500 font-bold tracking-widest uppercase">
            TARGET SECTOR: NATIONAL WORK PERMIT LONG STAY (GVCW INDIA)
          </p>
        </div>
        
        {/* Quick Refreshes Control Center */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-2 rounded border border-slate-200">
          
          {/* Quick Audio Feedback Toggle */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              playSound(600, 'sine', 0.1);
            }}
            title={soundEnabled ? 'Disable sweep sound' : 'Enable sweep sound'}
            className={`p-2 rounded transition-all ${soundEnabled ? 'bg-amber-500 text-slate-950 shadow-sm' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Refresh Intervals selection */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-black text-slate-500 uppercase px-1">Auto:</span>
            {[
              { label: '5s', value: 5 },
              { label: '10s', value: 10 },
              { label: '30s', value: 30 },
              { label: 'Manual', value: 0 },
            ].map((option) => (
              <button
                key={option.label}
                onClick={() => {
                  setAutoRefreshInterval(option.value);
                  setSecondsLeft(option.value);
                  playSound(400 + option.value * 5, 'sine', 0.08);
                }}
                className={`px-2.5 py-1 text-[10px] font-black uppercase rounded transition-all ${
                  autoRefreshInterval === option.value
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-slate-300 mx-1"></div>

          {/* Sync Trigger with countdown ring */}
          <button
            onClick={handleManualQuickRefresh}
            disabled={isRefreshing}
            className="relative overflow-hidden flex items-center gap-2 px-5 py-1.5 bg-slate-900 border border-slate-950 text-white text-[10px] font-black uppercase tracking-wider rounded hover:bg-slate-800 disabled:opacity-50 active:scale-95 transition-all"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing || scanPulse ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'SCANNING...' : 'TRIGGER FORCE'}
            {autoRefreshInterval > 0 && !isRefreshing && (
              <span className="ml-1 px-1.5 py-0.2 bg-blue-500 hover:bg-blue-600 text-white text-[9px] rounded font-mono font-bold">
                {secondsLeft}s
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Focus Selection Bar */}
      <div className="flex bg-slate-100 p-1 rounded border border-slate-200 gap-1 w-full max-w-md">
        <button
          onClick={() => {
            setFilterNewDelhiOnly(true);
            playSound(580, 'sine', 0.05);
          }}
          className={`flex-1 py-1.5 text-[10px] font-black uppercase tracking-widest rounded transition-all ${
            filterNewDelhiOnly 
              ? 'bg-white text-slate-950 shadow-sm border border-slate-200/50' 
              : 'text-slate-500 hover:bg-slate-200/50'
          }`}
        >
          🎯 GVCW New Delhi Jurisdiction Only
        </button>
        <button
          onClick={() => {
            setFilterNewDelhiOnly(false);
            playSound(480, 'sine', 0.05);
          }}
          className={`flex-1 py-1.5 text-[10px] font-black uppercase tracking-widest rounded transition-all ${
            !filterNewDelhiOnly 
              ? 'bg-white text-slate-950 shadow-sm border border-slate-200/50' 
              : 'text-slate-500 hover:bg-slate-200/50'
          }`}
        >
          🌐 View All GVCW Sectors
        </button>
      </div>

      {/* Hero Sector Metrics specifically for target destination */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Delhi Focused Panel */}
        <div className="md:col-span-2 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 text-white p-5 rounded border border-slate-800 relative shadow-xl">
          <div className="absolute right-4 top-4 text-emerald-500 bg-emerald-500/10 p-1.5 rounded-full border border-emerald-500/20">
            <ShieldCheck className="w-4 h-4 animate-pulse" />
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest">Active Watch Center</p>
              <h3 className="text-md font-black tracking-tight uppercase mt-0.5">GVCW NEW DELHI (PRIMARY SECTOR)</h3>
              <p className="text-[10px] text-slate-400 font-mono tracking-tight font-bold lowercase mt-1">
                tracking: national_work_permit_long_stay_visa
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
              <div>
                <span className="text-[9px] text-slate-500 uppercase font-bold block">Uptime Priority:</span>
                <span className="text-xs font-black font-mono text-emerald-400">⚡ SENTINEL_MAX</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-500 uppercase font-bold block">Status:</span>
                <span className={`text-xs font-black font-mono uppercase ${slotDetected ? 'text-emerald-400 underline animate-pulse' : 'text-amber-500'}`}>
                  {slotDetected ? 'SLOT AVAILABLE' : 'SECURE / BOOKED'}
                </span>
              </div>
            </div>

            {/* Simulated controller tool */}
            <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
              <span className="text-[9px] text-slate-500 font-black uppercase">Offline Sandbox Testing:</span>
              <div className="flex gap-1.5">
                {!slotDetected ? (
                  <button 
                    onClick={triggerSlotSimulation}
                    className="px-2.5 py-1 bg-amber-500 text-slate-950 hover:bg-amber-400 font-black text-[9px] uppercase tracking-wider rounded transition-all"
                  >
                    Simulate_Slot
                  </button>
                ) : (
                  <button 
                    onClick={resetAllSimulations}
                    className="px-2.5 py-1 bg-slate-800 text-slate-300 hover:bg-slate-700 font-black text-[9px] uppercase tracking-wider rounded transition-all"
                  >
                    Reset_Radar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Global Access Stat */}
        <div className="bg-white p-5 rounded border border-slate-200 flex flex-col justify-between hover:border-blue-500 transition-colors">
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Target Visa Category</p>
            <h4 className="text-sm font-black text-slate-900 uppercase">National Visa D</h4>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Employment Sub-tier</span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[9px] font-bold text-slate-500 uppercase">Active Jurisdiction</span>
            <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase font-mono">DELHI_NCR</span>
          </div>
        </div>

        {/* Sync Rate Stat */}
        <div className="bg-white p-5 rounded border border-slate-200 flex flex-col justify-between hover:border-amber-500 transition-colors">
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Refreshed Cycle rate</p>
            <h4 className="text-sm font-black text-slate-900 uppercase">
              {autoRefreshInterval > 0 ? `${autoRefreshInterval}s Continuous` : 'Manual Trigger Only'}
            </h4>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">High intensity polling active</span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[9px] font-bold text-slate-500 uppercase">Speed Status</span>
            <span className="text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded uppercase font-mono">
              {autoRefreshInterval > 0 && autoRefreshInterval <= 10 ? 'INSTANT_DIAL ⚡' : 'STANDARD'}
            </span>
          </div>
        </div>

      </div>

      {/* GVCW Portal Fidelity & Ghost Slot Advisory */}
      <div className="bg-amber-50 rounded border border-amber-200 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Critical Advisory: GVCW Portal Discrepancy / "Ghost Slots" Detected
            </h4>
            <p className="text-[11px] text-slate-600 font-mono leading-relaxed uppercase">
              Notice: Even when the slot tracker or external APIs report positive availability for <strong className="text-slate-950 font-black font-sans">New Delhi (National Work Permit Type-D)</strong>, applicants frequently encounter <strong className="text-slate-950 font-black font-sans">"No slots available"</strong> upon authenticating into the GVC World portal (<a href="https://in-gr.gvcworld.eu/en" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold underline">in-gr.gvcworld.eu</a>). This is standard sector behavior caused by the following factors:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-amber-200/60 font-mono text-[10px] text-slate-500 uppercase">
          <div className="space-y-1 bg-white/40 p-3 rounded">
            <span className="text-amber-700 font-black block">01 / Session Hold Lockouts</span>
            <p className="leading-snug">
              When an applicant initiates a review, GVCW blocks that slot for 15 minutes. The global interface still flags it as "active", but it is unreservable inside the portal until released or expired.
            </p>
          </div>
          <div className="space-y-1 bg-white/40 p-3 rounded">
            <span className="text-amber-700 font-black block">02 / Stale Cache Desync</span>
            <p className="leading-snug">
              GVC World’s external query endpoint runs on a secondary cached layer separate from the active reservation database. Cache desynchronization can range from 5 to 30 minutes.
            </p>
          </div>
          <div className="space-y-1 bg-white/40 p-3 rounded">
            <span className="text-amber-700 font-black block">03 / Sub-category Filters</span>
            <p className="leading-snug">
              "National Long Stay D" has multiple subtypes (Work, Family Group, Study). If GVCW releases a specific subcategory, the API marks Delhi as "Open", but your GVCW profile may filter it out.
            </p>
          </div>
        </div>

        <div className="bg-amber-100/50 p-3.5 rounded border border-amber-200/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-wide">
          <div className="flex items-center gap-2 text-slate-700">
            <span className="w-2 h-2 bg-amber-600 rounded-full animate-ping"></span>
            <strong>Sentinel Recommendation:</strong> Keep your GVCW portal session logged in on another tab and immediately force refreshes on the 5-second interval.
          </div>
          <a
            href="https://in-gr.gvcworld.eu/en"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3  py-1 bg-slate-900 text-white rounded font-sans font-black tracking-wider text-[9px] uppercase hover:bg-slate-800 shrink-0 select-none"
          >
            Access Booking Portal
          </a>
        </div>
      </div>

      {/* Main Centers status view */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 block animate-pulse"></span>
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest font-mono">
              DEPLOYED ACTIVE WORKERS ({filteredCenters.length})
            </p>
          </div>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
            {filterNewDelhiOnly ? 'FILTERED_FOCUS: NEW_DELHI_ONLY' : 'SHOWING: ALL_SECTORS'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Deployment Zone & Jurisdiction Target</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">SERVICE_ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Monitoring Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Available Slot Date</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Emergency Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              <AnimatePresence initial={false}>
                {filteredCenters.map((center) => (
                  <motion.tr
                    key={center.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className={`transition-colors group ${center.city === 'Delhi' && slotDetected ? 'bg-emerald-50 hover:bg-emerald-100/80' : 'hover:bg-slate-50/80'}`}
                    layout
                  >
                    <td className="px-6 py-4 text-xs font-bold text-slate-950 uppercase flex items-center gap-2">
                      {center.city === 'Delhi' && <span className="text-amber-500 text-xs shrink-0">🎯</span>}
                      <div>
                        <div>{center.name}</div>
                        <span className="text-[9px] font-bold text-slate-400 font-sans tracking-tight block">
                          {center.city === 'Delhi' ? 'GOVERNMENT VISA WORK PERMIT TYPE-D' : 'SCHENGEN / SHORT TERM TOURIST'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[11px] text-slate-400">
                      #{center.id.padStart(3, '0')}-{center.city.substring(0, 2).toUpperCase()}_W{center.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          center.status === 'available' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]' :
                          center.status === 'booked' ? 'bg-amber-500 animate-pulse' :
                          center.status === 'checking' ? 'bg-blue-500 animate-pulse' :
                          'bg-red-500'
                        }`}></div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${
                          center.status === 'available' ? 'text-emerald-700 font-bold underline' :
                          center.status === 'booked' ? 'text-slate-500' :
                          'text-slate-600'
                        }`}>
                          {center.status === 'available' ? 'SLOT_OPEN' : center.status === 'booked' ? 'CHECKING / NO SLOT' : center.status}
                        </span>
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-[11px] font-black italic ${center.status === 'available' ? 'text-emerald-600 underline font-bold' : 'text-slate-900'}`}>
                      {center.nextAvailableDate || 'NONE_YET'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a 
                        href="https://in-gr.gvcworld.eu/en" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`inline-block px-3 py-1.5 border text-[10px] font-black uppercase tracking-wider rounded transition-all ${
                          center.status === 'available' 
                            ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700' 
                            : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-600 hover:text-white'
                        }`}
                      >
                        {center.status === 'available' ? 'BOOK_NOW ⚡' : 'ACCESS_PORTAL'}
                      </a>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
