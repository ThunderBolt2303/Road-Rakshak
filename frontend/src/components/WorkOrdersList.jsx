import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Clock, 
  Building2, 
  CheckCircle2, 
  AlertTriangle,
  ExternalLink,
  Plus
} from 'lucide-react';
import { fetchWorkOrders, downloadWorkOrderPdf } from '../services/api';

export default function WorkOrdersList({ onSelectDefect, defects, onOpenNewWorkOrder }) {
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkOrders()
      .then(setWorkOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (woId) => {
    try {
      await downloadWorkOrderPdf(woId);
    } catch (err) {
      alert('Error downloading work order PDF: ' + err.message);
    }
  };

  return (
    <div className="p-4 max-w-[1700px] mx-auto space-y-4">
      {/* Banner */}
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-cyan-500">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              Public Works Department (PWD) — Municipal Work Orders & SLA Tracker
            </h2>
            <p className="text-xs text-slate-400">
              Autonomous repair dispatch • Strict 48h contractor SLA • NagarNetra repeat-pass verification loop
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-mono text-slate-300">
            Active Orders: <b className="text-cyan-400">{workOrders.length}</b>
          </div>
        </div>
      </div>

      {/* Work Orders Table */}
      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Order Ref No</th>
                <th className="py-3 px-4">Defect Ref</th>
                <th className="py-3 px-4">Department / Division</th>
                <th className="py-3 px-4">Empanelled Contractor</th>
                <th className="py-3 px-4">Est. Cost (₹)</th>
                <th className="py-3 px-4">SLA Deadline</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {workOrders.map((wo) => {
                const linkedDefect = defects?.find(d => d.id === wo.defect_id);
                const isClosed = wo.status === 'VERIFIED_CLOSED';

                return (
                  <tr key={wo.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-cyan-300 whitespace-nowrap">
                      {wo.work_order_no}
                    </td>

                    <td className="py-3 px-4">
                      {linkedDefect ? (
                        <button
                          onClick={() => onSelectDefect(linkedDefect)}
                          className="text-white hover:text-cyan-400 flex items-center gap-1 cursor-pointer font-bold"
                        >
                          <span>{wo.defect_id}</span>
                          <ExternalLink className="w-3 h-3 text-cyan-400" />
                        </button>
                      ) : (
                        <span className="text-slate-400">{wo.defect_id}</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {wo.department}
                    </td>

                    <td className="py-3 px-4 font-medium text-slate-200">
                      {wo.assigned_contractor}
                    </td>

                    <td className="py-3 px-4 font-bold text-emerald-400">
                      ₹{wo.estimated_cost_inr?.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <div className="flex items-center gap-1 text-[11px]">
                        <Clock className="w-3 h-3 text-amber-400 flex-shrink-0" />
                        <span>{new Date(wo.sla_deadline).toLocaleString()}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isClosed ? 'badge-success' : 'badge-high'
                      }`}>
                        {wo.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDownload(wo.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-500 hover:text-black text-cyan-400 border border-slate-700 font-bold transition-all cursor-pointer shadow-sm text-[11px]"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {workOrders.length === 0 && !loading && (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-500">
                    No work orders issued yet. Click any defect on the GIS map to issue an order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
