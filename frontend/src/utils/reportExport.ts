import { jsPDF } from 'jspdf'
import type {
  ConsumptionInput,
  FinancialCalculationResult,
  LocationInput,
  RecommendationCalculationResult,
  RooftopInput,
  SystemConfigurationOption,
} from '../types/solar'
import { formatIndianNumber } from './format'

export interface SolarReportPayload {
  title: string
  location: LocationInput
  rooftop: RooftopInput
  consumption: ConsumptionInput
  recommendation: RecommendationCalculationResult
  financial: FinancialCalculationResult
}

function slugifyFilename(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return cleaned || 'solarwise-assessment'
}

/** Format currency using ASCII-safe "Rs." for built-in PDF Helvetica font. */
function pdfINR(value: number): string {
  const abs = Math.round(Math.abs(value))
  const formatted = formatIndianNumber(abs)
  return value < 0 ? `-Rs. ${formatted}` : `Rs. ${formatted}`
}

/** Normalize symbols that built-in WinAnsi PDF fonts cannot render cleanly. */
function pdfSafe(text: string): string {
  return text
    .replaceAll('₹', 'Rs. ')
    .replaceAll('°', ' deg')
    .replaceAll('—', '-')
    .replaceAll('–', '-')
    .replaceAll('−', '-')
    .replaceAll('·', '|')
    .replaceAll('×', 'x')
    .replaceAll('²', '2')
}

