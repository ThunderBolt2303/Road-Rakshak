from datetime import datetime, timedelta
import random

# Coordinates along Delhi arterial corridors
DELHI_ROUTES = {
    "R-429": {
        "name": "Route 429 (Anand Vihar ISBT ⇄ Nehru Place)",
        "color": "#00f0ff",
        "waypoints": [
            [28.6502, 77.3150],  # Anand Vihar
            [28.6410, 77.2980],  # Preet Vihar
            [28.6295, 77.2720],  # Laxmi Nagar
            [28.6280, 77.2435],  # ITO Junction
            [28.6125, 77.2490],  # Pragati Maidan / Bhairon Marg
            [28.5910, 77.2460],  # Nizamuddin / Ashram Flyover
            [28.5675, 77.2430],  # Lajpat Nagar Ring Road
            [28.5520, 77.2505],  # Nehru Place Terminal
        ]
    },
    "R-534": {
        "name": "Route 534 (Mehrauli ⇄ Anand Vihar ISBT)",
        "color": "#ffb300",
        "waypoints": [
            [28.5244, 77.1855],  # Mehrauli Terminal
            [28.5410, 77.2060],  # Hauz Khas / IIT Gate
            [28.5680, 77.2085],  # AIIMS Flyover
            [28.5720, 77.2220],  # South Extension
            [28.5700, 77.2400],  # Moolchand
            [28.5900, 77.2550],  # Sarai Kale Khan
            [28.6180, 77.2800],  # Shakarpur
            [28.6502, 77.3150],  # Anand Vihar
        ]
    },
    "R-711": {
        "name": "Route 711 (Janakpuri ⇄ Sarai Kale Khan)",
        "color": "#00e676",
        "waypoints": [
            [28.6219, 77.0878],  # Janakpuri West
            [28.6180, 77.1200],  # Mayapuri Chowk
            [28.5921, 77.1610],  # Dhaula Kuan Interchange
            [28.5830, 77.1890],  # Chanakyapuri
            [28.5680, 77.2085],  # AIIMS Ring Road
            [28.5700, 77.2400],  # Moolchand Flyover
            [28.5880, 77.2540],  # Sarai Kale Khan
        ]
    },
    "R-620": {
        "name": "Route 620 (Shivaji Stadium ⇄ Vasant Kunj)",
        "color": "#a855f7",
        "waypoints": [
            [28.6289, 77.2140],  # Shivaji Stadium / CP
            [28.6120, 77.2070],  # India Gate / Rajpath
            [28.5850, 77.2000],  # Safdarjung Airport
            [28.5580, 77.1880],  # Green Park
            [28.5360, 77.1650],  # Munirka
            [28.5190, 77.1510],  # Vasant Kunj Fortis
        ]
    }
}

