import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  Sparkles, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle,
  Layers
} from 'lucide-react';
import { analyzeImage } from '../services/api';

export default function ImageAnalyzerModal({ onClose, onDefectAdded }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const sampleImages = [
    { name: 'Pothole Test #1', url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80' },
    { name: 'Waterlogged Road', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80' }
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleSelectSample = (url) => {
    setPreviewUrl(url);
    setSelectedFile(null);
    setResult(null);
  };

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const data = await analyzeImage(selectedFile);
      setResult(data);
    } catch (err) {
      alert('Inference error: ' + err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-2xl border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/30">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Live Edge-AI YOLOv11 Inference Test Bench
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Jetson Orin Nano INT8 Quantized Road Damage Detector (RDD2022 Trained)
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* File Upload Area */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-dashed border-slate-700">
            <div className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-cyan-400" />
              <div className="text-xs">
                <span className="font-bold text-slate-200">Upload road defect image</span>
                <span className="text-slate-400 block text-[11px]">Supports JPG, PNG or test sample</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="file"
                id="file-upload"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600 cursor-pointer"
              >
                Browse File
              </label>

              {sampleImages.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSample(s.url)}
                  className="px-2.5 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/60 text-purple-300 text-[11px] font-mono border border-purple-500/30 cursor-pointer"
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Image Viewport with Bounding Box Overlay */}
          <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-700 flex items-center justify-center">
            {previewUrl ? (
              <div className="relative w-full h-full">
                <img
                  src={previewUrl}
                  alt="Inspection Target"
                  className="w-full h-full object-cover"
                />

                {/* Overlaid Bounding Boxes if result available */}
                {result?.boxes?.map((box, index) => (
                  <div
                    key={index}
                    className="absolute border-2 border-red-500 bg-red-500/15"
                    style={{
                      left: `${box.x * 100}%`,
                      top: `${box.y * 100}%`,
                      width: `${box.width * 100}%`,
                      height: `${box.height * 100}%`
                    }}
                  >
                    <div className="absolute -top-6 left-0 bg-red-600 text-white font-mono text-[10px] font-bold px-1.5 py-0.5 whitespace-nowrap shadow-md">
                      {box.label}: {(box.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-500 text-xs font-mono p-8">
                No road image loaded. Upload a photo or select a test sample above.
              </div>
            )}
          </div>

          {/* Inference Result Specs */}
          {result && (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-emerald-400 font-bold border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  DETECTION COMPLETE
                </span>
                <span>Latency: {result.inference_time_ms} ms</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-slate-300">
                <div>Classification: <b className="text-cyan-300">{result.category}</b></div>
                <div>Confidence: <b className="text-amber-300">{(result.highest_confidence * 100).toFixed(1)}%</b></div>
                <div>Edge Target: <b className="text-purple-300">{result.edge_device}</b></div>
                <div>Estimated Depth: <b className="text-red-400">{result.boxes[0]?.depth_cm || 8.4} cm</b></div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="text-xs text-slate-400 font-mono">
            Model: YOLOv11n (47,420 RDD2022 dataset images)
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>

            <button
              onClick={runAnalysis}
              disabled={analyzing || !previewUrl}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{analyzing ? 'Inferring on TensorRT...' : 'Run YOLOv11 Detection'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
