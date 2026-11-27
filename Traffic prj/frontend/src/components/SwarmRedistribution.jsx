import React from 'react';
import { GitFork, Radio, Compass, ShieldAlert, CheckCircle2 } from 'lucide-react';
import VmsSignBoard from './VmsSignBoard';

export default function SwarmRedistribution({ telemetry, selectedJunction }) {
  const swarmData = telemetry?.swarm_data || {};
  const routeProbs = swarmData?.route_probabilities?.[selectedJunction] || [];
  const vmsList = swarmData?.vms_displays || [];
  const activeDiversions = swarmData?.active_diversions || [];
  const acoParams = swarmData?.aco_parameters || {};

  const currentVms = vmsList.find((v) => v.junction_id === selectedJunction) || {
    line1: `${selectedJunction} TRAFFIC FLOW NORMAL`,
    line2: 'PROCEED ON DIRECT ROUTE',
    line3: 'SWARM ACO STANDBY',
    status: 'NOMINAL'
  };

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col h-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <GitFork className="w-5 h-5 text-purple-400" />
          <h2 className="text-base font-bold text-slate-100">
            Module 104 - ASFRA Swarm Redistribution Engine (ACO)
          </h2>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-mono bg-purple-950 text-purple-300 rounded border border-purple-800">
          T_trigger = {telemetry?.sim_state?.trigger_threshold || 0.72}
        </span>
      </div>

      {/* Dynamic VMS Sign Renderer */}
      <div>
        <span className="text-xs font-mono text-slate-400 block mb-1">
          Variable Message Sign (VMS) - Node {selectedJunction}
        </span>
        <VmsSignBoard vms={currentVms} />
      </div>

      {/* Route Allocation Probability Matrix */}
      <div className="glass-card p-3 rounded-xl border border-slate-800 flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-purple-400" /> Dynamic Route Allocation Matrix ({selectedJunction})
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            α={acoParams.alpha || 1.2}, β={acoParams.beta || 2.0}, ρ={acoParams.evaporation_rho || 0.15}
          </span>
        </div>

        <div className="space-y-3 overflow-y-auto max-h-48 pr-1">
          {routeProbs.map((route, idx) => (
            <div key={idx} className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-mono font-semibold text-slate-200">
                  {route.route_id} {route.bypass_via ? `(via ${route.bypass_via})` : '(Direct)'}
                </span>
                <span className="font-mono text-purple-400 font-bold">
                  {route.split_percentage}% Split
                </span>
              </div>

              {/* Progress Bar for Allocation Probability */}
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    route.bypass_via ? 'bg-gradient-to-r from-purple-500 to-cyan-400' : 'bg-slate-600'
                  }`}
                  style={{ width: `${route.split_percentage}%` }}
                />
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>Distance: {route.distance_km} km</span>
                <span>Pheromone τ(r): <strong className="text-cyan-300">{route.pheromone_tau}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Diversions Summary */}
      <div className="glass-card p-3 rounded-xl border border-slate-800 text-xs font-mono">
        <div className="flex items-center justify-between mb-1">
          <span className="font-bold text-slate-300">Active ASFRA Network Swarm Diversions</span>
          <span className="text-purple-400 font-bold">{activeDiversions.length} ACTIVE</span>
        </div>

        {activeDiversions.length === 0 ? (
          <div className="text-[11px] text-slate-400 italic py-1 flex items-center space-x-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>All junction pressure levels P(r) below trigger threshold (0.72). Normal routing.</span>
          </div>
        ) : (
          <div className="space-y-1 mt-1">
            {activeDiversions.map((div, idx) => (
              <div key={idx} className="flex justify-between items-center bg-purple-950/40 p-1.5 rounded border border-purple-800/50 text-[11px]">
                <span className="text-purple-300">
                  Node {div.origin_junction} (P={div.origin_pressure.toFixed(2)}) → Diverting {div.split_to_bypass_pct}% via {div.recommended_bypass}
                </span>
                <span className="text-emerald-400 font-bold">-{div.estimated_time_saved_min}m</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
