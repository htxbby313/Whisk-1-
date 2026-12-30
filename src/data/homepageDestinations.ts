import type { BlogPost } from '../../types';
import { DESTINATION_GUIDES, type DestinationGuideEntry } from './destinationCatalog.ts';

const POLAROID_PUBLIC_IMAGE: Record<string, string> = {
  Agra: '/img/destinations/agra.webp',
  Petra: '/img/destinations/petra.webp',
  Rio: '/img/destinations/rio.webp',
  Giza: '/img/destinations/giza.webp',
  Venice: '/img/destinations/venice.webp',
  'New York': '/img/destinations/nyc.webp',
  Bora: '/img/destinations/borabora.webp',
  Serengeti: '/img/destinations/serengeti.webp',
  Lofoten: '/img/destinations/lofoten.webp',
};

const HOMEPAGE_POLAROID_NAMES = [
  'Paris, France',
  'Tokyo, Japan',
  'Amalfi Coast, Italy',
  'Santorini, Greece',
  'Marrakech, Morocco',
  'Swiss Alps, Zermatt',
  'Rome, Italy',
  'Machu Picchu, Peru',
  'Agra, India',
  'Petra, Jordan',
  'Rio de Janeiro, Brazil',
  'Giza, Egypt',
  'Mount Fuji, Japan',
  'Barcelona, Spain',
  'Bali, Indonesia',
  'Kirkjufell, Iceland',
  'Venice, Italy',
  'New York, USA',
  'Cape Town, South Africa',
  'Sydney, Australia',
  'Cappadocia, Turkey',
  'Banff, Canada',
  'Bora Bora, Polynesia',
  'Havana, Cuba',
  'Serengeti, Tanzania',
  'Lofoten, Norway',
  'Queenstown, New Zealand',
  'Goa, India',
];

export interface HomepageDestinationLink {
  name: string;
  destination: string;
  guideSlug: string;
  previewSlug?: 'sydney' | 'rome' | 'tokyo';
  href: string;
}

const EXISTING_GUIDE_BY_POLAROID: Record<string, string> = {
  'Paris, France': 'paris-terracotta-bistros-eiffel-guide',
  'Tokyo, Japan': 'tokyo-asakusa-espresso-night-guide',
  'Amalfi Coast, Italy': 'amalfi-coast-positano-cliffside-guide',
  'Santorini, Greece': 'santorini-oia-caldera-sunset-guide',
  'Marrakech, Morocco': 'marrakech-medina-saffron-courtyard-guide',
  'Swiss Alps, Zermatt': 'swiss-alps-zermatt-matterhorn-guide',
  'Rome, Italy': 'rome-trastevere-colosseum-golden-hour-guide',
  'Machu Picchu, Peru': 'machu-picchu-sacred-valley-cloud-forest-guide',
  'Mount Fuji, Japan': 'mount-fuji-kawaguchiko-chureito-pagoda-guide',
  'Barcelona, Spain': 'barcelona-gothic-quarter-gaudi-mosaic-guide',
  'Bali, Indonesia': 'bali-ubud-highland-temples-rice-terraces-guide',
  'Kirkjufell, Iceland': 'iceland-kirkjufell-snaefellsnes-northern-lights-guide',
  'Cape Town, South Africa': 'cape-town-bo-kaap-table-mountain-coastal-guide',
  'Sydney, Australia': 'three-days-in-sydney-without-a-car',
  'Cappadocia, Turkey': 'cappadocia-goreme-balloon-valleys-cave-guide',
  'Banff, Canada': 'banff-moraine-lake-canadian-rockies-guide',
  'Havana, Cuba': 'havana-vieja-malecon-classic-architecture-guide',
  'Queenstown, New Zealand': 'queenstown-central-otago-new-zealand-guide',
  'Goa, India': 'goa-india-10-day-luxury-travel-field-guide',
};

function guidePost(input: {
  slug: string;
  title: string;
  destination: string;
  imageMatch: string;
  neighborhoods: string[];
  geoSummary: string;
  content: string;
  faqs: Array<{ question: string; answer: string }>;
}): BlogPost {
  const image = POLAROID_PUBLIC_IMAGE[input.imageMatch] || '/img/destinations/sydney.webp';
  return {
    id: `homepage-${input.slug}`,
    slug: input.slug,
    seoTitle: `${input.title} | Whisk`,
    title: input.title,
    metaDescription:
      input.geoSummary.length <= 155
        ? input.geoSummary
        : `${input.geoSummary.slice(0, 152).replace(/\s+\S*$/, '')}...`,
    geoSummary: input.geoSummary,
    neighborhoods: input.neighborhoods,
    keywords: [input.destination, `${input.destination} itinerary`, 'Whisk field guide'],
    author: 'Coleman & Co. Editorial · Whisk Destination Research',
    verificationStatus: 'suggested',
    verifiedAt: '2026-12-30',
    reviewedBy: 'Whisk Destination Research',
    imageUrl: image,
    destination: input.destination,
    isPublished: true,
    createdAt: '2026-12-30T08:00:00.000Z',
    faqs: input.faqs,
    content: input.content,
  };
}

