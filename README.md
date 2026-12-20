# Road Rakshak (NagarNetra)

Road Rakshak is a prototype urban road-monitoring dashboard built for **Smart India Hackathon 2026** (Problem Statement **SIH26124**, Bharat Electronics Limited, theme: Smart Automation) by **Team The Mavericks**.

The idea is simple: instead of installing thousands of new roadside CCTV cameras, mount low-cost edge cameras and IMU sensors on existing public buses (like DTC, BMTC, or BEST). As buses drive their regular routes, they scan the road for potholes, waterlogging, and damaged dividers, cross-check detections with Z-axis vibration spikes, and send lightweight geo-tagged alerts to a central command dashboard.

## What's in this prototype

This repository contains a working full-stack demo with a **FastAPI** backend and a **React + Vite + Leaflet** frontend.

### Features
- **Live GIS Map** — Plots Delhi bus routes, moving fleet markers (updated every 1.5s over WebSockets), and filterable road defects (potholes, waterlogging, damaged dividers, etc.).
- **Edge-Cam HUD** — Simulated windshield camera canvas with bounding box overlays, a live Z-axis IMU vibration graph, and a button to simulate a pothole bump spike.
- **Spatial Deduplication** — Uses Haversine distance matching (`25m` radius) in `backend/app/services/spatial_clustering.py` to merge repeat sightings of the same defect and increase its confidence score instead of duplicating tickets.
- **PWD Work Orders & PDF Export** — Lets operators turn any defect into a PWD work order and download a formatted PDF slip generated with ReportLab.
- **Repeat-Pass Verification** — Marks a repaired defect as verified closed after a follow-up bus pass and shows a before/after comparison view.
- **ANPR Search** — Lets you search mock license plate sightings (for example, `DL 01 AB 1234`) across bus corridors to inspect movement timelines.
- **Edge AI Test Bench** — Upload a road image or pick a sample image from the header modal to test the detection workflow.
- **Analytics Panel** — Shows fleet coverage, defect breakdowns by category and ward, and estimated preventive cost savings.

> **Note:** This repo is a hackathon prototype. Bus movement, IMU spikes, ANPR sightings, and the `/api/edge/analyze-image` inference response are currently **simulated in memory** using seed data in `backend/app/data/seed_data.py` (no SQLite database or trained `.pt`/TensorRT model weights are bundled here yet).

## Tech Stack

- **Backend:** Python, FastAPI, Uvicorn, WebSockets, Pydantic, ReportLab
- **Frontend:** React 18, Vite, Tailwind CSS, Leaflet, Lucide Icons

## Project Structure

```text
Road-Rakshak/
├── backend/
│   ├── app/
│   │   ├── data/seed_data.py             # Delhi routes, buses, defects, ANPR & work order seed data
│   │   ├── models/schemas.py             # Pydantic models
│   │   ├── routers/                      # REST endpoints (defects, fleet, anpr, work_orders, analytics, edge)
│   │   ├── services/
│   │   │   ├── pdf_generator.py          # ReportLab PWD work order PDF generator
│   │   │   ├── simulation_engine.py      # Fleet movement, IMU spikes, in-memory state
│   │   │   └── spatial_clustering.py     # Haversine distance matching (25m deduplication)
│   │   └── main.py                       # FastAPI app + /ws/telemetry WebSocket broadcaster
│   ├── requirements.txt
│   └── run_backend.py
├── frontend/
│   ├── src/
│   │   ├── components/                   # GIS map, Edge-Cam HUD, ANPR, Work Orders, Analytics, modals
│   │   ├── services/api.js               # API client helpers
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── start_project.bat                     # One-click Windows launcher (CMD)
└── start_project.ps1                     # One-click Windows launcher (PowerShell)
```

## Running Locally

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Option 1: One-Click Launcher (Windows)
Double-click `start_project.bat`, or run:
```powershell
.\start_project.ps1
```

### Option 2: Manual Setup

1. **Install and start the backend**
   ```bash
   cd backend
   pip install -r requirements.txt
   python run_backend.py
   ```
   - API base URL: `http://localhost:8000`
   - Swagger docs: `http://localhost:8000/docs`
   - Health check: `http://localhost:8000/api/health`
   - Telemetry WebSocket: `ws://localhost:8000/ws/telemetry`

2. **Install and start the frontend** (in a second terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   - Dashboard: `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service status and project metadata |
| `GET` | `/api/fleet` | Current bus positions, speed, heading, and IMU reading |
| `GET` | `/api/fleet/routes` | Corridor waypoints for the map |
| `GET` | `/api/defects` | List defects (optional `status` and `category` filters) |
| `GET` | `/api/defects/{defect_id}` | Fetch a single defect |
| `POST` | `/api/defects` | Report a defect (runs 25m spatial deduplication) |
| `POST` | `/api/defects/{defect_id}/repeat-pass-verify` | Mark a defect as verified closed after repair |
| `GET` | `/api/work-orders` | List generated PWD work orders |
| `POST` | `/api/work-orders/create` | Create a work order for a defect |
| `GET` | `/api/work-orders/{work_order_id}/pdf` | Download the PWD work order PDF |
| `GET` | `/api/anpr/search?plate=...` | Search ANPR sightings by license plate |
| `POST` | `/api/anpr/sightings` | Add a new ANPR sighting |
| `GET` | `/api/analytics` | Summary counts, breakdowns, and cost estimates |
| `GET` | `/api/edge/status` | Target edge hardware status metadata |
| `POST` | `/api/edge/analyze-image` | Upload an image to run simulated defect detection |
| `WS` | `/ws/telemetry` | Streams initial fleet state and updates every 1.5s |

## Planned Hardware Pipeline (Production Target)

The prototype simulates the cloud dashboard side of the following edge pipeline:
- **Edge Compute:** NVIDIA Jetson Orin Nano (8GB) running quantized INT8 models
- **Road Damage Detection:** YOLOv11n trained on RDD2022
- **Tracking & ANPR:** ByteTrack + PaddleOCR / LPRNet
- **Validation:** Vision detections paired with 3-axis accelerometer Z-axis shock readings
- **Transport:** Store-and-forward GeoJSON metadata instead of continuous raw video uploads

## Team

- **Team The Mavericks** — Smart India Hackathon 2026
- **Problem Statement:** SIH26124 (Bharat Electronics Limited)
