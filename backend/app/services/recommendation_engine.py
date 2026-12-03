"""Core Solar Recommendation Engine combining location, PVGIS, rooftop, obstacles, and consumption."""

from __future__ import annotations

from typing import List, Optional

from app.data.panel_catalogue import DEFAULT_SIZING_ASSUMPTIONS
from app.models.schemas import (
    ConsumptionInput,
    LocationInput,
    MonthlyGenerationPoint,
    RecommendationCalculationResult,
    RooftopInput,
    SystemConfigurationOption,
)
from app.services.consumption_calculator import calculate_consumption_summary
from app.services.pvgis import get_pvgis_optimal_estimate
from app.services.rooftop_calculator import calculate_rooftop_recommendation

STANDARD_KW_TIERS = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 15.0, 20.0]
MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def calculate_solar_recommendation(
    location: LocationInput,
    rooftop: RooftopInput,
    consumption: ConsumptionInput,
) -> RecommendationCalculationResult:
    """Calculate feasible solar system options and recommend the best-fit size."""
    assumptions = DEFAULT_SIZING_ASSUMPTIONS

    cons_summary = calculate_consumption_summary(consumption)
    resolved_consumption = consumption.model_copy(
        update={
            "monthly_units_kwh": cons_summary.monthly_kwh,
            "monthly_bill_inr": cons_summary.average_monthly_bill_inr,
            "tariff_per_kwh_inr": cons_summary.effective_tariff_inr_per_kwh,
        }
    )

    roof_calc = calculate_rooftop_recommendation(
        location=location,
        rooftop=rooftop,
        consumption=resolved_consumption,
    )
    pvgis = get_pvgis_optimal_estimate(location.latitude, location.longitude)

    solar_available = pvgis.source == "pvgis"
    solar_warning: Optional[str] = None
    if not solar_available:
        solar_warning = (
            f"Live PVGIS satellite solar resource data could not be reached for {location.city} "
            f"({location.latitude:.2f}° N, {location.longitude:.2f}° E). Generation figures are "
            "preliminary latitude-based estimates and should be verified when PVGIS is available."
        )

    tilt_factor = 1.0 if rooftop.roof_style == "flat" else 0.98
    orientation_factor = 1.0
    shading_factor = {
        "mostly_sunny": 1.0,
        "partially_shaded": assumptions.partially_shaded_observation_factor,
        "mostly_shaded": assumptions.mostly_shaded_observation_factor,
    }.get(rooftop.sunlight_level, 1.0)

    if not rooftop.no_obstacles and rooftop.obstacle_details and rooftop.sunlight_level == "mostly_sunny":
        shading_factor = round(shading_factor * 0.97, 3)

    effective_yield = round(
        pvgis.specific_yield_kwh_per_kwp * orientation_factor * tilt_factor * shading_factor,
        1,
    )

    max_panels = roof_calc.max_panels
    panel_w = roof_calc.panel_wattage_w
    panel_area_m2 = roof_calc.panel_area_m2
    annual_kwh = cons_summary.annual_kwh
    sanctioned_kw = consumption.sanctioned_load_kw

    feasible_options: List[SystemConfigurationOption] = []
    seen_panel_counts = set()

    for target_kw in STANDARD_KW_TIERS:
        p_count = max(1, round((target_kw * 1000.0) / panel_w))
        if p_count > max_panels or p_count in seen_panel_counts:
            continue
        seen_panel_counts.add(p_count)

        installed_kw = round((p_count * panel_w) / 1000.0, 2)
        annual_gen = round(installed_kw * effective_yield)
        monthly_gen = round(annual_gen / 12.0)
        raw_cov = round((annual_gen / max(1, annual_kwh)) * 100) if annual_kwh > 0 else 0
        capped_cov = min(100, raw_cov)

        feasible_options.append(
            SystemConfigurationOption(
                tier_label=f"{target_kw:.0f} kW",
                panel_count=p_count,
                panel_wattage_w=panel_w,
                installed_kw=installed_kw,
                occupied_area_m2=round(p_count * panel_area_m2, 2),
                monthly_generation_kwh=monthly_gen,
                annual_generation_kwh=annual_gen,
                consumption_covered_pct=capped_cov,
                raw_coverage_pct=raw_cov,
                exceeds_sanctioned_load=installed_kw > sanctioned_kw * 1.10,
            )
        )

    if not feasible_options:
        p_count = max(0, max_panels)
        installed_kw = round((p_count * panel_w) / 1000.0, 2)
        annual_gen = round(installed_kw * effective_yield)
        raw_cov = round((annual_gen / max(1, annual_kwh)) * 100) if annual_kwh > 0 else 0
        feasible_options.append(
            SystemConfigurationOption(
                tier_label=f"{installed_kw:.2f} kW",
                panel_count=p_count,
                panel_wattage_w=panel_w,
                installed_kw=installed_kw,
                occupied_area_m2=round(p_count * panel_area_m2, 2),
                monthly_generation_kwh=round(annual_gen / 12.0),
                annual_generation_kwh=annual_gen,
                consumption_covered_pct=min(100, raw_cov),
                raw_coverage_pct=raw_cov,
                exceeds_sanctioned_load=installed_kw > sanctioned_kw * 1.10,
            )
        )

    suitable_candidates = [
        opt for opt in feasible_options
        if opt.raw_coverage_pct <= 112 and not opt.exceeds_sanctioned_load
    ]
    if suitable_candidates:
        recommended_idx = max(
            range(len(suitable_candidates)),
            key=lambda i: (suitable_candidates[i].raw_coverage_pct, -suitable_candidates[i].installed_kw),
        )
        rec_opt = suitable_candidates[recommended_idx]
        rec_pos = feasible_options.index(rec_opt)
    else:
        under_demand = [opt for opt in feasible_options if opt.raw_coverage_pct <= 112]
        if under_demand:
            rec_opt = under_demand[-1]
            rec_pos = feasible_options.index(rec_opt)
        else:
            rec_pos = 0

    feasible_options[rec_pos].is_recommended = True
    feasible_options[rec_pos].role = "recommended"
    recommended_option = feasible_options[rec_pos]

    small_option: Optional[SystemConfigurationOption] = None
    if rec_pos > 0:
        feasible_options[rec_pos - 1].role = "small"
        small_option = feasible_options[rec_pos - 1]

    larger_option: Optional[SystemConfigurationOption] = None
    if rec_pos < len(feasible_options) - 1:
        feasible_options[rec_pos + 1].role = "larger"
        larger_option = feasible_options[rec_pos + 1]

    if recommended_option.panel_count == 0:
        explanation = (
            f"Your current usable terrace area ({roof_calc.usable_area_m2:.1f} m²) cannot fit a standard "
            f"{panel_w} W solar module after safety walkways and obstacles."
        )
    else:
        roof_headroom_note = (
            f"Your roof can hold up to {roof_calc.theoretical_capacity_kw:.2f} kW ({max_panels} panels), "
            f"so we recommend {recommended_option.installed_kw:.2f} kW instead of filling the whole roof to avoid unnecessary cost and excess export."
            if max_panels > recommended_option.panel_count
            else f"This uses the maximum {recommended_option.panel_count} panels that safely fit on your {roof_calc.usable_area_m2:.1f} m² usable terrace."
        )
        explanation = (
            f"A {recommended_option.installed_kw:.2f} kW system ({recommended_option.panel_count} panels of {panel_w} W) "
            f"is the best fit for your {location.city} property. It generates about {recommended_option.monthly_generation_kwh:,} kWh/month, "
            f"covering roughly {recommended_option.consumption_covered_pct}% of your {cons_summary.monthly_kwh:,} kWh/month electricity usage. "
            f"{roof_headroom_note}"
        )

    factors_summary = [
        f"Usable roof space: {roof_calc.usable_area_m2:.1f} m² (supports up to {roof_calc.theoretical_capacity_kw:.2f} kW / {max_panels} panels).",
        f"Electricity demand: {cons_summary.monthly_kwh:,} kWh/month ({cons_summary.consumption_status_label.lower()}).",
        f"Location solar yield ({location.city}): {effective_yield:.0f} kWh/kWp/year at {roof_calc.tilt_recommendation.recommended_tilt_deg:.0f}° {roof_calc.tilt_recommendation.recommended_orientation} (includes 14% PVGIS system losses).",
        f"Shading & obstacles: {rooftop.sunlight_level.replace('_', ' ').title()}"
        + (f" with {len(rooftop.obstacle_details)} noted obstacle(s)." if not rooftop.no_obstacles and rooftop.obstacle_details else ", no rooftop obstacles reported."),
    ]

    monthly_chart: List[MonthlyGenerationPoint] = []
    for idx, month in enumerate(MONTH_NAMES):
        kwh_per_kwp = pvgis.monthly_yield_per_kwp[idx] if idx < len(pvgis.monthly_yield_per_kwp) else (effective_yield / 12.0)
        solar_kwh = round(kwh_per_kwp * orientation_factor * tilt_factor * shading_factor * recommended_option.installed_kw)
        usage_kwh = (
            cons_summary.monthly_chart[idx].kwh
            if idx < len(cons_summary.monthly_chart) and len(cons_summary.monthly_chart) == 12
            else cons_summary.monthly_kwh
        )
        monthly_chart.append(
            MonthlyGenerationPoint(
                month=month,
                solar_kwh=solar_kwh,
                usage_kwh=usage_kwh,
            )
        )

    return RecommendationCalculationResult(
        solar_resource_available=solar_available,
        solar_resource_source=pvgis.source,
        solar_resource_warning=solar_warning,
        system_loss_pct=14.0,
        effective_specific_yield_kwh_per_kwp=effective_yield,
        recommended_tilt_deg=roof_calc.tilt_recommendation.recommended_tilt_deg,
        recommended_orientation=roof_calc.tilt_recommendation.recommended_orientation,
        monthly_consumption_kwh=cons_summary.monthly_kwh,
        annual_consumption_kwh=annual_kwh,
        consumption_is_estimated=cons_summary.is_estimated,
        max_feasible_kw=roof_calc.theoretical_capacity_kw,
        max_feasible_panels=max_panels,
        usable_area_m2=roof_calc.usable_area_m2,
        small_option=small_option,
        recommended_option=recommended_option,
        larger_option=larger_option,
        all_feasible_options=feasible_options,
        explanation=explanation,
        factors_summary=factors_summary,
        monthly_generation_vs_usage=monthly_chart,
        layout_preview=roof_calc.layout_preview,
        structural_disclaimer=roof_calc.structural_disclaimer,
        design_disclaimer=roof_calc.tilt_recommendation.design_disclaimer,
    )
