/**
 * Trip Essentials partner links for previews, guides, and trip views.
 *
 * GetYourGuide, Viator, and SafetyWing use founder defaults when env vars are
 * blank. Airalo renders a clean official URL unless AIRALO_AFFILIATE_URL is set.
 */

import {
  DEFAULT_PRIORITY_PASS_AFFILIATE_URL,
  buildGetYourGuideSearchUrl,
  buildSafetyWingUrl,
  buildViatorSearchUrl,
  cityLabelFromDestination,
  defaultAffiliateConfig,
  readAffiliateConfigFromEnv,
  resolveAiraloAffiliateUrl,
  type AffiliateConfig,
  type AffiliateProviderId,
} from './affiliates.ts';

export {
  cityLabelFromDestination,
  readAffiliateConfigFromEnv as readTripEssentialsConfigFromEnv,
};

export const TRIP_ESSENTIALS_ENV_VARS = [
  'GETYOURGUIDE_PARTNER_ID',
  'VIATOR_PID',
  'AIRALO_AFFILIATE_URL',
  'SAFETYWING_AMBASSADOR_ID',
] as const;

export type TripEssentialPartnerId = AffiliateProviderId;

export interface TripEssentialPartner {
  id: TripEssentialPartnerId;
  label: string;
  description: string;
  href: string;
  envGated: boolean;
}

export type TripEssentialsConfig = Partial<AffiliateConfig>;

function resolveConfig(config: TripEssentialsConfig = {}): AffiliateConfig {
  const defaults = defaultAffiliateConfig();
  return {
    getYourGuidePartnerId: config.getYourGuidePartnerId || defaults.getYourGuidePartnerId,
    viatorPid: config.viatorPid || defaults.viatorPid,
    viatorWidgetRef: config.viatorWidgetRef || defaults.viatorWidgetRef,
    airaloAffiliateUrl: config.airaloAffiliateUrl ?? defaults.airaloAffiliateUrl,
    safetyWingAmbassadorId: config.safetyWingAmbassadorId || defaults.safetyWingAmbassadorId,
  };
}

export function buildTripEssentialsPartners(
  destination: string,
  config: TripEssentialsConfig = defaultAffiliateConfig()
): TripEssentialPartner[] {
  const city = cityLabelFromDestination(destination);
  const resolved = resolveConfig(config);
  const airalo = resolveAiraloAffiliateUrl(resolved.airaloAffiliateUrl);
  const partners: TripEssentialPartner[] = [
    {
      id: 'getyourguide',
      label: `${city} tours & tickets`,
      description: 'Skip-the-line tickets, walking tours, and neighborhood experiences.',
      href: buildGetYourGuideSearchUrl(city, resolved.getYourGuidePartnerId),
      envGated: false,
    },
    {
      id: 'viator',
      label: `${city} activities`,
      description: 'Day tours, food walks, and timed-entry experiences from local operators.',
      href: buildViatorSearchUrl(city, resolved.viatorPid),
      envGated: false,
    },
    {
      id: 'safetywing',
      label: 'Travel medical insurance',
      description: 'Optional travel medical coverage you can start before departure.',
      href: buildSafetyWingUrl(resolved.safetyWingAmbassadorId),
      envGated: false,
    },
    {
      id: 'airalo',
      label: `${city} eSIM data`,
      description: airalo.affiliated
        ? 'Instant mobile data without expensive international roaming fees.'
        : 'Compare official Airalo eSIM plans for this trip. No Whisk affiliate tag is attached.',
      href: airalo.href,
      envGated: !airalo.affiliated,
    },
    {
      id: 'prioritypass',
      label: 'Airport lounges',
      description: 'Quiet departure lounges with refreshments and Wi-Fi before your flight.',
      href: DEFAULT_PRIORITY_PASS_AFFILIATE_URL,
      envGated: false,
    },
  ];

  return partners;
}

export function renderTripEssentialsSsrHtml(
  destination: string,
  config: TripEssentialsConfig = readAffiliateConfigFromEnv()
): string {
  const partners = buildTripEssentialsPartners(destination, config);
  if (partners.length === 0) return '';
  const city = cityLabelFromDestination(destination);
  const items = partners
    .map(
      (partner) =>
        `<li><a href="${escapeHtml(partner.href)}" rel="${
          partner.id === 'airalo' && partner.envGated
            ? 'noopener noreferrer'
            : 'sponsored noopener noreferrer'
        }">${escapeHtml(partner.label)}</a> — ${escapeHtml(partner.description)}</li>`
    )
    .join('');
  return `<section id="trip-essentials" aria-label="Trip Essentials partner links"><h2>Trip Essentials for ${escapeHtml(
    city
  )}</h2><p>Optional partner links for tours, tickets, travel medical insurance, mobile data, and airport lounges. Whisk may earn a commission if you book, at no extra cost to you.</p><p>Bookings, permits, and travel activities are subject to the local laws and regulations of the destination country or jurisdiction. Verify official local requirements before booking.</p><ul>${items}</ul></section>`;
}

export function renderActivityBookingSsrHtml(
  query: string,
  destination: string,
  config: TripEssentialsConfig = readAffiliateConfigFromEnv()
): string {
  const resolved = resolveConfig(config);
  const search = `${query} ${cityLabelFromDestination(destination)}`.trim();
  const gyg = buildGetYourGuideSearchUrl(search, resolved.getYourGuidePartnerId);
  const viator = buildViatorSearchUrl(search, resolved.viatorPid);
  return `<p>Tickets and tours: <a href="${escapeHtml(gyg)}" rel="sponsored noopener noreferrer">GetYourGuide</a> · <a href="${escapeHtml(
    viator
  )}" rel="sponsored noopener noreferrer">Viator</a>. Official venue sites remain the source of truth for hours and entry rules.</p>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