INITIAL_BUSES = [
    {
        "id": "BUS-DL-01",
        "registration_no": "DL 1PD 4421",
        "route_no": "R-429",
        "route_name": "Anand Vihar ⇄ Nehru Place",
        "current_lat": 28.6280,
        "current_lng": 28.6280,  # will be updated by interpolation
        "speed_kmh": 34.5,
        "heading_deg": 142.0,
        "edge_fps": 38.8,
        "edge_temp_c": 43.2,
        "status": "ACTIVE_SCANNING",
        "last_ping": datetime.now(),
        "imu_vibration_z": 0.98,
        "detections_today_count": 28,
        "bandwidth_saved_pct": 99.94
    },
    {
        "id": "BUS-DL-02",
        "registration_no": "DL 1PD 8933",
        "route_no": "R-534",
        "route_name": "Mehrauli ⇄ Anand Vihar",
        "current_lat": 28.5680,
        "current_lng": 77.2085,
        "speed_kmh": 26.8,
        "heading_deg": 85.0,
        "edge_fps": 39.1,
        "edge_temp_c": 41.8,
        "status": "ACTIVE_SCANNING",
        "last_ping": datetime.now(),
        "imu_vibration_z": 1.45,
        "detections_today_count": 42,
        "bandwidth_saved_pct": 99.96
    },
    {
        "id": "BUS-DL-03",
        "registration_no": "DL 1PD 3119",
        "route_no": "R-711",
        "route_name": "Janakpuri ⇄ Sarai Kale Khan",
        "current_lat": 28.5921,
        "current_lng": 77.1610,
        "speed_kmh": 41.2,
        "heading_deg": 110.0,
        "edge_fps": 37.9,
        "edge_temp_c": 44.0,
        "status": "ACTIVE_SCANNING",
        "last_ping": datetime.now(),
        "imu_vibration_z": 0.95,
        "detections_today_count": 19,
        "bandwidth_saved_pct": 99.92
    },
    {
        "id": "BUS-DL-04",
        "registration_no": "DL 1PD 6702",
        "route_no": "R-620",
        "route_name": "Shivaji Stadium ⇄ Vasant Kunj",
        "current_lat": 28.5580,
        "current_lng": 77.1880,
        "speed_kmh": 31.0,
        "heading_deg": 215.0,
        "edge_fps": 38.5,
        "edge_temp_c": 42.5,
        "status": "ACTIVE_SCANNING",
        "last_ping": datetime.now(),
        "imu_vibration_z": 1.02,
        "detections_today_count": 33,
        "bandwidth_saved_pct": 99.95
    }
]

# High quality SVG/data indicators for realistic road defect visuals
DEFECT_IMAGE_POTHOLE_1 = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><defs><linearGradient id='road' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23374151'/><stop offset='100%' stop-color='%231f2937'/></linearGradient><radialGradient id='hole' cx='50%' cy='50%' r='50%'><stop offset='0%' stop-color='%23050505'/><stop offset='60%' stop-color='%23111827'/><stop offset='100%' stop-color='%23374151'/></radialGradient></defs><rect width='640' height='360' fill='url(%23road)'/><path d='M0,180 L640,180' stroke='%234b5563' stroke-width='1'/><path d='M300,120 L340,120 M300,240 L340,240' stroke='%23fef08a' stroke-width='6' stroke-dasharray='30 20'/><ellipse cx='320' cy='230' rx='95' ry='48' fill='url(%23hole)' stroke='%230f172a' stroke-width='4'/><path d='M260,210 Q320,240 380,225 Q350,265 270,250 Z' fill='%23030712'/><rect x='210' y='170' width='220' height='120' fill='none' stroke='%23ef4444' stroke-width='2.5' stroke-dasharray='4 2'/><rect x='210' y='145' width='140' height='25' fill='%23ef4444'/><text x='215' y='162' font-family='monospace' font-size='12' font-weight='bold' fill='white'>POTHOLE: 94.6%</text><text x='215' y='310' font-family='sans-serif' font-size='12' fill='%23f87171'>Depth: 8.4cm | Area: 0.62m²</text></svg>"

DEFECT_IMAGE_REPAIRED_1 = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><defs><linearGradient id='road2' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='%23374151'/><stop offset='100%' stop-color='%231f2937'/></linearGradient></defs><rect width='640' height='360' fill='url(%23road2)'/><ellipse cx='320' cy='230' rx='98' ry='50' fill='%23111827' stroke='%2322c55e' stroke-width='3'/><rect x='210' y='170' width='220' height='120' fill='none' stroke='%2322c55e' stroke-width='2.5'/><rect x='210' y='145' width='175' height='25' fill='%2322c55e'/><text x='215' y='162' font-family='monospace' font-size='12' font-weight='bold' fill='white'>REPAIR VERIFIED 98.2%</text><text x='215' y='310' font-family='sans-serif' font-size='12' fill='%234ade80'>Bituminous Patch Smooth | ΔZ: 0.02g</text></svg>"

