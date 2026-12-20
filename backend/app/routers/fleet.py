from fastapi import APIRouter
from app.services.simulation_engine import sim_engine

router = APIRouter(prefix="/api/fleet", tags=["Fleet"])

@router.get("")
def get_fleet():
    return sim_engine.get_buses()

@router.get("/routes")
def get_routes():
    return sim_engine.routes
