import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  Layers, 
  Filter, 
  Flame, 
  Compass, 
  AlertTriangle, 
  CheckCircle2, 
  Eye,
  Maximize2
} from 'lucide-react';

// Custom Bus Marker HTML
const createBusIcon = (bus) => {
  const isSelected = false;
  return L.divIcon({
    className: 'custom-bus-marker',
    html: `
      <div style="
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        transform: rotate(${bus.heading_deg || 0}deg);
        transition: transform 0.5s ease-out;
      ">
        <div style="
          position: absolute;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(14, 165, 233, 0.2);
          border: 1px solid #00f0ff;
          box-shadow: 0 0 12px rgba(0, 240, 255, 0.6);
        "></div>
        <div style="
          width: 22px;
          height: 22px;
          border-radius: 6px;
          background: #00f0ff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #000;
          font-weight: 900;
          font-size: 11px;
        ">
          🚌
        </div>
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -20]
  });
};

// Custom Defect Marker HTML
const createDefectIcon = (defect) => {
  const isClosed = defect.status === 'VERIFIED_CLOSED';
  const isCritical = defect.severity === 'CRITICAL' || defect.severity === 'HIGH';
  
  let color = '#38bdf8'; // Blue
  let pulseClass = '';
  if (isClosed) {
    color = '#22c55e'; // Green
  } else if (defect.category === 'POTHOLE') {
    color = '#ef4444'; // Red
    pulseClass = isCritical ? 'pulse-radar' : '';
  } else if (defect.category === 'WATERLOGGING') {
    color = '#06b6d4'; // Cyan
  } else if (defect.category === 'DAMAGED_DIVIDER') {
    color = '#f59e0b'; // Amber
  }

  return L.divIcon({
    className: 'custom-defect-marker',
    html: `
      <div class="${pulseClass}" style="
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: ${color}22;
        border: 2px solid ${color};
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 10px ${color}88;
        cursor: pointer;
      ">
        <div style="
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: ${color};
        "></div>
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -15]
  });
};

