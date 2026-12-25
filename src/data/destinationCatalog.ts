/**
 * Curated destination field-guide catalog used by the /destinations hub,
 * related-guide internal links, and SSR metadata fallbacks.
 */

export const RESEARCH_GUIDE_SLUGS = [
  'best-ai-travel-planner-apps-2026',
  'best-apps-to-plan-a-trip-2026',
  'how-to-build-a-realistic-ai-travel-itinerary',
  'best-ai-travel-planner-for-a-personalized-vacation',
  'chatgpt-vs-dedicated-ai-travel-planner',
  'which-travel-planning-apps-are-really-free',
] as const;

export type DestinationRegion =
  | 'Oceania'
  | 'Europe'
  | 'Asia'
  | 'Americas'
  | 'Africa & Middle East';

export interface DestinationGuideEntry {
  slug: string;
  title: string;
  description: string;
  destination: string;
  city: string;
  region: DestinationRegion;
  carFree: boolean;
}

export const DESTINATION_GUIDES: DestinationGuideEntry[] = [
  {
    slug: 'three-days-in-sydney-without-a-car',
    title: 'Three Days in Sydney Without a Car',
    description:
      'Opal ferries, harbour walks, and neighborhood clusters across The Rocks, Manly, Surry Hills, and Bondi.',
    destination: 'Sydney, Australia',
    city: 'Sydney',
    region: 'Oceania',
    carFree: true,
  },
  {
    slug: 'queenstown-central-otago-new-zealand-guide',
    title: 'Queenstown & Central Otago Field Guide',
    description:
      'Lakeside trails, Gibbston Valley vineyards, Arrowtown lanes, and local dining in Central Otago.',
    destination: 'Queenstown & Central Otago, New Zealand',
    city: 'Queenstown',
    region: 'Oceania',
    carFree: false,
  },
  {
    slug: 'queenstown-6-day-queenstown-extreme-adventure-alpine-nature-escape',
    title: 'Queenstown 6-Day Alpine & Adventure Guide',
    description:
      'A six-day Queenstown alpine escape with Lake Wakatipu walks, Remarkables overlooks, and Arrowtown stops.',
    destination: 'Queenstown, New Zealand',
    city: 'Queenstown',
    region: 'Oceania',
    carFree: false,
  },
  {
    slug: 'paris-terracotta-bistros-eiffel-guide',
    title: 'Paris Left Bank Cafés & Walks',
    description:
      'Golden café terraces, side-street patisseries, and Left Bank walks across Saint-Germain and Rue Cler.',
    destination: 'Paris, France',
    city: 'Paris',
    region: 'Europe',
    carFree: true,
  },
  {
    slug: 'rome-trastevere-colosseum-golden-hour-guide',
    title: 'Rome on Foot: Colosseum, Monti & Trastevere',
    description:
      'A walkable Rome day with timed Colosseum entry, Rione Monti lunch, and Trastevere trattorias.',
    destination: 'Rome, Italy',
    city: 'Rome',
    region: 'Europe',
    carFree: true,
  },
  {
    slug: 'amalfi-coast-positano-cliffside-guide',
    title: 'Amalfi Coast: Positano, Ferries & Ravello',
    description:
      'Navigate Positano steps, Amalfi ferries, and Ravello gardens without coastal highway traffic.',
    destination: 'Amalfi Coast, Italy',
    city: 'Amalfi Coast',
    region: 'Europe',
    carFree: true,
  },
  {
    slug: 'santorini-oia-caldera-sunset-guide',
    title: 'Santorini: Oia Rim Trail & Pyrgos',
    description:
      'Walk the Oia-to-Fira rim trail, swim volcanic coves, and find tavernas away from sunset bottlenecks.',
    destination: 'Santorini, Greece',
    city: 'Santorini',
    region: 'Europe',
    carFree: true,
  },
  {
    slug: 'barcelona-gothic-quarter-gaudi-mosaic-guide',
    title: 'Barcelona Gothic Quarter & Gaudí Route',
    description:
      'Gothic Quarter lanes, Park Güell timing, El Born tapas, and a walkable Gaudí architecture route.',
    destination: 'Barcelona, Spain',
    city: 'Barcelona',
    region: 'Europe',
    carFree: true,
  },
  {
    slug: 'swiss-alps-zermatt-matterhorn-guide',
    title: 'Zermatt & Swiss Alps Field Guide',
    description:
      'Car-free Zermatt lanes, Gornergrat panoramic trains, glacial lakes, and alpine fondue chalets.',
    destination: 'Zermatt, Switzerland',
    city: 'Zermatt',
    region: 'Europe',
    carFree: true,
  },
  {
    slug: 'iceland-kirkjufell-snaefellsnes-northern-lights-guide',
    title: 'Iceland: Kirkjufell & Snæfellsnes',
    description:
      'Kirkjufell waterfall, Snæfellsnes coastal walks, and northern-lights timing west of Reykjavík.',
    destination: 'Kirkjufell, Iceland',
    city: 'Kirkjufell',
    region: 'Europe',
    carFree: false,
  },
  {
    slug: 'tokyo-asakusa-espresso-night-guide',
    title: 'Tokyo: Asakusa Lanterns & Coffee Bars',
    description:
      'Asakusa shrines at dusk, then Kiyosumi-Shirakawa third-wave coffee bars across the Sumida River.',
    destination: 'Tokyo, Japan',
    city: 'Tokyo',
    region: 'Asia',
    carFree: true,
  },
  {
    slug: 'mount-fuji-kawaguchiko-chureito-pagoda-guide',
    title: 'Mount Fuji: Kawaguchiko & Chureito Pagoda',
    description:
      'Chureito Pagoda sunrise, Lake Kawaguchiko itinerary, and Fuji Five Lakes pacing.',
    destination: 'Mount Fuji, Japan',
    city: 'Mount Fuji',
    region: 'Asia',
    carFree: false,
  },
  {
    slug: 'bali-ubud-highland-temples-rice-terraces-guide',
    title: 'Bali: Ubud Temples & Rice Terraces',
    description:
      'Ulun Danu Beratan, Ubud ridge walks, and Sidemen valley pacing away from south-coast traffic.',
    destination: 'Bali, Indonesia',
    city: 'Bali',
    region: 'Asia',
    carFree: false,
  },
  {
    slug: 'goa-india-10-day-luxury-travel-field-guide',
    title: 'Goa 10-Day Coastal & Heritage Guide',
    description:
      'North and South Goa beaches, Fontainhas heritage walks, spice estates, and coastal dining.',
    destination: 'Goa, India',
    city: 'Goa',
    region: 'Asia',
    carFree: false,
  },
  {
    slug: 'machu-picchu-sacred-valley-cloud-forest-guide',
    title: 'Machu Picchu & the Sacred Valley',
    description:
      'Acclimate in Ollantaytambo, then ride the Urubamba valley train to Machu Picchu.',
    destination: 'Machu Picchu, Peru',
    city: 'Machu Picchu',
    region: 'Americas',
    carFree: true,
  },
  {
    slug: 'banff-moraine-lake-canadian-rockies-guide',
    title: 'Banff & the Canadian Rockies',
    description:
      'Moraine Lake shuttle timing, Lake Louise, and Icefields Parkway pacing in Banff.',
    destination: 'Banff, Canada',
    city: 'Banff',
    region: 'Americas',
    carFree: false,
  },
  {
    slug: 'havana-vieja-malecon-classic-architecture-guide',
    title: 'Havana Vieja & the Malecón',
    description:
      'Habana Vieja plazas, Malecón sunset walks, and classic Havana music venues.',
    destination: 'Havana, Cuba',
    city: 'Havana',
    region: 'Americas',
    carFree: true,
  },
  {
    slug: 'marrakech-medina-saffron-courtyard-guide',
    title: 'Marrakech Medina Riads & Souks',
    description:
      'Riad courtyards, artisan souks, Atlas rooftop mint tea, and calm Medina morning walks.',
    destination: 'Marrakech, Morocco',
    city: 'Marrakech',
    region: 'Africa & Middle East',
    carFree: true,
  },
  {
    slug: 'cape-town-bo-kaap-table-mountain-coastal-guide',
    title: 'Cape Town: Bo-Kaap, Table Mountain & Coast',
    description:
      'Table Mountain cableway timing, Bo-Kaap walks, and Chapman’s Peak coastal pacing.',
    destination: 'Cape Town, South Africa',
    city: 'Cape Town',
    region: 'Africa & Middle East',
    carFree: false,
  },
  {
    slug: 'cappadocia-goreme-balloon-valleys-cave-guide',
    title: 'Cappadocia Balloons & Cave Valleys',
    description:
      'Göreme sunrise balloons, Rose Valley hikes, and Uçhisar Castle viewpoints.',
    destination: 'Cappadocia, Turkey',
    city: 'Cappadocia',
    region: 'Africa & Middle East',
    carFree: false,
  },
];

