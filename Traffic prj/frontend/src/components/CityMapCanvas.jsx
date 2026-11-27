import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Globe, Layers, Zap, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import L from 'leaflet';

// Real-World Geographical Coordinates for Major Cities
const CITY_NETWORKS = {
  BENGALURU: {
    name: 'Bengaluru (Silicon Valley)',
    center: [12.9450, 77.6250],
    zoom: 12,
    nodes: {
      J1: { lat: 12.9172, lng: 77.6228, label: 'J1: Silk Board Junction', type: 'HUB' },
      J2: { lat: 13.0358, lng: 77.5970, label: 'J2: Hebbal Flyover', type: 'EXPRESSWAY' },
      J3: { lat: 12.9719, lng: 77.6412, label: 'J3: MG Road / Indiranagar', type: 'COMMERCIAL' },
      J4: { lat: 12.8452, lng: 77.6602, label: 'J4: Electronic City Phase 1', type: 'BYPASS' },
      J5: { lat: 12.9279, lng: 77.6852, label: 'J5: Outer Ring Road (Bellandur)', type: 'AVENUE' },
      J6: { lat: 12.9860, lng: 77.7340, label: 'J6: Whitefield ITPB', type: 'PORT' }
    },
    edges: [
      { from: 'J5', to: 'J1', distance: '3.1 km', label: 'ORR South' },
      { from: 'J1', to: 'J3', distance: '5.8 km', label: 'Hosur Road Link' },
      { from: 'J1', to: 'J2', distance: '12.5 km', label: 'Central North Arterial' },
      { from: 'J1', to: 'J4', distance: '9.1 km', label: 'E-City Elevated Highway' },
      { from: 'J2', to: 'J3', distance: '8.9 km', label: 'Outer North Ring' },
      { from: 'J4', to: 'J6', distance: '14.0 km', label: 'Sarjapur Link' },
      { from: 'J3', to: 'J6', distance: '11.4 km', label: 'Indiranagar-Whitefield Express' },
      { from: 'J5', to: 'J4', distance: '8.5 km', label: 'Bellandur-E-City Corridor' }
    ]
  },
  MUMBAI: {
    name: 'Mumbai (Financial Hub)',
    center: [19.0600, 72.8500],
    zoom: 12,
    nodes: {
      J1: { lat: 19.0657, lng: 72.8686, label: 'J1: BKC Central Hub', type: 'HUB' },
      J2: { lat: 19.1176, lng: 72.8479, label: 'J2: WEH Andheri Interchange', type: 'EXPRESSWAY' },
      J3: { lat: 19.0178, lng: 72.8478, label: 'J3: Dadar TT Circle', type: 'COMMERCIAL' },
      J4: { lat: 19.0330, lng: 72.8170, label: 'J4: Bandra-Worli Sea Link Toll', type: 'BYPASS' },
      J5: { lat: 19.1197, lng: 72.8697, label: 'J5: JVLR Metro Junction', type: 'AVENUE' },
      J6: { lat: 18.9500, lng: 72.9500, label: 'J6: JNPT Port Link', type: 'PORT' }
    },
    edges: [
      { from: 'J5', to: 'J1', distance: '6.1 km', label: 'WEH South' },
      { from: 'J1', to: 'J3', distance: '5.8 km', label: 'Sion Link' },
      { from: 'J1', to: 'J2', distance: '6.5 km', label: 'BKC Connector' },
      { from: 'J1', to: 'J4', distance: '4.1 km', label: 'Bandra Flyover' },
      { from: 'J2', to: 'J3', distance: '11.9 km', label: 'Central Corridor' },
      { from: 'J4', to: 'J6', distance: '16.0 km', label: 'Harbor Link' },
      { from: 'J3', to: 'J6', distance: '14.4 km', label: 'Freeway East' },
      { from: 'J5', to: 'J4', distance: '10.5 km', label: 'JVLR Link' }
    ]
  },
  DELHI: {
    name: 'Delhi NCR (Capital Region)',
    center: [28.6000, 77.2200],
    zoom: 12,
    nodes: {
      J1: { lat: 28.6315, lng: 77.2167, label: 'J1: Connaught Place', type: 'HUB' },
      J2: { lat: 28.5684, lng: 77.2796, label: 'J2: DND Flyway Plaza', type: 'EXPRESSWAY' },
      J3: { lat: 28.6289, lng: 77.2415, label: 'J3: ITO Junction', type: 'COMMERCIAL' },
      J4: { lat: 28.5707, lng: 77.2583, label: 'J4: Ashram Chowk', type: 'BYPASS' },
      J5: { lat: 28.5672, lng: 77.2100, label: 'J5: AIIMS Flyover', type: 'AVENUE' },
      J6: { lat: 28.4962, lng: 77.0890, label: 'J6: Gurgaon Cyber City', type: 'PORT' }
    },
    edges: [
      { from: 'J5', to: 'J1', distance: '7.1 km', label: 'Ring Road North' },
      { from: 'J1', to: 'J3', distance: '2.8 km', label: 'Vikas Marg' },
      { from: 'J1', to: 'J2', distance: '8.5 km', label: 'Barapullah Corridor' },
      { from: 'J1', to: 'J4', distance: '7.1 km', label: 'Mathura Road' },
      { from: 'J2', to: 'J3', distance: '7.9 km', label: 'Noida Expressway Link' },
      { from: 'J4', to: 'J6', distance: '18.0 km', label: 'NH-48 Expressway' },
      { from: 'J3', to: 'J6', distance: '21.4 km', label: 'East-West Expressway' },
      { from: 'J5', to: 'J4', distance: '5.5 km', label: 'Outer Ring South' }
    ]
  }
};

