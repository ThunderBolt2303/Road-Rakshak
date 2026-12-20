from fastapi import APIRouter
from app.services.simulation_engine import sim_engine

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("")
def get_analytics():
    data = sim_engine.get_analytics()
    # Add SIH specific benchmark metrics from BEL problem statement
    data["sih_benchmarks"] = {
        "india_pothole_deaths_baseline": 9348,
        "gdp_loss_road_crashes_pct": "3 - 5%",
        "annual_national_loss_bad_roads_cr": 30000,
        "preventive_vs_reactive_multiplier": "5x - 10x Cheaper",
        "iccc_compliance": "Smart Cities Mission MoHUA / MoRTH Standards"
    }
    return data
