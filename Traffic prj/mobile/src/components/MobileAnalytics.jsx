import React from 'react';
import { Leaf, Clock, Gauge, Car, TrendingDown } from 'lucide-react';

export default function MobileAnalytics({ telemetry }) {
  const analytics = telemetry?.analytics;
  const co2Data = analytics?.co2_analytics;
  const trafficEff = analytics?.traffic_efficiency;

  return (
    <div className="p-4 space-y-3 pb-20 font-mono text-xs">
      <div className="flex items-center space-x-2">
        <Leaf className="w-5 h-5 text-emerald-400" />
        <h2 className="text-sm font-bold text-white">City Analytics & CO2 Saved</h2>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="mobile-card p-3 rounded-xl border border-emerald-500/30">
          <div className="text-[10px] text-slate-400">CO₂ Reduction</div>
          <div className="text-lg font-bold text-emerald-400">{co2Data?.co2_saved_kg_hr || '0.00'} <span className="text-[10px] font-normal">kg/h</span></div>
          <div className="text-[9px] text-emerald-400 flex items-center mt-1">
            <TrendingDown className="w-3 h-3 mr-0.5" /> -{co2Data?.co2_reduction_pct || 0}% Saved
          </div>
        </div>

        <div className="mobile-card p-3 rounded-xl border border-cyan-500/30">
          <div className="text-[10px] text-slate-400">Avg Pressure P(r)</div>
          <div className="text-lg font-bold text-cyan-400">{analytics?.avg_network_pressure_P ? analytics.avg_network_pressure_P.toFixed(3) : '0.000'}</div>
          <div className="text-[9px] text-slate-400 mt-1">Target: {telemetry?.sim_state?.trigger_threshold || 0.72}</div>
        </div>

        <div className="mobile-card p-3 rounded-xl border border-blue-500/30">
          <div className="text-[10px] text-slate-400">Delay Saved</div>
          <div className="text-lg font-bold text-blue-400">-{trafficEff?.delay_reduction_pct || 0}%</div>
          <div className="text-[9px] text-slate-400 mt-1">Efficiency: {trafficEff?.fuel_efficiency_index || 85}/100</div>
        </div>

        <div className="mobile-card p-3 rounded-xl border border-purple-500/30">
          <div className="text-[10px] text-slate-400">Active Reroutes</div>
          <div className="text-lg font-bold text-purple-400">{trafficEff?.active_diversions || 0} nodes</div>
          <div className="text-[9px] text-slate-400 mt-1">Total Swarms: {trafficEff?.total_redirections_count || 0}</div>
        </div>
      </div>
    </div>
  );
}
