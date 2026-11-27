import React from 'react';
import { Map, Camera, Siren, BarChart2, Sliders } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'MAP', label: 'Driver Map', icon: Map },
    { id: 'CCTV', label: 'Perception', icon: Camera },
    { id: 'EMERGENCY', label: 'Siren Dispatch', icon: Siren },
    { id: 'ANALYTICS', label: 'Analytics', icon: BarChart2 },
    { id: 'CONTROLS', label: 'Controls', icon: Sliders },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 mobile-card border-t border-slate-800 px-2 py-1.5 flex justify-around items-center">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const isEmergencyTab = tab.id === 'EMERGENCY';

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center px-2 py-1 rounded-xl transition-all ${
              isActive
                ? isEmergencyTab
                  ? 'text-rose-400 font-bold bg-rose-950/40 border border-rose-800/50'
                  : 'text-cyan-400 font-bold bg-cyan-950/40 border border-cyan-800/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className={`w-5 h-5 ${
              isActive 
                ? isEmergencyTab ? 'text-rose-400 animate-bounce' : 'text-cyan-400'
                : 'text-slate-400'
            }`} />
            <span className="text-[10px] font-mono mt-0.5">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
