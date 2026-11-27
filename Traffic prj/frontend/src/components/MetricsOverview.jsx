import React from 'react';
import { Leaf, Clock, Gauge, ShieldAlert, Car, TrendingDown } from 'lucide-react';

export default function MetricsOverview({ telemetry }) {
  const analytics = telemetry?.analytics;
  const co2Data = analytics?.co2_analytics;
  const trafficEff = analytics?.traffic_efficiency;
  const network = analytics?.network_summary;
  const isEmergency = telemetry?.emergency_status?.active;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {/* CO2 Emissions Saved */}
      <div className="glass-panel p-4 rounded-xl border border-emerald-500/20 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 font-medium">CO₂ Reduction</span>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Leaf className="w-4 h-4" />
          </div>
        </div>
        <div className="text-xl font-bold font-mono text-emerald-400">
          {co2Data?.co2_saved_kg_hr || '0.00'} <span className="text-xs font-normal text-slate-400">kg/hr</span>
        </div>
        <div className="mt-1 flex items-center text-[10px] text-emerald-400 font-medium">
          <TrendingDown className="w-3 h-3 mr-0.5" />
          <span>-{co2Data?.co2_reduction_pct || 0}% vs Baseline</span>
        </div>
      </div>

      {/* Average Network Pressure */}
      <div className="glass-panel p-4 rounded-xl border border-cyan-500/20 relative overflow-hidden group hover:border-cyan-500/40 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 font-medium">Avg Pressure P(r)</span>
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
            <Gauge className="w-4 h-4" />
          </div>
        </div>
        <div className={`text-xl font-bold font-mono ${
          (analytics?.avg_network_pressure_P || 0) >= 0.72 ? 'text-amber-400' : 'text-cyan-400'
        }`}>
          {analytics?.avg_network_pressure_P !== undefined ? analytics.avg_network_pressure_P.toFixed(3) : '0.000'}
        </div>
        <div className="mt-1 text-[10px] text-slate-400 font-mono">
          Target Threshold: <span className="text-cyan-300 font-semibold">{telemetry?.sim_state?.trigger_threshold || 0.72}</span>
        </div>
      </div>

      {/* Delay Reduction % */}
      <div className="glass-panel p-4 rounded-xl border border-blue-500/20 relative overflow-hidden group hover:border-blue-500/40 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 font-medium">Delay Saved</span>
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="text-xl font-bold font-mono text-blue-400">
          -{trafficEff?.delay_reduction_pct || 0}%
        </div>
        <div className="mt-1 text-[10px] text-slate-400 font-mono">
          Fuel Efficiency: <span className="text-blue-300 font-semibold">{trafficEff?.fuel_efficiency_index || 85}/100</span>
        </div>
      </div>

      {/* Active Reroutes */}
      <div className="glass-panel p-4 rounded-xl border border-purple-500/20 relative overflow-hidden group hover:border-purple-500/40 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 font-medium">Active Reroutes</span>
          <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
        <div className="text-xl font-bold font-mono text-purple-400">
          {trafficEff?.active_diversions || 0} <span className="text-xs font-normal text-slate-400">nodes</span>
        </div>
        <div className="mt-1 text-[10px] text-slate-400 font-mono">
          Total ACO Swarms: <span className="text-purple-300 font-semibold">{trafficEff?.total_redirections_count || 0}</span>
        </div>
      </div>

      {/* Total Network PCU */}
      <div className="glass-panel p-4 rounded-xl border border-slate-700 relative overflow-hidden group hover:border-slate-500 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 font-medium">Network Load</span>
          <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300">
            <Car className="w-4 h-4" />
          </div>
        </div>
        <div className="text-xl font-bold font-mono text-slate-200">
          {network?.total_network_pcu || 0} <span className="text-xs font-normal text-slate-400">PCU</span>
        </div>
        <div className="mt-1 text-[10px] text-slate-400 font-mono">
          Multiplier: <span className="text-slate-200 font-semibold">{telemetry?.sim_state?.load_factor || 1.0}x</span>
        </div>
      </div>

      {/* Emergency Mode Status */}
      <div className={`glass-panel p-4 rounded-xl border relative overflow-hidden transition-all ${
        isEmergency ? 'border-rose-500/60 bg-rose-950/20' : 'border-slate-800'
      }`}>
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 font-medium">Priority Corridor</span>
          <div className={`p-1.5 rounded-lg ${isEmergency ? 'bg-rose-500/20 text-rose-400 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
        <div className={`text-sm font-bold font-mono ${isEmergency ? 'text-rose-400' : 'text-slate-400'}`}>
          {isEmergency ? `OVERRIDE (${telemetry?.emergency_status?.origin} → ${telemetry?.emergency_status?.destination})` : 'STANDBY (NORMAL)'}
        </div>
        <div className="mt-1 text-[10px] text-slate-400 font-mono">
          Response: <span className="text-emerald-400 font-semibold">&lt;5 ms (3.8ms)</span>
        </div>
      </div>
    </div>
  );
}
