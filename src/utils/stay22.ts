/**
 * Shared Stay22 Allez Roam & Embedded Hotel Map URL builders.
 *
 * Compatible with both Vite browser runtime (`import.meta.env.VITE_STAY22_AID`)
 * and Node.js v22 native TypeScript server runtime (`process.env.STAY22_AID`).
 *
 * Follow Stay22 best practices:
 * - Always use `/allez/roam` so Stay22 AI picks the optimal provider per category & region.
 * - Prefer `lat` + `lng` coordinates when available (skips geocoding) alongside `address` for context.
 * - Include `checkin` and `checkout` (`YYYY-MM-DD`) whenever trip dates exist.
 * - Use underscores (`_`) — never hyphens (`-`) — in `campaign` values so Stay22 reporting does not split strings.
 * - URLSearchParams handles URL encoding automatically for all parameter values.
 */

export type Stay22Category = 'accommodation' | 'flight' | 'car' | 'activity' | 'package';

export interface Stay22AllezParams {
  aid?: string;
  category?: Stay22Category;
  lat?: number | null;
  lng?: number | null;
  address?: string;
  hotelname?: string;
  link?: string;
  checkin?: string;
  checkout?: string;
  adults?: number;
  children?: number;
  childrenAges?: number[];
  fromiata?: string;
  toiata?: string;
  search?: string;
  campaign?: string | string[];
  lang?: string;
  currency?: string;
  provider?: string;
  roam?: boolean;
}

export interface Stay22EmbedParams {
  aid?: string;
  lat?: number | null;
  lng?: number | null;
  address?: string;
  checkin?: string;
  checkout?: string;
  campaign?: string | string[];
  lang?: string;
  currency?: string;
  zoom?: number;
}

/**
 * Stay22 affiliate ID (`aid`) for Whisk.
 * Can be overridden via `VITE_STAY22_AID` (browser) or `STAY22_AID` (server).
 */
export const DEFAULT_STAY22_AID = 'whisk';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function getStay22Aid(overrideAid?: string): string {
  const explicit = (overrideAid || '').trim();
  if (explicit) return explicit;

  try {
    const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    const clientAid = (viteEnv?.VITE_STAY22_AID || '').trim();
    if (clientAid) return clientAid;
  } catch {
    // Ignore when import.meta.env is unavailable
  }

  try {
    if (typeof process !== 'undefined' && process?.env) {
      const serverAid = (
        process.env.STAY22_AID ||
        process.env.VITE_STAY22_AID ||
        ''
      ).trim();
      if (serverAid) return serverAid;
    }
  } catch {
    // Ignore in browser runtimes without process
  }

  return DEFAULT_STAY22_AID;
}

export function isValidStay22Coords(lat?: number | null, lng?: number | null): boolean {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) return false;
  return true;
}

export function isValidIsoDate(date?: string | null): date is string {
  return typeof date === 'string' && ISO_DATE_RE.test(date.trim());
}

/**
 * Adds N days to a YYYY-MM-DD date string in UTC.
 */
