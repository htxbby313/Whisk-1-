/**
 * Official partner embed URLs. Only documented widget hosts are used.
 * Prices, hours, and availability come from the partner widget, never from Whisk.
 */

import {
  DEFAULT_GETYOURGUIDE_PARTNER_ID,
  DEFAULT_SAFETYWING_AMBASSADOR_ID,
  DEFAULT_VIATOR_PID,
  buildGetYourGuideSearchUrl,
  buildSafetyWingUrl,
  buildViatorSearchUrl,
  resolveAiraloAffiliateUrl,
  resolveGetYourGuidePartnerId,
  resolveSafetyWingAmbassadorId,
  resolveViatorPid,
  sanitizeAffiliateQuery,
} from '../utils/affiliates.ts';
import { buildStay22EmbedMapUrl } from '../utils/stay22.ts';
import type { BookableItem, BookableKind } from './bookableItems.ts';

export type BookingPartnerId = 'getyourguide' | 'viator' | 'stay22' | 'safetywing' | 'airalo';

export type PartnerEmbedMode = 'full' | 'partial' | 'hidden';

export interface BookingWidgetConfig {
  getYourGuidePartnerId: string;
  viatorPid: string;
  viatorWidgetRef: string;
  safetyWingAmbassadorId: string;
  airaloAffiliateUrl: string;
}

export interface PartnerEmbedPlan {
  partner: BookingPartnerId;
  mode: PartnerEmbedMode;
  iframeSrc: string | null;
  checkoutUrl: string;
  checkoutLabel: string;
  note: string;
}

const VIATOR_WIDGET_REF_RE = /^W-[A-Za-z0-9-]{8,80}$/;

export function resolveViatorWidgetRef(raw?: string): string {
  const value = (raw || '').trim();
  return VIATOR_WIDGET_REF_RE.test(value) ? value : '';
}

export function defaultBookingWidgetConfig(): BookingWidgetConfig {
  return {
    getYourGuidePartnerId: DEFAULT_GETYOURGUIDE_PARTNER_ID,
    viatorPid: DEFAULT_VIATOR_PID,
    viatorWidgetRef: '',
    safetyWingAmbassadorId: DEFAULT_SAFETYWING_AMBASSADOR_ID,
    airaloAffiliateUrl: '',
  };
}

export function buildGygActivitiesWidgetUrl(
  query: string,
  partnerId = DEFAULT_GETYOURGUIDE_PARTNER_ID
): string {
  const url = new URL('https://widget.getyourguide.com/default/activities.frame');
  url.searchParams.set('locale_code', 'en-US');
  url.searchParams.set('number_of_items', '4');
  url.searchParams.set('partner_id', resolveGetYourGuidePartnerId(partnerId));
  url.searchParams.set('q', sanitizeAffiliateQuery(query));
  url.searchParams.set('widget', 'activities');
  return url.toString();
}

export function buildViatorPartnerWidgetUrl(
  searchTerm: string,
  pid = DEFAULT_VIATOR_PID,
  widgetRef = ''
): string | null {
  const ref = resolveViatorWidgetRef(widgetRef);
  if (!ref) return null;
  const url = new URL(
    `https://www.viator.com/widget/partner/${encodeURIComponent(resolveViatorPid(pid))}/${encodeURIComponent(ref)}`
  );
  url.searchParams.set(
    'dynamicProps',
    encodeURIComponent(JSON.stringify({ searchTerm: sanitizeAffiliateQuery(searchTerm) }))
  );
  return url.toString();
}

export function buildSafetyWingEmbedUrl(ambassadorId = DEFAULT_SAFETYWING_AMBASSADOR_ID): string {
  const tracked = new URL(buildSafetyWingUrl(resolveSafetyWingAmbassadorId(ambassadorId)));
  tracked.pathname = '/nomad-insurance';
  return tracked.toString();
}

/**
 * Resolve AIRALO_AFFILIATE_URL the same way Trip Essentials does:
 * referral IDs become https://www.airalo.com/?ref=..., HTTPS affiliate
 * redirects stay intact, and unset/invalid values stay hidden.
 */
export function resolveAiraloCheckoutUrl(raw?: string): string {
  const resolved = resolveAiraloAffiliateUrl(raw);
  if (!resolved.affiliated) return '';
  try {
    const parsed = new URL(resolved.href);
    if (parsed.protocol !== 'https:') return '';
    return resolved.href;
  } catch {
    return '';
  }
}

export function airaloBookingVisible(airaloAffiliateUrl: string): boolean {
  return Boolean(resolveAiraloCheckoutUrl(airaloAffiliateUrl));
}

export function partnersForKind(kind: BookableKind, config: BookingWidgetConfig): BookingPartnerId[] {
  if (kind === 'stay') return ['stay22'];
  if (kind === 'insurance') return ['safetywing'];
  if (kind === 'esim') return airaloBookingVisible(config.airaloAffiliateUrl) ? ['airalo'] : [];
  return ['getyourguide', 'viator'];
}

