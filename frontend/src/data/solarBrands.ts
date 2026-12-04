export type TechFilter = 'all' | 'topcon' | 'mono-perc' | 'legacy'

export interface SolarPanelBrand {
  id: string
  name: string
  model: string
  cellTechnology: string
  techCategory: Exclude<TechFilter, 'all'>
  efficiencyLabel: string
  efficiencyMaxPct: number
  minRateInrPerW: number
  maxRateInrPerW: number
  avgRateInrPerW: number
  warrantyLabel: string
  productWarrantyMaxYrs: number
  outputWarrantyMaxYrs: number
  keyDifference: string
}

export const SOLAR_PANEL_BRANDS: SolarPanelBrand[] = [
  {
    id: 'tata-power-solar',
    name: 'Tata Power Solar',
    model: '530W Bifacial',
    cellTechnology: 'Mono PERC / TOPCon',
    techCategory: 'mono-perc',
    efficiencyLabel: '21.5% – 22.2%',
    efficiencyMaxPct: 22.2,
    minRateInrPerW: 26,
    maxRateInrPerW: 32,
    avgRateInrPerW: 29,
    warrantyLabel: '10–12 yrs / 25–30 yrs',
    productWarrantyMaxYrs: 12,
    outputWarrantyMaxYrs: 30,
    keyDifference: 'Strongest national service network and reliable warranty claim enforcement.',
  },
  {
    id: 'vikram-solar',
    name: 'Vikram Solar',
    model: '595–600W Hypersol',
    cellTechnology: 'N-Type TOPCon Bifacial',
    techCategory: 'topcon',
    efficiencyLabel: '22.4% – 23.4%',
    efficiencyMaxPct: 23.4,
    minRateInrPerW: 25,
    maxRateInrPerW: 31,
    avgRateInrPerW: 28,
    warrantyLabel: '12–15 yrs / 30 yrs',
    productWarrantyMaxYrs: 15,
    outputWarrantyMaxYrs: 30,
    keyDifference: 'Longer product warranty on select models with export-grade build quality.',
  },
  {
    id: 'adani-solar',
    name: 'Adani Solar',
    model: '580W Elan Shine',
    cellTechnology: 'N-Type TOPCon Bifacial',
    techCategory: 'topcon',
    efficiencyLabel: '22.3% – 23.7%',
    efficiencyMaxPct: 23.7,
    minRateInrPerW: 22,
    maxRateInrPerW: 29,
    avgRateInrPerW: 25.5,
    warrantyLabel: '12 yrs / 30 yrs',
    productWarrantyMaxYrs: 12,
    outputWarrantyMaxYrs: 30,
    keyDifference: 'Low heat loss (-0.29%/°C) ideal for hot summers; vertically integrated cell manufacturing.',
  },
  {
    id: 'waaree-energies',
    name: 'Waaree Energies',
    model: '540W Mono PERC / TOPCon',
    cellTechnology: 'Mono PERC / TOPCon',
    techCategory: 'mono-perc',
    efficiencyLabel: '22.0% – 23.5%',
    efficiencyMaxPct: 23.5,
    minRateInrPerW: 24,
    maxRateInrPerW: 30,
    avgRateInrPerW: 27,
    warrantyLabel: '12 yrs / 25–30 yrs',
    productWarrantyMaxYrs: 12,
    outputWarrantyMaxYrs: 30,
    keyDifference: 'Largest manufacturing scale in India and widest local dealer availability.',
  },
  {
    id: 'loom-solar',
    name: 'Loom Solar',
    model: '625W Shark TOPCon',
    cellTechnology: 'N-Type TOPCon G12R',
    techCategory: 'topcon',
    efficiencyLabel: '21.0% – 22.0%',
    efficiencyMaxPct: 22.0,
    minRateInrPerW: 28,
    maxRateInrPerW: 35,
    avgRateInrPerW: 31.5,
    warrantyLabel: '15 yrs / 30 yrs',
    productWarrantyMaxYrs: 15,
    outputWarrantyMaxYrs: 30,
    keyDifference: 'Compact high-wattage footprint designed specifically for tight urban rooftops.',
  },
  {
    id: 'renewsys-india',
    name: 'RenewSys India',
    model: '600W Deserv Extreme',
    cellTechnology: 'Mono PERC / TOPCon',
    techCategory: 'mono-perc',
    efficiencyLabel: '21.0% – 23.3%',
    efficiencyMaxPct: 23.3,
    minRateInrPerW: 24,
    maxRateInrPerW: 29,
    avgRateInrPerW: 26.5,
    warrantyLabel: '12 yrs / 25–30 yrs',
    productWarrantyMaxYrs: 12,
    outputWarrantyMaxYrs: 30,
    keyDifference: 'Manufactures its own encapsulants and backsheets for consistent module durability.',
  },
  {
    id: 'novasys-green',
    name: 'Novasys Green',
    model: '620W Lynx TOPCon',
    cellTechnology: 'N-Type TOPCon Bifacial',
    techCategory: 'topcon',
    efficiencyLabel: '22.88%',
    efficiencyMaxPct: 22.88,
    minRateInrPerW: 24,
    maxRateInrPerW: 30,
    avgRateInrPerW: 27,
    warrantyLabel: '12 yrs / 30 yrs',
    productWarrantyMaxYrs: 12,
    outputWarrantyMaxYrs: 30,
    keyDifference: 'Double-glass bifacial construction offering competitive per-watt pricing.',
  },
  {
    id: 'sungrow-power',
    name: 'Sungrow Power',
    model: 'Inverter & Module Lineup',
    cellTechnology: 'Mono PERC / Inverter Focus',
    techCategory: 'mono-perc',
    efficiencyLabel: '21.0% – 22.5%',
    efficiencyMaxPct: 22.5,
    minRateInrPerW: 24,
    maxRateInrPerW: 30,
    avgRateInrPerW: 27,
    warrantyLabel: '10–12 yrs / 25 yrs',
    productWarrantyMaxYrs: 12,
    outputWarrantyMaxYrs: 25,
    keyDifference: 'Primarily known in India for solar inverters rather than residential rooftop panels.',
  },
  {
    id: 'jaiprakash-power',
    name: 'Jaiprakash Power Ventures',
    model: 'Utility / Commercial Modules',
    cellTechnology: 'Poly / Mono PERC',
    techCategory: 'legacy',
    efficiencyLabel: '19.5% – 21.2%',
    efficiencyMaxPct: 21.2,
    minRateInrPerW: 22,
    maxRateInrPerW: 27,
    avgRateInrPerW: 24.5,
    warrantyLabel: '10 yrs / 25 yrs',
    productWarrantyMaxYrs: 10,
    outputWarrantyMaxYrs: 25,
    keyDifference: 'Focuses mainly on utility-scale projects with limited retail residential availability.',
  },
  {
    id: 'moser-baer-solar',
    name: 'Moser Baer Solar',
    model: 'Legacy Rooftop / Utility',
    cellTechnology: 'Poly / Mono PERC',
    techCategory: 'legacy',
    efficiencyLabel: '19.0% – 21.0%',
    efficiencyMaxPct: 21.0,
    minRateInrPerW: 21,
    maxRateInrPerW: 26,
    avgRateInrPerW: 23.5,
    warrantyLabel: '10 yrs / 25 yrs',
    productWarrantyMaxYrs: 10,
    outputWarrantyMaxYrs: 25,
    keyDifference: 'Legacy Indian solar pioneer with limited active retail distribution today.',
  },
]

export const MARKET_AVG_RATE_INR_PER_W = Number(
  (
    SOLAR_PANEL_BRANDS.reduce((sum, b) => sum + b.avgRateInrPerW, 0) /
    SOLAR_PANEL_BRANDS.length
  ).toFixed(1),
)
