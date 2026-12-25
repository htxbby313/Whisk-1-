/**
 * Env-gated Trip Essentials partner links.
 *
 * Existing Airalo and Priority Pass URLs stay live so current monetization
 * does not regress. Optional partners render only when their env var is set.
 */

export const DEFAULT_AIRALO_AFFILIATE_URL = 'https://airalo.tp.st/kU2qA8i9';
export const DEFAULT_PRIORITY_PASS_AFFILIATE_URL = 'https://prioritypass.tp.st/u5mG3P8m';

export const TRIP_ESSENTIALS_ENV_VARS = [
  'GETYOURGUIDE_PARTNER_ID',
  'VIATOR_PID',
  'AIRALO_AFFILIATE_URL',
  'SAFETYWING_AMBASSADOR_ID',
] as const;

export type TripEssentialPartnerId =
  | 'getyourguide'
  | 'viator'
  | 'airalo'
  | 'safetywing'
  | 'prioritypass';

export interface TripEssentialPartner {
  id: TripEssentialPartnerId;
  label: string;
  description: string;
  href: string;
  envGated: boolean;
}

export interface TripEssentialsConfig {
  getYourGuidePartnerId?: string;
  viatorPid?: string;
  airaloAffiliateUrl?: string;
  safetyWingAmbassadorId?: string;
}

const PARTNER_ID_RE = /^[A-Za-z0-9._-]{1,80}$/;

function readEnv(name: string): string {
  try {
    if (typeof process !== 'undefined' && process?.env) {
      return (process.env[name] || '').trim();
    }
  } catch {
    // Browser bundles may not expose process.env.
  }
  return '';
}

function sanitizePartnerId(raw?: string): string {
  const value = (raw || '').trim();
  return PARTNER_ID_RE.test(value) ? value : '';
}

function isHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveAiraloAffiliateUrl(raw?: string): string {
  const value = (raw || '').trim();
  if (!value) return DEFAULT_AIRALO_AFFILIATE_URL;
  if (isHttpsUrl(value)) return value;
  if (PARTNER_ID_RE.test(value)) {
    return `https://www.airalo.com/?ref=${encodeURIComponent(value)}`;
  }
  return DEFAULT_AIRALO_AFFILIATE_URL;
}

export function readTripEssentialsConfigFromEnv(): TripEssentialsConfig {
  return {
    getYourGuidePartnerId: sanitizePartnerId(readEnv('GETYOURGUIDE_PARTNER_ID')),
    viatorPid: sanitizePartnerId(readEnv('VIATOR_PID')),
    airaloAffiliateUrl: readEnv('AIRALO_AFFILIATE_URL'),
    safetyWingAmbassadorId: sanitizePartnerId(readEnv('SAFETYWING_AMBASSADOR_ID')),
  };
}

export function cityLabelFromDestination(destination: string): string {
  return (destination || '').split(',')[0]?.trim() || 'your destination';
}

export function buildTripEssentialsPartners(
  destination: string,
  config: TripEssentialsConfig = {}
): TripEssentialPartner[] {
  const city = cityLabelFromDestination(destination);
  const partners: TripEssentialPartner[] = [];

  const gygId = sanitizePartnerId(config.getYourGuidePartnerId);
  if (gygId) {
    const url = new URL('https://www.getyourguide.com/s/');
    url.searchParams.set('q', city);
    url.searchParams.set('partner_id', gygId);
    partners.push({
      id: 'getyourguide',
      label: `${city} tours & tickets`,
      description: 'Skip-the-line tickets, walking tours, and neighborhood experiences.',
      href: url.toString(),
      envGated: true,
    });
  }

  const viatorPid = sanitizePartnerId(config.viatorPid);
  if (viatorPid) {
    const url = new URL('https://www.viator.com/searchResults/all');
    url.searchParams.set('text', city);
    url.searchParams.set('pid', viatorPid);
    partners.push({
      id: 'viator',
      label: `${city} activities`,
      description: 'Day tours, food walks, and timed-entry experiences from local operators.',
      href: url.toString(),
      envGated: true,
    });
  }

  partners.push({
    id: 'airalo',
    label: `${city} eSIM data`,
    description: 'Instant 4G/5G mobile data without expensive international roaming fees.',
    href: resolveAiraloAffiliateUrl(config.airaloAffiliateUrl),
    envGated: false,
  });

  const safetyWingId = sanitizePartnerId(config.safetyWingAmbassadorId);
  if (safetyWingId) {
    const url = new URL('https://safetywing.com/nomad-insurance/');
    url.searchParams.set('referenceID', safetyWingId);
    url.searchParams.set('utm_source', safetyWingId);
    url.searchParams.set('utm_medium', 'ambassador');
    partners.push({
      id: 'safetywing',
      label: 'Travel insurance',
      description: 'Nomad-friendly travel medical coverage you can start before departure.',
      href: url.toString(),
      envGated: true,
    });
  }

  partners.push({
    id: 'prioritypass',
    label: 'Airport lounges',
    description: 'Quiet departure lounges with refreshments and Wi-Fi before your flight.',
    href: DEFAULT_PRIORITY_PASS_AFFILIATE_URL,
    envGated: false,
  });

  return partners;
}

export function renderTripEssentialsSsrHtml(
  destination: string,
  config: TripEssentialsConfig = readTripEssentialsConfigFromEnv()
): string {
  const partners = buildTripEssentialsPartners(destination, config);
  if (partners.length === 0) return '';
  const city = cityLabelFromDestination(destination);
  const items = partners
    .map(
      (partner) =>
        `<li><a href="${escapeHtml(partner.href)}" rel="sponsored noopener noreferrer">${escapeHtml(
          partner.label
        )}</a> — ${escapeHtml(partner.description)}</li>`
    )
    .join('');
  return `<section id="trip-essentials" aria-label="Trip Essentials partner links"><h2>Trip Essentials for ${escapeHtml(
    city
  )}</h2><p>Optional partner links for tours, mobile data, insurance, and airport lounges. Whisk may earn a commission if you book, at no extra cost to you.</p><p>Bookings, permits, and travel activities are subject to the local laws and regulations of the destination country or jurisdiction. Verify official local requirements before booking.</p><ul>${items}</ul></section>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
