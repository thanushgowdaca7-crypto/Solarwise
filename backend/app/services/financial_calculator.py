"""Financial analysis calculator reusing location, rooftop, consumption, and recommendation data."""

from __future__ import annotations

from typing import List, Optional

from app.data.financial_assumptions import (
    DEFAULT_FINANCIAL_ASSUMPTIONS,
    STATE_SUBSIDY_INFO,
)
from app.models.schemas import (
    ConsumptionInput,
    FinancialCalculationResult,
    FinancialCostItem,
    FinancialTierComparison,
    LocationInput,
    RooftopInput,
    SubsidyDetails,
)
from app.services.consumption_calculator import calculate_consumption_summary
from app.services.recommendation_engine import calculate_solar_recommendation

REQUIRED_DISCLAIMER = (
    "All costs, subsidies, savings and payback periods are estimates. Actual values depend on "
    "applicable government rules, installer quotations, electricity tariffs and system performance. "
    "This is not financial advice or a guaranteed quotation."
)


def _cost_per_kw(kw: float) -> int:
    a = DEFAULT_FINANCIAL_ASSUMPTIONS
    if kw <= 2.5:
        return a.cost_per_kw_up_to_2_5
    if kw <= 4.5:
        return a.cost_per_kw_2_5_to_4_5
    if kw <= 7.5:
        return a.cost_per_kw_4_5_to_7_5
    return a.cost_per_kw_above_7_5


def _pm_surya_ghar_central_subsidy(kw: float, is_residential: bool) -> int:
    """Official MNRE PM Surya Ghar central subsidy: ₹30k/kW up to 2 kW, ₹18k/kW for 2-3 kW, capped at ₹78,000."""
    if not is_residential or kw <= 0:
        return 0
    first_two = min(2.0, kw) * 30000.0
    third_kw = max(0.0, min(1.0, kw - 2.0)) * 18000.0
    return int(round(min(78000.0, first_two + third_kw)))


def _build_cost_breakdown(total_cost_inr: int) -> List[FinancialCostItem]:
    a = DEFAULT_FINANCIAL_ASSUMPTIONS
    items = [
        ("Solar panels", a.share_panels_pct),
        ("Inverter", a.share_inverter_pct),
        ("Mounting structure", a.share_mounting_pct),
        ("Wiring and installation", a.share_wiring_install_pct),
        ("Other applicable costs", a.share_other_pct),
    ]
    breakdown: List[FinancialCostItem] = []
    running = 0
    for idx, (label, pct) in enumerate(items):
        if idx == len(items) - 1:
            amt = max(0, total_cost_inr - running)
        else:
            amt = round(total_cost_inr * (pct / 100.0))
            running += amt
        breakdown.append(FinancialCostItem(label=label, amount_inr=amt, share_pct=pct))
    return breakdown