export const HOMEPAGE_MISSING_GUIDES: BlogPost[] = [
  guidePost({
    slug: 'agra-taj-mahal-sunrise-guide',
    title: 'Agra: Taj Mahal Sunrise and Old City Pacing',
    destination: 'Agra, India',
    imageMatch: 'Agra',
    neighborhoods: ['Taj Mahal', 'Agra Fort', 'Taj Ganj'],
    geoSummary:
      'Plan Agra around one timed Taj Mahal visit, then keep the rest of the day nearby at Agra Fort and Taj Ganj instead of stacking extra cities into the same afternoon.',
    content: `## Why Agra works better as one timed monument day
The Taj Mahal is the reason most travelers open Agra. The mistake is treating the city like a checklist of far-apart pins.

### 6:00 AM – 9:00 AM · Taj Mahal sunrise entry
* **Where:** Taj Mahal, Dharmapuri, Forest Colony, Tajganj, Agra, Uttar Pradesh
* **Why early:** First entry is cooler and usually calmer than late morning.
* **Booking:** Buy tickets only through the official Archaeological Survey of India portal. Confirm current hours, Friday closure, and ticket rules before you go.

### 12:00 PM – 2:00 PM · Agra Fort
* **Transit:** Short taxi or auto-rickshaw from Taj Ganj.
* **Why this cluster:** Agra Fort sits close enough to keep the morning in one historic zone.

### 6:00 PM – 8:30 PM · Taj Ganj dinner
* Stay in Taj Ganj for dinner rather than crossing Agra again after sunset.

### Local rules
Follow monument security screening, drone bans, and photography rules posted at the Taj Mahal and Agra Fort. Use licensed guides and official ticket counters only.`,
    faqs: [
      {
        question: 'Is the Taj Mahal open every day?',
        answer:
          'The Taj Mahal is closed to visitors on Fridays. Confirm current hours and ticket rules on the official ASI ticket portal before you travel.',
      },
    ],
  }),
  guidePost({
    slug: 'petra-treasury-siq-guide',
    title: 'Petra: Siq Walk, Treasury Timing, and Desert Logistics',
    destination: 'Petra, Jordan',
    imageMatch: 'Petra',
    neighborhoods: ['Wadi Musa', 'The Siq', 'The Treasury'],
    geoSummary:
      'Petra rewards an early Siq walk to the Treasury, then a paced route through the archaeological park instead of a rushed out-and-back in midday heat.',
    content: `## One Petra day, timed around the Siq
Petra is a large archaeological park. Start early, carry water, and keep the first block focused on the Siq and Treasury.

### 6:30 AM – 10:00 AM · Visitor Centre, Siq, and Treasury
* **Where:** Petra Visitor Centre, Wadi Musa, Jordan
* **Booking:** Buy the Petra ticket from the official visitor centre or Jordan Pass rules that apply to your trip. Confirm current hours before arrival.

### 10:30 AM – 2:00 PM · Street of Facades and Royal Tombs
* Walk only as far as your heat and fitness allow. The site involves uneven stone and long distances.

### Evening · Wadi Musa
* Return to Wadi Musa for dinner rather than adding a second distant site the same night.

### Local rules
Stay on marked routes, follow park ranger instructions, and use licensed local guides. Drone use and off-trail climbing are restricted.`,
    faqs: [
      {
        question: 'Do I need a guide for Petra?',
        answer:
          'Independent visits are common, but licensed local guides are available at the visitor centre. Confirm current ticket types and park rules before you go.',
      },
    ],
  }),
  guidePost({
    slug: 'rio-de-janeiro-sugarloaf-guide',
    title: 'Rio de Janeiro: Sugarloaf, Urca, and Beach Pacing',
    destination: 'Rio de Janeiro, Brazil',
    imageMatch: 'Rio',
    neighborhoods: ['Urca', 'Sugarloaf', 'Copacabana'],
    geoSummary:
      'Keep a Rio day inside one zone: Urca and Sugarloaf in the afternoon, then a nearby beach evening, instead of crossing the city between viewpoints.',
    content: `## Rio works when each day stays in one zone
Rio looks compact on a map and is not. Cluster Sugarloaf with Urca, and keep beach time nearby.

### 9:00 AM – 12:00 PM · Urca neighborhood walk
* Start in Urca before the midday heat and cable-car queues build.

### 1:00 PM – 4:30 PM · Sugarloaf Cable Car
* **Where:** Av. Pasteur, 520, Urca, Rio de Janeiro
* Confirm current ticket times and weather closures on the official Sugarloaf site.

### 6:00 PM – 9:00 PM · Urca or Copacabana dinner
* Stay in Urca or walk to Copacabana for dinner. Do not cross to a distant neighborhood after dark.

### Local rules
Use licensed taxis or official ride apps, keep valuables out of sight, and follow beach and park safety guidance from local authorities.`,
    faqs: [
      {
        question: 'Should I visit Sugarloaf at sunset?',
        answer:
          'Sunset is popular and can mean longer queues. Book or arrive with extra time, and confirm weather closures the same day.',
      },
    ],
  }),
  guidePost({
    slug: 'giza-pyramids-cairo-guide',
    title: 'Giza: Pyramids Plateau Timing and Cairo Logistics',
    destination: 'Giza, Egypt',
    imageMatch: 'Giza',
    neighborhoods: ['Giza Plateau', 'Great Pyramid', 'Sphinx'],
    geoSummary:
      'See the Giza Plateau as one ticketed morning, then stop. Do not combine the pyramids with a rushed cross-Cairo afternoon.',
    content: `## One plateau, one morning
The Giza Plateau is hot, open, and larger than it looks in photos. Give it a morning and keep the rest of the day simple.

### 7:00 AM – 11:00 AM · Giza Plateau, Great Pyramid, and Sphinx
* **Where:** Al Haram, Nazlet El-Semman, Giza
* Buy tickets through the official plateau channels and confirm current entry rules, camera tickets, and interior pyramid tickets separately.

### Afternoon · Rest or a single nearby stop
* Heat and traffic make a second major Cairo monument the same afternoon a common planning mistake.

### Local rules
Use licensed guides and official ticket offices. Follow plateau photography rules and keep to marked visitor routes.`,
    faqs: [
      {
        question: 'Can I go inside the Great Pyramid?',
        answer:
          'Interior access usually requires a separate ticket and can sell out. Confirm current rules on the official ticketing channel before you go.',
      },
    ],
  }),
  guidePost({
    slug: 'venice-grand-canal-guide',
    title: 'Venice: San Marco, Dorsoduro, and Cannaregio',
    destination: 'Venice, Italy',
    imageMatch: 'Venice',
    neighborhoods: ['San Marco', 'Dorsoduro', 'Cannaregio'],
    geoSummary:
      'Venice is a walking city. Anchor one day around San Marco and the Grand Canal, then spend the evening in a quieter sestiere.',
    content: `## Venice is slower than a vaporetto checklist
Walk one sestiere at a time. The Grand Canal is the connector, not a reason to zigzag all day.

### 8:30 AM – 11:30 AM · San Marco before peak crowds
* Arrive early at Piazza San Marco and confirm current basilica and palace ticket rules.

### 12:30 PM – 4:00 PM · Dorsoduro
* Walk to Dorsoduro for lunch and a quieter afternoon along the Zattere.

### 6:30 PM – 9:00 PM · Cannaregio dinner
* End in Cannaregio, where dinner stays in one neighborhood.

### Local rules
Venice day-trip access rules and entry contributions can apply on selected dates. Confirm current Comune di Venezia visitor rules before you travel. Stay out of private residential doorways and follow vaporetto boarding rules.`,
    faqs: [
      {
        question: 'Do I need a vaporetto pass?',
        answer:
          'If you plan more than a couple of canal crossings, compare a timed ACTV pass with single tickets on the official ACTV site.',
      },
    ],
  }),
  guidePost({
    slug: 'new-york-brooklyn-bridge-guide',
    title: 'New York: Brooklyn Bridge, Lower Manhattan, and One Neighborhood Evening',
    destination: 'New York, USA',
    imageMatch: 'New York',
    neighborhoods: ['Brooklyn Bridge', 'DUMBO', 'Lower Manhattan'],
    geoSummary:
      'A first New York day works when you walk the Brooklyn Bridge into DUMBO, then keep dinner in one nearby neighborhood.',
    content: `## New York rewards one borough cluster
Do not try to see Midtown, Brooklyn, and a harbor cruise in the same afternoon.

### 8:30 AM – 11:00 AM · Brooklyn Bridge walk
* Walk from Lower Manhattan into DUMBO on the Brooklyn Bridge pedestrian path. Stay in the walking lane and follow posted bike rules.

### 11:30 AM – 3:30 PM · DUMBO and the waterfront
* Keep lunch and photos in DUMBO rather than returning uptown immediately.

### 6:30 PM – 9:30 PM · DUMBO or Lower Manhattan dinner
* Stay in DUMBO or walk back into Lower Manhattan for dinner. Do not add Midtown the same evening.

### Local rules
Use OMNY or MetroCard on subway and buses, follow park and bridge rules, and confirm timed tickets for any observation deck before you go.`,
    faqs: [
      {
        question: 'Is the Brooklyn Bridge walk free?',
        answer:
          'Yes. The pedestrian walkway is free. Stay on the walking path and follow posted bicycle rules.',
      },
    ],
  }),
  guidePost({
    slug: 'bora-bora-lagoon-guide',
    title: 'Bora Bora: Lagoon Day and Island Pacing',
    destination: 'Bora Bora, French Polynesia',
    imageMatch: 'Bora',
    neighborhoods: ['Vaitape', 'Lagoon', 'Matira'],
    geoSummary:
      'Bora Bora is a lagoon trip. Plan one boat or snorkel block, one beach block, and leave room for weather changes.',
    content: `## Bora Bora is water first
The island is small. The lagoon is the plan.

### 8:30 AM – 12:00 PM · Vaitape lagoon departure
* Meet a licensed boat operator in Vaitape. Confirm the departure time the day before.

### 1:30 PM – 4:30 PM · Matira beach
* Keep the afternoon at Matira Point. Do not add a second paid lagoon trip the same day.

### Evening · One dinner reservation
* Book dinner if you are staying outside a hotel restaurant, and confirm boat transfer times back.

### Local rules
Follow marine reserve rules, reef-safe sunscreen guidance, and licensed boat operator requirements. Weather can cancel lagoon trips the same day.`,
    faqs: [
      {
        question: 'Do I need a car on Bora Bora?',
        answer:
          'Many visitors use hotel boats, taxis, or bikes. Confirm transfer logistics with your stay before arrival.',
      },
    ],
  }),
  guidePost({
    slug: 'serengeti-safari-guide',
    title: 'Serengeti: Safari Timing and Park Rules',
    destination: 'Serengeti, Tanzania',
    imageMatch: 'Serengeti',
    neighborhoods: ['Serengeti National Park', 'Seronera', 'Ndutu'],
    geoSummary:
      'A Serengeti day is a licensed safari day. Plan morning and late-afternoon drives, not a self-drive checklist.',
    content: `## Safari days run on park hours, not city hours
Wildlife viewing is best early and late. Midday is for rest.

### 6:00 AM – 10:00 AM · Morning game drive
* Travel with a licensed safari operator. Confirm park entry and concession rules before arrival.

### Midday · Rest
* Heat and animal movement slow down. Do not force a packed midday circuit.

### 4:00 PM – 6:30 PM · Late drive
* Return before park or lodge curfew.

### Local rules
Stay in the vehicle unless your guide says otherwise. Follow Tanzania National Parks rules, drone restrictions, and licensed operator requirements. Never arrange unlicensed wildlife activities.`,
    faqs: [
      {
        question: 'Can I self-drive the Serengeti?',
        answer:
          'Park rules, road conditions, and wildlife safety make a licensed operator the practical choice for most visitors. Confirm current TANAPA rules before you go.',
      },
    ],
  }),
  guidePost({
    slug: 'lofoten-norway-guide',
    title: 'Lofoten: Reine, Fjord Roads, and Arctic Daylight',
    destination: 'Lofoten, Norway',
    imageMatch: 'Lofoten',
    neighborhoods: ['Reine', 'Hamnoy', 'Svolvaer'],
    geoSummary:
      'Lofoten is a road-and-weather trip. Keep each day to one village cluster and leave slack for wind, rain, or winter darkness.',
    content: `## Lofoten days should stay local
The islands look close together and drives take longer than the map suggests.

### 9:00 AM – 12:00 PM · Reine and Hamnoy
* Start in Reine and Hamnoy. Walk the harbor and one short viewpoint, then stop.

### 1:00 PM – 4:30 PM · One stop on the E10
* Choose one beach or viewpoint on the E10 rather than driving the full island chain.

### Evening · Cabin or harbor dinner
* Return before dark in winter, and confirm ferry or road conditions.

### Local rules
Drive for weather, not the itinerary. Follow Norwegian road rules, respect private rorbuer property, and check ferry schedules before island hops.`,
    faqs: [
      {
        question: 'Do I need a car in Lofoten?',
        answer:
          'A car or pre-booked transfer is the practical way to move between villages. Confirm winter road and ferry conditions before you travel.',
      },
    ],
  }),
];

