import type { VerificationStatus } from '../../types';

const SYDNEY_HERO_IMAGE = '/img/destinations/sydney.webp';
const ROME_HERO_IMAGE = '/img/destinations/rome.webp';
const TOKYO_HERO_IMAGE = '/img/destinations/tokyo.webp';

export interface SampleStop {
  id: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  timeWindow: string;
  name: string;
  neighborhood: string;
  transitEstimate: string;
  budgetHint: string;
  description: string;
  tip: string;
  officialUrl: string;
  officialLabel: string;
  mapsUrl: string;
  latitude: number;
  longitude: number;
  verificationStatus: VerificationStatus;
}

export interface SampleItineraryData {
  slug: string;
  destination: string;
  cityShort: string;
  headline: string;
  subtitle: string;
  budgetBand: string;
  pace: string;
  heroImageUrl: string;
  heroAlt: string;
  verificationStatus: VerificationStatus;
  dayTitle: string;
  seoTitle: string;
  seoDescription: string;
  localLawNote: string;
  guideSlug: string;
  lastChecked: string;
  stops: SampleStop[];
  remainingDaysOutline: Array<{
    dayNumber: number;
    title: string;
    focus: string;
  }>;
}

export const SAMPLE_PREVIEW_SLUGS = ['sydney', 'rome', 'tokyo'] as const;
export type SamplePreviewSlug = (typeof SAMPLE_PREVIEW_SLUGS)[number];

export function isSamplePreviewSlug(value?: string | null): value is SamplePreviewSlug {
  const normalized = (value || '').trim().toLowerCase();
  return (SAMPLE_PREVIEW_SLUGS as readonly string[]).includes(normalized);
}

export const SYDNEY_SAMPLE_ITINERARY: SampleItineraryData = {
  slug: 'sydney',
  destination: 'Sydney, Australia',
  cityShort: 'Sydney',
  headline: 'A day in Sydney, at your pace',
  subtitle: 'Example itinerary · Not personalized to your dates',
  budgetBand: 'Mid-range · Approx. $95–$165 USD/day (excl. lodging)',
  pace: 'Balanced walking & harbor ferries',
  heroImageUrl: SYDNEY_HERO_IMAGE,
  heroAlt: 'Sydney Opera House and Sydney Harbour waterfront',
  verificationStatus: 'suggested',
  dayTitle: 'Day 1 Example · Circular Quay, The Rocks, Harbour Ferry & Surry Hills',
  seoTitle: 'A Day in Sydney: Free Sample Itinerary | Whisk',
  seoDescription:
    'Explore a complete sample day in Sydney with morning, afternoon, and evening stops, approximate transit times, and budget guidance. No account or card needed.',
  localLawNote:
    'Tap a contactless card on the F1 at Circular Quay Wharf 3. Adult F1 Manly ferry is $9.20 AUD. Adult daily Opal caps are $19.30 AUD Monday to Thursday and $9.65 AUD Friday to Sunday and public holidays. Confirm current fares on transportnsw.info.',
  guideSlug: 'three-days-in-sydney-without-a-car',
  lastChecked: '2026-12-06',
  stops: [
    {
      id: 'sydney-morning-1',
      period: 'Morning',
      timeWindow: '8:30 AM – 10:30 AM',
      name: 'The Rocks Laneways & Sydney Opera House Forecourt',
      neighborhood: 'The Rocks & Circular Quay',
      transitEstimate: 'Approx. 10–15 min walk from Circular Quay Station',
      budgetHint: 'Free walk · Coffee & pastry approx. $10–$16 AUD',
      description:
        'Start before mid-morning tour crowds along Nurses Walk and sandstone alleyways in The Rocks, grab a flat white near George Street, and loop around Circular Quay to the Opera House forecourt and Royal Botanic Garden gate.',
      tip: 'Confirm Opera House tour schedules and forecourt event closures before heading over.',
      officialUrl: 'https://www.sydneyoperahouse.com/visit',
      officialLabel: 'Sydney Opera House Visitor Info',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sydney+Opera+House+Bennelong+Point+Sydney',
      latitude: -33.8568,
      longitude: 151.2153,
      verificationStatus: 'suggested',
    },
    {
      id: 'sydney-afternoon-1',
      period: 'Afternoon',
      timeWindow: '12:00 PM – 4:30 PM',
      name: 'Circular Quay to Manly Ferry & Shelly Beach Coastal Walk',
      neighborhood: 'Sydney Harbour & Manly',
      transitEstimate: 'Approx. 30 min ferry each way (F1 Manly, Wharf 3) · Approx. 20 min coastal walk',
      budgetHint: 'Adult F1 Manly ferry $9.20 AUD each way (trips over 9 km) · Lunch approx. $25–$40 AUD',
      description:
        'Ride the F1 public ferry across Sydney Harbour past the Heads to Manly Wharf. Walk along The Corso to Manly Beach and continue on the flat paved Marine Parade boardwalk toward Shelly Beach for calm cove views.',
      tip: 'Check live Transport for NSW ferry timetables and swell advisories on windy days.',
      officialUrl: 'https://transportnsw.info/routes/ferry',
      officialLabel: 'Transport for NSW Ferries',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Manly+Wharf+Sydney+NSW',
      latitude: -33.8004,
      longitude: 151.2845,
      verificationStatus: 'suggested',
    },
    {
      id: 'sydney-evening-1',
      period: 'Evening',
      timeWindow: '6:30 PM – 9:30 PM',
      name: 'Surry Hills Neighborhood Dinner & Crown Street Stroll',
      neighborhood: 'Surry Hills',
      transitEstimate: 'Approx. 12–18 min light rail (L2/L3 from Circular Quay) + 6 min walk',
      budgetHint: 'Dinner & drink approx. $55–$90 AUD per person',
      description:
        'Head inland to Surry Hills for terrace-lined streets and independent dining along Crown and Bourke Streets. Pair a casual wood-fired dinner or modern Australian bistro with a relaxed nightcap nearby.',
      tip: 'Popular Surry Hills dining rooms often book out days ahead. Confirm hours and reservations directly with the venue.',
      officialUrl: 'https://www.sydney.com/destinations/sydney/sydney-city/surry-hills',
      officialLabel: 'Surry Hills Local Guide',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Crown+Street+Surry+Hills+Sydney',
      latitude: -33.8861,
      longitude: 151.2139,
      verificationStatus: 'suggested',
    },
  ],
  remainingDaysOutline: [
    {
      dayNumber: 2,
      title: 'Coastal Cliffs & Eastern Suburbs',
      focus: 'Bondi to Coogee headland walk timing, Paddington boutiques, and harbor sunset options tailored to your dates.',
    },
    {
      dayNumber: 3,
      title: 'Neighborhood Culture & Day-Trip Options',
      focus: 'Barangaroo waterfront, Newtown dining, or a Blue Mountains rail excursion paced to your budget and energy.',
    },
  ],
};

