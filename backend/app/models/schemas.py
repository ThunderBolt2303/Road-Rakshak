from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class DefectSeverity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class DefectCategory(str, Enum):
    POTHOLE = "POTHOLE"
    WATERLOGGING = "WATERLOGGING"
    DAMAGED_DIVIDER = "DAMAGED_DIVIDER"
    MISSING_SIGNBOARD = "MISSING_SIGNBOARD"
    FADED_ZEBRA = "FADED_ZEBRA"

class DefectStatus(str, Enum):
    DETECTED = "DETECTED"
    WORK_ORDER_ISSUED = "WORK_ORDER_ISSUED"
    UNDER_REPAIR = "UNDER_REPAIR"
    VERIFIED_CLOSED = "VERIFIED_CLOSED"

class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float
    label: str
    confidence: float

class Defect(BaseModel):
    id: str
    title: str
    category: DefectCategory
    severity: DefectSeverity
    status: DefectStatus
    latitude: float
    longitude: float
    address: str
    ward: str
    detected_by_bus: str
    detected_at: datetime
    confidence: float
    depth_cm: float = 0.0
    area_sqm: float = 0.0
    estimated_repair_cost_inr: int = 1500
    bounding_boxes: List[BoundingBox] = []
    image_url: str
    repaired_image_url: Optional[str] = None
    passes_count: int = 1
    last_verified_at: Optional[datetime] = None
    work_order_id: Optional[str] = None

class BusStatus(str, Enum):
    ACTIVE_SCANNING = "ACTIVE_SCANNING"
    DEPOT = "DEPOT"
    OFFLINE = "OFFLINE"

class Bus(BaseModel):
    id: str
    registration_no: str
    route_no: str
    route_name: str
    current_lat: float
    current_lng: float
    speed_kmh: float
    heading_deg: float
    edge_fps: float = 38.4
    edge_temp_c: float = 42.1
    status: BusStatus = BusStatus.ACTIVE_SCANNING
    last_ping: datetime
    imu_vibration_z: float = 0.98
    detections_today_count: int = 0
    bandwidth_saved_pct: float = 99.9

class ANPRRecord(BaseModel):
    id: str
    plate_number: str
    vehicle_type: str
    vehicle_color: str
    confidence: float
    detected_by_bus: str
    latitude: float
    longitude: float
    location_name: str
    timestamp: datetime
    image_crop_url: str
    is_flagged: bool = False
    alert_reason: Optional[str] = None

class WorkOrder(BaseModel):
    id: str
    work_order_no: str
    defect_id: str
    issued_date: datetime
    sla_deadline: datetime
    department: str
    assigned_contractor: str
    contact_person: str
    phone: str
    estimated_cost_inr: int
    status: str = "ISSUED"
    priority: str = "HIGH"
    repair_notes: Optional[str] = None
