/**
 * Shared affiliate partner IDs and outbound URL builders.
 *
 * Founder defaults stay live even when env vars are unset, so free-tier
 * outbound clicks still attribute to Whisk. Airalo has no default: an unset
 * AIRALO_AFFILIATE_URL must never fall back to a third-party placeholder.
 */

export const DEFAULT_GETYOURGUIDE_PARTNER_ID = '0QQALRV';
export const DEFAULT_VIATOR_PID = 'P00341775';
export const DEFAULT_SAFETYWING_AMBASSADOR_ID = '26670879';
export const CLEAN_AIRALO_URL = 'https://www.airalo.com/';
export const DEFAULT_PRIORITY_PASS_AFFILIATE_URL = 'https://prioritypass.tp.st/u5mG3P8m';

export const AFFILIATE_ENV_VARS = [
  'GETYOURGUIDE_PARTNER_ID',
  'VIATOR_PID',
  'VIATOR_WIDGET_REF',
  'AIRALO_AFFILIATE_URL',
  'SAFETYWING_AMBASSADOR_ID',
] as const;

export type AffiliateProviderId =
  | 'getyourguide'
  | 'viator'
  | 'airalo'
  | 'safetywing'
  | 'prioritypass'
  | 'stay22';

export interface AffiliateConfig {
  getYourGuidePartnerId: string;
  viatorPid: string;
  viatorWidgetRef: string;
  airaloAffiliateUrl: string;
  safetyWingAmbassadorId: string;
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

export function sanitizePartnerId(raw?: string): string {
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

export function cityLabelFromDestination(destination: string): string {
  return (destination || '').split(',')[0]?.trim() || 'your destination';
}

export function sanitizeAffiliateQuery(raw: string, fallback = 'tours'): string {
  const cleaned = (raw || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
  return cleaned || fallback;
}

export function resolveGetYourGuidePartnerId(raw?: string): string {
  return sanitizePartnerId(raw) || DEFAULT_GETYOURGUIDE_PARTNER_ID;
}

export function resolveViatorPid(raw?: string): string {
  return sanitizePartnerId(raw) || DEFAULT_VIATOR_PID;
}

export function resolveSafetyWingAmbassadorId(raw?: string): string {
  return sanitizePartnerId(raw) || DEFAULT_SAFETYWING_AMBASSADOR_ID;
}

/**
 * Returns a configured Airalo URL, or a clean official Airalo URL when unset.
 * Never falls back to a hardcoded third-party short link.
 */
export function resolveAiraloAffiliateUrl(raw?: string): { href: string; affiliated: boolean } {
  const value = (raw || '').trim();
  if (!value) return { href: CLEAN_AIRALO_URL, affiliated: false };
  if (isHttpsUrl(value)) return { href: value, affiliated: true };
  if (PARTNER_ID_RE.test(value)) {
    return {
      href: `https://www.airalo.com/?ref=${encodeURIComponent(value)}`,
      affiliated: true,
    };
  }
  return { href: CLEAN_AIRALO_URL, affiliated: false };
}

const VIATOR_WIDGET_REF_RE = /^W-[A-Za-z0-9-]{8,80}$/;

export function resolveViatorWidgetRef(raw?: string): string {
  const value = (raw || '').trim();
  return VIATOR_WIDGET_REF_RE.test(value) ? value : '';
}

export function readAffiliateConfigFromEnv(): AffiliateConfig {
  return {
    getYourGuidePartnerId: resolveGetYourGuidePartnerId(readEnv('GETYOURGUIDE_PARTNER_ID')),
    viatorPid: resolveViatorPid(readEnv('VIATOR_PID')),
    viatorWidgetRef: resolveViatorWidgetRef(readEnv('VIATOR_WIDGET_REF')),
    airaloAffiliateUrl: readEnv('AIRALO_AFFILIATE_URL'),
    safetyWingAmbassadorId: resolveSafetyWingAmbassadorId(readEnv('SAFETYWING_AMBASSADOR_ID')),
  };
}

export function defaultAffiliateConfig(): AffiliateConfig {
  return {
    getYourGuidePartnerId: DEFAULT_GETYOURGUIDE_PARTNER_ID,
    viatorPid: DEFAULT_VIATOR_PID,
    viatorWidgetRef: '',
    airaloAffiliateUrl: '',
    safetyWingAmbassadorId: DEFAULT_SAFETYWING_AMBASSADOR_ID,
  };
}

export function buildGetYourGuideSearchUrl(
  query: string,
  partnerId = DEFAULT_GETYOURGUIDE_PARTNER_ID
): string {
  const url = new URL('https://www.getyourguide.com/s/');
  url.searchParams.set('q', sanitizeAffiliateQuery(query));
  url.searchParams.set('partner_id', resolveGetYourGuidePartnerId(partnerId));
  return url.toString();
}

export function buildViatorSearchUrl(query: string, pid = DEFAULT_VIATOR_PID): string {
  const encoded = encodeURIComponent(sanitizeAffiliateQuery(query));
  const url = new URL(`https://www.viator.com/search/${encoded}`);
  url.searchParams.set('pid', resolveViatorPid(pid));
  return url.toString();
}

export function buildSafetyWingUrl(ambassadorId = DEFAULT_SAFETYWING_AMBASSADOR_ID): string {
  const id = resolveSafetyWingAmbassadorId(ambassadorId);
  const url = new URL('https://safetywing.com/');
  url.searchParams.set('referenceID', id);
  url.searchParams.set('utm_source', id);
  url.searchParams.set('utm_medium', 'Ambassador');
  return url.toString();
}

export function stampPartnerParamsOnUrl(rawUrl: string, config: AffiliateConfig = defaultAffiliateConfig()): string {
  try {
    const url = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'getyourguide.com' || host.endsWith('.getyourguide.com')) {
      url.searchParams.set('partner_id', resolveGetYourGuidePartnerId(config.getYourGuidePartnerId));
    } else if (host === 'viator.com' || host.endsWith('.viator.com')) {
      url.searchParams.set('pid', resolveViatorPid(config.viatorPid));
    } else if (host === 'safetywing.com' || host.endsWith('.safetywing.com')) {
      const id = resolveSafetyWingAmbassadorId(config.safetyWingAmbassadorId);
      url.searchParams.set('referenceID', id);
      url.searchParams.set('utm_source', id);
      url.searchParams.set('utm_medium', 'Ambassador');
    }
    return url.toString();
  } catch {
    return rawUrl;
  }
}

export function inferAffiliateProvider(rawUrl: string): AffiliateProviderId | null {
  try {
    const host = new URL(rawUrl).hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'getyourguide.com' || host.endsWith('.getyourguide.com')) return 'getyourguide';
    if (host === 'viator.com' || host.endsWith('.viator.com')) return 'viator';
    if (host === 'airalo.com' || host.endsWith('.airalo.com') || host === 'airalo.tp.st') return 'airalo';
    if (host === 'safetywing.com' || host.endsWith('.safetywing.com')) return 'safetywing';
    if (host === 'prioritypass.com' || host.endsWith('.prioritypass.com') || host === 'prioritypass.tp.st') {
      return 'prioritypass';
    }
    if (host === 'stay22.com' || host.endsWith('.stay22.com')) return 'stay22';
    return null;
  } catch {
    return null;
  }
}

export function isTicketedActivityQuery(text: string): boolean {
  return /\b(ticket|tickets|timed|colosseum|opera house|museum|temple|tour|tours|skip-the-line|vatican|louvre|uffizi|senso-ji|forum|palatine)\b/i.test(
    text || ''
  );
}
