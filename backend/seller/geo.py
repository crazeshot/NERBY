import math
from decimal import Decimal, InvalidOperation

ALLOWED_RADII_KM = (1, 3, 5, 10, 25)
EARTH_RADIUS_KM = 6371.0088


def parse_coordinate(value, min_val: float, max_val: float, field_name: str):
    """Parse and validate a latitude or longitude value."""
    if value is None or value == '':
        return None
    try:
        dec = Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError(f'{field_name} must be a valid decimal number.')

    if dec < Decimal(str(min_val)) or dec > Decimal(str(max_val)):
        raise ValueError(
            f'{field_name} must be between {min_val} and {max_val}.'
        )
    return dec.quantize(Decimal('0.000001'))


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate great-circle distance in kilometres between two points."""
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)

    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(EARTH_RADIUS_KM * c, 2)


def bounding_box(lat: float, lng: float, radius_km: float):
    """
    Compute a conservative lat/lng bounding box for SQL pre-filtering
    before exact Haversine distance checks.
    """
    lat_delta = radius_km / 111.045
    cos_lat = max(math.cos(math.radians(lat)), 0.01)
    lng_delta = radius_km / (111.321 * cos_lat)

    min_lat = max(-90.0, lat - lat_delta)
    max_lat = min(90.0, lat + lat_delta)
    min_lng = max(-180.0, lng - lng_delta)
    max_lng = min(180.0, lng + lng_delta)
    return (
        Decimal(f'{min_lat:.6f}'),
        Decimal(f'{max_lat:.6f}'),
        Decimal(f'{min_lng:.6f}'),
        Decimal(f'{max_lng:.6f}'),
    )


def approximate_coordinate(value):
    """
    Round a coordinate to 2 decimal places (~1.1 km precision) for public display
    so exact residential coordinates are not exposed publicly.
    """
    if value is None:
        return None
    return round(float(value), 2)


def build_public_location_label(obj) -> str:
    """Return non-sensitive neighbourhood label (locality/city) without street address."""
    parts = [p.strip() for p in (obj.locality, obj.city) if p and p.strip()]
    if parts:
        return ', '.join(parts)
    if obj.state and obj.state.strip():
        return obj.state.strip()
    return obj.location or ''
