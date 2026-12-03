"""Electricity consumption calculator supporting bill details and appliance estimation."""

from __future__ import annotations

from typing import Dict, List

from app.models.schemas import (
    ApplianceContribution,
    ApplianceSelection,
    ConsumptionCalculationResult,
    ConsumptionInput,
    MonthlyConsumptionPoint,
)

DEFAULT_APPLIANCES: List[Dict[str, object]] = [
    {
        "key": "air_conditioner",
        "name": "Air conditioner",
        "wattage_w": 1500,
        "default_qty": 1,
        "default_hours": 6.0,
        "hint": "1.5 Ton inverter/split AC (~1,500 W average)",
    },
    {
        "key": "refrigerator",
        "name": "Refrigerator",
        "wattage_w": 150,
        "default_qty": 1,
        "default_hours": 14.0,
        "hint": "Compressor duty cycle (~150 W active equivalent)",
    },
    {
        "key": "fans",
        "name": "Fans",
        "wattage_w": 75,
        "default_qty": 3,
        "default_hours": 10.0,
        "hint": "Standard ceiling fans (~75 W each)",
    },
    {
        "key": "lights",
        "name": "Lights",
        "wattage_w": 18,
        "default_qty": 6,
        "default_hours": 6.0,
        "hint": "LED bulbs & tube lights (~18 W each)",
    },
    {
        "key": "television",
        "name": "Television",
        "wattage_w": 110,
        "default_qty": 1,
        "default_hours": 4.0,
        "hint": "LED TV (~110 W)",
    },
    {
        "key": "water_pump",
        "name": "Water pump",
        "wattage_w": 750,
        "default_qty": 1,
        "default_hours": 1.0,
        "hint": "1 HP domestic bore/sump pump (~750 W)",
    },
    {
        "key": "washing_machine",
        "name": "Washing machine",
        "wattage_w": 500,
        "default_qty": 1,
        "default_hours": 1.0,
        "hint": "Top/front-load washer (~500 W)",
    },
    {
        "key": "air_cooler",
        "name": "Air cooler",
        "wattage_w": 200,
        "default_qty": 1,
        "default_hours": 6.0,
        "hint": "Desert/room air cooler (~200 W)",
    },
]

DEFAULT_TARIFF_BY_CONSUMER = {
    "residential": 8.0,
    "commercial": 11.5,
}

SEASONAL_MULTIPLIERS = {
    "steady": [1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00],
    "summer_peak": [0.88, 0.94, 1.12, 1.24, 1.30, 1.15, 0.94, 0.92, 0.95, 0.96, 0.88, 0.84],
    "monsoon_dip": [0.98, 1.00, 1.08, 1.14, 1.16, 0.88, 0.82, 0.84, 0.90, 1.02, 1.06, 1.02],
    "winter_peak": [1.18, 1.08, 0.96, 0.94, 0.96, 0.94, 0.90, 0.90, 0.94, 0.98, 1.08, 1.18],
}

MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def _build_seasonal_chart(
    base_kwh: int,
    tariff: float,
    seasonal_variation: str,
    is_estimated: bool,
) -> List[MonthlyConsumptionPoint]:
    weights = SEASONAL_MULTIPLIERS.get(seasonal_variation, SEASONAL_MULTIPLIERS["steady"])
    points: List[MonthlyConsumptionPoint] = []
    for month, factor in zip(MONTH_NAMES, weights):
        kwh = max(0, round(base_kwh * factor))
        bill = max(0, round(kwh * tariff))
        points.append(
            MonthlyConsumptionPoint(
                month=month,
                kwh=kwh,
                bill_inr=bill,
                is_estimate=is_estimated,
            )
        )
    return points


