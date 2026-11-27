import React, { useState } from 'react';
import { Sliders, Sun, CloudRain, CloudFog, CloudLightning, ShieldAlert, RotateCcw } from 'lucide-react';
import { setWeather, setTrafficLoad, setTriggerThreshold, setSignalOverride } from '../services/api';

export default function ControlPanel({ telemetry }) {
  const [loadFactor, setLoadFactor] = useState(1.0);
  const [threshold, setThreshold] = useState(0.72);
  const currentWeather = telemetry?.sim_state?.weather || 'clear';
  const manualOverrides = telemetry?.sim_state?.manual_signal_overrides || {};

  const handleWeatherChange = async (w) => {
    try {
      await setWeather(w);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLoadChange = async (e) => {
    const val = parseFloat(e.target.value);
    setLoadFactor(val);
    try {
      await setTrafficLoad(val);
    } catch (err) {
      console.error(err);
    }
  };

  const handleThresholdChange = async (e) => {
    const val = parseFloat(e.target.value);
    setThreshold(val);
    try {
      await setTriggerThreshold(val);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOverrideToggle = async (jId, mode) => {
    const currentMode = manualOverrides[jId];
    const newMode = currentMode === mode ? 'RESET' : mode;
    try {
      await setSignalOverride(jId, newMode);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col h-full space-y-4">
      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-slate-100">
            System Control Panel & Weather Modifiers
          </h2>
        </div>
      </div>

      {/* Weather Selector */}
      <div className="glass-card p-3 rounded-xl border border-slate-800 space-y-2">
        <span className="text-xs font-mono text-slate-300 font-bold block">
          Environmental Weather Modifier W_f
        </span>

        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => handleWeatherChange('clear')}
            className={`p-2 rounded-lg text-xs font-semibold flex flex-col items-center space-y-1 transition-all ${
              currentWeather === 'clear'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-md'
                : 'bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-400" />
            <span>Clear (1.0x)</span>
          </button>

          <button
            onClick={() => handleWeatherChange('rain')}
            className={`p-2 rounded-lg text-xs font-semibold flex flex-col items-center space-y-1 transition-all ${
              currentWeather === 'rain'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 shadow-md'
                : 'bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            <CloudRain className="w-4 h-4 text-blue-400" />
            <span>Rain (1.25x)</span>
          </button>

          <button
            onClick={() => handleWeatherChange('fog')}
            className={`p-2 rounded-lg text-xs font-semibold flex flex-col items-center space-y-1 transition-all ${
              currentWeather === 'fog'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-md'
                : 'bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            <CloudFog className="w-4 h-4 text-purple-400" />
            <span>Fog (1.45x)</span>
          </button>

          <button
            onClick={() => handleWeatherChange('storm')}
            className={`p-2 rounded-lg text-xs font-semibold flex flex-col items-center space-y-1 transition-all ${
              currentWeather === 'storm'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 shadow-md'
                : 'bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            <CloudLightning className="w-4 h-4 text-rose-400" />
            <span>Storm (1.65x)</span>
          </button>
        </div>
      </div>

      {/* Traffic Load & Threshold Sliders */}
      <div className="glass-card p-3 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
        {/* Load Multiplier */}
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-300 font-bold">Traffic Demand Multiplier</span>
            <span className="text-cyan-400 font-bold">{loadFactor.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.1"
            value={loadFactor}
            onChange={handleLoadChange}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        {/* ASFRA Trigger Threshold Slider */}
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-slate-300 font-bold">ASFRA T_trigger Threshold</span>
            <span className="text-purple-400 font-bold">P = {threshold.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.40"
            max="0.95"
            step="0.02"
            value={threshold}
            onChange={handleThresholdChange}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
        </div>
      </div>

      {/* Manual Signal Override Matrix */}
      <div className="glass-card p-3 rounded-xl border border-slate-800 font-mono text-xs">
        <span className="text-slate-300 font-bold block mb-2">
          Manual Traffic Light Overrides (Force Green / Red)
        </span>

        <div className="grid grid-cols-3 gap-2">
          {['J1', 'J2', 'J3', 'J4', 'J5', 'J6'].map((jId) => {
            const override = manualOverrides[jId];
            return (
              <div key={jId} className="bg-slate-900/90 p-2 rounded border border-slate-800 flex flex-col justify-between space-y-1.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="font-bold text-slate-200">{jId}</span>
                  <span className={`text-[9px] font-bold px-1 rounded ${
                    override === 'GREEN' ? 'bg-emerald-950 text-emerald-400' :
                    override === 'RED' ? 'bg-rose-950 text-rose-400' : 'text-slate-500'
                  }`}>
                    {override || 'AUTO'}
                  </span>
                </div>

                <div className="flex space-x-1">
                  <button
                    onClick={() => handleOverrideToggle(jId, 'GREEN')}
                    className={`flex-1 py-0.5 rounded text-[10px] font-bold ${
                      override === 'GREEN' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-emerald-950 hover:text-emerald-400'
                    }`}
                  >
                    GRN
                  </button>
                  <button
                    onClick={() => handleOverrideToggle(jId, 'RED')}
                    className={`flex-1 py-0.5 rounded text-[10px] font-bold ${
                      override === 'RED' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-rose-950 hover:text-rose-400'
                    }`}
                  >
                    RED
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
