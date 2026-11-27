import React, { useState } from 'react';
import { Terminal, Filter, ShieldAlert, CheckCircle, Info, AlertTriangle } from 'lucide-react';

export default function LogsConsole({ telemetry }) {
  const [filter, setFilter] = useState('ALL');
  const logs = telemetry?.recent_logs || [];

  const filteredLogs = logs.filter((log) => {
    if (filter === 'ALL') return true;
    return log.severity === filter || log.category === filter;
  });

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col h-full space-y-3 font-mono">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Terminal className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-slate-100">
            Real-Time System Log & Event Diagnostic Console
          </h2>
        </div>

        {/* Filter Buttons */}
        <div className="flex space-x-1 text-xs">
          {['ALL', 'INFO', 'WARNING', 'CRITICAL', 'SUCCESS'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilter(sev)}
              className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                filter === sev
                  ? 'bg-cyan-500 text-white shadow-sm shadow-cyan-500/30'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal View Container */}
      <div className="bg-[#050811] p-3 rounded-xl border border-slate-800/90 font-mono text-xs overflow-y-auto max-h-56 space-y-2 shadow-inner">
        {filteredLogs.length === 0 ? (
          <div className="text-slate-500 italic py-4 text-center text-xs">
            No telemetry logs matching selected filter criteria.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start space-x-2 text-[11px] leading-relaxed border-b border-slate-900/60 pb-1.5">
              <span className="text-slate-500 text-[10px] flex-shrink-0">[{log.time_str}]</span>

              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase flex-shrink-0 ${
                log.severity === 'CRITICAL' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                log.severity === 'WARNING' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                log.severity === 'SUCCESS' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                'bg-slate-800 text-cyan-400'
              }`}>
                {log.category}
              </span>

              <span className={`flex-1 ${
                log.severity === 'CRITICAL' ? 'text-rose-300 font-semibold' :
                log.severity === 'WARNING' ? 'text-amber-300' :
                log.severity === 'SUCCESS' ? 'text-emerald-300' :
                'text-slate-300'
              }`}>
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