DEFECT_IMAGE_WATERLOGGING = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%231e293b'/><ellipse cx='310' cy='220' rx='140' ry='60' fill='%230284c7' fill-opacity='0.45' stroke='%2338bdf8' stroke-width='2'/><path d='M200,220 Q310,210 420,230' stroke='%23bae6fd' stroke-width='1.5' fill='none'/><rect x='160' y='150' width='300' height='140' fill='none' stroke='%2306b6d4' stroke-width='2'/><rect x='160' y='125' width='170' height='25' fill='%2306b6d4'/><text x='165' y='142' font-family='monospace' font-size='12' font-weight='bold' fill='white'>WATERLOGGING: 91.2%</text><text x='165' y='310' font-family='sans-serif' font-size='12' fill='%2338bdf8'>Est Depth: 14cm | Inundation: 4.8m²</text></svg>"

DEFECT_IMAGE_DIVIDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%231f2937'/><path d='M100,280 L220,160 L240,160 L120,280 Z' fill='%23fbbf24'/><path d='M220,160 L250,130 L270,130 L240,160 Z' fill='%23ef4444'/><rect x='80' y='120' width='210' height='170' fill='none' stroke='%23f59e0b' stroke-width='2'/><rect x='80' y='95' width='180' height='25' fill='%23f59e0b'/><text x='85' y='112' font-family='monospace' font-size='12' font-weight='bold' fill='black'>DAMAGED DIVIDER: 88.5%</text></svg>"