const RESEARCH_SLUG_SET = new Set<string>(RESEARCH_GUIDE_SLUGS);

export function isResearchGuideSlug(slug: string): boolean {
  return RESEARCH_SLUG_SET.has((slug || '').trim().toLowerCase());
}

export function getDestinationGuideBySlug(slug: string): DestinationGuideEntry | undefined {
  const normalized = (slug || '').trim().toLowerCase();
  if (normalized === 'sydney-australia-field-guide') {
    return DESTINATION_GUIDES.find((entry) => entry.slug === 'three-days-in-sydney-without-a-car');
  }
  return DESTINATION_GUIDES.find((entry) => entry.slug === normalized);
}

export function listDestinationRegions(): DestinationRegion[] {
  const seen = new Set<DestinationRegion>();
  const regions: DestinationRegion[] = [];
  for (const entry of DESTINATION_GUIDES) {
    if (!seen.has(entry.region)) {
      seen.add(entry.region);
      regions.push(entry.region);
    }
  }
  return regions;
}

export function getRelatedDestinationGuides(
  currentSlug: string,
  limit = 6
): DestinationGuideEntry[] {
  const current = getDestinationGuideBySlug(currentSlug);
  const others = DESTINATION_GUIDES.filter((entry) => entry.slug !== current?.slug);
  if (!current) {
    return others.filter((entry) => entry.carFree).slice(0, limit);
  }

  const sameRegion = others.filter((entry) => entry.region === current.region);
  const carFreeElsewhere = others.filter(
    (entry) => entry.carFree && entry.region !== current.region
  );
  const remainder = others.filter(
    (entry) => entry.region !== current.region && !entry.carFree
  );
  return [...sameRegion, ...carFreeElsewhere, ...remainder].slice(0, limit);
}

export function buildPlannerHref(destination: string): string {
  const dest = (destination || '').trim();
  return dest ? `/?destination=${encodeURIComponent(dest)}` : '/';
}

export function cityFromDestination(destination: string): string {
  return (destination || '').split(',')[0]?.trim() || destination || 'your destination';
}
