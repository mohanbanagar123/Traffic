import React, { useEffect, useRef, useState } from 'react';
import { Camera, Eye, Car, Bus, Truck, Bike, AlertOctagon } from 'lucide-react';

export default function MobileCctv({ telemetry, selectedJunction, onSelectJunction }) {
  const [showYolo, setShowYolo] = useState(true);
  const canvasRef = useRef(null);

  const feedData = telemetry?.camera_feeds?.[selectedJunction] || {};
  const detections = feedData.detections || [];
  const counts = feedData.vehicle_counts || {};

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(width * 0.15, 0, width * 0.70, height);

    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(width * 0.5, 0); ctx.lineTo(width * 0.5, height);
    ctx.stroke();
    ctx.setLineDash([]);

    detections.forEach((v) => {
      const [xNorm, yNorm, wNorm, hNorm] = v.bbox;
      const x = xNorm * width;
      const y = yNorm * height;
      const w = wNorm * width;
      const h = hNorm * height;

      ctx.fillStyle = v.color || '#38BDF8';
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

      if (showYolo) {
        ctx.strokeStyle = v.class === 'emergency' ? '#EF4444' : (v.color || '#38BDF8');
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        const labelText = `${v.class} ${v.confidence}`;
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        const textWidth = ctx.measureText(labelText).width;

        ctx.fillStyle = v.class === 'emergency' ? '#EF4444' : (v.color || '#38BDF8');
        ctx.fillRect(x, Math.max(0, y - 14), textWidth + 6, 14);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(labelText, x + 3, Math.max(10, y - 3));
      }
    });

    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(8, 8, 180, 28);
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(18, 22, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText(`CAM-${selectedJunction} | ${feedData.fps || 30.0} FPS`, 28, 25);

  }, [telemetry, selectedJunction, showYolo, detections]);

  return (
    <div className="p-3 space-y-3 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Camera className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold text-white">YOLO11 Perception Feed</h2>
        </div>
        <button
          onClick={() => setShowYolo(!showYolo)}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded text-[10px] font-bold ${
            showYolo ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-400'
          }`}
        >
          <Eye className="w-3 h-3" />
          <span>YOLO {showYolo ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Junction Tabs */}
      <div className="flex space-x-1.5 overflow-x-auto pb-1">
        {['J1', 'J2', 'J3', 'J4', 'J5', 'J6'].map((jId) => (
          <button
            key={jId}
            onClick={() => onSelectJunction(jId)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium whitespace-nowrap ${
              selectedJunction === jId
                ? 'bg-cyan-500 text-white font-bold shadow'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            CAM-{jId}
          </button>
        ))}
      </div>

      {/* CCTV Render */}
      <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-inner">
        <canvas ref={canvasRef} width={480} height={270} className="w-full h-full object-cover" />
      </div>

      {/* Vehicle Summary */}
      <div className="grid grid-cols-5 gap-1.5 text-center text-xs font-mono">
        <div className="mobile-card p-2 rounded-lg border border-blue-500/20">
          <div className="text-[9px] text-slate-400">Car</div>
          <div className="font-bold text-blue-400">{counts.car || 0}</div>
        </div>
        <div className="mobile-card p-2 rounded-lg border border-amber-500/20">
          <div className="text-[9px] text-slate-400">Bus</div>
          <div className="font-bold text-amber-400">{counts.bus || 0}</div>
        </div>
        <div className="mobile-card p-2 rounded-lg border border-purple-500/20">
          <div className="text-[9px] text-slate-400">Truck</div>
          <div className="font-bold text-purple-400">{counts.truck || 0}</div>
        </div>
        <div className="mobile-card p-2 rounded-lg border border-emerald-500/20">
          <div className="text-[9px] text-slate-400">Moto</div>
          <div className="font-bold text-emerald-400">{counts.motorcycle || 0}</div>
        </div>
        <div className="mobile-card p-2 rounded-lg border border-rose-500/20">
          <div className="text-[9px] text-slate-400">Emerg</div>
          <div className="font-bold text-rose-400">{counts.emergency || 0}</div>
        </div>
      </div>
    </div>
  );
}