export default function GisMap({ buses, defects, routes, onSelectDefect, onSelectBus }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const busMarkersRef = useRef({});
  const defectMarkersRef = useRef([]);
  const routeLayersRef = useRef([]);

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showRoutes, setShowRoutes] = useState(true);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Centered on Delhi Arterial Corridor
    const map = L.map(mapContainerRef.current, {
      center: [28.5950, 77.2250],
      zoom: 12,
      zoomControl: false,
      attributionControl: false
    });

    // Dark Matter Tiles (High-Tech Command Center look)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Draw Route Polylines
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !routes) return;

    // Clear old route polylines
    routeLayersRef.current.forEach(layer => map.removeLayer(layer));
    routeLayersRef.current = [];

    if (showRoutes) {
      Object.entries(routes).forEach(([routeId, route]) => {
        const polyline = L.polyline(route.waypoints, {
          color: route.color || '#00f0ff',
          weight: 3.5,
          opacity: 0.65,
          dashArray: '8, 8',
          lineCap: 'round'
        }).addTo(map);

        polyline.bindTooltip(`<b>${route.name}</b>`, {
          sticky: true,
          className: 'bg-slate-900 border border-slate-700 text-xs text-white'
        });

        routeLayersRef.current.push(polyline);
      });
    }
  }, [routes, showRoutes]);

  // Update Bus Fleet Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !buses) return;

    buses.forEach(bus => {
      let marker = busMarkersRef.current[bus.id];
      const latLng = [bus.current_lat, bus.current_lng];

      if (!marker) {
        marker = L.marker(latLng, { icon: createBusIcon(bus) }).addTo(map);
        marker.on('click', () => onSelectBus && onSelectBus(bus));
        
        marker.bindPopup(`
          <div style="font-family: Inter, sans-serif; min-width: 180px;">
            <div style="font-weight: 800; color: #00f0ff; font-size: 13px; display: flex; justify-content: space-between;">
              <span>${bus.id}</span>
              <span style="color: #4ade80; font-size: 11px;">● LIVE</span>
            </div>
            <div style="font-size: 11px; color: #cbd5e1; margin-top: 4px;"><b>Reg:</b> ${bus.registration_no}</div>
            <div style="font-size: 11px; color: #cbd5e1;"><b>Route:</b> ${bus.route_name}</div>
            <div style="display: flex; gap: 8px; margin-top: 6px; font-family: monospace; font-size: 11px;">
              <span style="background: #1e293b; padding: 2px 6px; border-radius: 4px; color: #38bdf8;">${bus.speed_kmh} km/h</span>
              <span style="background: #1e293b; padding: 2px 6px; border-radius: 4px; color: #f59e0b;">IMU: ${bus.imu_vibration_z}g</span>
            </div>
          </div>
        `);

        busMarkersRef.current[bus.id] = marker;
      } else {
        // Smooth position update
        marker.setLatLng(latLng);
        marker.setIcon(createBusIcon(bus));
      }
    });
  }, [buses, onSelectBus]);

  // Update Defect Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !defects) return;

    // Clear existing defect markers
    defectMarkersRef.current.forEach(m => map.removeLayer(m));
    defectMarkersRef.current = [];

    const filtered = defects.filter(d => {
      const matchCat = categoryFilter === 'ALL' || d.category === categoryFilter;
      const matchStatus = statusFilter === 'ALL' || d.status === statusFilter;
      return matchCat && matchStatus;
    });

    filtered.forEach(defect => {
      const marker = L.marker([defect.latitude, defect.longitude], {
        icon: createDefectIcon(defect)
      }).addTo(map);

      marker.on('click', () => onSelectDefect && onSelectDefect(defect));

      const statusBadge = defect.status === 'VERIFIED_CLOSED'
        ? '<span style="background: #22c55e22; color: #4ade80; border: 1px solid #22c55e88; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">VERIFIED CLOSED</span>'
        : `<span style="background: #ef444422; color: #f87171; border: 1px solid #ef444488; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">${defect.severity}</span>`;

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; min-width: 220px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <span style="font-weight: 800; font-size: 12px; color: #00f0ff;">${defect.id}</span>
            ${statusBadge}
          </div>
          <div style="font-weight: 700; font-size: 13px; color: #f8fafc; margin-bottom: 4px;">
            ${defect.title}
          </div>
          <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">
            📍 ${defect.address}
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; font-size: 10px; font-family: monospace; background: #0f172a; padding: 6px; border-radius: 6px; border: 1px solid #334155; margin-bottom: 8px;">
            <div>Conf: <b>${(defect.confidence * 100).toFixed(1)}%</b></div>
            <div>Depth: <b>${defect.depth_cm} cm</b></div>
            <div>Area: <b>${defect.area_sqm} m²</b></div>
            <div>Passes: <b>${defect.passes_count}x</b></div>
          </div>
          <button id="btn-inspect-${defect.id}" style="
            width: 100%;
            background: linear-gradient(to right, #00f0ff, #0284c7);
            color: #000;
            font-weight: 800;
            font-size: 11px;
            padding: 6px 10px;
            border-radius: 6px;
            border: none;
            cursor: pointer;
            box-shadow: 0 2px 8px rgba(0, 240, 255, 0.4);
          ">
            INSPECT & WORK ORDER ➔
          </button>
        </div>
      `);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-inspect-${defect.id}`);
        if (btn) {
          btn.onclick = () => onSelectDefect && onSelectDefect(defect);
        }
      });

      defectMarkersRef.current.push(marker);
    });
  }, [defects, categoryFilter, statusFilter, onSelectDefect]);

  const handleResetView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([28.5950, 77.2250], 12);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-80px)] overflow-hidden bg-[#060913]">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Control Bar (Top Left) */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 bg-slate-900/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-700 shadow-2xl">
        {/* Category Filter */}
        <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-transparent text-slate-200 text-xs font-semibold outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-slate-900">All Defect Types</option>
            <option value="POTHOLE" className="bg-slate-900">Potholes & Trenches</option>
            <option value="WATERLOGGING" className="bg-slate-900">Waterlogging Inundation</option>
            <option value="DAMAGED_DIVIDER" className="bg-slate-900">Median Dividers</option>
            <option value="FADED_ZEBRA" className="bg-slate-900">Pedestrian Crossings</option>
            <option value="MISSING_SIGNBOARD" className="bg-slate-900">Signboards</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-slate-200 text-xs font-semibold outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-slate-900">All Statuses</option>
            <option value="DETECTED" className="bg-slate-900">Detected (Open)</option>
            <option value="WORK_ORDER_ISSUED" className="bg-slate-900">Work Order Issued</option>
            <option value="UNDER_REPAIR" className="bg-slate-900">Under Repair</option>
            <option value="VERIFIED_CLOSED" className="bg-slate-900">Repeat-Pass Verified</option>
          </select>
        </div>

        {/* Routes Toggle */}
        <button
          onClick={() => setShowRoutes(!showRoutes)}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            showRoutes 
              ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50' 
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Routes</span>
        </button>

        {/* Reset View */}
        <button
          onClick={handleResetView}
          title="Center Corridor"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all cursor-pointer"
        >
          <Compass className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* Live Map Legend & Counter (Bottom Left) */}
      <div className="absolute bottom-6 left-4 z-20 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700 shadow-2xl min-w-[240px]">
        <div className="text-[11px] font-bold text-slate-400 tracking-wider mb-2 flex items-center justify-between">
          <span>GIS LAYER INTELLIGENCE</span>
          <span className="text-cyan-400 font-mono text-[10px]">DELHI NCR</span>
        </div>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/30 border border-red-500 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              </span>
              <span className="text-slate-300">Active Potholes</span>
            </div>
            <span className="font-mono text-red-400 font-bold">
              {defects.filter(d => d.category === 'POTHOLE' && d.status !== 'VERIFIED_CLOSED').length}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-cyan-500/30 border border-cyan-500 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
              </span>
              <span className="text-slate-300">Waterlogging</span>
            </div>
            <span className="font-mono text-cyan-400 font-bold">
              {defects.filter(d => d.category === 'WATERLOGGING').length}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500/30 border border-emerald-500 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </span>
              <span className="text-slate-300">Repeat-Pass Closed</span>
            </div>
            <span className="font-mono text-emerald-400 font-bold">
              {defects.filter(d => d.status === 'VERIFIED_CLOSED').length}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-sm">🚌</span>
              <span className="text-slate-300">Active Fleet Units</span>
            </div>
            <span className="font-mono text-cyan-300 font-bold">{buses.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
