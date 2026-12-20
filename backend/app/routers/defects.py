from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from app.services.simulation_engine import sim_engine

router = APIRouter(prefix="/api/defects", tags=["Defects"])

@router.get("")
def list_defects(
    status: Optional[str] = Query(None, description="Filter by status (DETECTED, WORK_ORDER_ISSUED, UNDER_REPAIR, VERIFIED_CLOSED)"),
    category: Optional[str] = Query(None, description="Filter by category (POTHOLE, WATERLOGGING, DAMAGED_DIVIDER, etc.)")
):
    return sim_engine.get_defects(status=status, category=category)

@router.get("/{defect_id}")
def get_defect(defect_id: str):
    defect = sim_engine.get_defect_by_id(defect_id)
    if not defect:
        raise HTTPException(status_code=404, detail="Defect not found")
    return defect

@router.post("")
def report_defect(payload: dict):
    result = sim_engine.add_or_update_defect(payload)
    return result

@router.post("/{defect_id}/repeat-pass-verify")
def repeat_pass_verify(defect_id: str):
    updated = sim_engine.verify_repair(defect_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Defect not found")
    return {
        "success": True,
        "message": "Repeat-pass AI verification completed. Road surface verified smooth.",
        "defect": updated
    }