INITIAL_DEFECTS = [
    {
        "id": "DEF-DEL-001",
        "title": "Severe Pothole Cluster on Mathura Road",
        "category": "POTHOLE",
        "severity": "CRITICAL",
        "status": "DETECTED",
        "latitude": 28.5892,
        "longitude": 77.2485,
        "address": "Mathura Road near Nizamuddin Dargah Cut, South Ward 4",
        "ward": "Central / South Ward 4",
        "detected_by_bus": "BUS-DL-01",
        "detected_at": datetime.now() - timedelta(hours=3, minutes=12),
        "confidence": 0.946,
        "depth_cm": 8.4,
        "area_sqm": 0.62,
        "estimated_repair_cost_inr": 3400,
        "bounding_boxes": [
            {"x": 0.32, "y": 0.47, "width": 0.34, "height": 0.33, "label": "Severe Pothole", "confidence": 0.946}
        ],
        "image_url": DEFECT_IMAGE_POTHOLE_1,
        "repaired_image_url": DEFECT_IMAGE_REPAIRED_1,
        "passes_count": 6,
        "last_verified_at": datetime.now() - timedelta(minutes=18),
        "work_order_id": None
    },
    {
        "id": "DEF-DEL-002",
        "title": "High-Risk Waterlogging Underpass Inundation",
        "category": "WATERLOGGING",
        "severity": "HIGH",
        "status": "WORK_ORDER_ISSUED",
        "latitude": 28.6321,
        "longitude": 77.2205,
        "address": "Minto Road Railway Underpass, Ward 11",
        "ward": "New Delhi Ward 11",
        "detected_by_bus": "BUS-DL-04",
        "detected_at": datetime.now() - timedelta(hours=5, minutes=45),
        "confidence": 0.912,
        "depth_cm": 14.0,
        "area_sqm": 4.80,
        "estimated_repair_cost_inr": 8500,
        "bounding_boxes": [
            {"x": 0.25, "y": 0.41, "width": 0.46, "height": 0.38, "label": "Waterlogging Pond", "confidence": 0.912}
        ],
        "image_url": DEFECT_IMAGE_WATERLOGGING,
        "repaired_image_url": None,
        "passes_count": 9,
        "last_verified_at": datetime.now() - timedelta(minutes=40),
        "work_order_id": "WO-PWD-2026-081"
    },
    {
        "id": "DEF-DEL-003",
        "title": "Cracked Median Concrete Divider Hazard",
        "category": "DAMAGED_DIVIDER",
        "severity": "MEDIUM",
        "status": "DETECTED",
        "latitude": 28.5684,
        "longitude": 77.2110,
        "address": "Ring Road Opposite AIIMS Emergency Gate",
        "ward": "South Ward 8",
        "detected_by_bus": "BUS-DL-02",
        "detected_at": datetime.now() - timedelta(hours=8, minutes=10),
        "confidence": 0.885,
        "depth_cm": 0.0,
        "area_sqm": 1.20,
        "estimated_repair_cost_inr": 4200,
        "bounding_boxes": [
            {"x": 0.12, "y": 0.33, "width": 0.32, "height": 0.47, "label": "Damaged Divider", "confidence": 0.885}
        ],
        "image_url": DEFECT_IMAGE_DIVIDER,
        "repaired_image_url": None,
        "passes_count": 12,
        "last_verified_at": datetime.now() - timedelta(hours=1),
        "work_order_id": None
    },
    {
        "id": "DEF-DEL-004",
        "title": "Faded High-Risk School Zone Pedestrian Crossing",
        "category": "FADED_ZEBRA",
        "severity": "HIGH",
        "status": "UNDER_REPAIR",
        "latitude": 28.5365,
        "longitude": 77.1658,
        "address": "Munirka Nelson Mandela Marg near Kendriya Vidyalaya",
        "ward": "South West Ward 14",
        "detected_by_bus": "BUS-DL-04",
        "detected_at": datetime.now() - timedelta(days=1, hours=2),
        "confidence": 0.899,
        "depth_cm": 0.0,
        "area_sqm": 18.5,
        "estimated_repair_cost_inr": 6200,
        "bounding_boxes": [],
        "image_url": DEFECT_IMAGE_POTHOLE_1,
        "repaired_image_url": DEFECT_IMAGE_REPAIRED_1,
        "passes_count": 15,
        "last_verified_at": datetime.now() - timedelta(minutes=55),
        "work_order_id": "WO-PWD-2026-077"
    },
    {
        "id": "DEF-DEL-005",
        "title": "Deep Transverse Trench Defect",
        "category": "POTHOLE",
        "severity": "HIGH",
        "status": "VERIFIED_CLOSED",
        "latitude": 28.5670,
        "longitude": 77.2425,
        "address": "Lajpat Nagar Ring Road Under Central Flyover",
        "ward": "South Ward 6",
        "detected_by_bus": "BUS-DL-01",
        "detected_at": datetime.now() - timedelta(days=2, hours=4),
        "confidence": 0.952,
        "depth_cm": 9.2,
        "area_sqm": 0.85,
        "estimated_repair_cost_inr": 4800,
        "bounding_boxes": [],
        "image_url": DEFECT_IMAGE_POTHOLE_1,
        "repaired_image_url": DEFECT_IMAGE_REPAIRED_1,
        "passes_count": 22,
        "last_verified_at": datetime.now() - timedelta(minutes=15),
        "work_order_id": "WO-PWD-2026-064"
    },
    {
        "id": "DEF-DEL-006",
        "title": "Obstructed Speed Limit & Wayfinding Signboard",
        "category": "MISSING_SIGNBOARD",
        "severity": "LOW",
        "status": "DETECTED",
        "latitude": 28.6185,
        "longitude": 77.1215,
        "address": "Mayapuri Flyover descending ramp",
        "ward": "West Ward 3",
        "detected_by_bus": "BUS-DL-03",
        "detected_at": datetime.now() - timedelta(hours=6),
        "confidence": 0.871,
        "depth_cm": 0.0,
        "area_sqm": 0.5,
        "estimated_repair_cost_inr": 2100,
        "bounding_boxes": [],
        "image_url": DEFECT_IMAGE_DIVIDER,
        "repaired_image_url": None,
        "passes_count": 4,
        "last_verified_at": datetime.now() - timedelta(hours=2),
        "work_order_id": None
    }
]