export default function CityMapCanvas({ telemetry, selectedJunction, onSelectJunction }) {
  const [selectedCity, setSelectedCity] = useState('BENGALURU');
  const [mapMode, setMapMode] = useState('LEAFLET'); // 'LEAFLET' (OpenStreetMap) or 'CANVAS' (2D Grid)
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef({});
  const polylinesRef = useRef([]);

  const currentCityData = CITY_NETWORKS[selectedCity] || CITY_NETWORKS.BENGALURU;
  const nodes = currentCityData.nodes;
  const edges = currentCityData.edges;

  // 1. Initialize and Manage Leaflet OpenStreetMap Instance
  useEffect(() => {
    if (mapMode !== 'LEAFLET') return;
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      // Create Leaflet Map instance centered on selected city
      const map = L.map(mapContainerRef.current, {
        center: currentCityData.center,
        zoom: currentCityData.zoom,
        zoomControl: true,
        attributionControl: false
      });

      // CartoDB Dark Matter OpenStreetMap Tile Layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
      }).addTo(map);

      leafletMapRef.current = map;
    } else {
      leafletMapRef.current.setView(currentCityData.center, currentCityData.zoom);
    }

    return () => {
      // Map cleanup if needed on unmount
    };
  }, [selectedCity, mapMode]);

  // 2. Render Real-Time Junction Markers & Edges on Leaflet Map
  useEffect(() => {
    if (mapMode !== 'LEAFLET' || !leafletMapRef.current) return;
    const map = leafletMapRef.current;

    // Clear existing polylines
    polylinesRef.current.forEach(p => map.removeLayer(p));
    polylinesRef.current = [];

    const pressures = telemetry?.pressures || {};
    const emergencyStatus = telemetry?.emergency_status;
    const isEmergencyActive = emergencyStatus?.active;
    const corridorPath = emergencyStatus?.corridor_path || [];
    const activeDiversions = telemetry?.swarm_data?.active_diversions || [];

    // Draw Road Edges Polylines
    edges.forEach((edge) => {
      const p1 = nodes[edge.from];
      const p2 = nodes[edge.to];
      if (!p1 || !p2) return;

      const isEmergencyEdge = isEmergencyActive && (corridorPath.includes(edge.from) && corridorPath.includes(edge.to));
      const isDiversionEdge = activeDiversions.some(d => d.recommended_bypass === edge.from || d.recommended_bypass === edge.to);

      let polyColor = '#334155'; // Slate line
      let weight = 4;
      let dashArray = '8, 8';

      if (isEmergencyEdge) {
        polyColor = '#06B6D4'; // Cyan for emergency green-wave
        weight = 7;
        dashArray = null;
      } else if (isDiversionEdge) {
        polyColor = '#F59E0B'; // Amber for swarm reroute
        weight = 5;
        dashArray = '4, 4';
      }

      const polyline = L.polyline([[p1.lat, p1.lng], [p2.lat, p2.lng]], {
        color: polyColor,
        weight: weight,
        opacity: 0.85,
        dashArray: dashArray
      }).addTo(map);

      polylinesRef.current.push(polyline);
    });

    // Draw / Update Junction Markers
    Object.entries(nodes).forEach(([jId, node]) => {
      const pData = pressures[jId] || { P_r: 0.2 };
      const Pr = pData.P_r;
      const isSelected = selectedJunction === jId;
      const isEmergencyNode = isEmergencyActive && corridorPath.includes(jId);

      let nodeColor = '#10B981'; // Green
      if (Pr >= 0.72) nodeColor = '#EF4444'; // Red
      else if (Pr >= 0.50) nodeColor = '#F59E0B'; // Yellow
      if (isEmergencyNode) nodeColor = '#06B6D4'; // Cyan

      // Custom Glowing HTML Marker Icon
      const customHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          <div class="w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs text-white shadow-xl transition-all"
               style="background-color: ${nodeColor}; border: 2px solid ${isSelected ? '#FFFFFF' : '#0D1322'}; box-shadow: 0 0 ${Pr >= 0.72 ? '18px' : '8px'} ${nodeColor};">
            ${jId}
          </div>
          <div class="absolute -bottom-5 px-1.5 py-0.5 bg-slate-900/90 text-[9px] font-mono text-slate-200 rounded border border-slate-700 whitespace-nowrap shadow-md">
            P=${Pr.toFixed(2)}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'custom-leaflet-junction-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      if (markersRef.current[jId]) {
        map.removeLayer(markersRef.current[jId]);
      }

      const marker = L.marker([node.lat, node.lng], { icon: customIcon }).addTo(map);
      marker.on('click', () => onSelectJunction(jId));
      markersRef.current[jId] = marker;
    });

  }, [telemetry, selectedJunction, selectedCity, mapMode]);

  return (
    <div className="glass-panel p-4 rounded-2xl relative overflow-hidden flex flex-col h-full space-y-3">
      {/* Map Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center space-x-2">
          <Globe className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-slate-100 tracking-wide">
            Real-World OpenStreetMap Heatmap ({CITY_NETWORKS[selectedCity]?.name})
          </h2>
        </div>

        {/* City & Mode Selector Controls */}
        <div className="flex items-center space-x-2">
          {/* City Selector */}
          <div className="flex items-center space-x-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 ml-1" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent text-slate-200 text-xs font-bold outline-none cursor-pointer pr-1"
            >
              <option value="BENGALURU">Bengaluru (India)</option>
              <option value="MUMBAI">Mumbai (India)</option>
              <option value="DELHI">Delhi NCR (India)</option>
            </select>
          </div>

          <span className="px-2 py-1 text-[10px] font-mono bg-cyan-950 text-cyan-400 rounded border border-cyan-800 font-bold">
            OPENSTREETMAP TILE LAYER
          </span>
        </div>
      </div>

      {/* Real-World Leaflet Map Container */}
      <div className="relative flex-1 w-full min-h-[440px] bg-[#090D18] rounded-xl overflow-hidden border border-slate-800/80 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full min-h-[440px] z-10" />

        {/* Selected Junction Card Overlay */}
        {selectedJunction && nodes[selectedJunction] && (
          <div className="absolute top-3 left-3 z-[1000] glass-panel-glow p-3 rounded-xl max-w-xs text-xs space-y-1.5 border border-cyan-500/40 shadow-2xl backdrop-blur-md">
            <div className="flex justify-between items-center border-b border-slate-700/80 pb-1">
              <span className="font-bold text-cyan-300">{nodes[selectedJunction]?.label}</span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 font-mono text-[10px]">
                LIVE GPS
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-slate-300">
              <div>P(r) Score: <span className="font-bold text-white">{telemetry?.pressures?.[selectedJunction]?.P_r.toFixed(3) || '0.00'}</span></div>
              <div>PCU Total: <span className="text-cyan-400">{telemetry?.camera_feeds?.[selectedJunction]?.total_pcu || 0}</span></div>
              <div>Avg Speed: <span className="text-emerald-400">{telemetry?.camera_feeds?.[selectedJunction]?.avg_speed_kmh || 45} km/h</span></div>
              <div>GPS Lat/Lng: <span className="text-purple-400">{nodes[selectedJunction]?.lat.toFixed(3)}, {nodes[selectedJunction]?.lng.toFixed(3)}</span></div>
            </div>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="flex items-center justify-between text-xs font-mono pt-1 text-slate-400">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>P &lt; 0.50 (Normal)</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span>0.50 - 0.71 (Moderate)</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
            <span>P ≥ 0.72 (Swarm Trigger)</span>
          </span>
        </div>
        <div className="text-[10px] text-cyan-400">
          Tiles © OpenStreetMap & CartoDB Dark Matter
        </div>
      </div>
    </div>
  );
}
