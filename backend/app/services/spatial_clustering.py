import math
from typing import List, Dict, Any, Optional

def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points 
    on the earth (specified in decimal degrees) in meters.
    """
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2

    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

def find_matching_defect(new_lat: float, new_lng: float, category: str, existing_defects: List[Dict[str, Any]], threshold_meters: float = 25.0) -> Optional[Dict[str, Any]]:
    """
    Checks if a newly detected defect is within threshold_meters of an existing defect of the same type.
    Enables Multi-Pass Aggregation & Spatial Deduplication as presented in NagarNetra.
    """
    for defect in existing_defects:
        if defect.get("category") == category:
            dist = haversine_distance_meters(new_lat, new_lng, defect["latitude"], defect["longitude"])
            if dist <= threshold_meters:
                return defect
    return None
