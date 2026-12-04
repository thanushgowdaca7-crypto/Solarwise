export interface SolarProvider {
  id: string
  name: string
  city: string
  category: string
  location: string
  address?: string
  phone: string
  websiteUrl?: string
  sourceLabel: string
  sourceUrl?: string
}

export const SOLAR_PROVIDERS: SolarProvider[] = [
  {
    id: 'mysuru-smarteco',
    name: 'SmartEco Power Systems Pvt. Ltd.',
    city: 'Mysuru',
    category: 'Solar EPC / Rooftop installation',
    location: 'Kalidasa Road, Mysuru',
    phone: '+91 98803 96022',
    websiteUrl: 'https://www.smarteco.in/',
    sourceLabel: 'SmartEco Solar Power Systems',
  },
  {
    id: 'mysuru-solarbee',
    name: 'SolarBee',
    city: 'Mysuru',
    category: 'Rooftop solar installer',
    location: 'Visveshwara Nagar, Mysuru',
    phone: '+91 81055 49974',
    websiteUrl: 'https://solarbee.in/',
    sourceLabel: 'e.nergy.in',
  },
  {
    id: 'mysuru-sri-kotak',
    name: 'Sri Kotak Systems',
    city: 'Mysuru',
    category: 'Residential rooftop solar installer',
    location: 'Ramakrishna Nagar, Mysuru',
    address: '99, Udayaravi Road, DVC Layout',
    phone: '+91 82142 81939',
    sourceLabel: 'Go Solar Index',
  },
  {
    id: 'mysuru-svb-solar',
    name: 'S.V.B Solar Projects',
    city: 'Mysuru',
    category: 'Solar installation provider',
    location: 'Alanahalli, Mysuru',
    address: '246/201, 1st Floor, near Bus Stop, Alanahalli',
    phone: '+91 97409 30614',
    sourceLabel: 'Mysuru Directory',
    sourceUrl: 'https://www.mysuru.directory/listing-category/solar-service-providers',
  },
  {
    id: 'mysuru-tata-power-reinvigorate',
    name: 'Tata Power Solar – Re-Invigorate Ventures Pvt. Ltd.',
    city: 'Mysuru',
    category: 'Rooftop solar provider',
    location: 'Saraswathipuram, Mysuru',
    address: '2nd Floor, BST Arcade, 71, Sahukar Chennaiah Road',
    phone: '+91 96069 75001',
    sourceLabel: 'Mysuru Directory',
    sourceUrl: 'https://www.mysuru.directory/listing-category/solar-service-providers',
  },
  {
    id: 'mysuru-surya-solar',
    name: 'SURYA SOLAR ENERGY SYSTEMS',
    city: 'Mysuru',
    category: 'Solar energy provider',
    location: 'Bogadi, Mysuru',
    address: '194, 7th Cross, Telecom Layout',
    phone: '0821 355 1856',
    sourceLabel: 'Mysuru Directory',
    sourceUrl: 'https://www.mysuru.directory/listing-category/solar-service-providers',
  },
]

export function getAvailableProviderCities(): string[] {
  return Array.from(new Set(SOLAR_PROVIDERS.map((p) => p.city)))
}

export function getProvidersByCity(city: string): SolarProvider[] {
  const normalized = city.trim().toLowerCase()
  return SOLAR_PROVIDERS.filter((p) => p.city.toLowerCase() === normalized)
}
