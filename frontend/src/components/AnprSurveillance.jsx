import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Car, 
  AlertTriangle, 
  MapPin, 
  Clock, 
  ShieldAlert, 
  Camera, 
  ChevronRight,
  Filter
} from 'lucide-react';
import { fetchAnpr } from '../services/api';

export default function AnprSurveillance() {
  const [searchTerm, setSearchTerm] = useState('DL 01 AB 1234');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const loadData = async (plateQuery) => {
    setLoading(true);
    try {
      const data = await fetchAnpr(plateQuery);
      setRecords(data.sightings || []);
      if (data.sightings && data.sightings.length > 0) {
        setSelectedRecord(data.sightings[0]);
      } else {
        setSelectedRecord(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(searchTerm);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData(searchTerm);
  };

  const samplePlates = ['DL 01 AB 1234', 'HR 26 DQ 8890', 'UP 16 CZ 7741'];

  return (
    <div className="p-4 max-w-[1700px] mx-auto space-y-4">
      {/* Top Banner */}
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-red-500">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-500/20 text-red-400 border border-red-500/40">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              Hit-and-Run & Stolen Vehicle ANPR Fleet Surveillance
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-950 text-red-300 border border-red-600">
                DELHI TRAFFIC POLICE HOTLIST
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Multi-Bus Automated Number Plate Recognition (PaddleOCR INT8) • Distributed Fleet Evidence Chain
            </p>
          </div>
        </div>

        {/* Quick Sample Selector */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Quick Track:</span>
          {samplePlates.map(p => (
            <button
              key={p}
              onClick={() => {
                setSearchTerm(p);
                loadData(p);
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                searchTerm === p 
                  ? 'bg-cyan-500 text-black font-bold border-cyan-400' 
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Enter vehicle license plate (e.g. DL 01 AB 1234)..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white font-mono placeholder:text-slate-500 focus:border-cyan-500 outline-none text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
        >
          {loading ? 'Searching Fleet...' : 'Track Vehicle'}
        </button>
      </form>

      {/* Main Investigation Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Sightings Timeline List (1 Col) */}
        <div className="glass-panel p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs font-bold text-slate-300">
            <span>SIGHTINGS TIMELINE ({records.length} DETECTIONS)</span>
            <span className="font-mono text-[11px] text-cyan-400">CHRONOLOGICAL</span>
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto">
            {records.map((rec, index) => {
              const isSelected = selectedRecord?.id === rec.id;
              return (
                <div
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-500/10' 
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono font-bold text-white text-xs">
                      Pass #{records.length - index} • {rec.detected_by_bus}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="text-xs text-slate-300 font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-cyan-400 flex-shrink-0" />
                    <span>{rec.location_name}</span>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
                    <span className="text-emerald-400">OCR Conf: {(rec.confidence * 100).toFixed(1)}%</span>
                    <span className="text-slate-400">{rec.vehicle_type}</span>
                  </div>
                </div>
              );
            })}

            {records.length === 0 && !loading && (
              <div className="p-6 text-center text-slate-400 text-xs">
                No fleet sightings found for this license plate query.
              </div>
            )}
          </div>
        </div>

        {/* Evidence & Trajectory Detail (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          {selectedRecord ? (
            <div className="glass-panel p-5 space-y-4">
              {/* Alert Header if Flagged */}
              {selectedRecord.is_flagged && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/50 flex items-start gap-3 text-red-200">
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <div className="font-bold text-sm text-red-300">
                      CRITICAL LAW ENFORCEMENT HITLIST MATCH
                    </div>
                    <div className="text-xs mt-0.5 text-red-200/90 font-mono">
                      {selectedRecord.alert_reason}
                    </div>
                  </div>
                </div>
              )}

              {/* Vehicle & Plate Snapshot */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Plate Crop */}
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center">
                  <div className="text-[11px] font-mono text-slate-400 mb-2">
                    CAMERA CAPTURE ANPR CROP (EVIDENCE)
                  </div>
                  <div className="rounded-lg overflow-hidden border-2 border-slate-700 shadow-xl max-w-[280px]">
                    <img 
                      src={selectedRecord.image_crop_url} 
                      alt="Plate crop" 
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="text-xs font-mono text-cyan-300 mt-2">
                    LPRNet / PaddleOCR Match: <b>{(selectedRecord.confidence * 100).toFixed(1)}%</b>
                  </div>
                </div>

                {/* Sighting Metadata */}
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs font-mono">
                  <div className="text-[11px] font-bold text-cyan-400 pb-1 border-b border-slate-800">
                    SIGHTING EVENT TELEMETRY
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">License Plate:</span>
                    <span className="text-white font-bold">{selectedRecord.plate_number}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Vehicle Classification:</span>
                    <span className="text-slate-200">{selectedRecord.vehicle_type}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Color Profile:</span>
                    <span className="text-slate-200">{selectedRecord.vehicle_color}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Detected by Fleet Bus:</span>
                    <span className="text-cyan-300 font-bold">{selectedRecord.detected_by_bus}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Timestamp:</span>
                    <span className="text-slate-200">{new Date(selectedRecord.timestamp).toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Geo-Coordinates:</span>
                    <span className="text-slate-200">{selectedRecord.latitude.toFixed(4)}, {selectedRecord.longitude.toFixed(4)}</span>
                  </div>
                </div>
              </div>

              {/* Trajectory Corridor Progression */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-xs font-bold text-slate-300 mb-3 flex items-center justify-between">
                  <span>DISPERSED FLEET TRAJECTORY TRACE</span>
                  <span className="text-emerald-400 text-[11px] font-mono">DIRECTION: SOUTHBOUND</span>
                </div>

                <div className="flex items-center justify-between relative">
                  {/* Connecting Line */}
                  <div className="absolute top-1/2 left-6 right-6 h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-red-500 -translate-y-1/2 z-0" />

                  {records.map((r, i) => (
                    <div key={r.id} className="relative z-10 flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-cyan-400 flex items-center justify-center font-mono text-xs font-bold text-cyan-300 shadow-lg shadow-cyan-500/20">
                        {i + 1}
                      </div>
                      <div className="text-[11px] font-bold text-white mt-1 text-center max-w-[110px] truncate">
                        {r.location_name.split(' ')[0]}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {r.detected_by_bus}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-8 text-center text-slate-400">
              Select a sighting from the list to view evidence photos and telemetry trace.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
