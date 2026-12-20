import React from 'react';
import { 
  X, 
  MapPin, 
  Calendar, 
  Bus, 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  Layers,
  Sparkles
} from 'lucide-react';

export default function DefectDrawer({ defect, onClose, onOpenWorkOrder, onOpenRepeatPass }) {
  if (!defect) return null;

  const isClosed = defect.status === 'VERIFIED_CLOSED';

  return (
    <div className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#090d1a]/95 backdrop-blur-xl border-l border-slate-700 shadow-2xl z-40 flex flex-col transform transition-transform duration-300 ease-out">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/60">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-cyan-400">{defect.id}</span>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            isClosed ? 'badge-success' : 'badge-critical'
          }`}>
            {defect.status}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body Content */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        {/* Title */}
        <div>
          <h2 className="text-base font-extrabold text-white leading-snug">
            {defect.title}
          </h2>
          <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
            <span>{defect.address}</span>
          </div>
        </div>

        {/* Defect Image Preview */}
        <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-700 shadow-md">
          <img
            src={isClosed && defect.repaired_image_url ? defect.repaired_image_url : defect.image_url}
            alt={defect.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 border border-slate-700 text-[10px] font-mono text-cyan-300">
            {isClosed ? 'STATUS: REPAIR VERIFIED' : `AI CONFIDENCE: ${(defect.confidence * 100).toFixed(1)}%`}
          </div>
        </div>

        {/* Physical Dimension Cards */}
        <div className="grid grid-cols-3 gap-2 text-center font-mono">
          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="text-[10px] text-slate-400">DEPTH</div>
            <div className="text-sm font-bold text-amber-400 mt-0.5">
              {defect.depth_cm > 0 ? `${defect.depth_cm} cm` : 'N/A'}
            </div>
          </div>

          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="text-[10px] text-slate-400">DAMAGE AREA</div>
            <div className="text-sm font-bold text-cyan-400 mt-0.5">
              {defect.area_sqm > 0 ? `${defect.area_sqm} m²` : 'Linear'}
            </div>
          </div>

          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="text-[10px] text-slate-400">EST. REPAIR</div>
            <div className="text-sm font-bold text-emerald-400 mt-0.5">
              ₹{defect.estimated_repair_cost_inr.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Edge Intelligence Details */}
        <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 text-xs font-mono">
          <div className="flex justify-between items-center text-slate-300">
            <span className="text-slate-400">Detecting Fleet Bus:</span>
            <span className="text-cyan-300 font-bold">{defect.detected_by_bus}</span>
          </div>

          <div className="flex justify-between items-center text-slate-300">
            <span className="text-slate-400">Multi-Pass Sightings:</span>
            <span className="text-emerald-400 font-bold">{defect.passes_count} Passes Recorded</span>
          </div>

          <div className="flex justify-between items-center text-slate-300">
            <span className="text-slate-400">Ward Jurisdiction:</span>
            <span className="text-slate-200">{defect.ward}</span>
          </div>

          <div className="flex justify-between items-center text-slate-300">
            <span className="text-slate-400">GPS Coordinates:</span>
            <span className="text-slate-400">{defect.latitude.toFixed(4)}, {defect.longitude.toFixed(4)}</span>
          </div>
        </div>

        {/* Work Order Section */}
        {defect.work_order_id ? (
          <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 text-xs">
            <div className="font-bold text-blue-300 mb-1 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-400" />
              <span>Assigned PWD Work Order</span>
            </div>
            <div className="font-mono text-slate-300 text-[11px]">
              Order Reference: <b className="text-white">{defect.work_order_id}</b>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>No Work Order issued yet for this high-risk defect.</span>
          </div>
        )}
      </div>

      {/* Action Buttons Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/80 space-y-2">
        <button
          onClick={() => onOpenWorkOrder(defect)}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>{defect.work_order_id ? 'View / Download Work Order PDF' : 'Generate PWD Work Order'}</span>
        </button>

        <button
          onClick={() => onOpenRepeatPass(defect)}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs border border-emerald-500/30 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Repeat-Pass Quality Audit & Verification</span>
        </button>
      </div>
    </div>
  );
}
