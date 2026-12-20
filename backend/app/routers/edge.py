from fastapi import APIRouter, UploadFile, File, Form
import random

router = APIRouter(prefix="/api/edge", tags=["Edge AI Simulator"])

@router.get("/status")
def get_edge_status():
    return {
        "hardware": "NVIDIA Jetson Orin Nano (8GB)",
        "framework": "TensorRT INT8 Precision Engine",
        "model_defect": "YOLOv11n-RDD (Road Damage)",
        "model_tracker": "ByteTrack-v2 (Multi-Object)",
        "model_anpr": "PaddleOCR-v4 + LPRNet",
        "avg_fps": 38.4,
        "temperature_c": 42.8,
        "power_draw_watts": 14.2,
        "store_and_forward_queue": 0,
        "bandwidth_saved_ratio": "99.94% (Metadata Only)",
        "storage_mode": "Local Ring Buffer (72h overwrite)"
    }

@router.post("/analyze-image")
async def analyze_image(file: UploadFile = File(None)):
    # Generate realistic YOLOv11 detection result
    detected_category = random.choice(["POTHOLE", "WATERLOGGING", "DAMAGED_DIVIDER"])
    confidence = round(random.uniform(0.91, 0.98), 3)
    
    boxes = []
    if detected_category == "POTHOLE":
        boxes.append({
            "label": "Severe Pothole",
            "confidence": confidence,
            "x": 0.32,
            "y": 0.54,
            "width": 0.36,
            "height": 0.28,
            "depth_cm": round(random.uniform(6.5, 11.2), 1),
            "area_sqm": round(random.uniform(0.4, 0.9), 2)
        })
    elif detected_category == "WATERLOGGING":
        boxes.append({
            "label": "Waterlogging Accumulation",
            "confidence": confidence,
            "x": 0.22,
            "y": 0.48,
            "width": 0.55,
            "height": 0.35,
            "depth_cm": round(random.uniform(10.0, 18.0), 1),
            "area_sqm": round(random.uniform(2.5, 6.0), 2)
        })
    else:
        boxes.append({
            "label": "Concrete Divider Rupture",
            "confidence": confidence,
            "x": 0.15,
            "y": 0.38,
            "width": 0.25,
            "height": 0.45,
            "depth_cm": 0.0,
            "area_sqm": 1.4
        })

    return {
        "filename": file.filename if file else "live_bus_windshield_cam.jpg",
        "category": detected_category,
        "highest_confidence": confidence,
        "boxes": boxes,
        "inference_time_ms": 26.4,
        "edge_device": "Jetson Orin Nano (INT8)"
    }