export function addDaysToIsoDate(isoDate: string, days: number): string | undefined {
  if (!isValidIsoDate(isoDate)) return undefined;
  const parsed = new Date(`${isoDate.trim()}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return undefined;
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

/**
 * Generates a default upcoming stay date window (e.g. 30 days out for 3 nights)
 * so embedded Stay22 hotel maps show real availability pins even on undated samples/guides.
 */
export function getDefaultStay22DateRange(
  nights = 3,
  leadDays = 30
): { checkin: string; checkout: string } {
  const now = new Date();
  const checkinDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + leadDays)
  );
  const checkin = checkinDate.toISOString().slice(0, 10);
  const checkout = addDaysToIsoDate(checkin, Math.max(1, nights)) || checkin;
  return { checkin, checkout };
}

/**
 * Sanitizes a campaign token for Stay22 reporting.
 * Stay22 splits hyphenated campaign strings (`foo-bar` -> `foo`, `bar`), so we
 * convert all separators (including hyphens & spaces) into underscores (`_`).
 */
export function sanitizeStay22Campaign(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

/**
 * Extracts a 3-letter uppercase IATA airport code from strings like "JFK",
 * "New York (JFK)", or "SYD - Sydney".
 */
export function extractIataCode(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (/^[A-Za-z]{3}$/.test(trimmed)) return trimmed.toUpperCase();
  const parenMatch = trimmed.match(/\(([A-Za-z]{3})\)/);
  if (parenMatch) return parenMatch[1].toUpperCase();
  const leadingMatch = trimmed.match(/^([A-Z]{3})\b/);
  if (leadingMatch) return leadingMatch[1];
  return undefined;
}

function appendCampaignParams(searchParams: URLSearchParams, campaign?: string | string[]): void {
  if (!campaign) return;
  const list = Array.isArray(campaign) ? campaign : [campaign];
  const seen = new Set<string>();
  for (const raw of list) {
    const clean = sanitizeStay22Campaign(raw);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      searchParams.append('campaign', clean);
    }
  }
}

/**
 * Builds a Stay22 Allez Roam deep link (`https://www.stay22.com/allez/roam`).
 * Automatically URL-encodes every query parameter via `URLSearchParams`.
 */
export function buildStay22AllezUrl(params: Stay22AllezParams): string {
  const url = new URL('https://www.stay22.com/allez/roam');
  const sp = url.searchParams;

  sp.set('aid', getStay22Aid(params.aid));

  if (params.category && params.category !== 'accommodation') {
    sp.set('category', params.category);
  }

  // Direct OTA link mode or coordinate + address location params
  if (params.link && params.link.trim()) {
    sp.set('link', params.link.trim());
  } else {
    if (isValidStay22Coords(params.lat, params.lng)) {
      sp.set('lat', Number(params.lat).toFixed(6));
      sp.set('lng', Number(params.lng).toFixed(6));
    }
    if (params.address && params.address.trim()) {
      sp.set('address', params.address.trim());
    }
    if (params.hotelname && params.hotelname.trim()) {
      sp.set('hotelname', params.hotelname.trim());
    }
  }

  // Category-specific IATA & search parameters
  const fromIata = extractIataCode(params.fromiata);
  const toIata = extractIataCode(params.toiata);
  if (fromIata) sp.set('fromiata', fromIata);
  if (toIata) sp.set('toiata', toIata);
  if (params.search && params.search.trim()) {
    sp.set('search', params.search.trim());
  }

  // Dates (YYYY-MM-DD)
  if (isValidIsoDate(params.checkin)) {
    sp.set('checkin', params.checkin.trim());
    if (isValidIsoDate(params.checkout) && params.checkout.trim() >= params.checkin.trim()) {
      sp.set('checkout', params.checkout.trim());
    } else if (!params.category || params.category === 'accommodation') {
      const nextDay = addDaysToIsoDate(params.checkin.trim(), 1);
      if (nextDay) sp.set('checkout', nextDay);
    }
  } else if (isValidIsoDate(params.checkout)) {
    sp.set('checkout', params.checkout.trim());
  }

  // Guest counts
  if (typeof params.adults === 'number' && Number.isInteger(params.adults) && params.adults > 0) {
    sp.set('adults', String(params.adults));
  }
  if (typeof params.children === 'number' && Number.isInteger(params.children) && params.children > 0) {
    sp.set('children', String(params.children));
    if (Array.isArray(params.childrenAges) && params.childrenAges.length === params.children) {
      const validAges = params.childrenAges.every(
        (age) => Number.isInteger(age) && age >= 0 && age <= 17
      );
      if (validAges) {
        sp.set('childrenAges', params.childrenAges.join(','));
      }
    }
  }

  // Tracking & localization
  appendCampaignParams(sp, params.campaign);

  if (params.lang && params.lang.trim()) {
    sp.set('lang', params.lang.trim());
  }
  if (params.currency && params.currency.trim()) {
    sp.set('currency', params.currency.trim().toUpperCase());
  }
  if (typeof params.roam === 'boolean') {
    sp.set('roam', String(params.roam));
  }
  if (params.provider && params.provider.trim()) {
    sp.set('provider', params.provider.trim());
  }

  return url.toString();
}

/**
 * Builds a Stay22 interactive hotel map iframe URL (`https://www.stay22.com/embed/gm?...`).
 * Uses `lat`/`lng` whenever available for instant precision, with `address` fallback.
 */
export function buildStay22EmbedMapUrl(params: Stay22EmbedParams): string {
  const url = new URL('https://www.stay22.com/embed/gm');
  const sp = url.searchParams;

  sp.set('aid', getStay22Aid(params.aid));

  if (isValidStay22Coords(params.lat, params.lng)) {
    sp.set('lat', Number(params.lat).toFixed(6));
    sp.set('lng', Number(params.lng).toFixed(6));
  }
  if (params.address && params.address.trim()) {
    sp.set('address', params.address.trim());
  }

  if (isValidIsoDate(params.checkin)) {
    sp.set('checkin', params.checkin.trim());
    if (isValidIsoDate(params.checkout) && params.checkout.trim() >= params.checkin.trim()) {
      sp.set('checkout', params.checkout.trim());
    } else {
      const nextDay = addDaysToIsoDate(params.checkin.trim(), 1);
      if (nextDay) sp.set('checkout', nextDay);
    }
  } else {
    const fallbackDates = getDefaultStay22DateRange(3, 30);
    sp.set('checkin', fallbackDates.checkin);
    sp.set('checkout', fallbackDates.checkout);
  }

  const zoom = typeof params.zoom === 'number' && Number.isFinite(params.zoom) ? Math.round(params.zoom) : 14;
  sp.set('zoom', String(Math.min(18, Math.max(10, zoom))));

  appendCampaignParams(sp, params.campaign);

  if (params.lang && params.lang.trim()) {
    sp.set('lang', params.lang.trim());
  }
  if (params.currency && params.currency.trim()) {
    sp.set('currency', params.currency.trim().toUpperCase());
  }

  return url.toString();
}

export type Stay22CtaKind =
  | 'hotel'
  | 'restaurant'
  | 'tour'
  | 'experience'
  | 'timed_entry'
  | 'flight'
  | 'car'
  | 'package';

const DINING_KEYWORDS_RE =
  /\b(restaurant|bistro|brasserie|trattoria|osteria|izakaya|ramen|sushi|omakase|tapas|cafe|café|coffee|bakery|patisserie|pastry|dinner|lunch|breakfast|brunch|supper|tasting menu|wine bar|cocktail bar|rooftop bar|pub|eatery|dining|steakhouse|pizzeria|gelato)\b/i;

const HOTEL_KEYWORDS_RE =
  /\b(hotel|resort|ryokan|check-in|check in|boutique stay|inn|lodge|villa|suites|hostel|accommodation|check-out)\b/i;

/**
 * Infers whether a free-text itinerary stop is dining, lodging, or an experience.
 */
export function inferStay22ActivityKind(
  text: string
): 'restaurant' | 'hotel' | 'experience' {
  const sample = (text || '').trim();
  if (HOTEL_KEYWORDS_RE.test(sample)) return 'hotel';
  if (DINING_KEYWORDS_RE.test(sample)) return 'restaurant';
  return 'experience';
}

/**
 * Returns a high-intent, category-specific CTA label for Stay22 affiliate buttons.
 */
export function getStay22CtaLabel(kind: Stay22CtaKind, contextText?: string): string {
  switch (kind) {
    case 'hotel':
      return 'Reserve Room';
    case 'restaurant':
      return 'Book Table';
    case 'flight':
      return 'Book Flight';
    case 'car':
      return 'Rent a Car';
    case 'package':
      return 'Book Bundle';
    case 'timed_entry':
    case 'tour':
    case 'experience': {
      if (contextText) {
        const inferred = inferStay22ActivityKind(contextText);
        if (inferred === 'restaurant') return 'Book Table';
        if (inferred === 'hotel') return 'Reserve Room';
      }
      return 'Get Tickets';
    }
    default:
      return 'Get Tickets';
  }
}

