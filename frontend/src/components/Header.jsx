import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Video, 
  MapPin, 
  FileText, 
  Car, 
  BarChart3, 
  Cpu, 
  Radio, 
  Sparkles,
  Zap
} from 'lucide-react';

export default function Header({ activeTab, setActiveTab, liveBusCount, wsConnected, onOpenTestAI }) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-IN', { hour12: false }) + ' IST');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-slate-800 bg-[#090d1a]/95 backdrop-blur-md sticky top-0 z-50 px-4 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-[1750px] mx-auto">
        {/* Brand & Organization */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
            <span className="text-xl font-black text-black tracking-tighter">NN</span>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#090d1a] animate-ping" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-cyan-400 via-blue-200 to-white bg-clip-text text-transparent">
                NAGARNETRA
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
                SIH26124
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-slate-800/80 text-slate-300 border border-slate-700">
                BEL | The Mavericks
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide">
              AI-Powered Mobile Urban Intelligence Platform • DTC Bus Fleet Network
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'map'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>GIS Command Map</span>
          </button>

          <button
            onClick={() => setActiveTab('edge-cam')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'edge-cam'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Edge-AI Cam HUD</span>
          </button>

          <button
            onClick={() => setActiveTab('work-orders')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'work-orders'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PWD Work Orders</span>
          </button>

          <button
            onClick={() => setActiveTab('anpr')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'anpr'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Hit-and-Run ANPR</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'analytics'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Executive Impact</span>
          </button>
        </nav>

        {/* Live System Telemetry Status & Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenTestAI}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-600/30 transition-all cursor-pointer border border-purple-400/30"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Test Edge AI Model</span>
          </button>

          {/* Telemetry pill */}
          <div className="hidden lg:flex items-center gap-3 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className="text-slate-400 text-[11px]">{wsConnected ? '4G EDGE SYNC' : 'LOCAL CACHE'}</span>
            </div>
            <div className="text-slate-600">|</div>
            <div className="text-cyan-400 text-[11px] font-semibold">
              {liveBusCount} BUSES ACTIVE
            </div>
            <div className="text-slate-600">|</div>
            <div className="text-emerald-400 text-[11px] font-semibold">
              99.9% BW CUT
            </div>
            <div className="text-slate-600">|</div>
            <span className="text-slate-300 font-semibold">{timeStr}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
