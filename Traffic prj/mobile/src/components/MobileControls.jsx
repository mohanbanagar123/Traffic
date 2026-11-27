import React, { useState } from 'react';
import { Sliders, Sun, CloudRain, CloudFog, CloudLightning } from 'lucide-react';
import { setWeather, setTrafficLoad, setTriggerThreshold } from '../services/api';

export default function MobileControls({ telemetry }) {
  const [loadFactor, setLoadFactor] = useState(1.0);
  const [threshold, setThreshold] = useState(0.72);
  const currentWeather = telemetry?.sim_state?.weather || 'clear';

  const handleWeather = async (w) => {
    try { await setWeather(w); } catch (e) { console.error(e); }
  };

  const handleLoad = async (e) => {
    const val = parseFloat(e.target.value);
    setLoadFactor(val);
    try { await setTrafficLoad(val); } catch (e) { console.error(e); }
  };

  const handleThreshold = async (e) => {
    const val = parseFloat(e.target.value);
    setThreshold(val);
    try { await setTriggerThreshold(val); } catch (e) { console.error(e); }
  };

  return (
    <div className="p-4 space-y-4 pb-20 font-mono text-xs">
      <div className="flex items-center space-x-2">
        <Sliders className="w-5 h-5 text-cyan-400" />
        <h2 className="text-sm font-bold text-white">System Controls</h2>
      </div>

      {/* Weather Controls */}
      <div className="mobile-card p-3 rounded-2xl border border-slate-800 space-y-2">
        <span className="text-slate-300 font-bold block">Weather Modifier W_f</span>
        <div className="grid grid-cols-4 gap-1.5">
          <button onClick={() => handleWeather('clear')} className={`p-2 rounded-xl text-[10px] font-bold flex flex-col items-center space-y-1 ${currentWeather === 'clear' ? 'bg-amber-500/20 text-amber-300 border border-amber-500' : 'bg-slate-900 text-slate-400'}`}>
            <Sun className="w-4 h-4 text-amber-400" />
            <span>Clear</span>
          </button>
          <button onClick={() => handleWeather('rain')} className={`p-2 rounded-xl text-[10px] font-bold flex flex-col items-center space-y-1 ${currentWeather === 'rain' ? 'bg-blue-500/20 text-blue-300 border border-blue-500' : 'bg-slate-900 text-slate-400'}`}>
            <CloudRain className="w-4 h-4 text-blue-400" />
            <span>Rain</span>
          </button>
          <button onClick={() => handleWeather('fog')} className={`p-2 rounded-xl text-[10px] font-bold flex flex-col items-center space-y-1 ${currentWeather === 'fog' ? 'bg-purple-500/20 text-purple-300 border border-purple-500' : 'bg-slate-900 text-slate-400'}`}>
            <CloudFog className="w-4 h-4 text-purple-400" />
            <span>Fog</span>
          </button>
          <button onClick={() => handleWeather('storm')} className={`p-2 rounded-xl text-[10px] font-bold flex flex-col items-center space-y-1 ${currentWeather === 'storm' ? 'bg-rose-500/20 text-rose-300 border border-rose-500' : 'bg-slate-900 text-slate-400'}`}>
            <CloudLightning className="w-4 h-4 text-rose-400" />
            <span>Storm</span>
          </button>
        </div>
      </div>

      {/* Load Slider */}
      <div className="mobile-card p-3 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex justify-between">
          <span className="text-slate-300 font-bold">Traffic Demand</span>
          <span className="text-cyan-400 font-bold">{loadFactor.toFixed(1)}x</span>
        </div>
        <input type="range" min="0.5" max="2.5" step="0.1" value={loadFactor} onChange={handleLoad} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400" />
      </div>

      {/* Threshold Slider */}
      <div className="mobile-card p-3 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex justify-between">
          <span className="text-slate-300 font-bold">Trigger T_trigger</span>
          <span className="text-purple-400 font-bold">P = {threshold.toFixed(2)}</span>
        </div>
        <input type="range" min="0.40" max="0.95" step="0.02" value={threshold} onChange={handleThreshold} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400" />
      </div>
    </div>
  );
}
