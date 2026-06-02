import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CheckCircle2, ChevronRight, Info, AlertTriangle, Lightbulb } from 'lucide-react';
import { getVisaAdvice } from '../services/gemini';
import { VisaAdvice } from '../types';

export function VisaAssistant() {
  const [advice, setAdvice] = useState<VisaAdvice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await getVisaAdvice('New Delhi, India', 'Greece', 'National Work Permit Long Stay (Category D)');
      setAdvice(data);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="bg-slate-900 text-white rounded p-6 shadow-2xl relative overflow-hidden border-l-4 border-l-amber-500 border-y border-r border-slate-800">
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
        <div className="text-9xl font-black italic">GVCW</div>
      </div>

      <div className="relative z-10 space-y-6">
        <div className="flex items-center gap-2 text-amber-400">
          <Sparkles className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">AI intelligence node</span>
        </div>

        <div className="max-w-xl">
          <h3 className="text-lg font-bold text-white mb-2 uppercase tracking-tight">Mission Intel: Greece National Work Permit (Long Stay D-Visa)</h3>
          {loading ? (
            <div className="space-y-3">
              <div className="h-3 bg-slate-800 rounded w-3/4 animate-pulse"></div>
              <div className="h-3 bg-slate-800 rounded w-1/2 animate-pulse"></div>
            </div>
          ) : (
            <p className="font-mono text-slate-400 text-[11px] leading-relaxed">
              {advice?.summary}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-800 border border-slate-800">
          <div className="bg-slate-900 p-4 space-y-4">
            <h4 className="flex items-center gap-2 text-[10px] font-black text-blue-300 uppercase tracking-widest">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Required Artifacts
            </h4>
            <div className="space-y-2">
              {loading ? (
                [1, 2, 3].map(i => (
                  <div key={i} className="h-2 bg-slate-800 rounded animate-pulse"></div>
                ))
              ) : (
                advice?.checklist.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-[10px] font-mono text-slate-400 group cursor-default uppercase">
                    <span className="text-blue-600 font-bold shrink-0">0{i+1}</span>
                    {item}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-slate-900 p-4 space-y-4">
            <h4 className="flex items-center gap-2 text-[10px] font-black text-amber-500 uppercase tracking-widest">
              <Lightbulb className="w-3.5 h-3.5" />
              Expert Directives
            </h4>
            <div className="space-y-3">
              {loading ? (
                [1, 2].map(i => (
                  <div key={i} className="h-2 bg-slate-800 rounded animate-pulse"></div>
                ))
              ) : (
                advice?.tips.map((tip, i) => (
                  <div key={i} className="text-[10px] font-mono text-slate-400 leading-snug flex gap-2 italic uppercase">
                    <span className="text-amber-500 shrink-0">&raquo;</span>
                    {tip}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[9px] text-slate-600 uppercase tracking-widest font-black">
          <div className="flex items-center gap-2">
            <Info className="w-3 h-3" />
            Target: in-gr.gvcworld.eu/en
          </div>
          <a 
            href="https://in-gr.gvcworld.eu/en" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-400 transition-colors uppercase flex items-center gap-1 font-bold"
          >
            Access GVC World <ChevronRight className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
