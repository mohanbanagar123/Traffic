import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Globe, Compass, AlertTriangle, ShieldCheck, Navigation } from 'lucide-react';
import L from 'leaflet';

const CITY_NETWORKS = {
  BENGALURU: {
    name: 'Bengaluru',
    center: [12.9450, 77.6250],
    zoom: 12,
    nodes: {
      J1: { lat: 12.9172, lng: 77.6228, label: 'Silk Board Junction' },
      J2: { lat: 13.0358, lng: 77.5970, label: 'Hebbal Flyover' },
      J3: { lat: 12.9719, lng: 77.6412, label: 'MG Road / Indiranagar' },
      J4: { lat: 12.8452, lng: 77.6602, label: 'Electronic City' },
      J5: { lat: 12.9279, lng: 77.6852, label: 'Bellandur ORR' },
      J6: { lat: 12.9860, lng: 77.7340, label: 'Whitefield ITPB' }
    },
    edges: [
      { from: 'J5', to: 'J1' }, { from: 'J1', to: 'J3' },
      { from: 'J1', to: 'J2' }, { from: 'J1', to: 'J4' },
      { from: 'J2', to: 'J3' }, { from: 'J4', to: 'J6' },
      { from: 'J3', to: 'J6' }, { from: 'J5', to: 'J4' }
    ]
  },
  MUMBAI: {
    name: 'Mumbai',
    center: [19.0600, 72.8500],
    zoom: 12,
    nodes: {
      J1: { lat: 19.0657, lng: 72.8686, label: 'BKC Central' },
      J2: { lat: 19.1176, lng: 72.8479, label: 'WEH Andheri' },
      J3: { lat: 19.0178, lng: 72.8478, label: 'Dadar Circle' },
      J4: { lat: 19.0330, lng: 72.8170, label: 'Sea Link Toll' },
      J5: { lat: 19.1197, lng: 72.8697, label: 'JVLR Metro' },
      J6: { lat: 18.9500, lng: 72.9500, label: 'JNPT Port' }
    },
    edges: [
      { from: 'J5', to: 'J1' }, { from: 'J1', to: 'J3' },
      { from: 'J1', to: 'J2' }, { from: 'J1', to: 'J4' },
      { from: 'J2', to: 'J3' }, { from: 'J4', to: 'J6' }
    ]
  },
  DELHI: {
    name: 'Delhi NCR',
    center: [28.6000, 77.2200],
    zoom: 12,
    nodes: {
      J1: { lat: 28.6315, lng: 77.2167, label: 'Connaught Place' },
      J2: { lat: 28.5684, lng: 77.2796, label: 'DND Flyway' },
      J3: { lat: 28.6289, lng: 77.2415, label: 'ITO Junction' },
      J4: { lat: 28.5707, lng: 77.2583, label: 'Ashram Chowk' },
      J5: { lat: 28.5672, lng: 77.2100, label: 'AIIMS Flyover' },
      J6: { lat: 28.4962, lng: 77.0890, label: 'Gurgaon Cyber' }
    },
    edges: [
      { from: 'J5', to: 'J1' }, { from: 'J1', to: 'J3' },
      { from: 'J1', to: 'J2' }, { from: 'J1', to: 'J4' }
    ]
  }
};

