import React from 'react';
import { Cpu, Activity, AlertTriangle, ShieldCheck, Zap, Radio } from 'lucide-react';

export default function Header({ isConnected, telemetry }) {
  const emergencyStatus = telemetry?.emergency_status;
  const isEmergency = emergencyStatus?.active;
  const avgPressure = telemetry?.analytics?.avg_network_pressure_P || 0.0;
  const isCongested = avgPressure >= (telemetry?.sim_state?.trigger_threshold || 0.72);

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 px-4 lg:px-8 py-3 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand & Title */}
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
            <Cpu className="w-6 h-6 text-white" />
            <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-400 bg-clip-text text-transparent">
                ASFRA Engine
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded-md bg-cyan-950/80 text-cyan-400 border border-cyan-800/50">
                PATENT SPEC #101-107
              </span>
            </div>
            <p className="text-xs text-slate-400">
              AI-Based Predictive Traffic Redistribution System
            </p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Emergency Alert Badge */}
          {isEmergency && (
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-rose-950/90 border border-rose-600/60 text-rose-400 text-xs font-semibold animate-pulse shadow-lg shadow-rose-900/40">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>HYPER-PRIORITY EMERGENCY ACTIVE</span>
            </div>
          )}

          {/* Network Congestion Alert */}
          {!isEmergency && isCongested && (
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-amber-950/80 border border-amber-600/50 text-amber-400 text-xs font-semibold">
              <Activity className="w-4 h-4 text-amber-400 animate-spin" />
              <span>SWARM DIVERSION ACTIVE (P ≥ {telemetry?.sim_state?.trigger_threshold})</span>
            </div>
          )}

          {/* System Latency Badge */}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 text-xs font-mono">
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            <span>LATENCY: {telemetry?.analytics?.network_summary?.system_latency_ms || 14.2} ms</span>
          </div>

          {/* WebSocket Connection Status */}
          <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
            isConnected 
              ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-400' 
              : 'bg-rose-950/60 border-rose-800/60 text-rose-400'
          }`}>
            <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-rose-400'}`} />
            <span>{isConnected ? 'LIVE WS 10Hz' : 'DISCONNECTED'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