export const ROME_SAMPLE_ITINERARY: SampleItineraryData = {
  slug: 'rome',
  destination: 'Rome, Italy',
  cityShort: 'Rome',
  headline: 'A day in Rome, on foot',
  subtitle: 'Example itinerary · Not personalized to your dates',
  budgetBand: 'Mid-range · Approx. $90–$160 USD/day (excl. lodging)',
  pace: 'Walkable historic center with one timed ticket',
  heroImageUrl: ROME_HERO_IMAGE,
  heroAlt: 'The Colosseum in Rome at sunset',
  verificationStatus: 'suggested',
  dayTitle: 'Day 1 Example · Colosseum, Rione Monti & Trastevere',
  seoTitle: 'A Day in Rome: Free Sample Itinerary | Whisk',
  seoDescription:
    'See a free Day 1 Rome itinerary with timed Colosseum entry, Rione Monti lunch, and Trastevere dinner, plus transit times and local booking notes.',
  localLawNote:
    'Book Colosseum tickets on the official ticketing.colosseo.it site, not street resellers. Cover shoulders and knees in churches, and follow Rome ZTL driving limits if you rent a car.',
  guideSlug: 'rome-trastevere-colosseum-golden-hour-guide',
  lastChecked: '2026-12-06',
  stops: [
    {
      id: 'rome-morning-1',
      period: 'Morning',
      timeWindow: '8:30 AM – 11:00 AM',
      name: 'Colosseum, Roman Forum & Palatine Hill',
      neighborhood: 'Celio & Roman Forum',
      transitEstimate: 'Metro Line B to Colosseo, then a short walk to the timed entrance',
      budgetHint: 'Standard 24-hour combined ticket approx. €18. Confirm current price on colosseo.it',
      description:
        'Enter at Piazza del Colosseo on a timed ticket, then walk the Roman Forum and Palatine Hill before midday heat. Keep this block to one archaeological park so the rest of the day stays on foot.',
      tip: 'Reserve the official timed ticket before you travel. Street sellers around the Colosseum are not the official channel.',
      officialUrl: 'https://ticketing.colosseo.it/',
      officialLabel: 'Official Colosseum tickets',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Colosseum+Piazza+del+Colosseo+Rome',
      latitude: 41.8902,
      longitude: 12.4922,
      verificationStatus: 'suggested',
    },
    {
      id: 'rome-afternoon-1',
      period: 'Afternoon',
      timeWindow: '12:30 PM – 4:30 PM',
      name: 'Rione Monti lunch and neighborhood walk',
      neighborhood: 'Rione Monti',
      transitEstimate: 'Approx. 10–15 min walk uphill from the Forum via Via dei Serpenti',
      budgetHint: 'Lunch approx. €18–€32 per person',
      description:
        'Walk up Via dei Serpenti into Rione Monti for lunch, then continue along Via del Boschetto to Piazza della Madonna dei Monti. Stay in Monti instead of crossing the city twice.',
      tip: 'Popular Monti dining rooms fill at lunch. Check hours the same day, especially on Mondays.',
      officialUrl: 'https://www.turismoroma.it/',
      officialLabel: 'Turismo Roma visitor info',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Piazza+della+Madonna+dei+Monti+Rome',
      latitude: 41.8955,
      longitude: 12.4939,
      verificationStatus: 'suggested',
    },
    {
      id: 'rome-evening-1',
      period: 'Evening',
      timeWindow: '6:30 PM – 9:30 PM',
      name: 'Trastevere trattoria dinner and piazza stroll',
      neighborhood: 'Trastevere',
      transitEstimate: 'Approx. 20–25 min walk or a short tram/bus hop across the Tiber',
      budgetHint: 'Dinner approx. €28–€48 per person',
      description:
        'Cross Ponte Sisto into Trastevere for dinner on a side street off Piazza di Santa Maria in Trastevere, then walk back toward the river.',
      tip: 'Church visits in the evening still expect covered shoulders and knees. Confirm kitchen hours before you cross the river.',
      officialUrl: 'https://www.turismoroma.it/',
      officialLabel: 'Turismo Roma Trastevere guide',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Piazza+di+Santa+Maria+in+Trastevere+Rome',
      latitude: 41.8894,
      longitude: 12.4696,
      verificationStatus: 'suggested',
    },
  ],
  remainingDaysOutline: [
    {
      dayNumber: 2,
      title: 'Centro Storico and Vatican timing',
      focus: 'Pantheon area, Piazza Navona, and a timed Vatican Museums visit paced to your dates.',
    },
    {
      dayNumber: 3,
      title: 'Neighborhood day or nearby outing',
      focus: 'Testaccio food streets, Villa Borghese, or a slower Trastevere morning.',
    },
  ],
};