export default function DriverMap({ telemetry, selectedJunction, onSelectJunction }) {
  const [city, setCity] = useState('BENGALURU');
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef({});
  const polylinesRef = useRef([]);

  const currentCity = CITY_NETWORKS[city];
  const activeDiversions = telemetry?.swarm_data?.active_diversions || [];
  const alerts = telemetry?.wave_analysis?.preemptive_alerts || [];

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: currentCity.center,
        zoom: currentCity.zoom,
        zoomControl: false,
        attributionControl: false
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
      }).addTo(map);

      leafletMapRef.current = map;
    } else {
      leafletMapRef.current.setView(currentCity.center, currentCity.zoom);
    }
  }, [city]);

  useEffect(() => {
    if (!leafletMapRef.current) return;
    const map = leafletMapRef.current;

    polylinesRef.current.forEach(p => map.removeLayer(p));
    polylinesRef.current = [];

    const pressures = telemetry?.pressures || {};
    const emergencyStatus = telemetry?.emergency_status;
    const isEmergencyActive = emergencyStatus?.active;
    const corridorPath = emergencyStatus?.corridor_path || [];

    // Render Edges
    currentCity.edges.forEach((edge) => {
      const p1 = currentCity.nodes[edge.from];
      const p2 = currentCity.nodes[edge.to];
      if (!p1 || !p2) return;

      const isEmergencyEdge = isEmergencyActive && (corridorPath.includes(edge.from) && corridorPath.includes(edge.to));
      const isDiversionEdge = activeDiversions.some(d => d.recommended_bypass === edge.from || d.recommended_bypass === edge.to);

      let polyColor = '#334155';
      let weight = 4;
      if (isEmergencyEdge) { polyColor = '#06B6D4'; weight = 7; }
      else if (isDiversionEdge) { polyColor = '#F59E0B'; weight = 5; }

      const line = L.polyline([[p1.lat, p1.lng], [p2.lat, p2.lng]], {
        color: polyColor, weight
      }).addTo(map);

      polylinesRef.current.push(line);
    });

    // Render Markers
    Object.entries(currentCity.nodes).forEach(([jId, node]) => {
      const Pr = pressures[jId]?.P_r || 0.2;
      let color = '#10B981';
      if (Pr >= 0.72) color = '#EF4444';
      else if (Pr >= 0.50) color = '#F59E0B';

      const iconHtml = `
        <div class="relative flex items-center justify-center">
          <div class="w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-[11px] text-white shadow-lg"
               style="background-color: ${color}; border: 2px solid ${selectedJunction === jId ? '#FFF' : '#0D1322'}; shadow: 0 0 12px ${color};">
            ${jId}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-mobile-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      if (markersRef.current[jId]) map.removeLayer(markersRef.current[jId]);

      const marker = L.marker([node.lat, node.lng], { icon: customIcon }).addTo(map);
      marker.on('click', () => onSelectJunction(jId));
      markersRef.current[jId] = marker;
    });

  }, [telemetry, city, selectedJunction]);

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] relative overflow-hidden">
      {/* Top Floating Driver Alert Bar */}
      <div className="absolute top-2 left-2 right-2 z-[1000] space-y-1.5">
        {/* City Selector Dropdown */}
        <div className="mobile-card p-2 rounded-xl flex justify-between items-center text-xs font-mono border border-slate-800">
          <div className="flex items-center space-x-1.5 text-cyan-400">
            <Compass className="w-4 h-4" />
            <span className="font-bold text-white">Driver Navigation Mode</span>
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-slate-900 text-slate-200 text-xs font-bold rounded p-1 border border-slate-700 outline-none"
          >
            <option value="BENGALURU">Bengaluru</option>
            <option value="MUMBAI">Mumbai</option>
            <option value="DELHI">Delhi NCR</option>
          </select>
        </div>

        {/* Dynamic Pre-Emptive Congestion Alert Banner */}
        {activeDiversions.length > 0 && (
          <div className="mobile-card-glow p-2.5 rounded-xl border border-amber-500/60 text-xs font-mono space-y-1 animate-pulse">
            <div className="flex items-center justify-between text-amber-400 font-bold">
              <span className="flex items-center space-x-1">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>PRE-EMPTIVE SWARM REROUTE (120s)</span>
              </span>
              <span>P ≥ 0.72</span>
            </div>
            <p className="text-slate-200 text-[11px]">
              Diverting {activeDiversions[0].split_to_bypass_pct}% traffic from Node {activeDiversions[0].origin_junction} via {activeDiversions[0].recommended_bypass}.
            </p>
          </div>
        )}
      </div>

      {/* Full-Screen Mobile Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Bottom Floating Junction Info Drawer */}
      {selectedJunction && currentCity.nodes[selectedJunction] && (
        <div className="absolute bottom-2 left-2 right-2 z-[1000] mobile-card-glow p-3 rounded-2xl border border-cyan-500/40 text-xs font-mono space-y-1 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-700 pb-1">
            <span className="font-bold text-cyan-300">{currentCity.nodes[selectedJunction]?.label}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 font-bold">
              CAM-{selectedJunction}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1">
            <div>P(r) Pressure: <span className="font-bold text-white">{telemetry?.pressures?.[selectedJunction]?.P_r.toFixed(3) || '0.00'}</span></div>
            <div>PCU Total: <span className="text-cyan-400">{telemetry?.camera_feeds?.[selectedJunction]?.total_pcu || 0}</span></div>
            <div>Avg Speed: <span className="text-emerald-400">{telemetry?.camera_feeds?.[selectedJunction]?.avg_speed_kmh || 45} km/h</span></div>
            <div>Status: <span className="text-purple-400">OPTIMAL</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
