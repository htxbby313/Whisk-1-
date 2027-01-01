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

export type DestinationVibe = 'coastal' | 'alpine' | 'city' | 'heritage';
export type DestinationPace = 'weekend' | 'deep-dive';

export interface DestinationGuideEntry {
  slug: string;
  title: string;
  description: string;
  destination: string;
  city: string;
  country: string;
  region: DestinationRegion;
  carFree: boolean;
  imageKey: string;
  imageAlt: string;
  daysLabel: string;
  transitStyle: string;
  vibe: DestinationVibe;
  pace: DestinationPace;
  neighborhoods: string[];
  highlights: string[];
}

export const DESTINATION_GUIDES: DestinationGuideEntry[] = [
  {
    slug: 'three-days-in-sydney-without-a-car',
    title: 'Three Days in Sydney Without a Car',
    description:
      'Opal ferries, harbour walks, and neighborhood clusters across The Rocks, Manly, Surry Hills, and Bondi.',
    destination: 'Sydney, Australia',
    city: 'Sydney',
    country: 'Australia',
    region: 'Oceania',
    carFree: true,
    imageKey: 'sydney',
    imageAlt: 'Sydney Opera House and Harbour Bridge at sunset',
    daysLabel: '3 days',
    transitStyle: 'Ferries & light rail',
    vibe: 'coastal',
    pace: 'weekend',
    neighborhoods: ['The Rocks', 'Manly', 'Surry Hills', 'Bondi'],
    highlights: ['F1 Manly Ferry', 'Bondi to Bronte walk', 'Surry Hills dining'],
  },
  {
    slug: 'queenstown-central-otago-new-zealand-guide',
    title: 'Queenstown & Central Otago Field Guide',
    description:
      'Lakeside trails, Gibbston Valley vineyards, Arrowtown lanes, and local dining in Central Otago.',
    destination: 'Queenstown & Central Otago, New Zealand',
    city: 'Queenstown',
    country: 'New Zealand',
    region: 'Oceania',
    carFree: false,
    imageKey: 'queenstown',
    imageAlt: 'Queenstown waterfront and Lake Wakatipu with alpine hills',
    daysLabel: '4 days',
    transitStyle: 'Lake town + day trips',
    vibe: 'alpine',
    pace: 'deep-dive',
    neighborhoods: ['Queenstown Bay', 'Arrowtown', 'Gibbston Valley'],
    highlights: ['Lake Wakatipu', 'Arrowtown lanes', 'Gibbston wine'],
  },
  {
    slug: 'queenstown-6-day-queenstown-extreme-adventure-alpine-nature-escape',
    title: 'Queenstown 6-Day Alpine & Adventure Guide',
    description:
      'A six-day Queenstown alpine escape with Lake Wakatipu walks, Remarkables overlooks, and Arrowtown stops.',
    destination: 'Queenstown, New Zealand',
    city: 'Queenstown',
    country: 'New Zealand',
    region: 'Oceania',
    carFree: false,
    imageKey: 'queenstown-remarkables',
    imageAlt: 'The Remarkables mountain range rising above Queenstown, New Zealand',
    daysLabel: '6 days',
    transitStyle: 'Alpine adventure',
    vibe: 'alpine',
    pace: 'deep-dive',
    neighborhoods: ['Queenstown Bay', 'Arrowtown', 'The Remarkables'],
    highlights: ['Lake walks', 'Remarkables views', 'Arrowtown'],
  },
  {
    slug: 'paris-terracotta-bistros-eiffel-guide',
    title: 'Paris Left Bank Cafés & Walks',
    description:
      'Golden café terraces, side-street patisseries, and Left Bank walks across Saint-Germain and Rue Cler.',
    destination: 'Paris, France',
    city: 'Paris',
    country: 'France',
    region: 'Europe',
    carFree: true,
    imageKey: 'paris',
    imageAlt: 'Eiffel Tower above Paris rooftops at golden hour',
    daysLabel: '3 days',
    transitStyle: 'Metro & walking',
    vibe: 'city',
    pace: 'weekend',
    neighborhoods: ['Saint-Germain', 'Rue Cler', 'Le Marais'],
    highlights: ['Left Bank cafés', 'Rue Cler market', 'Eiffel walks'],
  },
  {
    slug: 'rome-trastevere-colosseum-golden-hour-guide',
    title: 'Rome on Foot: Colosseum, Monti & Trastevere',
    description:
      'A walkable Rome day with timed Colosseum entry, Rione Monti lunch, and Trastevere trattorias.',
    destination: 'Rome, Italy',
    city: 'Rome',
    country: 'Italy',
    region: 'Europe',
    carFree: true,
    imageKey: 'rome',
    imageAlt: 'The Colosseum in Rome at sunset',
    daysLabel: '1–3 days',
    transitStyle: 'Walking & metro',
    vibe: 'heritage',
    pace: 'weekend',
    neighborhoods: ['Colosseum', 'Rione Monti', 'Trastevere'],
    highlights: ['Timed Colosseum entry', 'Monti lunch', 'Trastevere dinner'],
  },
  {
    slug: 'amalfi-coast-positano-cliffside-guide',
    title: 'Amalfi Coast: Positano, Ferries & Ravello',
    description:
      'Navigate Positano steps, Amalfi ferries, and Ravello gardens without coastal highway traffic.',
    destination: 'Amalfi Coast, Italy',
    city: 'Amalfi Coast',
    country: 'Italy',
    region: 'Europe',
    carFree: true,
    imageKey: 'amalfi',
    imageAlt: 'Cliffside houses of Positano on the Amalfi Coast',
    daysLabel: '3 days',
    transitStyle: 'Ferries & walking',
    vibe: 'coastal',
    pace: 'weekend',
    neighborhoods: ['Positano', 'Amalfi', 'Ravello'],
    highlights: ['Positano steps', 'Coastal ferries', 'Ravello gardens'],
  },
  {
    slug: 'santorini-oia-caldera-sunset-guide',
    title: 'Santorini: Oia Rim Trail & Pyrgos',
    description:
      'Walk the Oia-to-Fira rim trail, swim volcanic coves, and find tavernas away from sunset bottlenecks.',
    destination: 'Santorini, Greece',
    city: 'Santorini',
    country: 'Greece',
    region: 'Europe',
    carFree: true,
    imageKey: 'santorini',
    imageAlt: 'Blue-domed churches overlooking the Santorini caldera in Oia',
    daysLabel: '3 days',
    transitStyle: 'Caldera walking',
    vibe: 'coastal',
    pace: 'weekend',
    neighborhoods: ['Oia', 'Fira', 'Pyrgos'],
    highlights: ['Oia rim trail', 'Volcanic coves', 'Pyrgos tavernas'],
  },
  {
    slug: 'barcelona-gothic-quarter-gaudi-mosaic-guide',
    title: 'Barcelona Gothic Quarter & Gaudí Route',
    description:
      'Gothic Quarter lanes, Park Güell timing, El Born tapas, and a walkable Gaudí architecture route.',
    destination: 'Barcelona, Spain',
    city: 'Barcelona',
    country: 'Spain',
    region: 'Europe',
    carFree: true,
    imageKey: 'barcelona',
    imageAlt: 'Mosaic terrace and city view at Park Güell in Barcelona',
    daysLabel: '3 days',
    transitStyle: 'Metro & walking',
    vibe: 'city',
    pace: 'weekend',
    neighborhoods: ['Gothic Quarter', 'El Born', 'Park Güell'],
    highlights: ['Gothic lanes', 'Park Güell', 'El Born tapas'],
  },
  {
    slug: 'swiss-alps-zermatt-matterhorn-guide',
    title: 'Zermatt & Swiss Alps Field Guide',
    description:
      'Car-free Zermatt lanes, Gornergrat panoramic trains, glacial lakes, and alpine fondue chalets.',
    destination: 'Zermatt, Switzerland',
    city: 'Zermatt',
    country: 'Switzerland',
    region: 'Europe',
    carFree: true,
    imageKey: 'zermatt',
    imageAlt: 'The Matterhorn rising above Zermatt in the Swiss Alps',
    daysLabel: '3 days',
    transitStyle: 'Car-free village trains',
    vibe: 'alpine',
    pace: 'weekend',
    neighborhoods: ['Zermatt village', 'Gornergrat', 'Sunnegga'],
    highlights: ['Matterhorn views', 'Gornergrat railway', 'Village lanes'],
  },
  {
    slug: 'iceland-kirkjufell-snaefellsnes-northern-lights-guide',
    title: 'Iceland: Kirkjufell & Snæfellsnes',
    description:
      'Kirkjufell waterfall, Snæfellsnes coastal walks, and northern-lights timing west of Reykjavík.',
    destination: 'Kirkjufell, Iceland',
    city: 'Kirkjufell',
    country: 'Iceland',
    region: 'Europe',
    carFree: false,
    imageKey: 'iceland',
    imageAlt: 'Kirkjufell mountain and waterfall on Iceland’s Snæfellsnes peninsula',
    daysLabel: '2–3 days',
    transitStyle: 'Coastal road trip',
    vibe: 'coastal',
    pace: 'weekend',
    neighborhoods: ['Kirkjufell', 'Grundarfjörður', 'Snæfellsnes'],
    highlights: ['Kirkjufellsfoss', 'Snæfellsnes coast', 'Northern lights'],
  },
  {
    slug: 'tokyo-asakusa-espresso-night-guide',
    title: 'Tokyo: Asakusa Lanterns & Coffee Bars',
    description:
      'Asakusa shrines at dusk, then Kiyosumi-Shirakawa third-wave coffee bars across the Sumida River.',
    destination: 'Tokyo, Japan',
    city: 'Tokyo',
    country: 'Japan',
    region: 'Asia',
    carFree: true,
    imageKey: 'tokyo',
    imageAlt: 'Senso-ji temple hall in Asakusa, Tokyo',
    daysLabel: '3 days',
    transitStyle: 'Rail & walking',
    vibe: 'city',
    pace: 'weekend',
    neighborhoods: ['Asakusa', 'Kiyosumi-Shirakawa', 'Shibuya'],
    highlights: ['Asakusa dusk', 'Sumida coffee bars', 'Neighborhood rail'],
  },
  {
    slug: 'mount-fuji-kawaguchiko-chureito-pagoda-guide',
    title: 'Mount Fuji: Kawaguchiko & Chureito Pagoda',
    description:
      'Chureito Pagoda sunrise, Lake Kawaguchiko itinerary, and Fuji Five Lakes pacing.',
    destination: 'Mount Fuji, Japan',
    city: 'Mount Fuji',
    country: 'Japan',
    region: 'Asia',
    carFree: false,
    imageKey: 'fuji',
    imageAlt: 'Chureito Pagoda framed by cherry blossoms with Mount Fuji behind',
    daysLabel: '2–3 days',
    transitStyle: 'Lake towns & rail',
    vibe: 'alpine',
    pace: 'weekend',
    neighborhoods: ['Kawaguchiko', 'Chureito', 'Fuji Five Lakes'],
    highlights: ['Chureito sunrise', 'Lake Kawaguchiko', 'Fuji viewpoints'],
  },
  {
    slug: 'bali-ubud-highland-temples-rice-terraces-guide',
    title: 'Bali: Ubud Temples & Rice Terraces',
    description:
      'Ulun Danu Beratan, Ubud ridge walks, and Sidemen valley pacing away from south-coast traffic.',
    destination: 'Bali, Indonesia',
    city: 'Bali',
    country: 'Indonesia',
    region: 'Asia',
    carFree: false,
    imageKey: 'bali',
    imageAlt: 'Ulun Danu Beratan temple on a lake in Bali',
    daysLabel: '4 days',
    transitStyle: 'Highland day routes',
    vibe: 'heritage',
    pace: 'deep-dive',
    neighborhoods: ['Ubud', 'Bedugul', 'Sidemen'],
    highlights: ['Ulun Danu Beratan', 'Ubud ridges', 'Rice terraces'],
  },
  {
    slug: 'goa-india-10-day-luxury-travel-field-guide',
    title: 'Goa 10-Day Coastal & Heritage Guide',
    description:
      'North and South Goa beaches, Fontainhas heritage walks, spice estates, and coastal dining.',
    destination: 'Goa, India',
    city: 'Goa',
    country: 'India',
    region: 'Asia',
    carFree: false,
    imageKey: 'goa',
    imageAlt: 'Mandrem Beach and river mouth on the Goa coast in India',
    daysLabel: '10 days',
    transitStyle: 'Coastal deep dive',
    vibe: 'coastal',
    pace: 'deep-dive',
    neighborhoods: ['Fontainhas', 'North Goa beaches', 'South Goa'],
    highlights: ['Goa beaches', 'Fontainhas lanes', 'Spice estates'],
  },
  {
    slug: 'machu-picchu-sacred-valley-cloud-forest-guide',
    title: 'Machu Picchu & the Sacred Valley',
    description:
      'Acclimate in Ollantaytambo, then ride the Urubamba valley train to Machu Picchu.',
    destination: 'Machu Picchu, Peru',
    city: 'Machu Picchu',
    country: 'Peru',
    region: 'Americas',
    carFree: true,
    imageKey: 'machupicchu',
    imageAlt: 'Machu Picchu citadel terraces in the Peruvian Andes',
    daysLabel: '4 days',
    transitStyle: 'Valley train',
    vibe: 'heritage',
    pace: 'deep-dive',
    neighborhoods: ['Ollantaytambo', 'Aguas Calientes', 'Sacred Valley'],
    highlights: ['Sacred Valley acclimatizing', 'Urubamba train', 'Citadel circuits'],
  },
  {
    slug: 'banff-moraine-lake-canadian-rockies-guide',
    title: 'Banff & the Canadian Rockies',
    description:
      'Moraine Lake shuttle timing, Lake Louise, and Icefields Parkway pacing in Banff.',
    destination: 'Banff, Canada',
    city: 'Banff',
    country: 'Canada',
    region: 'Americas',
    carFree: false,
    imageKey: 'banff',
    imageAlt: 'Moraine Lake and the Valley of the Ten Peaks in Banff',
    daysLabel: '4 days',
    transitStyle: 'Shuttle & parkway',
    vibe: 'alpine',
    pace: 'deep-dive',
    neighborhoods: ['Banff town', 'Lake Louise', 'Moraine Lake'],
    highlights: ['Moraine Lake', 'Lake Louise', 'Icefields Parkway'],
  },
  {
    slug: 'havana-vieja-malecon-classic-architecture-guide',
    title: 'Havana Vieja & the Malecón',
    description:
      'Habana Vieja plazas, Malecón sunset walks, and classic Havana music venues.',
    destination: 'Havana, Cuba',
    city: 'Havana',
    country: 'Cuba',
    region: 'Americas',
    carFree: true,
    imageKey: 'havana',
    imageAlt: 'Classic cars and colorful street architecture in Havana',
    daysLabel: '3 days',
    transitStyle: 'Walking & classic cars',
    vibe: 'heritage',
    pace: 'weekend',
    neighborhoods: ['Habana Vieja', 'Malecón', 'Vedado'],
    highlights: ['Plaza Vieja', 'Malecón sunset', 'Live music'],
  },
  {
    slug: 'marrakech-medina-saffron-courtyard-guide',
    title: 'Marrakech Medina Riads & Souks',
    description:
      'Riad courtyards, artisan souks, Atlas rooftop mint tea, and calm Medina morning walks.',
    destination: 'Marrakech, Morocco',
    city: 'Marrakech',
    country: 'Morocco',
    region: 'Africa & Middle East',
    carFree: true,
    imageKey: 'marrakech',
    imageAlt: 'Sunlit riad courtyard in the Marrakech Medina',
    daysLabel: '3 days',
    transitStyle: 'Medina walking',
    vibe: 'heritage',
    pace: 'weekend',
    neighborhoods: ['Medina', 'Mouassine', 'Kasbah'],
    highlights: ['Riad courtyards', 'Artisan souks', 'Rooftop mint tea'],
  },
  {
    slug: 'cape-town-bo-kaap-table-mountain-coastal-guide',
    title: 'Cape Town: Bo-Kaap, Table Mountain & Coast',
    description:
      'Table Mountain cableway timing, Bo-Kaap walks, and Chapman’s Peak coastal pacing.',
    destination: 'Cape Town, South Africa',
    city: 'Cape Town',
    country: 'South Africa',
    region: 'Africa & Middle East',
    carFree: false,
    imageKey: 'capetown',
    imageAlt: 'Colorful Bo-Kaap houses with Table Mountain behind in Cape Town',
    daysLabel: '4 days',
    transitStyle: 'City + coastal drives',
    vibe: 'coastal',
    pace: 'deep-dive',
    neighborhoods: ['Bo-Kaap', 'City Bowl', 'Atlantic coast'],
    highlights: ['Table Mountain', 'Bo-Kaap', 'Chapman’s Peak'],
  },
  {
    slug: 'cappadocia-goreme-balloon-valleys-cave-guide',
    title: 'Cappadocia Balloons & Cave Valleys',
    description:
      'Göreme sunrise balloons, Rose Valley hikes, and Uçhisar Castle viewpoints.',
    destination: 'Cappadocia, Turkey',
    city: 'Cappadocia',
    country: 'Turkey',
    region: 'Africa & Middle East',
    carFree: false,
    imageKey: 'cappadocia',
    imageAlt: 'Hot air balloons rising over Cappadocia fairy chimneys at sunrise',
    daysLabel: '3 days',
    transitStyle: 'Valley walks',
    vibe: 'heritage',
    pace: 'weekend',
    neighborhoods: ['Göreme', 'Rose Valley', 'Uçhisar'],
    highlights: ['Sunrise balloons', 'Rose Valley hike', 'Cave viewpoints'],
  },
  {
    slug: 'a-week-in-athens-greece',
    title: 'A Week in Athens, Greece',
    description:
      'A 7-day Athens itinerary with Acropolis tickets, Plaka, Pangrati, the Ancient Agora, and a Cape Sounion day trip.',
    destination: 'Athens, Greece',
    city: 'Athens',
    country: 'Greece',
    region: 'Europe',
    carFree: true,
    imageKey: 'athens',
    imageAlt: 'The Parthenon on the Acropolis of Athens, Greece',
    daysLabel: '7 days',
    transitStyle: 'Metro and walking',
    vibe: 'heritage',
    pace: 'deep-dive',
    neighborhoods: ['Plaka', 'Ancient Agora', 'Pangrati', 'Cape Sounion'],
    highlights: ['Acropolis timed entry', 'Acropolis Museum', 'Cape Sounion day trip'],
  },
  {
    slug: 'two-days-in-johannesburg-south-africa',
    title: '2 Days in Johannesburg, South Africa',
    description:
      'A 2-day Johannesburg trip from O.R. Tambo on the Gautrain, with Sandton, Rosebank, the Apartheid Museum, and Constitution Hill.',
    destination: 'Johannesburg, South Africa',
    city: 'Johannesburg',
    country: 'South Africa',
    region: 'Africa & Middle East',
    carFree: false,
    imageKey: 'johannesburg',
    imageAlt: 'Sandton skyline in Johannesburg, South Africa',
    daysLabel: '2 days',
    transitStyle: 'Gautrain and road transfers',
    vibe: 'city',
    pace: 'weekend',
    neighborhoods: ['Sandton', 'Rosebank', 'Constitution Hill'],
    highlights: ['Gautrain airport link', 'Apartheid Museum', 'Constitution Hill'],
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

export function listDestinationRegions(guides: DestinationGuideEntry[] = DESTINATION_GUIDES): DestinationRegion[] {
  const seen = new Set<DestinationRegion>();
  const regions: DestinationRegion[] = [];
  for (const entry of guides) {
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
    return others.slice(0, limit);
  }

  const sameRegion = others.filter((entry) => entry.region === current.region);
  const sameVibe = others.filter(
    (entry) => entry.region !== current.region && entry.vibe === current.vibe
  );
  const remainder = others.filter(
    (entry) => entry.region !== current.region && entry.vibe !== current.vibe
  );
  return [...sameRegion, ...sameVibe, ...remainder].slice(0, limit);
}

export function buildPlannerHref(destination: string): string {
  const dest = (destination || '').trim();
  return dest ? `/?destination=${encodeURIComponent(dest)}` : '/';
}

export function cityFromDestination(destination: string): string {
  return (destination || '').split(',')[0]?.trim() || destination || 'your destination';
}

export function getDestinationPublicImage(imageKey: string): string {
  return `/img/destinations/${imageKey}.webp`;
}

export function getDestinationPublicImageSrcSet(imageKey: string): string {
  return `/img/destinations/${imageKey}-640.webp 640w, /img/destinations/${imageKey}.webp 1200w`;
}

export function destinationSearchHaystack(entry: DestinationGuideEntry): string {
  return [
    entry.title,
    entry.destination,
    entry.city,
    entry.country,
    entry.region,
    entry.description,
    entry.transitStyle,
    entry.vibe,
    entry.pace,
    ...entry.neighborhoods,
    ...entry.highlights,
  ]
    .join(' ')
    .toLowerCase();
}
