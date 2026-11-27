import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Activity, Gauge, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function PressureAnalytics({ telemetry, selectedJunction }) {
  const [history, setHistory] = useState([]);

  // Accumulate last 20 time points for real-time Recharts graph
  useEffect(() => {
    if (!telemetry?.pressures) return;

    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, minute: '2-digit', second: '2-digit' });
    const point = { time: timeStr };

    Object.entries(telemetry.pressures).forEach(([jId, pInfo]) => {
      point[jId] = pInfo.P_r;
    });

    setHistory((prev) => {
      const updated = [...prev, point];
      if (updated.length > 20) updated.shift();
      return updated;
    });
  }, [telemetry]);

  const pData = telemetry?.pressures?.[selectedJunction] || {};
  const components = pData.components || {};
  const waveAnalysis = telemetry?.wave_analysis?.time_series_analysis?.[selectedJunction] || {};
  const alerts = telemetry?.wave_analysis?.preemptive_alerts || [];

  // Data for Radar Chart of P(r) components
  const radarData = [
    { subject: 'Density D', value: (components.density_D || 0) * 100, fullMark: 100 },
    { subject: 'Wait W', value: (components.wait_time_W || 0) * 100, fullMark: 100 },
    { subject: 'Flow Fin', value: (components.incoming_flow_F || 0) * 100, fullMark: 100 },
    { subject: 'Emergency E', value: (components.emergency_E || 0) * 100, fullMark: 100 },
    { subject: 'CO2 C', value: (components.co2_C || 0) * 100, fullMark: 100 }
  ];

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col h-full space-y-4">
      {/* Module Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Gauge className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-slate-100">
            Modules 102 & 103 - Dynamic Pressure Score P(r) & Wave Predictor
          </h2>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-mono bg-cyan-950 text-cyan-400 rounded border border-cyan-800">
          v_wave = 15 km/h
        </span>
      </div>

      {/* Grid: 2 Charts Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Real-Time Waveform Graph (2 cols) */}
        <div className="lg:col-span-2 glass-card p-3 rounded-xl border border-slate-800 flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cyan-400" /> Live P(r) Score Trends across Junctions
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              T_trigger = {telemetry?.sim_state?.trigger_threshold || 0.72}
            </span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="colorP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis domain={[0, 1]} stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0D1322', borderColor: '#38BDF8', borderRadius: '8px', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey={selectedJunction} stroke="#38BDF8" strokeWidth={2.5} fillOpacity={1} fill="url(#colorP)" />
                <Area type="monotone" dataKey="J1" stroke="#10B981" strokeWidth={1} fillOpacity={0} />
                <Area type="monotone" dataKey="J4" stroke="#F59E0B" strokeWidth={1} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Component Breakdown (1 col) */}
        <div className="glass-card p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
            <span>P(r) Components ({selectedJunction})</span>
            <span className="text-cyan-400 font-mono">P = {pData.P_r ? pData.P_r.toFixed(3) : '0.000'}</span>
          </div>

          <div className="h-40 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={9} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={8} />
                <Radar name="P(r) Weight" dataKey="value" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[10px] text-slate-400 font-mono text-center">
            W_f (Weather Factor): <span className="text-amber-400 font-bold">{pData.weather_factor || 1.0}x</span>
          </div>
        </div>
      </div>

      {/* Traffic Wave Predictor (Module 103) Alert Box */}
      <div className="glass-card p-3 rounded-xl border border-slate-800 font-mono text-xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-slate-200">Rate-of-Change Analysis dP/dt ({selectedJunction})</span>
          </div>
          <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
            waveAnalysis.risk_level === 'CRITICAL' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
            waveAnalysis.risk_level === 'WARNING' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
            'bg-emerald-950 text-emerald-400 border border-emerald-800'
          }`}>
            RISK: {waveAnalysis.risk_level || 'NOMINAL'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1">
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <div className="text-slate-400 text-[10px]">dP/dt Rate</div>
            <div className="text-cyan-400 font-bold">{waveAnalysis.dp_dt !== undefined ? waveAnalysis.dp_dt.toFixed(5) : '0.00000'} /s</div>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <div className="text-slate-400 text-[10px]">Pred P(t+120s)</div>
            <div className="text-amber-400 font-bold">{waveAnalysis.predicted_P_120s !== undefined ? waveAnalysis.predicted_P_120s.toFixed(3) : '0.000'}</div>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <div className="text-slate-400 text-[10px]">Time to T_critical</div>
            <div className="text-emerald-400 font-bold">{waveAnalysis.time_to_critical_sec !== undefined ? `${waveAnalysis.time_to_critical_sec}s` : '999s'}</div>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
            <div className="text-slate-400 text-[10px]">Shockwave Reach</div>
            <div className="text-purple-400 font-bold">{waveAnalysis.shockwave_dist_meters || 500} m</div>
          </div>
        </div>

        {/* Active Pre-Emptive Alerts */}
        {alerts.length > 0 && (
          <div className="mt-2 p-2 rounded bg-amber-950/60 border border-amber-600/40 text-amber-300 text-[11px] space-y-1">
            {alerts.map((al, idx) => (
              <div key={idx} className="flex items-center space-x-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>{al.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
