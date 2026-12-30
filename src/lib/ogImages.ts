import { DESTINATION_GUIDES } from '../data/destinationCatalog.ts';

export const WHISK_ORIGIN = 'https://whisk.travel';
export const DEFAULT_OG_IMAGE_PATH = '/img/whisk-travel-logo.png';

const EXTRA_IMAGE_KEYS = [
  'agra',
  'petra',
  'rio',
  'giza',
  'venice',
  'nyc',
  'borabora',
  'serengeti',
  'lofoten',
  'athens',
  'johannesburg',
] as const;

const IMAGE_KEY_ALIASES: Record<string, string> = {
  'new york': 'nyc',
  nyc: 'nyc',
  'bora bora': 'borabora',
  bora: 'borabora',
  'swiss alps': 'zermatt',
  zermatt: 'zermatt',
  'machu picchu': 'machupicchu',
  'amalfi coast': 'amalfi',
  positano: 'amalfi',
  'cape town': 'capetown',
  'mount fuji': 'fuji',
  kyoto: 'fuji',
  kirkjufell: 'iceland',
  reykjavik: 'iceland',
};

function normalizeHaystack(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function resolveDestinationImageKey(destinationOrSlug?: string | null): string | null {
  const raw = (destinationOrSlug || '').trim();
  if (!raw) return null;
  const haystack = normalizeHaystack(raw);
  if (!haystack) return null;

  for (const [alias, key] of Object.entries(IMAGE_KEY_ALIASES)) {
    if (haystack === alias || haystack.includes(alias)) return key;
  }

  for (const guide of DESTINATION_GUIDES) {
    const city = normalizeHaystack(guide.city);
    const dest = normalizeHaystack(guide.destination);
    const slug = normalizeHaystack(guide.slug);
    if (haystack === city || haystack === dest || haystack === slug || haystack.includes(city)) {
      return guide.imageKey;
    }
  }

  for (const key of EXTRA_IMAGE_KEYS) {
    if (haystack.includes(key)) return key;
  }

  const previewSlug = haystack.replace(/\s+/g, '');
  if (previewSlug === 'sydney' || previewSlug === 'rome' || previewSlug === 'tokyo') {
    return previewSlug;
  }

  return null;
}

export function resolveDestinationOgImagePath(destinationOrSlug?: string | null): string {
  const key = resolveDestinationImageKey(destinationOrSlug);
  return key ? `/img/destinations/${key}.webp` : DEFAULT_OG_IMAGE_PATH;
}

export function resolveDestinationOgImageUrl(
  destinationOrSlug?: string | null,
  origin = WHISK_ORIGIN
): string {
  return `${origin}${resolveDestinationOgImagePath(destinationOrSlug)}`;
}

export function resolveDestinationOgAlt(destinationOrSlug?: string | null): string {
  const key = resolveDestinationImageKey(destinationOrSlug);
  if (!key) return 'Whisk personalized travel itinerary planner';
  const guide = DESTINATION_GUIDES.find((entry) => entry.imageKey === key);
  if (guide?.imageAlt) return guide.imageAlt;
  const city = (destinationOrSlug || key).split(',')[0]?.trim() || key;
  return `${city} travel plan from Whisk`;
}
