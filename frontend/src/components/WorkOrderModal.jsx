import React, { useState } from 'react';
import { 
  X, 
  Download, 
  FileText, 
  Clock, 
  Building2, 
  UserCheck, 
  ShieldCheck, 
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { createWorkOrder, downloadWorkOrderPdf } from '../services/api';

export default function WorkOrderModal({ defect, onClose, onWorkOrderCreated }) {
  const [contractor, setContractor] = useState('L&T Urban Infra Works (Roads Div)');
  const [cost, setCost] = useState(defect ? defect.estimated_repair_cost_inr || 3500 : 3500);
  const [loading, setLoading] = useState(false);
  const [createdWo, setCreatedWo] = useState(null);

  if (!defect) return null;

  const handleCreate = async () => {
    setLoading(true);
    try {
      const wo = await createWorkOrder(defect.id, contractor, parseInt(cost, 10));
      setCreatedWo(wo);
      if (onWorkOrderCreated) onWorkOrderCreated(wo);
    } catch (err) {
      alert('Error generating work order: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    const woId = createdWo ? createdWo.id : (defect.work_order_id || 'WO-PWD-2026-081');
    try {
      await downloadWorkOrderPdf(woId);
    } catch (err) {
      alert('Error downloading PDF: ' + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-2xl overflow-hidden border-slate-700 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Public Works Department (PWD) — Auto Work Order Generator
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Integrated Urban Asset Management Loop • Defect Ref #{defect.id}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Defect Highlight Card */}
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-400">Defect Title:</span>
              <div className="font-bold text-white text-sm mt-0.5">{defect.title}</div>
              <div className="text-slate-300 mt-1">📍 {defect.address}</div>
            </div>
            <div className="space-y-1 font-mono text-[11px]">
              <div>Category: <span className="text-cyan-400 font-bold">{defect.category}</span></div>
              <div>Severity: <span className="text-red-400 font-bold">{defect.severity}</span></div>
              <div>Estimated Depth: <span className="text-amber-300">{defect.depth_cm} cm</span></div>
              <div>DTC Bus Sighting Passes: <span className="text-emerald-400">{defect.passes_count || 1}x</span></div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Empanelled PWD Contractor
              </label>
              <select
                value={contractor}
                onChange={(e) => setContractor(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white font-medium focus:border-cyan-500 outline-none"
              >
                <option value="L&T Urban Infra Works (Roads Div)">L&T Urban Infra Works (Roads Div)</option>
                <option value="National Paving & Bitumen Corp">National Paving & Bitumen Corp</option>
                <option value="Apex Thermoplastic Road Markings Ltd">Apex Thermoplastic Road Markings Ltd</option>
                <option value="Delhi PWD Maintenance Division 4">Delhi PWD Maintenance Division 4 (Internal)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Estimated Repair Cost (₹ CPWD Schedule)
                </label>
                <input
                  type="number"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold focus:border-cyan-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Contractor Mandatory SLA
                </label>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-950/30 border border-red-500/30 text-red-300 font-mono font-bold">
                  <Clock className="w-4 h-4 text-red-400" />
                  <span>48 Hours (High Priority)</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              <span className="font-bold text-cyan-400">NagarNetra Closed-Loop Protocol:</span> Payment clearance will occur autonomously once the bus fleet conducts a repeat-pass and verifies smooth road condition (ΔZ &lt; 0.05g).
            </div>
          </div>

          {createdWo && (
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="font-bold">Work Order Sanctioned!</div>
                  <div className="font-mono text-[11px]">{createdWo.work_order_no}</div>
                </div>
              </div>
              <button
                onClick={handleDownloadPdf}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-all cursor-pointer shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Generate Official PDF</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
            {!createdWo && (
              <button
                onClick={handleCreate}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs shadow-lg shadow-cyan-500/30 transition-all cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{loading ? 'Issuing...' : 'Issue PWD Work Order'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