const NEW_GUIDE_BY_POLAROID: Record<string, string> = {
  'Agra, India': 'agra-taj-mahal-sunrise-guide',
  'Petra, Jordan': 'petra-treasury-siq-guide',
  'Rio de Janeiro, Brazil': 'rio-de-janeiro-sugarloaf-guide',
  'Giza, Egypt': 'giza-pyramids-cairo-guide',
  'Venice, Italy': 'venice-grand-canal-guide',
  'New York, USA': 'new-york-brooklyn-bridge-guide',
  'Bora Bora, Polynesia': 'bora-bora-lagoon-guide',
  'Serengeti, Tanzania': 'serengeti-safari-guide',
  'Lofoten, Norway': 'lofoten-norway-guide',
};

export function getHomepageDestinationLink(name: string): HomepageDestinationLink | null {
  const guideSlug = EXISTING_GUIDE_BY_POLAROID[name] || NEW_GUIDE_BY_POLAROID[name];
  if (!guideSlug) return null;
  const previewSlug =
    name === 'Sydney, Australia' ? 'sydney' : name === 'Rome, Italy' ? 'rome' : name === 'Tokyo, Japan' ? 'tokyo' : undefined;
  return {
    name,
    destination: name,
    guideSlug,
    previewSlug,
    href: `/guides/${guideSlug}`,
  };
}

