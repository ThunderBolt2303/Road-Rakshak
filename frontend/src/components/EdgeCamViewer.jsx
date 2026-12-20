import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Cpu, 
  Activity, 
  Zap, 
  Layers, 
  Eye, 
  Sliders, 
  AlertCircle,
  Wifi,
  HardDrive
} from 'lucide-react';

export default function EdgeCamViewer({ selectedBus, buses, onReportNewDefect }) {
  const currentBus = selectedBus || (buses && buses[0]) || {
    id: 'BUS-DL-01',
    registration_no: 'DL 1PD 4421',
    route_name: 'Anand Vihar ⇄ Nehru Place',
    speed_kmh: 34.5,
    imu_vibration_z: 0.98,
    edge_fps: 38.4,
    edge_temp_c: 42.1
  };

  const [activeCam, setActiveCam] = useState('front'); // front, anpr, cabin
  const [detectionOverlays, setDetectionOverlays] = useState(true);
  const [simulatedBump, setSimulatedBump] = useState(false);
  const canvasRef = useRef(null);
  const graphCanvasRef = useRef(null);
  const imuHistoryRef = useRef(Array(60).fill(1.0));

  // Update IMU vibration history oscillogram
  useEffect(() => {
    const val = simulatedBump ? (1.65 + Math.random() * 0.4) : (currentBus.imu_vibration_z || (0.98 + (Math.random() - 0.5) * 0.08));
    imuHistoryRef.current.push(val);
    if (imuHistoryRef.current.length > 60) imuHistoryRef.current.shift();

    const canvas = graphCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Draw IMU line
    ctx.strokeStyle = simulatedBump ? '#ef4444' : '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();

    const step = width / (imuHistoryRef.current.length - 1);
    imuHistoryRef.current.forEach((v, idx) => {
      // Map 0.5g - 2.5g to height
      const y = height - ((v - 0.5) / 2.0) * height;
      if (idx === 0) ctx.moveTo(0, y);
      else ctx.lineTo(idx * step, y);
    });
    ctx.stroke();

    // Glow effect
    if (simulatedBump) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
    } else {
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 4;
    }
  }, [currentBus, simulatedBump]);

  // Main windshield video canvas simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let offset = 0;

    const render = () => {
      offset = (offset + (currentBus.speed_kmh * 0.08)) % 60;
      const w = canvas.width;
      const h = canvas.height;

      // Draw Horizon & Sky
      const skyGradient = ctx.createLinearGradient(0, 0, 0, h * 0.45);
      skyGradient.addColorStop(0, '#0f172a');
      skyGradient.addColorStop(1, '#1e293b');
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, w, h * 0.45);

      // Distant City Skyline
      ctx.fillStyle = '#111827';
      for (let i = 0; i < w; i += 30) {
        const bHeight = 20 + ((i * 17) % 35);
        ctx.fillRect(i, h * 0.45 - bHeight, 25, bHeight);
      }

      // Asphalt Road
      const roadGradient = ctx.createLinearGradient(0, h * 0.45, 0, h);
      roadGradient.addColorStop(0, '#334155');
      roadGradient.addColorStop(1, '#0f172a');
      ctx.fillStyle = roadGradient;
      ctx.fillRect(0, h * 0.45, w, h * 0.55);

      // Road Perspective Markings
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let y = h * 0.45; y < h; y += 40) {
        const animY = y + (offset % 40);
        if (animY > h) continue;
        const progress = (animY - h * 0.45) / (h * 0.55);
        const dashLen = 8 + progress * 24;
        ctx.moveTo(w / 2, animY);
        ctx.lineTo(w / 2, animY + dashLen);
      }
      ctx.stroke();

      // Road Edge Boundaries
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h * 0.45);
      ctx.lineTo(w * 0.05, h);
      ctx.moveTo(w * 0.65, h * 0.45);
      ctx.lineTo(w * 0.95, h);
      ctx.stroke();

      // Pothole on road surface
      const potholeY = h * 0.68;
      const potholeX = w * 0.55;
      ctx.fillStyle = '#050505';
      ctx.beginPath();
      ctx.ellipse(potholeX, potholeY, 55, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // AI Bounding Box Overlays
      if (detectionOverlays) {
        // 1. Pothole Detection Bounding Box
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(potholeX - 65, potholeY - 30, 130, 60);

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(potholeX - 65, potholeY - 50, 150, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px JetBrains Mono';
        ctx.fillText('POTHOLE: 94.6% [0.62m²]', potholeX - 60, potholeY - 36);

        // 2. Lead Vehicle Tracking Box
        const carX = w * 0.38;
        const carY = h * 0.48;
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(carX, carY, 90, 65);
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(carX, carY - 18, 120, 18);
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 10px JetBrains Mono';
        ctx.fillText('VEHICLE #42: 38km/h', carX + 4, carY - 5);

        // ANPR Box on car plate
        ctx.strokeStyle = '#f59e0b';
        ctx.strokeRect(carX + 25, carY + 45, 40, 15);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [currentBus, detectionOverlays]);

  const triggerBumpTest = () => {
    setSimulatedBump(true);
    setTimeout(() => setSimulatedBump(false), 2500);

    if (onReportNewDefect) {
      onReportNewDefect({
        title: 'New Severe Pothole Encountered (Live Edge Trigger)',
        category: 'POTHOLE',
        severity: 'HIGH',
        latitude: currentBus.current_lat || 28.5892,
        longitude: currentBus.current_lng || 77.2485,
        address: `${currentBus.route_name} - Telemetry Geo-tagged Event`,
        ward: 'Central Ward 5',
        detected_by_bus: currentBus.id,
        confidence: 0.962,
        depth_cm: 8.8,
        area_sqm: 0.75,
        estimated_repair_cost_inr: 3800
      });
    }
  };

  return (
    <div className="p-4 max-w-[1700px] mx-auto space-y-4">
      {/* Top Telemetry Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="glass-panel p-3 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-medium">EDGE ACCELERATOR</div>
            <div className="text-sm font-bold text-slate-100 font-mono">Jetson Orin Nano (INT8)</div>
            <div className="text-[10px] text-emerald-400 font-mono">38.4 FPS • 14.2W • 42.1°C</div>
          </div>
        </div>

        <div className="glass-panel p-3 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-medium">BANDWIDTH OPTIMIZATION</div>
            <div className="text-sm font-bold text-emerald-400 font-mono">99.94% REDUCTION</div>
            <div className="text-[10px] text-slate-400 font-mono">Store-and-Forward Metadata</div>
          </div>
        </div>

        <div className="glass-panel p-3 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-medium">IMU VIBRATION Z-AXIS</div>
            <div className={`text-sm font-bold font-mono ${simulatedBump ? 'text-red-400 animate-pulse' : 'text-cyan-300'}`}>
              {simulatedBump ? '1.82g (BUMP SPIKE!)' : `${currentBus.imu_vibration_z || 0.98}g Baseline`}
            </div>
            <div className="text-[10px] text-slate-400 font-mono">Dual Verification Sensor</div>
          </div>
        </div>

        <div className="glass-panel p-3 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-medium">CURRENT FLEET UNIT</div>
            <div className="text-sm font-bold text-amber-300 font-mono">{currentBus.id} ({currentBus.registration_no})</div>
            <div className="text-[10px] text-slate-400 font-mono">{currentBus.speed_kmh} km/h • {currentBus.route_name}</div>
          </div>
        </div>
      </div>

      {/* Main HUD & Oscillogram Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Live Camera HUD (2 Columns) */}
        <div className="lg:col-span-2 glass-panel p-3 relative overflow-hidden flex flex-col">
          {/* Top HUD Overlay Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              <span className="font-bold text-red-400">REC LIVE • JETSON-ONBOARD-CAM01</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">YOLOv11n-RDD + ByteTrack</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setDetectionOverlays(!detectionOverlays)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold border ${
                  detectionOverlays 
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40' 
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Bounding Boxes</span>
              </button>

              <button
                onClick={triggerBumpTest}
                className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-gradient-to-r from-red-600 to-amber-600 text-white hover:from-red-500 hover:to-amber-500 shadow-md shadow-red-500/30 transition-all cursor-pointer"
              >
                <Zap className="w-3 h-3" />
                <span>Simulate Pothole Spike</span>
              </button>
            </div>
          </div>

          {/* Canvas Viewport */}
          <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden mt-2 border border-slate-800">
            <canvas
              ref={canvasRef}
              width={800}
              height={450}
              className="w-full h-full object-cover"
            />
            {/* Cyber Scanning Line */}
            <div className="hud-scanline" />

            {/* Corner Crosshairs */}
            <div className="absolute top-3 left-3 text-cyan-400/70 font-mono text-[10px] pointer-events-none">
              <div>LAT: {currentBus.current_lat || 28.5892}</div>
              <div>LNG: {currentBus.current_lng || 77.2485}</div>
              <div>SPD: {currentBus.speed_kmh} KM/H</div>
            </div>

            <div className="absolute top-3 right-3 text-right text-cyan-400/70 font-mono text-[10px] pointer-events-none">
              <div>INT8 INFERENCE: 26.1ms</div>
              <div>LOSS: 0.00%</div>
              <div>SYNC: 5G SA</div>
            </div>

            {simulatedBump && (
              <div className="absolute inset-0 bg-red-500/20 border-4 border-red-500 flex items-center justify-center pointer-events-none">
                <div className="bg-red-950/90 text-red-200 border border-red-500 px-4 py-2 rounded-xl text-center shadow-2xl">
                  <div className="text-sm font-black tracking-wider flex items-center gap-2 justify-center">
                    <AlertCircle className="w-5 h-5 text-red-400 animate-bounce" />
                    IMU SHOCK DETECTED & ROAD DEFECT CONFIRMED
                  </div>
                  <div className="text-xs font-mono text-red-300 mt-1">
                    Peak: 1.82g • Geo-tagged packet queued for cloud fusion
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Camera Selector */}
          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-800 text-xs">
            <span className="text-slate-400 font-mono text-[11px]">MULTI-CAM FEED:</span>
            <button
              onClick={() => setActiveCam('front')}
              className={`px-3 py-1 rounded text-xs font-semibold ${
                activeCam === 'front' ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Front Windshield (Road Health)
            </button>
            <button
              onClick={() => setActiveCam('anpr')}
              className={`px-3 py-1 rounded text-xs font-semibold ${
                activeCam === 'anpr' ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Forward Telephoto (ANPR)
            </button>
            <button
              onClick={() => setActiveCam('cabin')}
              className={`px-3 py-1 rounded text-xs font-semibold ${
                activeCam === 'cabin' ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Passenger Cabin / Footfall
            </button>
          </div>
        </div>

        {/* Real-time Oscillogram & Telemetry Insights (1 Column) */}
        <div className="space-y-4">
          {/* IMU Oscillogram Box */}
          <div className="glass-panel p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>3-AXIS ACCELEROMETER IMU (Z-AXIS)</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">100 Hz SAMPLE</span>
            </div>

            <div className="w-full h-32 bg-slate-950 rounded-lg p-2 border border-slate-800 relative">
              <canvas
                ref={graphCanvasRef}
                width={360}
                height={120}
                className="w-full h-full"
              />
              <div className="absolute top-1 left-2 text-[10px] font-mono text-slate-500">2.5g</div>
              <div className="absolute top-1/2 -translate-y-1/2 left-2 text-[10px] font-mono text-slate-500">1.0g</div>
              <div className="absolute bottom-1 left-2 text-[10px] font-mono text-slate-500">0.5g</div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              <b>Dual-Validation Logic:</b> Computer vision detection is correlated with physical accelerometer shock to eliminate false positives (e.g. wet leaves, shadows).
            </p>
          </div>

          {/* Edge Architecture Specs Box */}
          <div className="glass-panel p-3 space-y-2">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-purple-400" />
              <span>NAGARNETRA EDGE PIPELINE</span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">Detection Engine</span>
                <span className="text-cyan-300 font-bold">YOLOv11n-RDD</span>
              </div>
              <div className="flex justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">Quantization</span>
                <span className="text-emerald-400 font-bold">TensorRT INT8</span>
              </div>
              <div className="flex justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">Tracking Engine</span>
                <span className="text-blue-400 font-bold">ByteTrack Multi-Object</span>
              </div>
              <div className="flex justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">ANPR OCR</span>
                <span className="text-amber-400 font-bold">PaddleOCR INT8</span>
              </div>
              <div className="flex justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">Payload Delivery</span>
                <span className="text-purple-300 font-bold">MQTT + GeoJSON</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
