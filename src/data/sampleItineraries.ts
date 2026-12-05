import { VerificationStatus } from '../../types';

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
  stops: SampleStop[];
  remainingDaysOutline: Array<{
    dayNumber: number;
    title: string;
    focus: string;
  }>;
}

export const SYDNEY_SAMPLE_ITINERARY: SampleItineraryData = {
  slug: 'sydney',
  destination: 'Sydney, Australia',
  cityShort: 'Sydney',
  headline: 'A day in Sydney, at your pace',
  subtitle: 'Example itinerary · Not personalized to your dates',
  budgetBand: 'Mid-range · Approx. $95–$165 USD/day (excl. lodging)',
  pace: 'Balanced walking & harbor ferries',
  heroImageUrl:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Sydney_Opera_House_-_Dec_2008.jpg/1280px-Sydney_Opera_House_-_Dec_2008.jpg',
  heroAlt: 'Sydney Opera House and Sydney Harbour waterfront',
  verificationStatus: 'suggested',
  dayTitle: 'Day 1 Example · Circular Quay, The Rocks, Harbour Ferry & Surry Hills',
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
      budgetHint: 'Public ferry fare approx. $9–$11 AUD each way · Lunch approx. $25–$40 AUD',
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
      tip: 'Popular Surry Hills dining rooms often book out days ahead—confirm hours and reservations directly with the venue.',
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

export function resolveSampleItinerary(requestedSlug?: string | null): {
  sample: SampleItineraryData;
  isExactMatch: boolean;
} {
  const normalized = (requestedSlug || 'sydney').trim().toLowerCase();
  if (!normalized || normalized === 'sydney' || normalized.includes('sydney')) {
    return { sample: SYDNEY_SAMPLE_ITINERARY, isExactMatch: true };
  }
  return { sample: SYDNEY_SAMPLE_ITINERARY, isExactMatch: false };
}
