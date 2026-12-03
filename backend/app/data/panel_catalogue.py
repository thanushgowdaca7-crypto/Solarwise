"""Internal solar panel catalogue and documented rooftop sizing assumptions.

These parameters are configured internally (not exposed to non-technical homeowners)
and can be extended from a future admin panel or Supabase catalogue table.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import List


@dataclass(frozen=True)
class PanelSpec:
    id: str
    name: str
    wattage_w: int
    length_m: float
    width_m: float
    technology: str


DEFAULT_PANEL_CATALOGUE: List[PanelSpec] = [
    PanelSpec(
        id="mono_550",
        name="550 Wp Mono-PERC Half-Cut",
        wattage_w=550,
        length_m=2.278,
        width_m=1.134,
        technology="Mono-PERC Half-Cut",
    ),
    PanelSpec(
        id="mono_545",
        name="545 Wp Mono-PERC",
        wattage_w=545,
        length_m=2.278,
        width_m=1.134,
        technology="Mono-PERC",
    ),
    PanelSpec(
        id="compact_450",
        name="450 Wp Compact Residential",
        wattage_w=450,
        length_m=1.908,
        width_m=1.134,
        technology="Mono-PERC Compact",
    ),
]


@dataclass(frozen=True)
class RooftopSizingAssumptions:
    """Documented internal assumptions for non-technical rooftop estimation."""

    # Perimeter walkway setback (metres) reserved along all terrace edges for safe cleaning & movement
    perimeter_walkway_setback_m: float = 0.60
    # Additional maintenance & inverter/junction-box access allowance (% of total terrace area)
    maintenance_access_pct: float = 10.0
    # Inter-row spacing (metres) on flat roofs to reduce self-shading between tilted rows
    flat_roof_row_gap_m: float = 0.38
    # Minimal clamp spacing (metres) for flush-mounted modules on sloped roofs
    sloped_roof_row_gap_m: float = 0.06
    # Standard lateral gap (metres) between adjacent modules in the same row
    module_col_gap_m: float = 0.04
    # Assumed pitch (degrees) when user selects Sloped roof without a survey
    default_sloped_pitch_deg: float = 15.0
    # Conservative yield derate factor when homeowner observes "mostly_shaded"
    mostly_shaded_observation_factor: float = 0.85
    partially_shaded_observation_factor: float = 0.94


DEFAULT_SIZING_ASSUMPTIONS = RooftopSizingAssumptions()
