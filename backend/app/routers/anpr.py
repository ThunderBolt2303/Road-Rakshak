from fastapi import APIRouter, Query
from typing import Optional
from app.services.simulation_engine import sim_engine

router = APIRouter(prefix="/api/anpr", tags=["ANPR"])

@router.get("/search")
def search_anpr(plate: Optional[str] = Query(None, description="License plate number to trace across fleet")):
    records = sim_engine.get_anpr_records(plate=plate)
    # Group sightings if specific plate searched
    return {
        "query": plate,
        "total_sightings": len(records),
        "sightings": records
    }

@router.post("/sightings")
def add_sighting(payload: dict):
    created = sim_engine.add_anpr_record(payload)
    return created
