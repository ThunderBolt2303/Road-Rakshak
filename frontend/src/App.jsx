import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import GisMap from './components/GisMap';
import EdgeCamViewer from './components/EdgeCamViewer';
import DefectDrawer from './components/DefectDrawer';
import WorkOrderModal from './components/WorkOrderModal';
import RepeatPassVerify from './components/RepeatPassVerify';
import AnprSurveillance from './components/AnprSurveillance';
import AnalyticsPanel from './components/AnalyticsPanel';
import WorkOrdersList from './components/WorkOrdersList';
import ImageAnalyzerModal from './components/ImageAnalyzerModal';
import { fetchDefects, fetchFleet, fetchRoutes } from './services/api';
import { AlertTriangle, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('map');
  const [buses, setBuses] = useState([]);
  const [defects, setDefects] = useState([]);
  const [routes, setRoutes] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);

  // Selected items & modals
  const [selectedDefect, setSelectedDefect] = useState(null);
  const [selectedBus, setSelectedBus] = useState(null);
  const [workOrderModalDefect, setWorkOrderModalDefect] = useState(null);
  const [repeatPassModalDefect, setRepeatPassModalDefect] = useState(null);
  const [testAiModalOpen, setTestAiModalOpen] = useState(false);
  const [toastAlert, setToastAlert] = useState(null);

  const wsRef = useRef(null);

  // Initial Data Fetch
  const reloadData = async () => {
    try {
      const [fleetData, defectsData, routesData] = await Promise.all([
        fetchFleet(),
        fetchDefects(),
        fetchRoutes()
      ]);
      setBuses(fleetData);
      setDefects(defectsData);
      setRoutes(routesData);
      if (fleetData.length > 0 && !selectedBus) {
        setSelectedBus(fleetData[0]);
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  // Real-time WebSocket connection
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws/telemetry`;

    const connectWs = () => {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'FLEET_UPDATE') {
            setBuses(data.buses);
            // Check for high IMU vibration to show toast
            const spikeBus = data.buses.find(b => b.imu_vibration_z > 1.4);
            if (spikeBus && Math.random() < 0.2) {
              setToastAlert({
                title: `Telemetry Shock Peak: ${spikeBus.imu_vibration_z}g`,
                bus: spikeBus.id,
                route: spikeBus.route_name
              });
            }
          } else if (data.type === 'INITIAL_STATE') {
            setBuses(data.buses);
            setRoutes(data.routes);
          }
        } catch (e) {
          console.error('WS parse error:', e);
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        setTimeout(connectWs, 3000);
      };

      ws.onerror = () => {
        setWsConnected(false);
      };
    };

    connectWs();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Handlers
  const handleSelectDefect = (defect) => {
    setSelectedDefect(defect);
  };

  const handleDefectVerified = (updatedDefect) => {
    setDefects(prev => prev.map(d => d.id === updatedDefect.id ? updatedDefect : d));
    if (selectedDefect && selectedDefect.id === updatedDefect.id) {
      setSelectedDefect(updatedDefect);
    }
    setRepeatPassModalDefect(null);
  };

  const handleWorkOrderCreated = (wo) => {
    reloadData();
  };

  const handleReportNewDefect = (newDefectData) => {
    // Optimistic local add
    const dummyId = `DEF-DEL-${defects.length + 10}`;
    const fullDefect = {
      ...newDefectData,
      id: dummyId,
      status: 'DETECTED',
      detected_at: new Date().toISOString(),
      image_url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%231f2937'/><ellipse cx='320' cy='230' rx='95' ry='48' fill='%23050505' stroke='%23ef4444' stroke-width='4'/><text x='215' y='162' font-family='monospace' font-size='14' font-weight='bold' fill='%23ef4444'>NEW DEFECT ENCOUNTERED</text></svg>",
      repaired_image_url: null,
      passes_count: 1
    };
    setDefects(prev => [fullDefect, ...prev]);
    setToastAlert({
      title: 'New Defect Geo-Tagged from Bus Camera!',
      bus: newDefectData.detected_by_bus,
      route: newDefectData.title
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070b14] text-slate-100 selection:bg-cyan-500 selection:text-black">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        liveBusCount={buses.length}
        wsConnected={wsConnected}
        onOpenTestAI={() => setTestAiModalOpen(true)}
      />

      {/* Main Tab Content */}
      <main className="flex-1 relative overflow-x-hidden">
        {activeTab === 'map' && (
          <GisMap
            buses={buses}
            defects={defects}
            routes={routes}
            onSelectDefect={handleSelectDefect}
            onSelectBus={(bus) => {
              setSelectedBus(bus);
              setActiveTab('edge-cam');
            }}
          />
        )}

        {activeTab === 'edge-cam' && (
          <EdgeCamViewer
            selectedBus={selectedBus}
            buses={buses}
            onReportNewDefect={handleReportNewDefect}
          />
        )}

        {activeTab === 'work-orders' && (
          <WorkOrdersList
            defects={defects}
            onSelectDefect={(def) => {
              setSelectedDefect(def);
              setWorkOrderModalDefect(def);
            }}
            onOpenNewWorkOrder={() => {
              if (defects.length > 0) setWorkOrderModalDefect(defects[0]);
            }}
          />
        )}

        {activeTab === 'anpr' && (
          <AnprSurveillance />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsPanel />
        )}
      </main>

      {/* Slide-out Defect Drawer */}
      {selectedDefect && (
        <DefectDrawer
          defect={selectedDefect}
          onClose={() => setSelectedDefect(null)}
          onOpenWorkOrder={(def) => setWorkOrderModalDefect(def)}
          onOpenRepeatPass={(def) => setRepeatPassModalDefect(def)}
        />
      )}

      {/* Work Order PDF Modal */}
      {workOrderModalDefect && (
        <WorkOrderModal
          defect={workOrderModalDefect}
          onClose={() => setWorkOrderModalDefect(null)}
          onWorkOrderCreated={handleWorkOrderCreated}
        />
      )}

      {/* Repeat Pass Verification Modal */}
      {repeatPassModalDefect && (
        <RepeatPassVerify
          defect={repeatPassModalDefect}
          onClose={() => setRepeatPassModalDefect(null)}
          onVerified={handleDefectVerified}
        />
      )}

      {/* Test AI Image Analyzer Modal */}
      {testAiModalOpen && (
        <ImageAnalyzerModal
          onClose={() => setTestAiModalOpen(false)}
          onDefectAdded={handleReportNewDefect}
        />
      )}

      {/* Floating Alert Toast */}
      {toastAlert && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900/95 border border-cyan-500/50 p-3.5 rounded-xl shadow-2xl flex items-start gap-3 max-w-sm backdrop-blur-md animate-bounce">
          <AlertTriangle className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <div className="font-bold text-white">{toastAlert.title}</div>
            <div className="text-slate-400 font-mono text-[11px] mt-0.5">
              {toastAlert.bus} • {toastAlert.route}
            </div>
          </div>
          <button
            onClick={() => setToastAlert(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
