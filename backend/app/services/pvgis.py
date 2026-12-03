"""PVGIS optimal tilt and specific yield lookup with deterministic fallback."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Literal, Tuple
import httpx

PVGIS_ENDPOINT = "https://re.jrc.ec.europa.eu/api/v5_2/PVcalc"

# Default Indian monthly yield weighting (sum = 1.0) used only if PVGIS is unreachable
_FALLBACK_MONTH_WEIGHTS = [
    0.082, 0.086, 0.098, 0.095, 0.090, 0.072,
    0.066, 0.071, 0.078, 0.086, 0.087, 0.089,
]


@dataclass(frozen=True)
class PvgisSiteEstimate:
    optimal_tilt_deg: float
    optimal_azimuth_deg: float
    specific_yield_kwh_per_kwp: float
    monthly_yield_per_kwp: List[float]
    source: Literal["pvgis", "latitude_fallback"]


_PVGIS_CACHE: Dict[Tuple[float, float], PvgisSiteEstimate] = {}


def get_pvgis_optimal_estimate(latitude: float, longitude: float) -> PvgisSiteEstimate:
    """Fetch PVGIS optimal slope, azimuth, and specific yield for the site coordinates."""
    cache_key = (round(latitude, 2), round(longitude, 2))
    if cache_key in _PVGIS_CACHE:
        return _PVGIS_CACHE[cache_key]

    try:
        with httpx.Client(timeout=4.5) as client:
            response = client.get(
                PVGIS_ENDPOINT,
                params={
                    "lat": latitude,
                    "lon": longitude,
                    "peakpower": 1,
                    "loss": 14,
                    "optimalangles": 1,
                    "outputformat": "json",
                },
            )
            response.raise_for_status()
            payload = response.json()

        fixed_inputs = payload.get("inputs", {}).get("mounting_system", {}).get("fixed", {})
        slope = float(fixed_inputs.get("slope", {}).get("value", round(abs(latitude) + 3.0)))
        azimuth = float(fixed_inputs.get("azimuth", {}).get("value", 0.0))

        outputs = payload.get("outputs", {})
        annual_yield = float(outputs.get("totals", {}).get("fixed", {}).get("E_y", 1470.0))
        monthly_rows = outputs.get("monthly", {}).get("fixed", [])
        monthly_yields = [round(float(row.get("E_m", annual_yield / 12.0)), 1) for row in monthly_rows]
        if len(monthly_yields) != 12:
            monthly_yields = [round(annual_yield * w, 1) for w in _FALLBACK_MONTH_WEIGHTS]

        estimate = PvgisSiteEstimate(
            optimal_tilt_deg=round(slope, 1),
            optimal_azimuth_deg=round(azimuth, 1),
            specific_yield_kwh_per_kwp=round(annual_yield, 1),
            monthly_yield_per_kwp=monthly_yields,
            source="pvgis",
        )
        _PVGIS_CACHE[cache_key] = estimate
        return estimate
    except Exception:
        # Latitude-based fallback when PVGIS cannot be reached
        fallback_tilt = float(max(10, min(35, round(abs(latitude) + 3.0))))
        fallback_yield = 1480.0 if abs(latitude) < 20 else 1540.0
        estimate = PvgisSiteEstimate(
            optimal_tilt_deg=fallback_tilt,
            optimal_azimuth_deg=0.0,
            specific_yield_kwh_per_kwp=fallback_yield,
            monthly_yield_per_kwp=[round(fallback_yield * w, 1) for w in _FALLBACK_MONTH_WEIGHTS],
            source="latitude_fallback",
        )
        _PVGIS_CACHE[cache_key] = estimate
        return estimate
