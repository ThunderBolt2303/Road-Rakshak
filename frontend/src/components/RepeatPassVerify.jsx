import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { verifyRepair } from '../services/api';

export default function RepeatPassVerify({ defect, onClose, onVerified }) {
  const [sliderPos, setSliderPos] = useState(50);
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(defect?.status === 'VERIFIED_CLOSED');

  if (!defect) return null;

  const handleVerify = async () => {
    setLoading(true);
    try {
      const res = await verifyRepair(defect.id);
      setIsVerified(true);
      
      // Fire celebratory confetti!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00f0ff', '#00e676', '#a855f7']
      });

      if (onVerified) onVerified(res.defect);
    } catch (err) {
      alert('Verification failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-2xl border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Repeat-Pass AI Verification & Closed-Loop Quality Audit
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Multi-Pass Computer Vision Quality Inspection • Defect #{defect.id}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="text-xs text-slate-300 leading-relaxed">
            As DTC Bus <b>{defect.detected_by_bus}</b> traverses its scheduled route along <b>{defect.address}</b>, the forward-facing edge AI unit automatically re-scans the repair location to ensure quality compliance without deploying human inspectors.
          </div>

          {/* Interactive Before / After Comparison */}
          <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-700 select-none">
            {/* Background: Repaired Road Image */}
            <img
              src={defect.repaired_image_url || defect.image_url}
              alt="Repaired"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Foreground: Original Damaged Image with clip-path */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
            >
              <img
                src={defect.image_url}
                alt="Original Damage"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>

            {/* Divider Line */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-cyan-400 cursor-ew-resize shadow-[0_0_12px_#00f0ff]"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-cyan-400 border-2 border-black flex items-center justify-center text-[10px] font-black text-black">
                ⇄
              </div>
            </div>

            {/* Slider input control */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />

            {/* Badges on top of images */}
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-red-950/80 text-red-300 border border-red-500/40 text-[10px] font-mono font-bold">
              BEFORE: ACTIVE POTHOLE
            </div>
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
              AFTER: BITUMINOUS PATCH VERIFIED
            </div>
          </div>

          {/* Audit Metrics Comparison Table */}
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-red-950/20 border border-red-500/30">
              <div className="text-red-400 font-bold mb-1">Pre-Repair Scan</div>
              <div className="text-slate-300">Pothole AI Confidence: <b>94.6%</b></div>
              <div className="text-slate-300">Surface Roughness ΔZ: <b>1.82g</b></div>
              <div className="text-slate-300">Severity Status: <b>CRITICAL</b></div>
            </div>

            <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30">
              <div className="text-emerald-400 font-bold mb-1">Repeat-Pass Scan</div>
              <div className="text-slate-300">Pothole AI Confidence: <b>0.0% (Cleared)</b></div>
              <div className="text-slate-300">Surface Roughness ΔZ: <b>0.02g (Smooth)</b></div>
              <div className="text-slate-300">Status: <b>VERIFIED CLOSED</b></div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="text-xs text-slate-400 font-mono">
            Repeat Passes Logged: <b className="text-cyan-400">{defect.passes_count || 1} Passes</b>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>

            {!isVerified ? (
              <button
                onClick={handleVerify}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/30 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? 'Verifying AI Camera...' : 'Simulate Bus Repeat-Pass Verification'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950 border border-emerald-500/50 text-emerald-300 text-xs font-bold font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>AI REPAIR AUDIT VERIFIED & CLOSED</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
