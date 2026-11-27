import React, { useEffect, useRef, useState } from 'react';
import { Camera, Eye, AlertOctagon, Car, Bus, Truck, Bike, ShieldAlert } from 'lucide-react';

export default function CctvFeed({ telemetry, selectedJunction, onSelectJunction }) {
  const [showYolo, setShowYolo] = useState(true);
  const canvasRef = useRef(null);

  const feedData = telemetry?.camera_feeds?.[selectedJunction] || {};
  const detections = feedData.detections || [];
  const counts = feedData.vehicle_counts || {};

  // Render synthetic CCTV video feed onto HTML5 Canvas with YOLO overlays
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Canvas dimensions
    const width = canvas.width;
    const height = canvas.height;

    // 1. Draw Road Scene
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, width, height);

    // Road markings
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(width * 0.15, 0, width * 0.70, height);

    // Lane dividing lines
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(width * 0.5, 0);
    ctx.lineTo(width * 0.5, height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Road shoulder lines
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(width * 0.15, 0); ctx.lineTo(width * 0.15, height);
    ctx.moveTo(width * 0.85, 0); ctx.lineTo(width * 0.85, height);
    ctx.stroke();

    // 2. Draw Vehicles and YOLO Bounding Boxes
    detections.forEach((v) => {
      const [xNorm, yNorm, wNorm, hNorm] = v.bbox;
      const x = xNorm * width;
      const y = yNorm * height;
      const w = wNorm * width;
      const h = hNorm * height;

      // Draw vehicle body shape
      ctx.fillStyle = v.color || '#38BDF8';
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

      // Draw YOLO11 Bounding Box if toggled
      if (showYolo) {
        ctx.strokeStyle = v.class === 'emergency' ? '#EF4444' : (v.color || '#38BDF8');
        ctx.lineWidth = v.class === 'emergency' ? 3 : 2;
        ctx.strokeRect(x, y, w, h);

        // Bounding Box Label Tag (e.g., "car 0.97")
        const labelText = `${v.class} ${v.confidence}`;
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        const textWidth = ctx.measureText(labelText).width;

        ctx.fillStyle = v.class === 'emergency' ? '#EF4444' : (v.color || '#38BDF8');
        ctx.fillRect(x, Math.max(0, y - 16), textWidth + 8, 16);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(labelText, x + 4, Math.max(12, y - 4));
      }
    });

    // 3. Camera HUD Overlay
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.fillRect(10, 10, 220, 36);

    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(24, 28, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText(`REC ● CAM-${selectedJunction} | ${feedData.fps || 30.0} FPS`, 36, 32);

  }, [telemetry, selectedJunction, showYolo, detections]);

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col h-full">
      {/* CCTV Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center space-x-2">
          <Camera className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-slate-100">
            Perception Layer (Module 101) - CCTV Feed
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          {/* YOLO Toggle Button */}
          <button
            onClick={() => setShowYolo(!showYolo)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              showYolo
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/20'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>YOLO11 Overlay {showYolo ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Junction Camera Picker Tabs */}
      <div className="flex space-x-1 mb-3 overflow-x-auto pb-1">
        {['J1', 'J2', 'J3', 'J4', 'J5', 'J6'].map((jId) => (
          <button
            key={jId}
            onClick={() => onSelectJunction(jId)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap ${
              selectedJunction === jId
                ? 'bg-cyan-500 text-white font-bold shadow-md shadow-cyan-500/30'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            }`}
          >
            CAM-{jId}
          </button>
        ))}
      </div>

      {/* CCTV Video Render Container */}
      <div className="relative w-full aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-inner mb-3">
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          className="w-full h-full object-cover"
        />

        {/* Emergency Detection Flash Banner */}
        {feedData.has_emergency && (
          <div className="absolute top-2 right-2 flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold animate-pulse shadow-lg">
            <ShieldAlert className="w-4 h-4 text-white" />
            <span>EMERGENCY VEHICLE DETECTED</span>
          </div>
        )}
      </div>

      {/* Vehicle Detection Breakdown Table */}
      <div className="grid grid-cols-5 gap-2 text-center text-xs font-mono">
        <div className="glass-card p-2 rounded-lg border border-blue-500/20">
          <div className="text-slate-400 text-[10px] flex items-center justify-center gap-1">
            <Car className="w-3 h-3 text-blue-400" /> Car
          </div>
          <div className="text-base font-bold text-blue-400">{counts.car || 0}</div>
        </div>
        <div className="glass-card p-2 rounded-lg border border-amber-500/20">
          <div className="text-slate-400 text-[10px] flex items-center justify-center gap-1">
            <Bus className="w-3 h-3 text-amber-400" /> Bus
          </div>
          <div className="text-base font-bold text-amber-400">{counts.bus || 0}</div>
        </div>
        <div className="glass-card p-2 rounded-lg border border-purple-500/20">
          <div className="text-slate-400 text-[10px] flex items-center justify-center gap-1">
            <Truck className="w-3 h-3 text-purple-400" /> Truck
          </div>
          <div className="text-base font-bold text-purple-400">{counts.truck || 0}</div>
        </div>
        <div className="glass-card p-2 rounded-lg border border-emerald-500/20">
          <div className="text-slate-400 text-[10px] flex items-center justify-center gap-1">
            <Bike className="w-3 h-3 text-emerald-400" /> Moto
          </div>
          <div className="text-base font-bold text-emerald-400">{counts.motorcycle || 0}</div>
        </div>
        <div className="glass-card p-2 rounded-lg border border-rose-500/20">
          <div className="text-slate-400 text-[10px] flex items-center justify-center gap-1">
            <AlertOctagon className="w-3 h-3 text-rose-400" /> Emerg
          </div>
          <div className="text-base font-bold text-rose-400">{counts.emergency || 0}</div>
        </div>
      </div>
    </div>
  );
}