INITIAL_ANPR_RECORDS = [
    {
        "id": "ANPR-001",
        "plate_number": "DL 01 AB 1234",
        "vehicle_type": "SUV (Mahindra Scorpio)",
        "vehicle_color": "Black",
        "confidence": 0.974,
        "detected_by_bus": "BUS-DL-01",
        "latitude": 28.6280,
        "longitude": 77.2435,
        "location_name": "ITO Junction Towards Delhi Gate",
        "timestamp": datetime.now() - timedelta(minutes=48),
        "image_crop_url": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='80' viewBox='0 0 240 80'><rect width='240' height='80' fill='%23ffffff' stroke='%23000000' stroke-width='4' rx='6'/><rect x='10' y='10' width='25' height='60' fill='%230038a8' rx='3'/><circle cx='22.5' cy='40' r='8' fill='%23ffffff'/><text x='50' y='52' font-family='Arial, sans-serif' font-size='28' font-weight='900' fill='%23111827' letter-spacing='2'>DL 01 AB 1234</text><text x='18' y='65' font-family='sans-serif' font-size='8' font-weight='bold' fill='white'>IND</text></svg>",
        "is_flagged": True,
        "alert_reason": "CRITICAL: Flagged in Hit-and-Run case FIR #2026/0411 at Barakhamba Police Station"
    },
    {
        "id": "ANPR-002",
        "plate_number": "DL 01 AB 1234",
        "vehicle_type": "SUV (Mahindra Scorpio)",
        "vehicle_color": "Black",
        "confidence": 0.962,
        "detected_by_bus": "BUS-DL-02",
        "latitude": 28.5910,
        "longitude": 77.2460,
        "location_name": "Nizamuddin Flyover Outbound",
        "timestamp": datetime.now() - timedelta(minutes=27),
        "image_crop_url": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='80' viewBox='0 0 240 80'><rect width='240' height='80' fill='%23ffffff' stroke='%23000000' stroke-width='4' rx='6'/><rect x='10' y='10' width='25' height='60' fill='%230038a8' rx='3'/><circle cx='22.5' cy='40' r='8' fill='%23ffffff'/><text x='50' y='52' font-family='Arial, sans-serif' font-size='28' font-weight='900' fill='%23111827' letter-spacing='2'>DL 01 AB 1234</text><text x='18' y='65' font-family='sans-serif' font-size='8' font-weight='bold' fill='white'>IND</text></svg>",
        "is_flagged": True,
        "alert_reason": "CRITICAL: Flagged in Hit-and-Run case FIR #2026/0411 at Barakhamba Police Station"
    },
    {
        "id": "ANPR-003",
        "plate_number": "DL 01 AB 1234",
        "vehicle_type": "SUV (Mahindra Scorpio)",
        "vehicle_color": "Black",
        "confidence": 0.988,
        "detected_by_bus": "BUS-DL-02",
        "latitude": 28.5675,
        "longitude": 77.2430,
        "location_name": "Lajpat Nagar Ring Road Southbound",
        "timestamp": datetime.now() - timedelta(minutes=11),
        "image_crop_url": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='80' viewBox='0 0 240 80'><rect width='240' height='80' fill='%23ffffff' stroke='%23000000' stroke-width='4' rx='6'/><rect x='10' y='10' width='25' height='60' fill='%230038a8' rx='3'/><circle cx='22.5' cy='40' r='8' fill='%23ffffff'/><text x='50' y='52' font-family='Arial, sans-serif' font-size='28' font-weight='900' fill='%23111827' letter-spacing='2'>DL 01 AB 1234</text><text x='18' y='65' font-family='sans-serif' font-size='8' font-weight='bold' fill='white'>IND</text></svg>",
        "is_flagged": True,
        "alert_reason": "CRITICAL: Flagged in Hit-and-Run case FIR #2026/0411 at Barakhamba Police Station"
    },
    {
        "id": "ANPR-004",
        "plate_number": "HR 26 DQ 8890",
        "vehicle_type": "Sedan (Honda City)",
        "vehicle_color": "Silver",
        "confidence": 0.951,
        "detected_by_bus": "BUS-DL-03",
        "latitude": 28.5921,
        "longitude": 77.1610,
        "location_name": "Dhaula Kuan Underpass",
        "timestamp": datetime.now() - timedelta(minutes=35),
        "image_crop_url": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='80' viewBox='0 0 240 80'><rect width='240' height='80' fill='%23ffffff' stroke='%23000000' stroke-width='4' rx='6'/><rect x='10' y='10' width='25' height='60' fill='%230038a8' rx='3'/><circle cx='22.5' cy='40' r='8' fill='%23ffffff'/><text x='50' y='52' font-family='Arial, sans-serif' font-size='28' font-weight='900' fill='%23111827' letter-spacing='2'>HR 26 DQ 8890</text><text x='18' y='65' font-family='sans-serif' font-size='8' font-weight='bold' fill='white'>IND</text></svg>",
        "is_flagged": False,
        "alert_reason": None
    },
    {
        "id": "ANPR-005",
        "plate_number": "UP 16 CZ 7741",
        "vehicle_type": "Commercial Van (Tata Ace)",
        "vehicle_color": "White",
        "confidence": 0.942,
        "detected_by_bus": "BUS-DL-01",
        "latitude": 28.6410,
        "longitude": 77.2980,
        "location_name": "Vikas Marg near Preet Vihar",
        "timestamp": datetime.now() - timedelta(minutes=52),
        "image_crop_url": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='80' viewBox='0 0 240 80'><rect width='240' height='80' fill='%23ffffff' stroke='%23000000' stroke-width='4' rx='6'/><rect x='10' y='10' width='25' height='60' fill='%230038a8' rx='3'/><circle cx='22.5' cy='40' r='8' fill='%23ffffff'/><text x='50' y='52' font-family='Arial, sans-serif' font-size='28' font-weight='900' fill='%23111827' letter-spacing='2'>UP 16 CZ 7741</text><text x='18' y='65' font-family='sans-serif' font-size='8' font-weight='bold' fill='white'>IND</text></svg>",
        "is_flagged": False,
        "alert_reason": None
    }
]