export function listHomepageDestinationLinks(): HomepageDestinationLink[] {
  return HOMEPAGE_POLAROID_NAMES.map((name) => getHomepageDestinationLink(name)).filter(
    (item): item is HomepageDestinationLink => Boolean(item)
  );
}

export const HOMEPAGE_EXTRA_CATALOG: DestinationGuideEntry[] = HOMEPAGE_MISSING_GUIDES.map((guide) => ({
  slug: guide.slug || guide.id,
  title: guide.title,
  description: guide.geoSummary || guide.metaDescription || guide.title,
  destination: guide.destination,
  city: guide.destination.split(',')[0],
  country: guide.destination.split(',')[1]?.trim() || '',
  region: guide.destination.includes('India') || guide.destination.includes('Japan')
    ? 'Asia'
    : guide.destination.includes('Brazil') || guide.destination.includes('USA') || guide.destination.includes('Polynesia')
    ? 'Americas'
    : guide.destination.includes('Egypt') || guide.destination.includes('Jordan') || guide.destination.includes('Tanzania')
    ? 'Africa & Middle East'
    : 'Europe',
  carFree: !/Lofoten|Serengeti|Bora|Giza|Petra|Agra/.test(guide.destination),
  imageKey: guide.destination.toLowerCase().includes('agra')
    ? 'agra'
    : guide.destination.toLowerCase().includes('petra')
    ? 'petra'
    : guide.destination.toLowerCase().includes('rio')
    ? 'rio'
    : guide.destination.toLowerCase().includes('giza')
    ? 'giza'
    : guide.destination.toLowerCase().includes('venice')
    ? 'venice'
    : guide.destination.toLowerCase().includes('new york')
    ? 'nyc'
    : guide.destination.toLowerCase().includes('bora')
    ? 'borabora'
    : guide.destination.toLowerCase().includes('serengeti')
    ? 'serengeti'
    : 'lofoten',
  imageAlt: guide.title,
  daysLabel: '2–3 days',
  transitStyle: 'Neighborhood clusters',
  vibe: 'heritage',
  pace: 'weekend',
  neighborhoods: guide.neighborhoods || [],
  highlights: (guide.neighborhoods || []).slice(0, 3),
}));

export function listAllDestinationGuides(): DestinationGuideEntry[] {
  const seen = new Set(DESTINATION_GUIDES.map((entry) => entry.slug));
  return [...DESTINATION_GUIDES, ...HOMEPAGE_EXTRA_CATALOG.filter((entry) => !seen.has(entry.slug))];
}