def calculate_consumption_summary(consumption: ConsumptionInput) -> ConsumptionCalculationResult:
    """Calculate monthly kWh, average bill, status label, appliance shares, and chart series."""
    default_tariff = DEFAULT_TARIFF_BY_CONSUMER[consumption.consumer_type]
    active_tariff = (
        consumption.tariff_per_kwh_inr
        if consumption.tariff_supplied and consumption.tariff_per_kwh_inr > 0
        else default_tariff
    )

    appliance_breakdown: List[ApplianceContribution] = []

    if consumption.input_mode == "appliances":
        selected_rows: List[ApplianceSelection] = [
            item for item in consumption.appliances if item.selected and item.quantity > 0 and item.daily_hours > 0
        ]
        raw_items = []
        total_kwh = 0.0
        for item in selected_rows:
            monthly_item_kwh = round((item.quantity * item.wattage_w * item.daily_hours * 30.0) / 1000.0, 1)
            total_kwh += monthly_item_kwh
            raw_items.append((item, monthly_item_kwh))

        rounded_total_kwh = round(total_kwh)
        for item, item_kwh in sorted(raw_items, key=lambda pair: pair[1], reverse=True):
            share = round((item_kwh / total_kwh) * 100.0, 1) if total_kwh > 0 else 0.0
            appliance_breakdown.append(
                ApplianceContribution(
                    key=item.key,
                    name=item.name,
                    quantity=item.quantity,
                    daily_hours=item.daily_hours,
                    monthly_kwh=item_kwh,
                    share_pct=share,
                )
            )

        avg_bill = round(rounded_total_kwh * active_tariff)
        is_estimated = True
        status_label = "Estimated from appliances"
        status_note = (
            f"Calculated from {len(appliance_breakdown)} selected appliance type(s) using "
            f"{consumption.consumer_type} reference tariff (₹{active_tariff:.1f}/kWh)."
            if appliance_breakdown
            else "Select at least one appliance above to estimate your monthly electricity units."
        )
        chart = _build_seasonal_chart(
            base_kwh=rounded_total_kwh,
            tariff=active_tariff,
            seasonal_variation=consumption.seasonal_variation,
            is_estimated=True,
        )
        return ConsumptionCalculationResult(
            monthly_kwh=rounded_total_kwh,
            average_monthly_bill_inr=avg_bill,
            effective_tariff_inr_per_kwh=round(active_tariff, 2),
            annual_kwh=rounded_total_kwh * 12,
            is_estimated=is_estimated,
            consumption_status_label=status_label,
            status_note=status_note,
            consumer_type=consumption.consumer_type,
            seasonal_variation=consumption.seasonal_variation,
            appliance_breakdown=appliance_breakdown,
            monthly_chart=chart,
        )

    # Option 1: Enter electricity bill details (actual units preferred; bill-only marked as estimate)
    records = consumption.monthly_records
    if records:
        unit_vals = [float(r.units_kwh) for r in records if r.units_kwh is not None and r.units_kwh > 0]
        bill_vals = [float(r.bill_inr) for r in records if r.bill_inr is not None and r.bill_inr > 0]

        if unit_vals:
            avg_kwh = round(sum(unit_vals) / len(unit_vals))
            if bill_vals:
                avg_bill = round(sum(bill_vals) / len(bill_vals))
                effective_tariff = round(avg_bill / max(1, avg_kwh), 2)
            else:
                avg_bill = round(avg_kwh * active_tariff)
                effective_tariff = round(active_tariff, 2)
            is_estimated = False
            status_label = "Actual metered units"
            status_note = (
                f"Averaged from {len(unit_vals)} monthly bill record(s) with actual kWh readings."
            )
        else:
            avg_bill = round(sum(bill_vals) / len(bill_vals)) if bill_vals else consumption.monthly_bill_inr
            avg_kwh = round(avg_bill / max(1.0, active_tariff))
            effective_tariff = round(active_tariff, 2)
            is_estimated = True
            if consumption.tariff_supplied:
                status_label = "Estimated from bill & tariff"
                status_note = (
                    f"Monthly kWh derived from ₹{avg_bill:,} average bill divided by your supplied "
                    f"₹{active_tariff:.1f}/kWh tariff."
                )
            else:
                status_label = "Estimated (tariff not supplied)"
                status_note = (
                    f"Only bill amount was entered. Units are marked as an estimate using a default "
                    f"{consumption.consumer_type} tariff (₹{default_tariff:.1f}/kWh) until tariff or kWh units are supplied."
                )

        if len(records) >= 2:
            chart = [
                MonthlyConsumptionPoint(
                    month=r.month_label,
                    kwh=(
                        round(r.units_kwh)
                        if r.units_kwh is not None and r.units_kwh > 0
                        else round((r.bill_inr or avg_bill) / max(1.0, active_tariff))
                    ),
                    bill_inr=(
                        round(r.bill_inr)
                        if r.bill_inr is not None and r.bill_inr > 0
                        else round((r.units_kwh or avg_kwh) * active_tariff)
                    ),
                    is_estimate=not (r.units_kwh is not None and r.units_kwh > 0),
                )
                for r in records
            ]
        else:
            chart = _build_seasonal_chart(
                base_kwh=avg_kwh,
                tariff=effective_tariff,
                seasonal_variation=consumption.seasonal_variation,
                is_estimated=is_estimated,
            )

        return ConsumptionCalculationResult(
            monthly_kwh=avg_kwh,
            average_monthly_bill_inr=avg_bill,
            effective_tariff_inr_per_kwh=effective_tariff,
            annual_kwh=avg_kwh * 12,
            is_estimated=is_estimated,
            consumption_status_label=status_label,
            status_note=status_note,
            consumer_type=consumption.consumer_type,
            seasonal_variation=consumption.seasonal_variation,
            appliance_breakdown=[],
            monthly_chart=chart,
        )

    # Single average bill input
    if consumption.bill_knows_units and consumption.monthly_units_kwh > 0:
        avg_kwh = consumption.monthly_units_kwh
        avg_bill = (
            consumption.monthly_bill_inr
            if consumption.monthly_bill_inr > 0
            else round(avg_kwh * active_tariff)
        )
        effective_tariff = round(avg_bill / max(1, avg_kwh), 2)
        is_estimated = False
        status_label = "Actual metered units"
        status_note = "Using your entered monthly kWh units as primary consumption data."
    else:
        avg_bill = consumption.monthly_bill_inr
        avg_kwh = round(avg_bill / max(1.0, active_tariff))
        effective_tariff = round(active_tariff, 2)
        is_estimated = True
        if consumption.tariff_supplied:
            status_label = "Estimated from bill & tariff"
            status_note = (
                f"Estimated {avg_kwh} kWh/month from ₹{avg_bill:,} bill using ₹{active_tariff:.1f}/kWh tariff."
            )
        else:
            status_label = "Estimated (tariff not supplied)"
            status_note = (
                f"Only bill amount was supplied. Consumption is marked as an estimate (assuming ₹{default_tariff:.1f}/kWh "
                f"for {consumption.consumer_type}) until tariff or kWh units are provided."
            )

    chart = _build_seasonal_chart(
        base_kwh=avg_kwh,
        tariff=effective_tariff,
        seasonal_variation=consumption.seasonal_variation,
        is_estimated=is_estimated,
    )

    return ConsumptionCalculationResult(
        monthly_kwh=avg_kwh,
        average_monthly_bill_inr=avg_bill,
        effective_tariff_inr_per_kwh=effective_tariff,
        annual_kwh=avg_kwh * 12,
        is_estimated=is_estimated,
        consumption_status_label=status_label,
        status_note=status_note,
        consumer_type=consumption.consumer_type,
        seasonal_variation=consumption.seasonal_variation,
        appliance_breakdown=[],
        monthly_chart=chart,
    )
