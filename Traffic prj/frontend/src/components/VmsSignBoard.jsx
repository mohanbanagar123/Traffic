import React from 'react';

export default function VmsSignBoard({ vms }) {
  const isReroute = vms.status === 'ACTIVE_REROUTE';

  return (
    <div className={`rounded-xl p-3 border font-mono text-center tracking-wider uppercase transition-all shadow-inner ${
      isReroute 
        ? 'bg-black border-amber-500/60 shadow-amber-500/10' 
        : 'bg-black border-slate-800'
    }`}>
      {/* VMS Physical Frame Border */}
      <div className="border border-slate-900 p-2 rounded bg-[#050505]">
        <div className={`text-xs font-bold ${isReroute ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}`}>
          {vms.line1}
        </div>
        <div className={`text-sm font-extrabold my-1 ${isReroute ? 'text-yellow-300' : 'text-cyan-400'}`}>
          {vms.line2}
        </div>
        <div className="text-[11px] text-slate-300">
          {vms.line3}
        </div>
      </div>
    </div>
  );
}
