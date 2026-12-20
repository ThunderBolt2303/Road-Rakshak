import math
import random
import asyncio
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from copy import deepcopy

from app.data.seed_data import (
    DELHI_ROUTES, INITIAL_BUSES, INITIAL_DEFECTS, 
    INITIAL_ANPR_RECORDS, INITIAL_WORK_ORDERS,
    DEFECT_IMAGE_POTHOLE_1, DEFECT_IMAGE_REPAIRED_1
)
from app.services.spatial_clustering import haversine_distance_meters, find_matching_defect

class SimulationEngine:
    def __init__(self):
        self.routes = deepcopy(DELHI_ROUTES)
        self.buses = deepcopy(INITIAL_BUSES)
        self.defects = deepcopy(INITIAL_DEFECTS)
        self.anpr_records = deepcopy(INITIAL_ANPR_RECORDS)
        self.work_orders = deepcopy(INITIAL_WORK_ORDERS)
        
        # Route progress tracking per bus (0.0 to len(waypoints)-1)
        self.bus_progress: Dict[str, float] = {}
        for bus in self.buses:
            self.bus_progress[bus["id"]] = random.uniform(0, 3.0)

        # Set initial positions according to progress
        self._update_bus_positions()

    def _interpolate_coords(self, waypoints: List[List[float]], progress: float):
        n = len(waypoints)
        idx = int(progress) % (n - 1)
        fraction = progress - int(progress)
        
        p1 = waypoints[idx]
        p2 = waypoints[idx + 1]
        
        lat = p1[0] + (p2[0] - p1[0]) * fraction
        lng = p1[1] + (p2[1] - p1[1]) * fraction

        # Calculate heading
        d_lat = p2[0] - p1[0]
        d_lng = p2[1] - p1[1]
        angle = math.degrees(math.atan2(d_lng, d_lat))
        heading = (angle + 360) % 360

        return lat, lng, heading

    def _update_bus_positions(self):
        for bus in self.buses:
            route_id = bus.get("route_no")
            route_info = self.routes.get(route_id)
            if not route_info:
                continue
            
            waypoints = route_info["waypoints"]
            max_idx = len(waypoints) - 1
            
            curr_prog = self.bus_progress.get(bus["id"], 0.0)
            # Advance progress slightly based on bus speed
            speed = bus.get("speed_kmh", 30.0)
            step = (speed / 3600.0) * 0.15  # smooth step
            new_prog = curr_prog + step
            if new_prog >= max_idx:
                new_prog = 0.0  # loop back
            
            self.bus_progress[bus["id"]] = new_prog
            lat, lng, heading = self._interpolate_coords(waypoints, new_prog)
            
            bus["current_lat"] = round(lat, 5)
            bus["current_lng"] = round(lng, 5)
            bus["heading_deg"] = round(heading, 1)
            bus["last_ping"] = datetime.now().isoformat()

            # Dynamic speed variation
            bus["speed_kmh"] = round(max(15.0, min(55.0, speed + random.uniform(-1.5, 1.5))), 1)

            # IMU vibration logic: check if near any active pothole
            near_pothole = False
            for d in self.defects:
                if d.get("category") == "POTHOLE" and d.get("status") != "VERIFIED_CLOSED":
                    dist = haversine_distance_meters(lat, lng, d["latitude"], d["longitude"])
                    if dist < 40.0:
                        near_pothole = True
                        break
            
            if near_pothole:
                # Spike in z-axis accelerometer
                bus["imu_vibration_z"] = round(1.45 + random.uniform(0.1, 0.45), 2)
            else:
                # Normal baseline ~0.98g to 1.04g
                bus["imu_vibration_z"] = round(0.98 + random.uniform(-0.04, 0.05), 2)

    def tick(self):
        """Called every second or interval to advance fleet simulation"""
        self._update_bus_positions()

    # Data Accessors & Mutators
    def get_buses(self) -> List[Dict[str, Any]]:
        return self.buses

    def get_defects(self, status: str = None, category: str = None) -> List[Dict[str, Any]]:
        results = self.defects
        if status:
            results = [d for d in results if d.get("status") == status]
        if category:
            results = [d for d in results if d.get("category") == category]
        return results

    def get_defect_by_id(self, defect_id: str) -> Optional[Dict[str, Any]]:
        for d in self.defects:
            if d.get("id") == defect_id:
                return d
        return None

    def add_or_update_defect(self, defect_data: Dict[str, Any]) -> Dict[str, Any]:
        """Spatial deduplication pipeline"""
        existing = find_matching_defect(
            defect_data["latitude"],
            defect_data["longitude"],
            defect_data["category"],
            self.defects,
            threshold_meters=25.0
        )
        if existing:
            # Multi-pass verification increment
            existing["passes_count"] = existing.get("passes_count", 1) + 1
            existing["last_verified_at"] = datetime.now().isoformat()
            # Bayesian boost to confidence
            existing["confidence"] = min(0.995, round(existing["confidence"] + 0.012, 3))
            return {"action": "MERGED_MULTI_PASS", "defect": existing}
        else:
            new_id = f"DEF-DEL-{len(self.defects)+1:03d}"
            defect_data["id"] = new_id
            defect_data["detected_at"] = datetime.now().isoformat()
            defect_data["passes_count"] = 1
            self.defects.append(defect_data)
            return {"action": "NEW_DEFECT_CREATED", "defect": defect_data}

    def verify_repair(self, defect_id: str) -> Optional[Dict[str, Any]]:
        """Simulates repeat-pass bus camera AI verification"""
        defect = self.get_defect_by_id(defect_id)
        if not defect:
            return None
        
        defect["status"] = "VERIFIED_CLOSED"
        defect["repaired_image_url"] = DEFECT_IMAGE_REPAIRED_1
        defect["last_verified_at"] = datetime.now().isoformat()
        defect["passes_count"] = defect.get("passes_count", 1) + 1

        # Also update linked work order if exists
        wo_id = defect.get("work_order_id")
        if wo_id:
            for wo in self.work_orders:
                if wo.get("id") == wo_id:
                    wo["status"] = "VERIFIED_CLOSED"
                    wo["repair_notes"] = (wo.get("repair_notes") or "") + " [AUTO-VERIFIED CLOSED BY FLEET CAMERA]"

        return defect

    def get_anpr_records(self, plate: str = None) -> List[Dict[str, Any]]:
        if plate:
            clean_plate = plate.replace(" ", "").upper()
            return [
                r for r in self.anpr_records 
                if clean_plate in r.get("plate_number", "").replace(" ", "").upper()
            ]
        return self.anpr_records

    def add_anpr_record(self, record: Dict[str, Any]):
        record["id"] = f"ANPR-{len(self.anpr_records)+1:03d}"
        record["timestamp"] = datetime.now().isoformat()
        self.anpr_records.insert(0, record)
        return record

    def get_work_orders(self) -> List[Dict[str, Any]]:
        return self.work_orders

    def create_work_order(self, defect_id: str, contractor: str, cost: int) -> Dict[str, Any]:
        defect = self.get_defect_by_id(defect_id)
        if not defect:
            raise ValueError("Defect not found")
        
        wo_num = f"DEL/PWD/DIV-0{random.randint(1,9)}/2026/{random.randint(100,999)}"
        wo_id = f"WO-PWD-2026-{random.randint(100,999)}"
        
        new_wo = {
            "id": wo_id,
            "work_order_no": wo_num,
            "defect_id": defect_id,
            "issued_date": datetime.now().isoformat(),
            "sla_deadline": (datetime.now() + timedelta(hours=48)).isoformat(),
            "department": "Public Works Department (PWD) Delhi - Special Road Taskforce",
            "assigned_contractor": contractor or "L&T Urban Infra Works",
            "contact_person": "Er. Rajesh K. Sharma (EE)",
            "phone": "+91 98101 23456",
            "estimated_cost_inr": cost or defect.get("estimated_repair_cost_inr", 3500),
            "status": "ISSUED",
            "priority": "HIGH" if defect.get("severity") in ["HIGH", "CRITICAL"] else "NORMAL",
            "repair_notes": f"Immediate repair sanctioned for {defect.get('title')} at {defect.get('address')}."
        }
        
        self.work_orders.insert(0, new_wo)
        defect["status"] = "WORK_ORDER_ISSUED"
        defect["work_order_id"] = wo_id
        return new_wo

    def get_analytics(self) -> Dict[str, Any]:
        total_defects = len(self.defects)
        closed_defects = len([d for d in self.defects if d.get("status") == "VERIFIED_CLOSED"])
        active_defects = total_defects - closed_defects
        
        total_cost_saved = sum([d.get("estimated_repair_cost_inr", 3000) * 6 for d in self.defects]) # 6x preventive saving
        
        # Category breakdown
        cat_counts = {}
        for d in self.defects:
            c = d.get("category", "OTHER")
            cat_counts[c] = cat_counts.get(c, 0) + 1

        # Ward breakdown
        ward_counts = {}
        for d in self.defects:
            w = d.get("ward", "General")
            ward_counts[w] = ward_counts.get(w, 0) + 1

        return {
            "daily_km_scanned": 10450,
            "active_bus_count": len(self.buses),
            "bandwidth_reduction_pct": 99.94,
            "total_defects_detected": total_defects,
            "defects_repaired_verified": closed_defects,
            "defects_pending": active_defects,
            "preventive_gdp_saving_inr": total_cost_saved,
            "category_distribution": cat_counts,
            "ward_distribution": ward_counts,
            "average_verification_time_hours": 18.5,
            "co2_saved_kg": 4200.0
        }

# Global singleton
sim_engine = SimulationEngine()
