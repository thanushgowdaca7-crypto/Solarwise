"""Rooftop dimension, usable area, obstacle/shadow packing, PVGIS tilt, and capacity calculator."""

from __future__ import annotations

import math
from typing import List, Optional, Tuple

from app.data.panel_catalogue import (
    DEFAULT_PANEL_CATALOGUE,
    DEFAULT_SIZING_ASSUMPTIONS,
    PanelSpec,
)
from app.models.schemas import (
    ConsumptionComparison,
    ConsumptionInput,
    DeductionBreakdown,
    LayoutBox,
    LocationInput,
    ObstacleDetail,
    PanelArrangement,
    RooftopCalculationResult,
    RooftopInput,
    RooftopLayoutPreview,
    TiltOrientationRecommendation,
)
from app.services.pvgis import get_pvgis_optimal_estimate

SQFT_PER_SQM = 10.7639104

OBSTACLE_LABELS = {
    "water_tank": "Water tank",
    "nearby_building": "Nearby building",
    "trees": "Trees",
    "staircase_room": "Staircase room",
}


def _pack_panels(
    net_length_m: float,
    net_width_m: float,
    panel_length_m: float,
    panel_width_m: float,
    row_gap_m: float,
    col_gap_m: float,
) -> Tuple[int, int, str, float, float]:
    """Evaluate portrait and landscape grid packing within the net rectangular array area."""

    def fit_grid(mod_w: float, mod_h: float) -> Tuple[int, int, int]:
        if net_length_m < mod_w or net_width_m < mod_h:
            return 0, 0, 0
        cols = int((net_length_m + col_gap_m) // (mod_w + col_gap_m))
        rows = int((net_width_m + row_gap_m) // (mod_h + row_gap_m))
        return rows, cols, cols * rows

    p_rows, p_cols, p_count = fit_grid(panel_width_m, panel_length_m)
    l_rows, l_cols, l_count = fit_grid(panel_length_m, panel_width_m)

    if l_count > p_count:
        return l_rows, l_cols, "Landscape", panel_length_m, panel_width_m
    return p_rows, p_cols, "Portrait", panel_width_m, panel_length_m


def _boxes_overlap(
    ax: float, ay: float, aw: float, ah: float, box: LayoutBox
) -> bool:
    return (
        ax < box.x_m + box.width_m
        and ax + aw > box.x_m
        and ay < box.y_m + box.height_m
        and ay + ah > box.y_m
    )


def _build_obstacle_and_shadow_zones(
    obstacles: List[ObstacleDetail],
    terrace_l: float,
    terrace_w: float,
    setback_m: float,
) -> Tuple[List[LayoutBox], List[LayoutBox]]:
    """Map user-entered rooftop/adjacent obstacles to schematic obstacle and shadow zones."""
    obstacle_zones: List[LayoutBox] = []
    shadow_zones: List[LayoutBox] = []

    for obs in obstacles:
        label = OBSTACLE_LABELS.get(obs.kind, "Obstacle")
        is_on_roof = obs.kind in ("water_tank", "staircase_room")
        obs_w = round(min(terrace_l * 0.28, 1.8 if obs.kind == "water_tank" else 2.2), 2)
        obs_h = round(min(terrace_w * 0.28, 1.6 if obs.kind == "water_tank" else 2.0), 2)

        # Effective shadow reach on the terrace: South obstacles cast longest midday shadow northward
        direction_factor = {
            "South": 1.05,
            "East": 0.75,
            "West": 0.75,
            "Center": 0.85,
            "North": 0.35,
        }.get(obs.position, 0.75)

        raw_shadow_reach = max(0.0, (obs.height_m * direction_factor) - (obs.distance_m * 0.55))
        shadow_reach = round(min(max(terrace_l, terrace_w) * 0.42, max(0.45, raw_shadow_reach)), 2)

        if obs.position == "North":
            ox = round((terrace_l - obs_w) / 2.0, 2)
            oy = round(setback_m * 0.5, 2)
            sx = round(max(setback_m, ox - 0.3), 2)
            sy = round(oy + (obs_h if is_on_roof else 0.0), 2)
            sw = round(min(terrace_l - 2 * setback_m, obs_w + 0.6), 2)
            sh = round(min(terrace_w - sy - setback_m, shadow_reach * 0.6), 2)
        elif obs.position == "South":
            ox = round((terrace_l - obs_w) / 2.0, 2)
            oy = round(terrace_w - obs_h - setback_m * 0.5, 2)
            sx = round(max(setback_m, ox - 0.5), 2)
            sh = round(min(terrace_w * 0.42, shadow_reach), 2)
            sy = round(max(setback_m, (oy if is_on_roof else terrace_w - setback_m) - sh), 2)
            sw = round(min(terrace_l - 2 * setback_m, obs_w + 1.0), 2)
        elif obs.position == "East":
            ox = round(terrace_l - obs_w - setback_m * 0.5, 2)
            oy = round((terrace_w - obs_h) / 2.0, 2)
            sw = round(min(terrace_l * 0.38, shadow_reach), 2)
            sx = round(max(setback_m, (ox if is_on_roof else terrace_l - setback_m) - sw), 2)
            sy = round(max(setback_m, oy - 0.4), 2)
            sh = round(min(terrace_w - 2 * setback_m, obs_h + 0.8), 2)
        elif obs.position == "West":
            ox = round(setback_m * 0.5, 2)
            oy = round((terrace_w - obs_h) / 2.0, 2)
            sx = round(ox + (obs_w if is_on_roof else 0.0), 2)
            sw = round(min(terrace_l * 0.38, shadow_reach), 2)
            sy = round(max(setback_m, oy - 0.4), 2)
            sh = round(min(terrace_w - 2 * setback_m, obs_h + 0.8), 2)
        else:  # Center
            ox = round((terrace_l - obs_w) / 2.0, 2)
            oy = round((terrace_w - obs_h) / 2.0, 2)
            sx = round(max(setback_m, ox - 0.5), 2)
            sy = round(max(setback_m, oy - shadow_reach * 0.55), 2)
            sw = round(min(terrace_l - 2 * setback_m, obs_w + 1.0), 2)
            sh = round(min(terrace_w - 2 * setback_m, obs_h + shadow_reach * 0.65), 2)

        if is_on_roof:
            obstacle_zones.append(
                LayoutBox(
                    x_m=ox,
                    y_m=oy,
                    width_m=obs_w,
                    height_m=obs_h,
                    label=label,
                    kind="obstacle",
                )
            )
        else:
            # Adjacent off-roof obstacle marker on the perimeter edge
            edge_w = min(obs_w, 1.6) if obs.position in ("North", "South") else 0.45
            edge_h = 0.45 if obs.position in ("North", "South") else min(obs_h, 1.6)
            ex = ox if obs.position in ("North", "South") else (terrace_l - edge_w if obs.position == "East" else 0.0)
            ey = (0.0 if obs.position == "North" else terrace_w - edge_h) if obs.position in ("North", "South") else oy
            obstacle_zones.append(
                LayoutBox(
                    x_m=round(ex, 2),
                    y_m=round(ey, 2),
                    width_m=round(edge_w, 2),
                    height_m=round(edge_h, 2),
                    label=label,
                    kind="obstacle",
                )
            )

        if sw > 0.3 and sh > 0.3:
            shadow_zones.append(
                LayoutBox(
                    x_m=sx,
                    y_m=sy,
                    width_m=sw,
                    height_m=sh,
                    label=f"Shade ({label})",
                    kind="shadow",
                )
            )

    return obstacle_zones, shadow_zones


def _select_best_panel_from_catalogue(
    terrace_l: float,
    terrace_w: float,
    setback_m: float,
    row_gap_m: float,
    col_gap_m: float,
    blocked_zones: List[LayoutBox],
    usable_area_m2: float,
) -> Tuple[PanelSpec, int, int, str, List[LayoutBox]]:
    """Evaluate internal panel catalogue options and choose the best-fitting module."""
    net_l = max(0.5, round(terrace_l - 2 * setback_m, 2))
    net_w = max(0.5, round(terrace_w - 2 * setback_m, 2))

    best_score = -1.0
    best_result: Optional[Tuple[PanelSpec, int, int, str, List[LayoutBox]]] = None

    for spec in DEFAULT_PANEL_CATALOGUE:
        panel_area = spec.length_m * spec.width_m
        area_cap = max(0, int(usable_area_m2 // panel_area))
        rows, cols, mod_orient, mod_w, mod_h = _pack_panels(
            net_length_m=net_l,
            net_width_m=net_w,
            panel_length_m=spec.length_m,
            panel_width_m=spec.width_m,
            row_gap_m=row_gap_m,
            col_gap_m=col_gap_m,
        )

        panels: List[LayoutBox] = []
        for r in range(rows):
            py = round(setback_m + r * (mod_h + row_gap_m), 3)
            if py + mod_h > terrace_w - setback_m + 0.02:
                continue
            for c in range(cols):
                px = round(setback_m + c * (mod_w + col_gap_m), 3)
                if px + mod_w > terrace_l - setback_m + 0.02:
                    continue
                if any(_boxes_overlap(px, py, mod_w, mod_h, z) for z in blocked_zones):
                    continue
                if len(panels) >= area_cap:
                    break
                panels.append(
                    LayoutBox(
                        x_m=px,
                        y_m=py,
                        width_m=round(mod_w, 3),
                        height_m=round(mod_h, 3),
                        label=f"P{len(panels) + 1}",
                        kind="panel",
                    )
                )
            if len(panels) >= area_cap:
                break

        cap_kw = (len(panels) * spec.wattage_w) / 1000.0
        # Prefer default 550 Wp on ties so standard residential specs lead
        tie_bonus = 0.01 if spec.id == "mono_550" else 0.0
        if cap_kw + tie_bonus > best_score:
            best_score = cap_kw + tie_bonus
            best_result = (spec, rows, cols, mod_orient, panels)

    assert best_result is not None
    return best_result


def calculate_rooftop_recommendation(
    location: LocationInput,
    rooftop: RooftopInput,
    consumption: Optional[ConsumptionInput] = None,
) -> RooftopCalculationResult:
    """Compute rooftop usable area, internal catalogue panel layout, PVGIS tilt, and capacity."""
    assumptions = DEFAULT_SIZING_ASSUMPTIONS
    terrace_l = round(rooftop.terrace_length_m, 2)
    terrace_w = round(rooftop.terrace_width_m, 2)
    total_terrace_area_m2 = round(terrace_l * terrace_w, 2)
    total_terrace_area_sqft = round(total_terrace_area_m2 * SQFT_PER_SQM, 0)

    # Setback and maintenance access clearance (documented in DEFAULT_SIZING_ASSUMPTIONS)
    setback_m = round(min(assumptions.perimeter_walkway_setback_m, min(terrace_l, terrace_w) * 0.15), 2)
    inner_l = max(0.5, terrace_l - 2 * setback_m)
    inner_w = max(0.5, terrace_w - 2 * setback_m)
    walkway_m2 = round(max(0.0, total_terrace_area_m2 - (inner_l * inner_w)), 2)
    maintenance_m2 = round(total_terrace_area_m2 * (assumptions.maintenance_access_pct / 100.0), 2)

    active_obstacles = [] if rooftop.no_obstacles else rooftop.obstacle_details
    obstacle_zones, shadow_zones = _build_obstacle_and_shadow_zones(
        obstacles=active_obstacles,
        terrace_l=terrace_l,
        terrace_w=terrace_w,
        setback_m=setback_m,
    )

    blocked_area_m2 = round(
        sum(z.width_m * z.height_m for z in obstacle_zones)
        + sum(z.width_m * z.height_m for z in shadow_zones) * 0.65,
        2,
    )

    # Cap total deductions between 15% and 85% so 100% roof usability is never assumed
    raw_deducted_m2 = walkway_m2 + maintenance_m2 + blocked_area_m2
    min_deducted_m2 = total_terrace_area_m2 * 0.15
    max_deducted_m2 = total_terrace_area_m2 * 0.85
    total_deducted_m2 = round(max(min_deducted_m2, min(max_deducted_m2, raw_deducted_m2)), 2)
    usable_area_m2 = round(total_terrace_area_m2 - total_deducted_m2, 2)
    usable_area_sqft = round(usable_area_m2 * SQFT_PER_SQM, 0)
    deducted_pct = round((total_deducted_m2 / max(0.1, total_terrace_area_m2)) * 100.0, 1)

    row_gap_m = (
        assumptions.flat_roof_row_gap_m
        if rooftop.roof_style == "flat"
        else assumptions.sloped_roof_row_gap_m
    )
    col_gap_m = assumptions.module_col_gap_m

    # Reserved maintenance corridor strip on top-right corner when no obstacle already occupies it
    reserved_zones: List[LayoutBox] = []
    if not active_obstacles:
        res_w = round(min(terrace_l * 0.22, 1.5), 2)
        res_h = round(min(terrace_w * 0.22, 1.3), 2)
        reserved_zones.append(
            LayoutBox(
                x_m=round(terrace_l - setback_m - res_w, 2),
                y_m=round(setback_m, 2),
                width_m=res_w,
                height_m=res_h,
                label="Maintenance space",
                kind="reserved",
            )
        )

    blocked_for_packing = [*reserved_zones, *obstacle_zones, *shadow_zones]

    selected_spec, _rows, _cols, mod_orient, panel_boxes = _select_best_panel_from_catalogue(
        terrace_l=terrace_l,
        terrace_w=terrace_w,
        setback_m=setback_m,
        row_gap_m=row_gap_m,
        col_gap_m=col_gap_m,
        blocked_zones=blocked_for_packing,
        usable_area_m2=usable_area_m2,
    )

    max_panels = len(panel_boxes)
    panel_area_m2 = round(selected_spec.length_m * selected_spec.width_m, 3)
    theoretical_capacity_kw = round((max_panels * selected_spec.wattage_w) / 1000.0, 2)
    occupied_panel_area_m2 = round(max_panels * panel_area_m2, 2)
    occupied_with_spacing_m2 = round(
        min(usable_area_m2, occupied_panel_area_m2 * (1.16 if rooftop.roof_style == "flat" else 1.04)),
        2,
    )
    utilization_pct = round(min(100.0, (occupied_panel_area_m2 / max(0.1, usable_area_m2)) * 100.0), 1)

    active_rows = len({round(p.y_m, 2) for p in panel_boxes}) if max_panels > 0 else 0
    active_cols = math.ceil(max_panels / active_rows) if active_rows > 0 else 0
    arrangement_label = (
        f"{active_rows} row{'s' if active_rows != 1 else ''} × up to {active_cols} panels ({mod_orient})"
        if max_panels > 0
        else "Terrace dimensions are too compact for a standard panel"
    )

    # PVGIS location-aware tilt and orientation (always tied to current assessment coordinates)
    pvgis = get_pvgis_optimal_estimate(location.latitude, location.longitude)
    recommended_orientation = "South"

    sunlight_factor = {
        "mostly_sunny": 1.0,
        "partially_shaded": assumptions.partially_shaded_observation_factor,
        "mostly_shaded": assumptions.mostly_shaded_observation_factor,
    }.get(rooftop.sunlight_level, 1.0)

    adjusted_specific_yield = round(pvgis.specific_yield_kwh_per_kwp * sunlight_factor, 1)

    if rooftop.roof_style == "flat":
        recommended_tilt_deg = pvgis.optimal_tilt_deg
        tilt_note = (
            f"Based on PVGIS solar data for {location.city} ({location.latitude:.4f}° N, {location.longitude:.4f}° E), "
            f"an estimated tilt of {recommended_tilt_deg:.0f}° facing {recommended_orientation} is optimal for flat roofs."
        )
    else:
        recommended_tilt_deg = assumptions.default_sloped_pitch_deg
        tilt_note = (
            f"For sloped roofs, panels follow your existing roof pitch (~{recommended_tilt_deg:.0f}° assumed). "
            f"PVGIS location optimum for {location.city} ({location.latitude:.4f}° N) is {pvgis.optimal_tilt_deg:.0f}° South."
        )

    sunlight_notes = {
        "mostly_sunny": "User observed mostly sunny conditions. Treated as an initial observation alongside obstacle zones.",
        "partially_shaded": (
            "User observed partial shading (6% conservative yield adjustment applied). "
            "This observation does not replace an on-site geometric shading survey."
        ),
        "mostly_shaded": (
            "User observed mostly shaded conditions (15% conservative yield adjustment applied). "
            "An on-site geometric shading assessment is strongly recommended before installation."
        ),
    }

    # Consumption comparison once electricity consumption is available
    if consumption and consumption.monthly_units_kwh > 0:
        has_consumption = True
        monthly_kwh = consumption.monthly_units_kwh
        annual_kwh = monthly_kwh * 12
        consumption_target_kw = round(annual_kwh / max(800.0, adjusted_specific_yield), 2)
        sanctioned_load_kw = consumption.sanctioned_load_kw

        target_panels = max(1, math.ceil((consumption_target_kw * 1000.0) / selected_spec.wattage_w))
        recommended_panels = min(max_panels, target_panels) if max_panels > 0 else 0
        recommended_capacity_kw = round((recommended_panels * selected_spec.wattage_w) / 1000.0, 2)
        estimated_annual_gen_kwh = round(recommended_capacity_kw * adjusted_specific_yield)
        coverage_pct = min(100, round((estimated_annual_gen_kwh / max(1, annual_kwh)) * 100))

        if max_panels == 0:
            comp_status = "roof_constrained"
            comp_summary = "Current usable terrace dimensions cannot fit a standard module."
        elif theoretical_capacity_kw > consumption_target_kw * 1.15:
            comp_status = "roof_exceeds_demand"
            comp_summary = (
                f"Your roof can host up to {theoretical_capacity_kw:.2f} kW, which exceeds your estimated "
                f"{consumption_target_kw:.2f} kW demand ({recommended_panels} of {max_panels} panels needed)."
            )
        elif theoretical_capacity_kw >= consumption_target_kw * 0.85:
            comp_status = "roof_matches_demand"
            comp_summary = (
                f"Maximum roof capacity ({theoretical_capacity_kw:.2f} kW) closely matches your "
                f"electricity demand ({consumption_target_kw:.2f} kW target)."
            )
        else:
            comp_status = "roof_constrained"
            comp_summary = (
                f"Roof space limits installation to {theoretical_capacity_kw:.2f} kW ({coverage_pct}% of annual usage), "
                f"below your {consumption_target_kw:.2f} kW demand."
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
        comp_summary = "Add electricity consumption in Step 3 to compare roof capacity with your monthly usage."

    documented_assumptions = [
        f"Perimeter walkway clearance: {setback_m:.2f} m reserved along terrace edges for safe access and cleaning.",
        f"Maintenance & inverter allowance: {assumptions.maintenance_access_pct:.0f}% of total terrace area.",
        (
            f"Inter-row spacing: {row_gap_m:.2f} m between rows to limit self-shading on flat roofs."
            if rooftop.roof_style == "flat"
            else f"Flush mounting gap: {row_gap_m:.2f} m clamp clearance on sloped roofs."
        ),
        f"Internal panel catalogue selection: {selected_spec.name} ({selected_spec.length_m} × {selected_spec.width_m} m).",
    ]

    return RooftopCalculationResult(
        total_terrace_area_m2=total_terrace_area_m2,
        total_terrace_area_sqft=total_terrace_area_sqft,
        usable_area_m2=usable_area_m2,
        usable_area_sqft=usable_area_sqft,
        usable_area_source="deducted",
        manual_area_clamped=False,
        deduction_breakdown=DeductionBreakdown(
            walkway_m2=walkway_m2,
            maintenance_m2=maintenance_m2,
            inaccessible_m2=blocked_area_m2,
            total_deducted_m2=total_deducted_m2,
            total_deducted_pct=deducted_pct,
        ),
        selected_panel_name=selected_spec.name,
        panel_area_m2=panel_area_m2,
        panel_wattage_w=selected_spec.wattage_w,
        max_panels=max_panels,
        theoretical_capacity_kw=theoretical_capacity_kw,
        occupied_panel_area_m2=occupied_panel_area_m2,
        occupied_with_spacing_m2=occupied_with_spacing_m2,
        usable_area_utilization_pct=utilization_pct,
        sunlight_level=rooftop.sunlight_level,
        sunlight_note=sunlight_notes.get(rooftop.sunlight_level, ""),
        assumptions=documented_assumptions,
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
            city=location.city,
            latitude=location.latitude,
            longitude=location.longitude,
            recommended_tilt_deg=recommended_tilt_deg,
            recommended_orientation=recommended_orientation,
            mysuru_reference_note=tilt_note,
            pvgis_optimal_tilt_deg=pvgis.optimal_tilt_deg,
            pvgis_optimal_azimuth_deg=pvgis.optimal_azimuth_deg,
            specific_yield_kwh_per_kwp=adjusted_specific_yield,
            monthly_yield_per_kwp=pvgis.monthly_yield_per_kwp,
            source=pvgis.source,
            design_disclaimer=(
                "Estimated optimal tilt from PVGIS solar data — not a certified structural or engineering installation design."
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
            walkway_setback_m=setback_m,
            orientation_label=recommended_orientation,
            reserved_zones=reserved_zones,
            obstacle_zones=obstacle_zones,
            shadow_zones=shadow_zones,
            panels=panel_boxes,
        ),
        structural_disclaimer=(
            "Dimensions and usable-area estimates do not verify roof structural safety, slab load capacity, "
            "or waterproofing. Always get an on-site structural check before installation."
        ),
    )