export function downloadAssessmentReportPdf(payload: SolarReportPayload): void {
  const { title, location, rooftop, recommendation, financial } = payload
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 14
  const contentWidth = pageWidth - margin * 2
  let y = 14

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage()
      y = 16
    }
  }

  const drawSectionHeading = (heading: string) => {
    ensureSpace(12)
    doc.setFillColor(15, 90, 54)
    doc.rect(margin, y, 2.5, 6.5, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(14, 36, 25)
    doc.text(pdfSafe(heading), margin + 5, y + 5)
    y += 10
  }

  const drawSubHeading = (heading: string) => {
    ensureSpace(9)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(15, 90, 54)
    doc.text(pdfSafe(heading), margin, y + 4)
    y += 7
  }

  const drawTable = (
    headers: string[],
    rows: string[][],
    colWidths: number[],
    rightAlignCols: number[] = [],
  ) => {
    const rowHeight = 6.5
    ensureSpace(rowHeight * 2 + 4)

    // Header
    doc.setFillColor(231, 243, 235)
    doc.rect(margin, y, contentWidth, rowHeight, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(18, 32, 25)

    let x = margin
    headers.forEach((h, idx) => {
      const w = colWidths[idx]
      const textX = rightAlignCols.includes(idx) ? x + w - 2 : x + 2
      doc.text(pdfSafe(h), textX, y + 4.5, {
        align: rightAlignCols.includes(idx) ? 'right' : 'left',
      })
      x += w
    })
    y += rowHeight

    // Rows
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    rows.forEach((row, rIdx) => {
      ensureSpace(rowHeight + 2)
      if (rIdx % 2 === 1) {
        doc.setFillColor(251, 247, 238)
        doc.rect(margin, y, contentWidth, rowHeight, 'F')
      }
      doc.setDrawColor(220, 226, 222)
      doc.line(margin, y + rowHeight, margin + contentWidth, y + rowHeight)

      let rx = margin
      doc.setTextColor(18, 32, 25)
      row.forEach((cell, idx) => {
        const w = colWidths[idx]
        const textX = rightAlignCols.includes(idx) ? rx + w - 2 : rx + 2
        const clipped = doc.splitTextToSize(pdfSafe(cell), w - 4)[0] || ''
        doc.text(clipped, textX, y + 4.5, {
          align: rightAlignCols.includes(idx) ? 'right' : 'left',
        })
        rx += w
      })
      y += rowHeight
    })
    y += 4
  }

  const drawKpiGrid = (items: Array<{ label: string; value: string; sub?: string; dark?: boolean }>) => {
    const gap = 3
    const cols = items.length
    const cardW = (contentWidth - gap * (cols - 1)) / cols
    const cardH = 19
    ensureSpace(cardH + 4)

    items.forEach((item, idx) => {
      const cx = margin + idx * (cardW + gap)
      if (item.dark) {
        doc.setFillColor(14, 36, 25)
        doc.roundedRect(cx, y, cardW, cardH, 2, 2, 'F')
      } else {
        doc.setFillColor(251, 247, 238)
        doc.setDrawColor(210, 218, 212)
        doc.roundedRect(cx, y, cardW, cardH, 2, 2, 'FD')
      }

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7.5)
      doc.setTextColor(item.dark ? 205 : 95, item.dark ? 230 : 115, item.dark ? 214 : 103)
      doc.text(pdfSafe(item.label), cx + 3, y + 5)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(item.dark ? 255 : 18, item.dark ? 255 : 32, item.dark ? 255 : 25)
      doc.text(pdfSafe(item.value), cx + 3, y + 11.5)

      if (item.sub) {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(7)
        doc.setTextColor(item.dark ? 167 : 65, item.dark ? 227 : 84, item.dark ? 192 : 73)
        const subClipped = doc.splitTextToSize(pdfSafe(item.sub), cardW - 6)[0] || ''
        doc.text(subClipped, cx + 3, y + 16.5)
      }
    })
    y += cardH + 5
  }

  const drawWrappedBullets = (lines: string[], fontSize = 8.5) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(fontSize)
    doc.setTextColor(65, 84, 73)
    lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(pdfSafe(`• ${line}`), contentWidth - 4)
      ensureSpace(wrapped.length * 4.2 + 2)
      doc.text(wrapped, margin + 2, y + 3.5)
      y += wrapped.length * 4.2 + 1
    })
    y += 2
  }

  // Header Banner
  doc.setFillColor(14, 36, 25)
  doc.roundedRect(margin, y, contentWidth, 24, 2.5, 2.5, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(167, 227, 192)
  doc.text('SOLARWISE | ROOFTOP SOLAR ASSESSMENT REPORT', margin + 5, y + 6.5)

  doc.setFontSize(15)
  doc.setTextColor(255, 255, 255)
  doc.text(pdfSafe(title), margin + 5, y + 13.5)

  const propertyLabel =
    rooftop.property_type === 'small_business' ? 'Small Business / Commercial' : 'Residential Household'
  const generatedAt = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(205, 230, 214)
  doc.text(
    pdfSafe(
      `${location.city}, ${location.state} ${location.pincode} | DISCOM: ${location.discom} | ${propertyLabel} | ${generatedAt}`,
    ),
    margin + 5,
    y + 19.5,
  )
  y += 30

  // PART 1: RECOMMENDATION
  drawSectionHeading('1. Solar System Recommendation')

  drawKpiGrid([
    {
      label: 'Recommended System',
      value: `${recommendation.recommended_option.installed_kw.toFixed(2)} kW`,
      sub: `${recommendation.recommended_option.panel_count} panels x ${recommendation.recommended_option.panel_wattage_w} W`,
      dark: true,
    },
    {
      label: 'Monthly Generation',
      value: `${formatIndianNumber(recommendation.recommended_option.monthly_generation_kwh)} kWh`,
      sub: `${recommendation.recommended_option.consumption_covered_pct}% of usage`,
    },
    {
      label: 'Optimal Tilt & Facing',
      value: `${recommendation.recommended_tilt_deg.toFixed(1)} deg`,
      sub: recommendation.recommended_orientation,
    },
    {
      label: 'Max Roof Capacity',
      value: `${recommendation.max_feasible_kw.toFixed(2)} kW`,
      sub: `${recommendation.usable_area_m2.toFixed(1)} m2 usable`,
    },
  ])

  const explanationLines = doc.splitTextToSize(
    pdfSafe(`Recommendation Summary: ${recommendation.explanation}`),
    contentWidth - 6,
  )
  const boxH = explanationLines.length * 4.3 + 6
  ensureSpace(boxH + 4)
  doc.setFillColor(231, 243, 235)
  doc.roundedRect(margin, y, contentWidth, boxH, 2, 2, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(18, 32, 25)
  doc.text(explanationLines, margin + 3, y + 5)
  y += boxH + 5

  drawSubHeading('System Size Comparison')
  const formatOptRow = (label: string, opt: SystemConfigurationOption | null): string[] => {
    if (!opt) return [label, 'Not feasible', '-', '-', '-']
    return [
      opt.is_recommended ? `${label} (Best fit)` : label,
      `${opt.installed_kw.toFixed(2)} kW (${opt.panel_count} panels)`,
      `${formatIndianNumber(opt.monthly_generation_kwh)} kWh`,
      `${formatIndianNumber(opt.annual_generation_kwh)} kWh`,
      `${opt.consumption_covered_pct}%`,
    ]
  }

  drawTable(
    ['Configuration', 'Size & Panels', 'Monthly Gen.', 'Annual Gen.', 'Usage Covered'],
    [
      formatOptRow('Small system', recommendation.small_option),
      formatOptRow('Recommended system', recommendation.recommended_option),
      formatOptRow('Larger system', recommendation.larger_option),
    ],
    [46, 46, 30, 30, 30],
    [2, 3, 4],
  )

  drawSubHeading('Key Technical Factors')
  drawWrappedBullets(recommendation.factors_summary)

  drawSubHeading('Estimated Monthly Solar Generation vs. Household Usage')
  drawTable(
    ['Month', 'Est. Solar Generation (kWh)', 'Household Usage (kWh)'],
    recommendation.monthly_generation_vs_usage.map((pt) => [
      pt.month,
      `${formatIndianNumber(pt.solar_kwh)} kWh`,
      `${formatIndianNumber(pt.usage_kwh)} kWh`,
    ]),
    [42, 70, 70],
    [1, 2],
  )

  // PART 2: FINANCIAL ANALYSIS
  drawSectionHeading('2. Financial Analysis - Cost, Subsidy & Savings')

  drawKpiGrid([
    {
      label: 'Gross Installation Cost',
      value: pdfINR(financial.total_installation_cost_inr),
      sub: financial.using_custom_quote
        ? 'Custom installer quote'
        : `${pdfINR(financial.cost_per_kw_inr)}/kW benchmark`,
    },
    {
      label: 'Govt. Subsidy (PM Surya Ghar)',
      value: pdfINR(-financial.subsidy.total_eligible_subsidy_inr),
      sub: financial.subsidy.eligible ? 'Eligible (Residential)' : 'Not eligible',
    },
    {
      label: 'Final Payable Amount',
      value: pdfINR(financial.final_payable_amount_inr),
      sub: 'After subsidy deduction',
      dark: true,
    },
    {
      label: 'Est. Payback Period',
      value: financial.payback_label,
      sub: `${pdfINR(financial.estimated_annual_savings_inr)}/yr savings`,
    },
  ])

  drawKpiGrid([
    {
      label: 'Monthly Bill Without Solar',
      value: pdfINR(financial.monthly_bill_without_solar_inr),
    },
    {
      label: 'Est. Monthly Bill After Solar',
      value: pdfINR(financial.estimated_monthly_bill_after_solar_inr),
    },
    {
      label: 'Est. Monthly Savings',
      value: pdfINR(financial.estimated_monthly_savings_inr),
      sub: `Tariff: ${pdfINR(financial.tariff_per_kwh_inr)}/kWh`,
    },
  ])

  drawSubHeading('Simple Installation Cost Breakdown')
  drawTable(
    ['Component', 'Estimated Cost', 'Share'],
    financial.cost_breakdown.map((item) => [
      item.label,
      pdfINR(item.amount_inr),
      `${item.share_pct}%`,
    ]),
    [102, 50, 30],
    [1, 2],
  )

  drawSubHeading(
    `Government Subsidy & Eligibility (${
      financial.subsidy.consumer_category === 'residential' ? 'Residential' : 'Commercial'
    })`,
  )
  drawWrappedBullets([
    `Central Subsidy (PM Surya Ghar): ${pdfINR(financial.subsidy.central_subsidy_inr)}`,
    `State Assistance: ${financial.subsidy.state_assistance_note}`,
    `Official Portal: ${financial.subsidy.official_portal_url}`,
    ...financial.subsidy.eligibility_conditions,
  ])

  drawSubHeading('System Size Financial Comparison (2 kW / 3 kW / 5 kW)')
  if (financial.tier_comparisons.length > 0) {
    drawTable(
      ['System', 'Before Subsidy', 'After Subsidy', 'Monthly Savings', 'Payback'],
      financial.tier_comparisons.map((row) => [
        `${row.tier_label} (${row.installed_kw.toFixed(2)} kW)`,
        pdfINR(row.gross_cost_inr),
        pdfINR(row.final_cost_inr),
        pdfINR(row.monthly_savings_inr),
        row.payback_years ? `${row.payback_years.toFixed(1)} yrs` : 'N/A',
      ]),
      [48, 36, 36, 36, 26],
      [1, 2, 3, 4],
    )
  } else {
    drawWrappedBullets(['Information unavailable - usable rooftop space is below the 2 kW threshold.'])
  }

  drawSubHeading('How Is This Calculated?')
  drawWrappedBullets(financial.how_calculated)

  // Disclaimer
  const discLines = doc.splitTextToSize(
    pdfSafe(`Disclaimer: ${financial.disclaimer} ${recommendation.structural_disclaimer}`),
    contentWidth - 6,
  )
  const discH = discLines.length * 4 + 6
  ensureSpace(discH + 4)
  doc.setFillColor(251, 247, 238)
  doc.setDrawColor(210, 218, 212)
  doc.roundedRect(margin, y, contentWidth, discH, 2, 2, 'FD')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(95, 115, 103)
  doc.text(discLines, margin + 3, y + 4.5)

  // Page numbers
  const totalPages = doc.getNumberOfPages()
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(120, 130, 124)
    doc.text(`SolarWise Rooftop Assessment | Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 7, {
      align: 'center',
    })
  }

  doc.save(`${slugifyFilename(title)}-solarwise-report.pdf`)
}
