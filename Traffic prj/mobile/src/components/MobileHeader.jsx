import React, { useState } from 'react';
import { Cpu, Radio, AlertTriangle, Settings, X, Check } from 'lucide-react';
import { BACKEND_HOST, updateBackendHost } from '../services/config';

export default function MobileHeader({ isConnected, telemetry }) {
  const isEmergency = telemetry?.emergency_status?.active;
  const [showConfig, setShowConfig] = useState(false);
  const [hostInput, setHostInput] = useState(BACKEND_HOST);

  const handleSaveHost = (e) => {
    e.preventDefault();
    if (hostInput.trim()) {
      updateBackendHost(hostInput.trim());
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 mobile-card border-b border-slate-800 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-white tracking-tight leading-none">
              ASFRA Traffic App
            </h1>
            <span className="text-[10px] text-cyan-400 font-mono">
              PATENT #101-107
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {isEmergency && (
            <span className="flex items-center space-x-1 px-2 py-1 rounded bg-rose-950 text-rose-400 text-[10px] font-bold border border-rose-800 animate-pulse">
              <AlertTriangle className="w-3 h-3 text-rose-400" />
              <span>EMERGENCY</span>
            </span>
          )}

          <button
            onClick={() => setShowConfig(true)}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-mono border transition-all ${
              isConnected
                ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                : 'bg-rose-950/80 text-rose-400 border-rose-800 animate-pulse'
            }`}
            title="Click to change server IP"
          >
            <Radio className={`w-3 h-3 ${isConnected ? 'text-emerald-400' : 'text-rose-400'}`} />
            <span>{isConnected ? 'LIVE' : 'OFFLINE'}</span>
          </button>
        </div>
      </header>

      {/* Host IP Configuration Modal */}
      {showConfig && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xs p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Settings className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Backend Server IP</h3>
              </div>
              <button
                onClick={() => setShowConfig(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              Enter your laptop's current Wi-Fi/Hotspot IP address (e.g. from <code className="text-cyan-300">ipconfig</code>):
            </p>

            <form onSubmit={handleSaveHost} className="space-y-3">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">
                  Server IP Address
                </label>
                <input
                  type="text"
                  value={hostInput}
                  onChange={(e) => setHostInput(e.target.value)}
                  placeholder="10.97.119.76"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfig(false)}
                  className="flex-1 py-2 text-xs rounded-lg border border-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center justify-center space-x-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save & Reload</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
