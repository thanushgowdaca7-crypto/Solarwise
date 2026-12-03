"""Configurable installation cost assumptions and official PM Surya Ghar subsidy rules."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple


@dataclass(frozen=True)
class FinancialAssumptions:
    """Configurable benchmark EPC pricing and bill offset assumptions for India."""

    # Benchmark turnkey cost per kW (INR) by system size band
    cost_per_kw_up_to_2_5: int = 64000
    cost_per_kw_2_5_to_4_5: int = 59000
    cost_per_kw_4_5_to_7_5: int = 55000
    cost_per_kw_above_7_5: int = 52000

    # Turnkey cost breakdown shares (sum = 100)
    share_panels_pct: int = 48
    share_inverter_pct: int = 18
    share_mounting_pct: int = 14
    share_wiring_install_pct: int = 13
    share_other_pct: int = 7

    # Minimum monthly fixed DISCOM meter / connectivity charge (INR)
    min_fixed_monthly_charge_inr: int = 150


DEFAULT_FINANCIAL_ASSUMPTIONS = FinancialAssumptions()

# Verified state-level assistance notes; unverified states return "Information unavailable"
STATE_SUBSIDY_INFO: Dict[str, Tuple[int, str]] = {
    "Karnataka": (
        0,
        "No separate general state-level residential subsidy in Karnataka; standard PM Surya Ghar central subsidy applies (nodal agency: KREDL).",
    ),
    "Maharashtra": (
        0,
        "No separate general state-level residential subsidy in Maharashtra; standard PM Surya Ghar central subsidy applies (nodal agency: MEDA / MSEDCL).",
    ),
    "Kerala": (
        0,
        "No separate general state-level residential subsidy in Kerala; standard PM Surya Ghar central subsidy applies (nodal agency: ANERT / KSEB).",
    ),
    "Rajasthan": (
        17000,
        "Rajasthan offers up to ₹17,000 additional state top-up for eligible residential beneficiaries under Mukhyamantri Nishulk Bijli Yojana (subject to state portal verification).",
    ),
}
