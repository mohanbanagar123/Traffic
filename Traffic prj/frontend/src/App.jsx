import React, { useEffect, useState } from 'react';
import { subscribeToTelemetry, socket } from './services/socket';
import Header from './components/Header';
import MetricsOverview from './components/MetricsOverview';
import CityMapCanvas from './components/CityMapCanvas';
import CctvFeed from './components/CctvFeed';
import PressureAnalytics from './components/PressureAnalytics';
import SwarmRedistribution from './components/SwarmRedistribution';
import EmergencyControl from './components/EmergencyControl';
import ControlPanel from './components/ControlPanel';
import LogsConsole from './components/LogsConsole';
import { LayoutGrid, Map, Camera, Gauge, GitFork, Siren, Sliders } from 'lucide-react';

export default function App() {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [telemetry, setTelemetry] = useState(null);
  const [selectedJunction, setSelectedJunction] = useState('J1');
  const [activeTab, setActiveTab] = useState('DASHBOARD'); // 'DASHBOARD' or specific module tab

  useEffect(() => {
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    // Initial state check
    if (socket.connected) {
      setIsConnected(true);
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    const unsubscribe = subscribeToTelemetry((data) => {
      setTelemetry(data);
      setIsConnected(true); // Active live data receiving
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      unsubscribe();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 flex flex-col font-sans pb-10 selection:bg-cyan-500 selection:text-white">
      {/* Top Header Navigation */}
      <Header isConnected={isConnected} telemetry={telemetry} />

      {/* Main Container */}
      <main className="flex-1 max-w-[1750px] w-full mx-auto px-4 lg:px-8 space-y-6">
        
        {/* Top KPI Metrics Overview */}
        <MetricsOverview telemetry={telemetry} />

        {/* View Mode Navigation Tabs */}
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('DASHBOARD')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'DASHBOARD'
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Integrated Command Center</span>
          </button>

          <button
            onClick={() => setActiveTab('PERCEPTION')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'PERCEPTION'
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Camera className="w-4 h-4 text-cyan-400" />
            <span>Module 101: Perception Feed</span>
          </button>

          <button
            onClick={() => setActiveTab('PRESSURE')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'PRESSURE'
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Gauge className="w-4 h-4 text-amber-400" />
            <span>Modules 102/103: Wave Predictor</span>
          </button>

          <button
            onClick={() => setActiveTab('SWARM')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'SWARM'
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <GitFork className="w-4 h-4 text-purple-400" />
            <span>Module 104: Swarm ACO Engine</span>
          </button>

          <button
            onClick={() => setActiveTab('EMERGENCY')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'EMERGENCY'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Siren className="w-4 h-4 text-rose-400" />
            <span>Module 106: Emergency Priority</span>
          </button>
        </div>

        {/* Dynamic Grid Layout according to activeTab */}
        {activeTab === 'DASHBOARD' && (
          <div className="space-y-6">
            {/* Primary Upper Grid: Interactive Map & Live CCTV */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[540px]">
              <div className="lg:col-span-7 h-full">
                <CityMapCanvas
                  telemetry={telemetry}
                  selectedJunction={selectedJunction}
                  onSelectJunction={setSelectedJunction}
                />
              </div>
              <div className="lg:col-span-5 h-full">
                <CctvFeed
                  telemetry={telemetry}
                  selectedJunction={selectedJunction}
                  onSelectJunction={setSelectedJunction}
                />
              </div>
            </div>

            {/* Secondary Middle Grid: Pressure Waveforms & Swarm Rerouting */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <PressureAnalytics
                  telemetry={telemetry}
                  selectedJunction={selectedJunction}
                />
              </div>
              <div className="lg:col-span-5">
                <SwarmRedistribution
                  telemetry={telemetry}
                  selectedJunction={selectedJunction}
                />
              </div>
            </div>

            {/* Lower Controls & Diagnostics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4">
                <EmergencyControl telemetry={telemetry} />
              </div>
              <div className="lg:col-span-4">
                <ControlPanel telemetry={telemetry} />
              </div>
              <div className="lg:col-span-4">
                <LogsConsole telemetry={telemetry} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'PERCEPTION' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <CctvFeed telemetry={telemetry} selectedJunction={selectedJunction} onSelectJunction={setSelectedJunction} />
            </div>
            <div className="lg:col-span-4">
              <ControlPanel telemetry={telemetry} />
            </div>
          </div>
        )}

        {activeTab === 'PRESSURE' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <PressureAnalytics telemetry={telemetry} selectedJunction={selectedJunction} />
            </div>
            <div className="lg:col-span-4">
              <LogsConsole telemetry={telemetry} />
            </div>
          </div>
        )}

        {activeTab === 'SWARM' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <SwarmRedistribution telemetry={telemetry} selectedJunction={selectedJunction} />
            </div>
            <div className="lg:col-span-4">
              <ControlPanel telemetry={telemetry} />
            </div>
          </div>
        )}

        {activeTab === 'EMERGENCY' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <EmergencyControl telemetry={telemetry} />
            </div>
            <div className="lg:col-span-6">
              <CityMapCanvas telemetry={telemetry} selectedJunction={selectedJunction} onSelectJunction={setSelectedJunction} />
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
