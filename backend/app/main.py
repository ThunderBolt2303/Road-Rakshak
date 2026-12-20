import asyncio
import json
from contextlib import asynccontextmanager
from typing import Set

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.routers import defects, fleet, anpr, work_orders, analytics, edge
from app.services.simulation_engine import sim_engine

# Active WebSocket connections
active_connections: Set[WebSocket] = set()

async def telemetry_broadcaster():
    """Background worker broadcasting live fleet coordinates and IMU telemetry every 1.5s"""
    while True:
        try:
            await asyncio.sleep(1.5)
            sim_engine.tick()
            
            if active_connections:
                payload = {
                    "type": "FLEET_UPDATE",
                    "timestamp": sim_engine.buses[0]["last_ping"] if sim_engine.buses else "",
                    "buses": sim_engine.get_buses()
                }
                msg = json.dumps(payload)
                disconnected = set()
                for ws in active_connections:
                    try:
                        await ws.send_text(msg)
                    except Exception:
                        disconnected.add(ws)
                for ws in disconnected:
                    active_connections.discard(ws)
        except asyncio.CancelledError:
            break
        except Exception as e:
            print(f"Error in telemetry loop: {e}")
            await asyncio.sleep(2)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: launch telemetry broadcaster
    task = asyncio.create_task(telemetry_broadcaster())
    yield
    # Shutdown
    task.cancel()

app = FastAPI(
    title="NagarNetra - AI-Powered Mobile Urban Intelligence Platform",
    description="Smart India Hackathon 2026 (SIH26124) | Bharat Electronics Limited (BEL)",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend Vite development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(defects.router)
app.include_router(fleet.router)
app.include_router(anpr.router)
app.include_router(work_orders.router)
app.include_router(analytics.router)
app.include_router(edge.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "ONLINE",
        "system": "NagarNetra ICCC Cloud Platform",
        "organization": "Bharat Electronics Limited (BEL)",
        "team": "The Mavericks",
        "ps_id": "SIH26124",
        "theme": "Smart Automation"
    }

@app.websocket("/ws/telemetry")
async def websocket_telemetry(websocket: WebSocket):
    await websocket.accept()
    active_connections.add(websocket)
    # Send initial snapshot
    init_data = {
        "type": "INITIAL_STATE",
        "buses": sim_engine.get_buses(),
        "routes": sim_engine.routes
    }
    await websocket.send_text(json.dumps(init_data))
    try:
        while True:
            # Keep connection alive
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        active_connections.discard(websocket)
    except Exception:
        active_connections.discard(websocket)
