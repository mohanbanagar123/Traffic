import React, { useState } from 'react';
import { Siren, ShieldAlert, CheckCircle, Flame, Radio } from 'lucide-react';
import { dispatchEmergency, clearEmergency } from '../services/api';

export default function EmergencySiren({ telemetry }) {
  const [origin, setOrigin] = useState('J1');
  const [destination, setDestination] = useState('J5');
  const [loading, setLoading] = useState(false);

  const emergencyStatus = telemetry?.emergency_status || {};
  const isActive = emergencyStatus.active;

  const handleDispatch = async () => {
    setLoading(true);
    try {
      await dispatchEmergency(origin, destination);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleClear = async () => {
    setLoading(true);
    try {
      await clearEmergency();
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-4 space-y-4 pb-20 font-mono text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Siren className="w-6 h-6 text-rose-500 animate-bounce" />
          <h2 className="text-base font-bold text-white">Emergency Siren Dispatch</h2>
        </div>
        <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-bold border border-rose-800 text-[10px]">
          SUB-5MS OVERRIDE
        </span>
      </div>

      {/* Ambulance Dispatch Card */}
      <div className={`mobile-card p-4 rounded-2xl border transition-all ${
        isActive ? 'border-rose-500 bg-rose-950/30' : 'border-slate-800'
      }`}>
        <div className="text-slate-300 font-bold mb-3 flex items-center justify-between">
          <span>Ambulance Driver Priority Dispatch</span>
          <span className="text-rose-400 font-bold text-[10px]">
            {isActive ? 'GREEN-WAVE ACTIVE' : 'READY'}
          </span>
        </div>

        {/* Origin / Dest */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Origin Node</label>
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              disabled={isActive}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs font-mono outline-none"
            >
              {['J1', 'J2', 'J3', 'J4', 'J5', 'J6'].map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Destination Node</label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              disabled={isActive}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs font-mono outline-none"
            >
              {['J1', 'J2', 'J3', 'J4', 'J5', 'J6'].map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
        </div>

        {/* Huge Touch Trigger Button */}
        {!isActive ? (
          <button
            onClick={handleDispatch}
            disabled={loading}
            className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white font-extrabold text-sm shadow-xl shadow-rose-600/40 hover:from-rose-500 hover:to-red-500 active:scale-95 transition-all flex items-center justify-center space-x-2"
          >
            <Siren className="w-5 h-5 text-white" />
            <span>TRIGGER SIREN & FORCE GREEN WAVES</span>
          </button>
        ) : (
          <button
            onClick={handleClear}
            disabled={loading}
            className="w-full py-4 px-4 rounded-xl bg-emerald-600 text-white font-extrabold text-sm shadow-xl shadow-emerald-600/40 active:scale-95 transition-all flex items-center justify-center space-x-2"
          >
            <CheckCircle className="w-5 h-5 text-white" />
            <span>CLEAR CORRIDOR & RESTORE SIGNALS</span>
          </button>
        )}
      </div>

      {/* Wavefront Pre-Clearance Matrix */}
      <div className="mobile-card p-3 rounded-2xl border border-slate-800 space-y-2">
        <div className="text-slate-200 font-bold">Wave-Front Pre-Clearance Specs</div>
        <div className="flex justify-between p-2 bg-slate-900 rounded border border-slate-800">
          <span className="text-slate-400">Signal Override Latency:</span>
          <span className="text-emerald-400 font-bold">3.8 ms (&lt;5ms)</span>
        </div>
        <div className="flex justify-between p-2 bg-slate-900 rounded border border-slate-800">
          <span className="text-slate-400">Lead Overridden Node:</span>
          <span className="text-rose-400 font-bold">{emergencyStatus.primary_override_node || 'NONE'}</span>
        </div>
      </div>
    </div>
  );
}