export const TOKYO_SAMPLE_ITINERARY: SampleItineraryData = {
  slug: 'tokyo',
  destination: 'Tokyo, Japan',
  cityShort: 'Tokyo',
  headline: 'A day in Tokyo, from Asakusa to coffee lanes',
  subtitle: 'Example itinerary · Not personalized to your dates',
  budgetBand: 'Mid-range · Approx. $85–$150 USD/day (excl. lodging)',
  pace: 'Rail and walking through east Tokyo',
  heroImageUrl: TOKYO_HERO_IMAGE,
  heroAlt: 'Senso-ji temple hall in Asakusa, Tokyo',
  verificationStatus: 'suggested',
  dayTitle: 'Day 1 Example · Senso-ji, Sumida crossing & Kiyosumi coffee',
  seoTitle: 'A Day in Tokyo: Free Sample Itinerary | Whisk',
  seoDescription:
    'See a free Day 1 Tokyo itinerary through Asakusa, Senso-ji, and Kiyosumi-Shirakawa coffee bars, with rail times, costs, and local etiquette notes.',
  localLawNote:
    'Senso-ji is a working temple. Follow posted photography rules, keep voices low in the main hall, and use licensed taxis or rail rather than unlicensed street rides.',
  guideSlug: 'tokyo-asakusa-espresso-night-guide',
  lastChecked: '2026-12-06',
  stops: [
    {
      id: 'tokyo-morning-1',
      period: 'Morning',
      timeWindow: '8:00 AM – 10:30 AM',
      name: 'Senso-ji and Nakamise-dori in Asakusa',
      neighborhood: 'Asakusa',
      transitEstimate: 'Tokyo Metro Ginza Line to Asakusa, then a 5 min walk to Kaminarimon',
      budgetHint: 'Temple grounds free · Breakfast or coffee approx. ¥800–¥1,600',
      description:
        'Arrive at Kaminarimon, walk Nakamise-dori before the shop street fills, and visit the Senso-ji main hall while tour groups are still thin.',
      tip: 'Confirm current visiting hours on the official Senso-ji site. Some inner halls close earlier than the outer grounds.',
      officialUrl: 'https://www.senso-ji.jp/',
      officialLabel: 'Senso-ji official site',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Senso-ji+Asakusa+Tokyo',
      latitude: 35.7148,
      longitude: 139.7967,
      verificationStatus: 'suggested',
    },
    {
      id: 'tokyo-afternoon-1',
      period: 'Afternoon',
      timeWindow: '12:00 PM – 4:30 PM',
      name: 'Kiyosumi-Shirakawa coffee bars and Kiyosumi Gardens',
      neighborhood: 'Kiyosumi-Shirakawa',
      transitEstimate: 'Approx. 15–20 min by Toei Oedo Line or a riverside walk and local train',
      budgetHint: 'Pour-over and lunch approx. ¥1,800–¥3,200',
      description:
        'Take the Toei Oedo Line toward Kiyosumi-Shirakawa for coffee and lunch, then walk Kiyosumi Gardens.',
      tip: 'Many small roasters close one weekday. Check the shop account or door sign the same morning.',
      officialUrl: 'https://www.gotokyo.org/en/',
      officialLabel: 'GO TOKYO official visitor site',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kiyosumi+Gardens+Tokyo',
      latitude: 35.6812,
      longitude: 139.7973,
      verificationStatus: 'suggested',
    },
    {
      id: 'tokyo-evening-1',
      period: 'Evening',
      timeWindow: '6:00 PM – 9:00 PM',
      name: 'Hoppy Street yakitori and Asakusa lanterns',
      neighborhood: 'Asakusa',
      transitEstimate: 'Approx. 15–20 min back to Asakusa by local rail',
      budgetHint: 'Dinner approx. ¥2,500–¥4,500 per person',
      description:
        'Return to Asakusa for yakitori on Hoppy Street, then walk back toward Kaminarimon after the daytime shop crowds thin.',
      tip: 'Some izakaya are cash-friendly and counter-only. Carry a Suica or PASMO card for rail, and confirm last-train times.',
      officialUrl: 'https://www.gotokyo.org/en/',
      officialLabel: 'GO TOKYO Asakusa guide',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hoppy+Street+Asakusa+Tokyo',
      latitude: 35.7134,
      longitude: 139.7946,
      verificationStatus: 'suggested',
    },
  ],
  remainingDaysOutline: [
    {
      dayNumber: 2,
      title: 'West Tokyo neighborhoods',
      focus: 'Shibuya or Shimokitazawa pacing, with rail hops kept short.',
    },
    {
      dayNumber: 3,
      title: 'Garden, museum, or day-trip option',
      focus: 'Yanaka lanes, a museum afternoon, or a Mount Takao outing if the weather is clear.',
    },
  ],
};

export const SAMPLE_ITINERARIES: Record<SamplePreviewSlug, SampleItineraryData> = {
  sydney: SYDNEY_SAMPLE_ITINERARY,
  rome: ROME_SAMPLE_ITINERARY,
  tokyo: TOKYO_SAMPLE_ITINERARY,
};

export function resolveSampleItinerary(requestedSlug?: string | null): {
  sample: SampleItineraryData;
  isExactMatch: boolean;
  canonicalSlug: SamplePreviewSlug;
} {
  const normalized = (requestedSlug || 'sydney').trim().toLowerCase();
  if (isSamplePreviewSlug(normalized)) {
    return { sample: SAMPLE_ITINERARIES[normalized], isExactMatch: true, canonicalSlug: normalized };
  }
  return { sample: SYDNEY_SAMPLE_ITINERARY, isExactMatch: false, canonicalSlug: 'sydney' };
}
