"""Match riders with drivers who already pass close to them.

The driver's route is treated as a straight line. A ride fits when the pickup and the drop-off
are both near that line, in the right order, and the car gets there around the wanted time.
"""
from dataclasses import dataclass
from datetime import datetime, timedelta
from math import cos, hypot, radians

MAX_DETOUR_KM = 3.0
MAX_WAIT = timedelta(minutes=90)
ROAD_FACTOR = 1.35  # roads are longer than straight lines
CITY_SPEED_KMH = 24


@dataclass
class Match:
    ride: object
    pickup_at: datetime
    dropoff_at: datetime
    detour_km: float
    score: int


def to_km(origin, place) -> tuple[float, float]:
    """Position of a place in km east and north of the origin. Accurate enough within one city."""
    return ((place.lng - origin.lng) * 111.32 * cos(radians(origin.lat)), (place.lat - origin.lat) * 110.57)


def project(ride, place) -> tuple[float, float]:
    """(how far along the route from 0 to 1, distance from the route in km)"""
    end_x, end_y = to_km(ride.origin, ride.destination)
    x, y = to_km(ride.origin, place)
    along = max(0.0, min(1.0, (x * end_x + y * end_y) / (end_x ** 2 + end_y ** 2)))
    return along, hypot(x - along * end_x, y - along * end_y)


def duration(ride) -> timedelta:
    return timedelta(hours=hypot(*to_km(ride.origin, ride.destination)) * ROAD_FACTOR / CITY_SPEED_KMH)


def match(ride, pickup, dropoff, wanted_at: datetime) -> Match | None:
    if (ride.origin.lat, ride.origin.lng) == (ride.destination.lat, ride.destination.lng):
        return None
    start, start_off = project(ride, pickup)
    end, end_off = project(ride, dropoff)
    pickup_at = ride.departs_at + duration(ride) * start
    wait = abs(pickup_at - wanted_at)
    if start >= end or max(start_off, end_off) > MAX_DETOUR_KM or wait > MAX_WAIT:
        return None

    detour = start_off + end_off
    score = 100 - 35 * detour / (2 * MAX_DETOUR_KM) - 45 * (wait / MAX_WAIT)
    return Match(ride, pickup_at, ride.departs_at + duration(ride) * end, round(detour, 1), round(score))


def find_matches(rides, pickup, dropoff, wanted_at: datetime) -> list[Match]:
    found = [m for ride in rides if (m := match(ride, pickup, dropoff, wanted_at))]
    return sorted(found, key=lambda m: -m.score)
