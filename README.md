# 👁️ NAGARNETRA (SIH26124)
### AI-Powered Mobile Urban Intelligence Platform Using Public Transport Fleet
**Smart India Hackathon 2026** | **Theme**: Smart Automation | **Organization**: Bharat Electronics Limited (BEL)  
**Team**: The Mavericks

---

## 🎯 Executive Summary
**NagarNetra** transforms standard public municipal buses (e.g. DTC / BMTC / BEST) into a live, distributed edge-AI road-health and traffic sensor network. 

- **10,000+ road-km scanned daily** with just 50 buses without installing a single new static CCTV pole or sensor.
- **99.9% bandwidth reduction** via on-device Jetson Orin Nano TensorRT INT8 inference (transmits lightweight GeoJSON metadata instead of video feeds).
- **Dual-Validation Logic**: Computer vision detections (YOLOv11n) are fused with 3-axis accelerometer IMU vibration spikes ($z$-axis shock) to eliminate false positives.
- **Closed-Loop PWD Repair Loop**: Automatically generates official Public Works Department (PWD) work orders with SLA countdowns and performs autonomous **Repeat-Pass Verification** when the bus re-scans the repair location.
- **Hit-and-Run ANPR Surveillance**: PaddleOCR and ByteTrack multi-bus tracking locates suspect vehicle plates across municipal corridors in minutes.

---

## 🚀 Quick Start (Demo Setup)

### 1-Click Launch (Windows):
Double-click `start_project.bat` or run:
```powershell
.\start_project.ps1
```

### Manual Launch:

#### 1. Backend (FastAPI + WebSockets + ReportLab):
```bash
cd backend
python run_backend.py
```
- **API Documentation (Swagger UI)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Live Telemetry WebSocket**: `ws://localhost:8000/ws/telemetry`
- **Health Check**: [http://localhost:8000/api/health](http://localhost:8000/api/health)

#### 2. Frontend (React + Vite + Leaflet GIS):
```bash
cd frontend
npm run dev
```
- **ICCC Command Center**: [http://localhost:5173](http://localhost:5173)

---

## 🏗️ System Architecture

```
                                [ Public Bus Fleet (DTC / BMTC) ]
                                                │
                          ┌─────────────────────┴─────────────────────┐
                          ▼                                           ▼
            [ Windshield Road Camera ]                   [ 3-Axis IMU Accelerometer ]
                          │                                           │
                          ▼                                           ▼
            [ Jetson Orin Nano (INT8) ]                  [ Z-Axis Bump Spike Detector ]
            - YOLOv11n Road Damage (RDD2022)             (Dual-Verification Validation)
            - ByteTrack Multi-Object Vehicle Tracking                 │
            - PaddleOCR License Plate Recognition                     │
                          │                                           │
                          └─────────────────────┬─────────────────────┘
                                                ▼
                                   [ Store-and-Forward Engine ]
                                  (99.94% Bandwidth Reduction)
                                                │ (4G/5G GeoJSON Telemetry)
                                                ▼
                                   [ NagarNetra Cloud Gateway ]
                                  (FastAPI + WebSockets + SQLite)
                                                │
                                                ▼
                                  [ Spatial Ingestion & Fusion ]
                                 (DBSCAN / Haversine Deduplication)
                                                │
         ┌───────────────────────┼────────────────────────┼───────────────────────┐
         ▼                       ▼                        ▼                       ▼
  [ GIS Command Map ]   [ Edge-Cam HUD ]       [ PWD Work Orders ]       [ ANPR Hit-and-Run ]
  (Live Fleet & Defect  (Real-Time YOLO Bounding (Auto-sanctioned SLA     (Suspect Plate Timeline
   Clusters on Dark Map) Boxes & IMU Waveforms)   PDFs with Repeat-Pass)  & Trajectory Corridor)
```

---

## 🌟 Key Presentation Modules & How to Demo

1. **GIS Command Map**:
   - Live animated DTC buses navigating Delhi arterial corridors (Ring Road, Mathura Road, Vikas Marg, Hauz Khas).
   - Filterable defects (Potholes, Waterlogging, Median Dividers, Pedestrian Zebra Crossings).
   - Click any defect pin to inspect bounding box and AI confidence.

2. **Live Edge-AI Cam HUD & IMU Oscillogram**:
   - Windshield camera view with real-time YOLO bounding box overlays.
   - Live 100Hz IMU vibration oscillogram.
   - Click **"Simulate Pothole Spike"** to demonstrate shock detection ($1.82g$) triggering an immediate geo-tagged defect alert!

3. **Closed-Loop PWD Work Orders & Repeat-Pass Verification**:
   - Click **"Generate PWD Work Order"** on any defect to create an official municipal repair order.
   - Click **"Generate Official PDF"** to download a government-grade PWD work order slip with CPWD Schedule of Rates and QR code.
   - Open **"Repeat-Pass Quality Audit"** to slide through an interactive Before / After comparison where the bus camera auto-verifies that the contractor asphalted the hole.

4. **Hit-and-Run ANPR Surveillance**:
   - Search suspect vehicle `DL 01 AB 1234` to see its multi-bus sighting timeline across ITO Junction, Nizamuddin Flyover, and Lajpat Nagar.
   - Inspect high-resolution camera crop evidence and escape trajectory.

5. **Test Edge AI Model (Judges Test Bench)**:
   - Click the purple **"Test Edge AI Model"** button in the header.
   - Upload any road photo or pick sample photos to run real-time YOLOv11 inference with bounding boxes, depth estimation, and latency benchmarks.

---

## 👥 The Mavericks (Team & Credits)
- **Bharat Electronics Limited (BEL)** Problem Statement ID: **SIH26124**
- Designed for **Smart India Hackathon 2026**