export function itemHasConfiguredPartner(
  item: { kind: BookableKind } | null | undefined,
  config: BookingWidgetConfig
): boolean {
  if (!item) return false;
  return partnersForKind(item.kind, config).length > 0;
}

export function planPartnerEmbed(
  partner: BookingPartnerId,
  item: BookableItem,
  config: BookingWidgetConfig
): PartnerEmbedPlan {
  if (partner === 'getyourguide') {
    return {
      partner,
      mode: 'partial',
      iframeSrc: buildGygActivitiesWidgetUrl(item.query, config.getYourGuidePartnerId),
      checkoutUrl: buildGetYourGuideSearchUrl(item.query, config.getYourGuidePartnerId),
      checkoutLabel: 'finish booking on GetYourGuide',
      note: 'live GetYourGuide results load here. checkout opens in a small window so you can hop back to the plan.',
    };
  }

  if (partner === 'viator') {
    const widgetSrc = buildViatorPartnerWidgetUrl(item.query, config.viatorPid, config.viatorWidgetRef);
    return {
      partner,
      mode: 'partial',
      iframeSrc: widgetSrc,
      checkoutUrl: buildViatorSearchUrl(item.query, config.viatorPid),
      checkoutLabel: 'finish booking on Viator',
      note: widgetSrc
        ? 'live Viator results load here. checkout opens in a small window so you can hop back to the plan.'
        : 'Viator checkout cannot sit inside the plan. open a small window, then close it to return.',
    };
  }

  if (partner === 'stay22') {
    return {
      partner,
      mode: 'full',
      iframeSrc: buildStay22EmbedMapUrl({
        lat: item.lat,
        lng: item.lng,
        address: item.address || item.destination,
        checkin: item.checkin,
        checkout: item.checkout,
        campaign: ['whisk', 'itinerary_booking_sheet'],
      }),
      checkoutUrl: buildStay22EmbedMapUrl({
        lat: item.lat,
        lng: item.lng,
        address: item.address || item.destination,
        checkin: item.checkin,
        checkout: item.checkout,
        campaign: ['whisk', 'itinerary_booking_sheet'],
      }),
      checkoutLabel: 'open the stay map',
      note: 'Stay22 shows nearby stays on this map. pick a pin to keep going without leaving Whisk.',
    };
  }

  if (partner === 'safetywing') {
    const href = buildSafetyWingUrl(config.safetyWingAmbassadorId);
    return {
      partner,
      mode: 'full',
      iframeSrc: buildSafetyWingEmbedUrl(config.safetyWingAmbassadorId),
      checkoutUrl: href,
      checkoutLabel: 'open SafetyWing',
      note: 'SafetyWing loads here with Whisk ambassador attribution. prices come from SafetyWing.',
    };
  }

  const airaloUrl = resolveAiraloCheckoutUrl(config.airaloAffiliateUrl);
  return {
    partner: 'airalo',
    mode: airaloUrl ? 'partial' : 'hidden',
    iframeSrc: null,
    checkoutUrl: airaloUrl,
    checkoutLabel: 'open Airalo',
    note: 'Airalo checkout cannot load inside the plan. a small window keeps you one close away from your itinerary.',
  };
}

export function sanitizeBookingWidgetConfig(
  raw: Partial<BookingWidgetConfig> | null | undefined
): BookingWidgetConfig {
  const defaults = defaultBookingWidgetConfig();
  return {
    getYourGuidePartnerId: resolveGetYourGuidePartnerId(raw?.getYourGuidePartnerId),
    viatorPid: resolveViatorPid(raw?.viatorPid),
    viatorWidgetRef: resolveViatorWidgetRef(raw?.viatorWidgetRef),
    safetyWingAmbassadorId: resolveSafetyWingAmbassadorId(raw?.safetyWingAmbassadorId),
    airaloAffiliateUrl: typeof raw?.airaloAffiliateUrl === 'string' ? raw.airaloAffiliateUrl.trim() : '',
  };
}

export function isSafeCheckoutUrl(
  raw: string,
  partner: BookingPartnerId,
  config: BookingWidgetConfig
): boolean {
  if (isSafePartnerHttpsUrl(raw)) return true;
  if (partner !== 'airalo') return false;
  const allowed = resolveAiraloCheckoutUrl(config.airaloAffiliateUrl);
  if (!allowed || raw !== allowed) return false;
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafePartnerHttpsUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return false;
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    return (
      host === 'getyourguide.com' ||
      host.endsWith('.getyourguide.com') ||
      host === 'viator.com' ||
      host.endsWith('.viator.com') ||
      host === 'stay22.com' ||
      host.endsWith('.stay22.com') ||
      host === 'safetywing.com' ||
      host.endsWith('.safetywing.com') ||
      host === 'airalo.com' ||
      host.endsWith('.airalo.com')
    );
  } catch {
    return false;
  }
}