INITIAL_WORK_ORDERS = [
    {
        "id": "WO-PWD-2026-081",
        "work_order_no": "DEL/PWD/DIV-04/2026/081",
        "defect_id": "DEF-DEL-002",
        "issued_date": datetime.now() - timedelta(hours=4),
        "sla_deadline": datetime.now() + timedelta(hours=20),
        "department": "Public Works Department (PWD) Delhi - Flyover Division II",
        "assigned_contractor": "Larsen & Toubro Urban Infra Works",
        "contact_person": "Er. Rajesh K. Sharma (Executive Engineer)",
        "phone": "+91 98101 23456",
        "estimated_cost_inr": 8500,
        "status": "ISSUED",
        "priority": "HIGH",
        "repair_notes": "Deploy portable high-head de-watering submersible pumps and clear catch-pit stormwater conduits."
    },
    {
        "id": "WO-PWD-2026-077",
        "work_order_no": "DEL/PWD/DIV-09/2026/077",
        "defect_id": "DEF-DEL-004",
        "issued_date": datetime.now() - timedelta(days=1),
        "sla_deadline": datetime.now() + timedelta(hours=14),
        "department": "Delhi Traffic Police & PWD Road Safety Cell",
        "assigned_contractor": "Apex Thermoplastic Road Markings Ltd.",
        "contact_person": "Er. Priya Nair (Superintending Engineer)",
        "phone": "+91 98711 65432",
        "estimated_cost_inr": 6200,
        "status": "UNDER_REPAIR",
        "repair_notes": "Repaint dual thermoplastic retroreflective stripes with glass bead micro-sphere dispersion."
    },
    {
        "id": "WO-PWD-2026-064",
        "work_order_no": "DEL/PWD/DIV-02/2026/064",
        "defect_id": "DEF-DEL-005",
        "issued_date": datetime.now() - timedelta(days=2),
        "sla_deadline": datetime.now() - timedelta(hours=6),
        "department": "PWD South Zone Maintenance Unit",
        "assigned_contractor": "National Paving & Bitumen Corp.",
        "contact_person": "Er. Anup Roy",
        "phone": "+91 99100 87654",
        "estimated_cost_inr": 4800,
        "status": "VERIFIED_CLOSED",
        "priority": "HIGH",
        "repair_notes": "Excavation and dense bituminous macadam (DBM) inlay followed by 40mm mastic asphalt overlay. Pass auto-verified by Bus DL-01."
    }
]
