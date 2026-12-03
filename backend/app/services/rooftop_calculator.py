"""Rooftop dimension, usable area, panel packing, tilt, and capacity recommendation calculator."""

from __future__ import annotations

import math
from typing import List, Optional, Tuple

from app.models.schemas import (
    ConsumptionComparison,
    ConsumptionInput,
    DeductionBreakdown,
    LayoutBox,
    LocationInput,
    PanelArrangement,
    RooftopCalculationResult,
    RooftopInput,
    RooftopLayoutPreview,
    TiltOrientationRecommendation,
)
from app.services.pvgis import get_pvgis_optimal_estimate

SQFT_PER_SQM = 10.7639104

ORIENTATION_YIELD_FACTORS = {
    "South": 1.00,
    "South-East": 0.96,
    "South-West": 0.96,
    "East": 0.87,
    "West": 0.87,
}


def _pack_panels(
    net_length_m: float,
    net_width_m: float,
    panel_length_m: float,
    panel_width_m: float,
    row_gap_m: float,
    col_gap_m: float,
    max_area_cap_panels: int,
) -> Tuple[int, int, str, float, float]:
    """Evaluate portrait and landscape grid packing within the net rectangular array area."""

    def fit_grid(mod_w: float, mod_h: float) -> Tuple[int, int, int]:
        if net_length_m < mod_w or net_width_m < mod_h:
            return 0, 0, 0
        cols = int((net_length_m + col_gap_m) // (mod_w + col_gap_m))
        rows = int((net_width_m + row_gap_m) // (mod_h + row_gap_m))
        count = min(cols * rows, max_area_cap_panels)
        return rows, cols, count

    p_rows, p_cols, p_count = fit_grid(panel_width_m, panel_length_m)
    l_rows, l_cols, l_count = fit_grid(panel_length_m, panel_width_m)

    if l_count > p_count:
        return l_rows, l_cols, "Landscape", panel_length_m, panel_width_m
    return p_rows, p_cols, "Portrait", panel_width_m, panel_length_m


def calculate_rooftop_recommendation(
    location: LocationInput,
    rooftop: RooftopInput,
    consumption: Optional[ConsumptionInput] = None,
) -> RooftopCalculationResult:
    """Compute rooftop usable area, max panels, kW capacity, tilt/orientation, and layout preview."""
    terrace_l = round(rooftop.terrace_length_m, 2)
    terrace_w = round(rooftop.terrace_width_m, 2)
    total_terrace_area_m2 = round(terrace_l * terrace_w, 2)
    total_terrace_area_sqft = round(total_terrace_area_m2 * SQFT_PER_SQM, 0)

    # Enforce realistic non-100% roof usability assumptions
    walkway_pct = rooftop.walkway_deduction_pct
    maintenance_pct = rooftop.maintenance_deduction_pct
    inaccessible_pct = rooftop.inaccessible_deduction_pct
    raw_deducted_pct = walkway_pct + maintenance_pct + inaccessible_pct
    effective_deducted_pct = max(5.0, min(80.0, raw_deducted_pct))

    walkway_m2 = round(total_terrace_area_m2 * (walkway_pct / 100.0), 2)
    maintenance_m2 = round(total_terrace_area_m2 * (maintenance_pct / 100.0), 2)
    inaccessible_m2 = round(total_terrace_area_m2 * (inaccessible_pct / 100.0), 2)

    deducted_usable_m2 = round(total_terrace_area_m2 * (1.0 - effective_deducted_pct / 100.0), 2)

    manual_area_clamped = False
    if rooftop.manual_usable_area_m2 is not None and rooftop.manual_usable_area_m2 > 0:
        max_allowed_m2 = round(total_terrace_area_m2 * 0.95, 2)
        if rooftop.manual_usable_area_m2 > max_allowed_m2:
            usable_area_m2 = max_allowed_m2
            manual_area_clamped = True
        else:
            usable_area_m2 = round(rooftop.manual_usable_area_m2, 2)
        usable_area_source = "manual"
        total_deducted_m2 = round(max(0.0, total_terrace_area_m2 - usable_area_m2), 2)
        effective_deducted_pct = round((total_deducted_m2 / total_terrace_area_m2) * 100.0, 1)
    else:
        usable_area_m2 = deducted_usable_m2
        usable_area_source = "deducted"
        total_deducted_m2 = round(total_terrace_area_m2 - usable_area_m2, 2)

    usable_area_sqft = round(usable_area_m2 * SQFT_PER_SQM, 0)

    # Panel dimensions and physical packing inside usable zone
    panel_area_m2 = round(rooftop.panel_length_m * rooftop.panel_width_m, 3)
    area_cap_panels = max(0, int(usable_area_m2 // panel_area_m2))

    # Perimeter walkway setback derived cleanly from usable ratio, keeping minimum 0.45m edge clearance
    usable_ratio = max(0.2, min(0.95, usable_area_m2 / total_terrace_area_m2))
    walkway_setback_m = round(max(0.4, min(1.2, min(terrace_l, terrace_w) * (1.0 - math.sqrt(usable_ratio)) * 0.45)), 2)

    # Reserved zone (tanks/staircase/maintenance block) occupies upper-right terrace strip
    reserved_pct = max(0.05, 1.0 - usable_ratio - 0.10)
    reserved_w = round(min(terrace_l * 0.35, max(1.0, terrace_l * reserved_pct)), 2)
    reserved_h = round(min(terrace_w * 0.38, max(1.0, terrace_w * 0.30)), 2)

    # Net clear solar array zone
    net_l = max(0.5, round(terrace_l - 2 * walkway_setback_m, 2))
    net_w = max(0.5, round(terrace_w - 2 * walkway_setback_m, 2))

    # Row pitch gap: flat roofs need inter-row shading space; sloped flush roofs need minimal clamp clearance
    row_gap_m = 0.38 if rooftop.roof_style == "flat" else 0.06
    col_gap_m = 0.04

    rows, cols, mod_orient, mod_w, mod_h = _pack_panels(
        net_length_m=net_l,
        net_width_m=net_w,
        panel_length_m=rooftop.panel_length_m,
        panel_width_m=rooftop.panel_width_m,
        row_gap_m=row_gap_m,
        col_gap_m=col_gap_m,
        max_area_cap_panels=area_cap_panels,
    )

    # Build individual panel coordinates, skipping any cell overlapping the reserved tank/staircase zone
    reserved_x0 = round(terrace_l - walkway_setback_m - reserved_w, 2)
    reserved_y0 = round(walkway_setback_m, 2)

    panel_boxes: List[LayoutBox] = []
    for r in range(rows):
        py = round(walkway_setback_m + r * (mod_h + row_gap_m), 3)
        if py + mod_h > terrace_w - walkway_setback_m + 0.02:
            continue
        for c in range(cols):
            px = round(walkway_setback_m + c * (mod_w + col_gap_m), 3)
            if px + mod_w > terrace_l - walkway_setback_m + 0.02:
                continue
            overlaps_reserved = (
                px < reserved_x0 + reserved_w
                and px + mod_w > reserved_x0
                and py < reserved_y0 + reserved_h
                and py + mod_h > reserved_y0
            )
            if overlaps_reserved:
                continue
            if len(panel_boxes) >= area_cap_panels:
                break
            panel_boxes.append(
                LayoutBox(
                    x_m=px,
                    y_m=py,
                    width_m=round(mod_w, 3),
                    height_m=round(mod_h, 3),
                    label=f"P{len(panel_boxes) + 1}",
                    kind="panel",
                )
            )
        if len(panel_boxes) >= area_cap_panels:
            break

    max_panels = len(panel_boxes)
    theoretical_capacity_kw = round((max_panels * rooftop.panel_wattage_w) / 1000.0, 2)
    occupied_panel_area_m2 = round(max_panels * panel_area_m2, 2)
    occupied_with_spacing_m2 = round(
        min(usable_area_m2, occupied_panel_area_m2 * (1.16 if rooftop.roof_style == "flat" else 1.04)),
        2,
    )
    utilization_pct = round(min(100.0, (occupied_panel_area_m2 / max(0.1, usable_area_m2)) * 100.0), 1)

    active_rows = len({round(p.y_m, 2) for p in panel_boxes}) if max_panels > 0 else 0
    active_cols = math.ceil(max_panels / active_rows) if active_rows > 0 else 0
    arrangement_label = (
        f"{active_rows} row{'s' if active_rows != 1 else ''} × up to {active_cols} modules ({mod_orient})"
        if max_panels > 0
        else "No full module fits inside current net dimensions"
    )

    # PVGIS location-aware tilt and orientation recommendation
    pvgis = get_pvgis_optimal_estimate(location.latitude, location.longitude)

    if rooftop.preferred_orientation == "Auto":
        recommended_orientation = "South"
    else:
        recommended_orientation = rooftop.preferred_orientation

    orientation_factor = ORIENTATION_YIELD_FACTORS.get(recommended_orientation, 1.0)
    adjusted_specific_yield = round(pvgis.specific_yield_kwh_per_kwp * orientation_factor, 1)

    if rooftop.roof_style == "flat":
        recommended_tilt_deg = pvgis.optimal_tilt_deg
        tilt_note = (
            f"For flat roofs at {location.city} ({location.latitude:.2f}° N), PVGIS optimization recommends "
            f"a {recommended_tilt_deg:.0f}° tilt facing {recommended_orientation}. "
            "South-facing orientation serves as the baseline reference for Mysuru and southern India; "
            "East/West/South-East/South-West options remain selectable."
        )
    else:
        recommended_tilt_deg = round(rooftop.existing_roof_slope_deg, 1)
        tilt_note = (
            f"Sloped roof modules follow your existing {recommended_tilt_deg:.0f}° roof pitch. "
            f"Location PVGIS optimum for {location.city} is {pvgis.optimal_tilt_deg:.0f}° South."
        )

    # Consumption comparison once electricity consumption is available
    if consumption and consumption.monthly_units_kwh > 0:
        has_consumption = True
        monthly_kwh = consumption.monthly_units_kwh
        annual_kwh = monthly_kwh * 12
        consumption_target_kw = round(annual_kwh / max(800.0, adjusted_specific_yield), 2)
        sanctioned_load_kw = consumption.sanctioned_load_kw

        target_panels = max(1, math.ceil((consumption_target_kw * 1000.0) / rooftop.panel_wattage_w))
        recommended_panels = min(max_panels, target_panels) if max_panels > 0 else 0
        recommended_capacity_kw = round((recommended_panels * rooftop.panel_wattage_w) / 1000.0, 2)
        estimated_annual_gen_kwh = round(recommended_capacity_kw * adjusted_specific_yield)
        coverage_pct = min(100, round((estimated_annual_gen_kwh / max(1, annual_kwh)) * 100))

        if max_panels == 0:
            comp_status = "roof_constrained"
            comp_summary = "Current usable terrace dimensions cannot fit a standard module."
        elif theoretical_capacity_kw > consumption_target_kw * 1.15:
            comp_status = "roof_exceeds_demand"
            comp_summary = (
                f"Roof can host up to {theoretical_capacity_kw:.2f} kW, which exceeds your estimated "
                f"{consumption_target_kw:.2f} kW demand target ({recommended_panels} of {max_panels} panels needed)."
            )
        elif theoretical_capacity_kw >= consumption_target_kw * 0.85:
            comp_status = "roof_matches_demand"
            comp_summary = (
                f"Maximum roof capacity ({theoretical_capacity_kw:.2f} kW) closely matches your "
                f"annual electricity demand ({consumption_target_kw:.2f} kW target)."
            )
        else:
            comp_status = "roof_constrained"
            comp_summary = (
                f"Roof space limits installation to {theoretical_capacity_kw:.2f} kW ({coverage_pct}% of annual usage), "
                f"below your {consumption_target_kw:.2f} kW demand target."
            )
    else:
        has_consumption = False
        monthly_kwh = 0
        annual_kwh = 0
        consumption_target_kw = 0.0
        sanctioned_load_kw = 0.0
        recommended_panels = max_panels
        recommended_capacity_kw = theoretical_capacity_kw
        estimated_annual_gen_kwh = round(theoretical_capacity_kw * adjusted_specific_yield)
        coverage_pct = 0
        comp_status = "roof_matches_demand"
        comp_summary = "Add electricity consumption details in Step 3 to compare roof capacity against your utility demand."

    reserved_zones = [
        LayoutBox(
            x_m=reserved_x0,
            y_m=reserved_y0,
            width_m=reserved_w,
            height_m=reserved_h,
            label="Reserved (tank / maintenance)",
            kind="reserved",
        )
    ]

    return RooftopCalculationResult(
        total_terrace_area_m2=total_terrace_area_m2,
        total_terrace_area_sqft=total_terrace_area_sqft,
        usable_area_m2=usable_area_m2,
        usable_area_sqft=usable_area_sqft,
        usable_area_source=usable_area_source,
        manual_area_clamped=manual_area_clamped,
        deduction_breakdown=DeductionBreakdown(
            walkway_m2=walkway_m2,
            maintenance_m2=maintenance_m2,
            inaccessible_m2=inaccessible_m2,
            total_deducted_m2=total_deducted_m2,
            total_deducted_pct=round(effective_deducted_pct, 1),
        ),
        panel_area_m2=panel_area_m2,
        panel_wattage_w=rooftop.panel_wattage_w,
        max_panels=max_panels,
        theoretical_capacity_kw=theoretical_capacity_kw,
        occupied_panel_area_m2=occupied_panel_area_m2,
        occupied_with_spacing_m2=occupied_with_spacing_m2,
        usable_area_utilization_pct=utilization_pct,
        arrangement=PanelArrangement(
            rows=active_rows,
            cols=active_cols,
            module_orientation=mod_orient,
            row_pitch_gap_m=row_gap_m,
            col_gap_m=col_gap_m,
            summary_label=arrangement_label,
        ),
        tilt_recommendation=TiltOrientationRecommendation(
            roof_style=rooftop.roof_style,
            recommended_tilt_deg=recommended_tilt_deg,
            recommended_orientation=recommended_orientation,
            mysuru_reference_note=tilt_note,
            pvgis_optimal_tilt_deg=pvgis.optimal_tilt_deg,
            pvgis_optimal_azimuth_deg=pvgis.optimal_azimuth_deg,
            specific_yield_kwh_per_kwp=adjusted_specific_yield,
            monthly_yield_per_kwp=pvgis.monthly_yield_per_kwp,
            source=pvgis.source,
            design_disclaimer=(
                "Preliminary PVGIS / latitude tilt estimate only — final mounting angle, ballast/anchoring, "
                "and inter-row shadow spacing require a certified installation design."
            ),
        ),
        consumption_comparison=ConsumptionComparison(
            has_consumption_data=has_consumption,
            monthly_units_kwh=monthly_kwh,
            annual_consumption_kwh=annual_kwh,
            consumption_target_kw=consumption_target_kw,
            sanctioned_load_kw=sanctioned_load_kw,
            recommended_capacity_kw=recommended_capacity_kw,
            recommended_panels=recommended_panels,
            estimated_annual_generation_kwh=estimated_annual_gen_kwh,
            coverage_pct=coverage_pct,
            comparison_status=comp_status,
            comparison_summary=comp_summary,
        ),
        layout_preview=RooftopLayoutPreview(
            terrace_length_m=terrace_l,
            terrace_width_m=terrace_w,
            walkway_setback_m=walkway_setback_m,
            orientation_label=recommended_orientation,
            reserved_zones=reserved_zones,
            panels=panel_boxes,
        ),
        structural_disclaimer=(
            "Dimensions and usable-area estimates do not verify structural load capacity, slab thickness, "
            "waterproofing integrity, or wind-uplift safety. Obtain an on-site structural inspection before installation."
        ),
    )
