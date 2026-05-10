import { Accessibility, Search, AlertCircle, CheckCircle, Info, ShieldAlert, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';
import { AnalysisData, AccessibilityReport } from './types';
import { analyzeAccessibility } from './services/geminiService';

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AccessibilityReport | null>(null);
  const [step, setStep] = useState<'idle' | 'fetching' | 'analyzing'>('idle');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setReport(null);
    setStep('fetching');

    try {
      const response = await fetch('/api/analyze-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch website');
      }

      const data: AnalysisData = await response.json();
      setStep('analyzing');
      
      const aiReport = await analyzeAccessibility(data);
      setReport(aiReport);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setStep('idle');
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text font-sans flex flex-col overflow-hidden h-screen">
      {/* Top Navigation Bar */}
      <nav className="h-16 border-b border-dark-border flex items-center justify-between px-6 bg-dark-panel flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
            <Accessibility className="text-white w-5 h-5" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight">
            A11yInsight <span className="text-indigo-400 font-normal">v4.0</span>
          </h1>
        </div>
        
        {/* Search in Nav */}
        <div className="flex-1 max-w-xl mx-8 hidden md:block">
          <form onSubmit={handleAnalyze} className="relative flex items-center">
            <input
              type="url"
              required
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-dark-input border border-dark-border rounded-lg py-2 pl-4 pr-10 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button 
              type="submit" 
              className="absolute right-2 p-1 text-indigo-400 hover:text-indigo-300 transition-colors"
              disabled={loading}
            >
              <Search className="h-5 w-5" />
            </button>
          </form>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-zinc-500 hidden sm:block">WCAG 2.1 Engine</span>
          <button 
            onClick={() => setReport(null)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-500 transition-all active:scale-95"
          >
            New Audit
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        <AnimatePresence mode="wait">
          {!report ? (
            <motion.div 
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-6 text-center"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-2xl"
              >
                <div className="bg-indigo-600/10 p-4 rounded-3xl inline-block mb-6 border border-indigo-500/20">
                  <Accessibility size={48} className="text-indigo-400" />
                </div>
                <h2 className="text-4xl font-extrabold mb-4 bg-clip-text text-transparent bg-linear-to-b from-white to-zinc-500">
                  Elegant Accessibility Audits
                </h2>
                <p className="text-zinc-400 mb-10 text-lg">
                  Powered by Gemma 4 Intelligence. Enter a URL below to start your deep accessibility analysis across contrast, typography, and semantics.
                </p>
                
                <div className="md:hidden mb-8">
                  <form onSubmit={handleAnalyze} className="relative group">
                    <input
                      type="url"
                      required
                      placeholder="https://example.com"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="block w-full py-4 px-6 text-lg bg-dark-input border border-dark-border rounded-xl focus:border-indigo-500 outline-none transition-all"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-4 w-full py-4 bg-indigo-600 text-white font-bold rounded-xl"
                    >
                      Analyze Site
                    </button>
                  </form>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {['https://www.google.com', 'https://en.wikipedia.org', 'https://dev.to'].map((site) => (
                    <button
                      key={site}
                      onClick={() => setUrl(site)}
                      className="text-xs font-semibold px-4 py-2 bg-zinc-900 border border-dark-border rounded-full text-zinc-400 hover:border-indigo-500 hover:text-indigo-400 transition-all"
                    >
                      {site}
                    </button>
                  ))}
                </div>

                {loading && (
                  <div className="mt-12 flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                    <p className="text-indigo-400 font-medium animate-pulse">
                      {step === 'fetching' ? 'Retrieving markup...' : 'Gemma 4 is processing data...'}
                    </p>
                  </div>
                )}

                {error && (
                  <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-center justify-center gap-2">
                    <AlertCircle size={20} />
                    {error}
                  </div>
                )}
              </motion.div>
            </motion.div>
          ) : (
            <motion.div 
              key="report"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex overflow-hidden"
            >
              {/* Left Sidebar: Audit Summary */}
              <aside className="w-64 border-r border-dark-border bg-dark-sidebar p-5 hidden lg:flex flex-col gap-8 overflow-y-auto">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-4 px-1">Health Score</p>
                  <div className="bg-zinc-900 border border-dark-border-light rounded-xl p-4 flex flex-col items-center justify-center">
                    <div className="relative w-24 h-24 mb-2 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90">
                        <circle cx="48" cy="48" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                        <motion.circle
                          cx="48"
                          cy="48"
                          r="44"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                          strokeDasharray="276"
                          initial={{ strokeDashoffset: 276 }}
                          animate={{ strokeDashoffset: 276 - (276 * report.score) / 100 }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className={`${
                            report.score > 80 ? 'text-emerald-500' : 
                            report.score > 50 ? 'text-amber-500' : 'text-red-500'
                          }`}
                        />
                      </svg>
                      <span className="absolute text-2xl font-black text-white">{report.score}</span>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-mono">Global Rating</span>
                  </div>
                </div>

                <div className="flex-1">
                  <p className="text-[10px] uppercase tracking-widest text-zinc-500 mb-4 px-1">Risk Factors</p>
                  <div className="space-y-2">
                    {['contrast', 'font', 'alt', 'structure', 'interactive'].map(type => {
                      const count = report.issues.filter(i => i.type === type).length;
                      return (
                        <div key={type} className={`flex items-center justify-between p-2 rounded-lg text-xs ${count > 0 ? 'bg-zinc-900/50 text-zinc-300' : 'text-zinc-500 opacity-50'}`}>
                          <span className="capitalize">{type}</span>
                          <span className={count > 0 ? 'text-indigo-400' : ''}>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 bg-indigo-600/5 border border-indigo-500/10 rounded-xl">
                  <p className="text-[10px] text-indigo-400 font-bold mb-1 uppercase">Next Scan</p>
                  <p className="text-[10px] text-zinc-500 leading-tight">Ready for secondary audit after patches.</p>
                </div>
              </aside>

              {/* Central Feed: Issues */}
              <main className="flex-1 p-6 overflow-hidden flex flex-col bg-dark-bg">
                <div className="flex items-end justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-light italic">Compliance Diagnostics</h2>
                    <p className="text-zinc-500 text-sm mt-1">{url}</p>
                  </div>
                  <span className="text-sm font-mono text-zinc-400">{report.issues.length} Failures Detected</span>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                  {report.issues.map((issue, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-dark-card border border-dark-border-light rounded-xl p-5 hover:border-dark-border transition-all group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                          issue.severity === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                          issue.severity === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                          'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                        }`}>
                          {issue.severity} Severity
                        </div>
                        <span className="font-mono text-[10px] text-zinc-600 uppercase tracking-tighter">Issue #{idx + 1} • {issue.type}</span>
                      </div>
                      <p className="text-sm font-medium text-zinc-200 mb-2 leading-relaxed">{issue.description}</p>
                      
                      <div className="mt-4 flex flex-col gap-2 p-3 bg-black/40 rounded-lg border border-dark-border-light">
                        <div className="flex items-center gap-2 text-emerald-400">
                          <CheckCircle size={12} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Recommended Action</span>
                        </div>
                        <p className="text-xs text-zinc-400 italic">"{issue.recommendation}"</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </main>

              {/* Right Sidebar: Gemma Insight */}
              <aside className="w-[320px] bg-dark-panel border-l border-dark-border p-6 hidden xl:flex flex-col overflow-y-auto">
                <div className="flex items-center gap-2 mb-8">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>
                  <h3 className="text-xs font-bold tracking-widest uppercase text-white">Gemma 4 Intelligence</h3>
                </div>

                <div className="space-y-6 flex-1">
                  <div className="p-5 bg-indigo-600/5 border border-indigo-500/20 rounded-2xl relative overflow-hidden">
                    <Zap className="absolute -right-2 -bottom-2 text-indigo-500/10 w-24 h-24 rotate-12" />
                    <p className="text-xs font-bold text-indigo-300 mb-3 uppercase tracking-tighter">Strategic Insight</p>
                    <p className="text-xs text-zinc-300 leading-relaxed mb-4 relative z-10">
                      "{report.summary}"
                    </p>
                    <button className="w-full py-2 text-[10px] bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-500 transition-colors shadow-lg">Generate Full PDF</button>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase font-bold text-zinc-500 mb-4 tracking-widest pl-1">Compliance Wins</p>
                    <div className="space-y-2">
                      {report.positivePoints.map((point, idx) => (
                        <div key={idx} className="flex gap-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl hover:bg-emerald-500/10 transition-colors">
                          <CheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={14} />
                          <p className="text-[11px] text-zinc-300 leading-tight">{point}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-zinc-900 border border-dark-border-light rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-zinc-500">Scan Status</span>
                    <span className="text-[10px] text-emerald-500 font-bold">Completed</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-full"></div>
                  </div>
                </div>
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Status Bar */}
      <footer className="h-8 bg-black border-t border-dark-border px-6 flex items-center justify-between text-[10px] text-zinc-600 flex-shrink-0">
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-1.5">
            <div className="w-1 h-1 bg-zinc-700 rounded-full"></div>
            <span>Audit Standard: WCAG 2.1 AA</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1 h-1 bg-zinc-700 rounded-full"></div>
            <span>Model: Gemma 4-Pro</span>
          </div>
        </div>
        <div className="flex gap-6 items-center">
          <span className="hidden sm:inline">Engine ID: AIS-9482-90</span>
          <div className="flex items-center gap-1.5 text-emerald-500/70">
            <div className="w-1 h-1 bg-current rounded-full animate-pulse"></div>
            <span className="font-bold">System Ready</span>
          </div>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