def calculate_financial_analysis(
    location: LocationInput,
    rooftop: RooftopInput,
    consumption: ConsumptionInput,
    installer_quote_inr: Optional[int] = None,
) -> FinancialCalculationResult:
    """Calculate turnkey cost, official subsidy, net outlay, bill savings, and 2/3/5 kW comparison."""
    a = DEFAULT_FINANCIAL_ASSUMPTIONS
    cons_summary = calculate_consumption_summary(consumption)
    rec = calculate_solar_recommendation(location=location, rooftop=rooftop, consumption=consumption)

    rec_kw = rec.recommended_option.installed_kw
    rec_panels = rec.recommended_option.panel_count
    unit_cost = _cost_per_kw(rec_kw)
    using_custom_quote = installer_quote_inr is not None and installer_quote_inr > 0
    total_cost = int(installer_quote_inr) if using_custom_quote else round(rec_kw * unit_cost)

    cost_breakdown = _build_cost_breakdown(total_cost)

    is_residential = (
        consumption.consumer_type == "residential" and rooftop.property_type == "household"
    )
    central_subsidy = _pm_surya_ghar_central_subsidy(rec_kw, is_residential)

    state_key = location.state.strip()
    if not is_residential:
        state_subsidy = 0
        state_available = False
        state_note = "Commercial and small-business meters are not eligible for residential PM Surya Ghar subsidies."
    elif state_key in STATE_SUBSIDY_INFO:
        state_subsidy, state_note = STATE_SUBSIDY_INFO[state_key]
        state_available = True
    else:
        state_subsidy = 0
        state_available = False
        state_note = f"Information unavailable for state-level top-up schemes in {location.state or 'your state'}. Check your local DISCOM portal."

    total_subsidy = central_subsidy + state_subsidy
    final_payable = max(0, total_cost - total_subsidy)

    monthly_bill_before = cons_summary.average_monthly_bill_inr
    tariff = cons_summary.effective_tariff_inr_per_kwh
    monthly_gen_kwh = rec.recommended_option.monthly_generation_kwh

    if cons_summary.monthly_kwh > 0 and tariff > 0:
        offset_kwh = min(cons_summary.monthly_kwh, monthly_gen_kwh)
        raw_monthly_savings = round(offset_kwh * tariff)
        max_savable = max(0, monthly_bill_before - a.min_fixed_monthly_charge_inr)
        monthly_savings = min(max_savable, raw_monthly_savings)
        bill_after = max(a.min_fixed_monthly_charge_inr, monthly_bill_before - monthly_savings)
        annual_savings = monthly_savings * 12
    else:
        monthly_savings = 0
        bill_after = monthly_bill_before
        annual_savings = 0

    if annual_savings > 0 and final_payable > 0:
        payback_years: Optional[float] = round(final_payable / annual_savings, 1)
        payback_label = f"{payback_years:.1f} years"
    else:
        payback_years = None
        payback_label = "Information unavailable"

    target_tiers = [2.0, 3.0, 5.0]
    tier_comparisons: List[FinancialTierComparison] = []
    for target in target_tiers:
        matched = next(
            (opt for opt in rec.all_feasible_options if abs(float(opt.tier_label.split()[0]) - target) < 0.1),
            None,
        )
        if not matched:
            continue
        t_cost = round(matched.installed_kw * _cost_per_kw(matched.installed_kw))
        t_central = _pm_surya_ghar_central_subsidy(matched.installed_kw, is_residential)
        t_state = state_subsidy if is_residential else 0
        t_sub = t_central + t_state
        t_final = max(0, t_cost - t_sub)

        t_offset_kwh = min(cons_summary.monthly_kwh, matched.monthly_generation_kwh)
        t_max_savable = max(0, monthly_bill_before - a.min_fixed_monthly_charge_inr)
        t_monthly_sav = min(t_max_savable, round(t_offset_kwh * tariff)) if tariff > 0 else 0
        t_annual_sav = t_monthly_sav * 12
        t_payback = round(t_final / t_annual_sav, 1) if t_annual_sav > 0 else None

        tier_comparisons.append(
            FinancialTierComparison(
                tier_kw=target,
                tier_label=f"{target:.0f} kW",
                installed_kw=matched.installed_kw,
                panel_count=matched.panel_count,
                gross_cost_inr=t_cost,
                subsidy_inr=t_sub,
                final_cost_inr=t_final,
                monthly_savings_inr=t_monthly_sav,
                annual_savings_inr=t_annual_sav,
                payback_years=t_payback,
            )
        )

    eligibility_conditions = (
        [
            "Applicant must be a residential electricity consumer with an active grid connection.",
            "System must use Indian-manufactured DCR (Domestic Content Requirement) solar panels.",
            "Installation must be completed by an MNRE-registered vendor listed on the national portal.",
            "Central subsidy is ₹30,000/kW up to 2 kW and ₹18,000/kW for 2–3 kW (capped at ₹78,000).",
        ]
        if is_residential
        else [
            "PM Surya Ghar central subsidy applies only to residential households, not commercial meters.",
            "Commercial rooftops may still qualify for Accelerated Depreciation (tax) benefits — consult your CA.",
        ]
    )

    application_steps = [
        "Register on the official PM Surya Ghar portal using your State, DISCOM, and consumer number.",
        "Submit your rooftop solar application and wait for DISCOM technical feasibility approval.",
        "Install the system through an empanelled vendor using approved DCR solar panels.",
        "Apply for net metering; once the DISCOM inspects and commissions the plant, submit bank details.",
        "Eligible subsidy is credited directly to your bank account via Direct Benefit Transfer (DBT).",
    ]

    how_calculated = [
        (
            f"Installation cost uses your entered quotation (₹{total_cost:,})."
            if using_custom_quote
            else f"Installation cost uses an editable benchmark of ₹{unit_cost:,}/kW for a {rec_kw:.2f} kW system."
        ),
        (
            f"PM Surya Ghar central subsidy is calculated on {rec_kw:.2f} kW residential capacity (capped at ₹78,000)."
            if is_residential
            else "No residential subsidy is deducted because this assessment is marked as Commercial / Small Business."
        ),
        (
            f"Monthly savings multiply your offset solar generation ({min(cons_summary.monthly_kwh, monthly_gen_kwh):,} kWh/mo) "
            f"by your ₹{tariff:.1f}/kWh tariff, leaving a minimum ₹{a.min_fixed_monthly_charge_inr}/mo fixed DISCOM charge."
        ),
        "Payback period divides your estimated final payable amount (after subsidy) by estimated annual electricity savings.",
    ]

    return FinancialCalculationResult(
        recommended_kw=rec_kw,
        recommended_panels=rec_panels,
        using_custom_quote=using_custom_quote,
        cost_per_kw_inr=unit_cost,
        total_installation_cost_inr=total_cost,
        cost_breakdown=cost_breakdown,
        subsidy=SubsidyDetails(
            eligible=is_residential,
            consumer_category="residential" if is_residential else "commercial",
            central_subsidy_inr=central_subsidy,
            state_subsidy_inr=state_subsidy,
            state_assistance_available=state_available,
            state_assistance_note=state_note,
            total_eligible_subsidy_inr=total_subsidy,
            eligibility_conditions=eligibility_conditions,
            application_steps=application_steps,
            official_portal_url="https://pmsuryaghar.gov.in",
        ),
        final_payable_amount_inr=final_payable,
        monthly_bill_without_solar_inr=monthly_bill_before,
        estimated_monthly_bill_after_solar_inr=bill_after,
        estimated_monthly_savings_inr=monthly_savings,
        estimated_annual_savings_inr=annual_savings,
        payback_years=payback_years,
        payback_label=payback_label,
        tariff_per_kwh_inr=tariff,
        tariff_is_estimated=cons_summary.is_estimated,
        tier_comparisons=tier_comparisons,
        how_calculated=how_calculated,
        disclaimer=REQUIRED_DISCLAIMER,
    )
