from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel
from typing import Optional
from app.services.simulation_engine import sim_engine
from app.services.pdf_generator import generate_pwd_work_order_pdf

router = APIRouter(prefix="/api/work-orders", tags=["Work Orders"])

class CreateWorkOrderPayload(BaseModel):
    defect_id: str
    contractor: Optional[str] = "L&T Urban Infra Works"
    cost: Optional[int] = 3500

@router.get("")
def list_work_orders():
    return sim_engine.get_work_orders()

@router.post("/create")
def create_work_order(payload: CreateWorkOrderPayload):
    try:
        wo = sim_engine.create_work_order(
            defect_id=payload.defect_id,
            contractor=payload.contractor,
            cost=payload.cost
        )
        return wo
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{work_order_id}/pdf")
def download_work_order_pdf(work_order_id: str):
    wos = sim_engine.get_work_orders()
    target_wo = next((w for w in wos if w["id"] == work_order_id), None)
    if not target_wo:
        raise HTTPException(status_code=404, detail="Work Order not found")
    
    defect = sim_engine.get_defect_by_id(target_wo["defect_id"]) or {}
    pdf_bytes = generate_pwd_work_order_pdf(target_wo, defect)
    
    filename = f"PWD_Work_Order_{work_order_id}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )
