// Public URL and per-route <head> metadata shared by the server (robots.txt, sitemap.xml,
// first-response HTML, alias redirects) and the client (head updates after navigation).
// Plain TypeScript with no Node or browser imports so both sides can load it.

export const DEFAULT_SITE_URL = 'https://whisk.travel';

/**
 * The one public origin used for canonicals, sitemap locations and redirects.
 * Never derived from the inbound request host, so the Cloud Run URL can't leak.
 */
export function resolveSiteUrl(raw?: string | null): string {
  const value = (raw || '').trim();
  if (!value) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return DEFAULT_SITE_URL;
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export interface RouteMeta {
  title: string;
  description: string;
  canonical: string;
  ogType: 'website' | 'article';
}

export interface GuideSeoSource {
  slug?: string;
  id?: string;
  title: string;
  seoTitle?: string;
  metaDescription?: string;
  geoSummary?: string;
  destination?: string;
}

export const LEGAL_ROUTE_META = {
  terms: { path: '/legal/terms', title: 'Terms of Service | Whisk', name: 'Terms of Service' },
  privacy: { path: '/legal/privacy', title: 'Privacy Policy | Whisk', name: 'Privacy Policy' },
  cookies: { path: '/legal/cookies', title: 'Cookie Policy & Privacy Choices | Whisk', name: 'Cookie Policy' },
  ugc: { path: '/legal/ugc', title: 'User-Generated Content Policy | Whisk', name: 'User-Generated Content Policy' },
  refunds: { path: '/legal/refunds', title: 'Refund & Cancellation Policy | Whisk', name: 'Refund & Cancellation Policy' },
  disclaimer: {
    path: '/legal/disclaimer',
    title: 'Disclaimer & Limitation of Liability | Whisk',
    name: 'Disclaimer & Limitation of Liability',
  },
} as const;

export type LegalRouteId = keyof typeof LEGAL_ROUTE_META;

export const LEGAL_ROUTE_IDS = Object.keys(LEGAL_ROUTE_META) as LegalRouteId[];

function isLegalRouteId(value: string): value is LegalRouteId {
  return Object.prototype.hasOwnProperty.call(LEGAL_ROUTE_META, value);
}

export function legalRouteMeta(id: LegalRouteId, siteUrl: string = DEFAULT_SITE_URL): RouteMeta {
  const entry = LEGAL_ROUTE_META[id];
  return {
    title: entry.title,
    description: `Read Whisk's ${entry.name} for the travel-planning service operated by Coleman & Co. Holdings LLC.`,
    canonical: `${siteUrl}${entry.path}`,
    ogType: 'website',
  };
}

export function guideKey(guide: Pick<GuideSeoSource, 'slug' | 'id'>): string {
  return (guide.slug || guide.id || '').trim();
}

export function guideCanonicalUrl(slug: string, siteUrl: string = DEFAULT_SITE_URL): string {
  return `${siteUrl}/?guide=${encodeURIComponent(slug)}`;
}

export function guideRouteMeta(guide: GuideSeoSource, siteUrl: string = DEFAULT_SITE_URL): RouteMeta {
  return {
    title: guide.seoTitle || `${guide.title} | Whisk Field Guide`,
    description:
      guide.metaDescription || guide.geoSummary || `Curated travel guide for ${guide.destination || guide.title}.`,
    canonical: guideCanonicalUrl(guideKey(guide), siteUrl),
    ogType: 'article',
  };
}

/**
 * Metadata for a public route, or null when the route keeps the default (homepage) head:
 * the homepage itself, unknown guides, and app-only paths.
 * Tracking parameters never reach the canonical: only the guide slug is kept.
 */
/** The public no-signup sample. Every /preview/<slug> renders the Sydney sample today, so all share one canonical. */
export const SAMPLE_PREVIEW_PATH = '/preview/sydney';

export function previewRouteMeta(siteUrl: string = DEFAULT_SITE_URL): RouteMeta {
  return {
    title: 'A Day in Sydney — Free Sample Itinerary | Whisk',
    description:
      'Explore a complete sample day in Sydney with morning, afternoon, and evening stops, approximate transit times, and budget guidance—no account or card needed.',
    canonical: `${siteUrl}${SAMPLE_PREVIEW_PATH}`,
    ogType: 'article',
  };
}

export function resolveRouteMeta(
  pathname: string,
  search: string,
  findGuide: (slug: string) => GuideSeoSource | undefined,
  siteUrl: string = DEFAULT_SITE_URL
): RouteMeta | null {
  const legalMatch = pathname.match(/^\/legal\/([a-z-]+)\/?$/i);
  if (legalMatch) {
    const id = legalMatch[1].toLowerCase();
    return isLegalRouteId(id) ? legalRouteMeta(id, siteUrl) : null;
  }
  if (/^\/preview(?:\/[a-z0-9-]+)?\/?$/i.test(pathname)) {
    return previewRouteMeta(siteUrl);
  }
  if (pathname === '/' || pathname === '') {
    const slug = new URLSearchParams(search).get('guide');
    if (!slug) return null;
    const guide = findGuide(slug);
    return guide ? guideRouteMeta(guide, siteUrl) : null;
  }
  return null;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Rewrite the built index.html head so crawlers that skip JavaScript see the route's own tags. */
export function applyRouteMetaToHtml(html: string, meta: RouteMeta): string {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const canonical = escapeHtml(meta.canonical);
  const setContent = (input: string, attr: 'name' | 'property', key: string, value: string) =>
    input.replace(
      new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`, 'i'),
      (_m, start: string, end: string) => `${start}${value}${end}`
    );

  let out = html.replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`);
  out = setContent(out, 'name', 'description', description);
  out = setContent(out, 'property', 'og:type', meta.ogType);
  out = setContent(out, 'property', 'og:url', canonical);
  out = setContent(out, 'property', 'og:title', title);
  out = setContent(out, 'property', 'og:description', description);
  out = setContent(out, 'name', 'twitter:title', title);
  out = setContent(out, 'name', 'twitter:description', description);
  out = out.replace(
    /(<link\s+id="whisk-canonical"\s+rel="canonical"\s+href=")[^"]*(")/i,
    (_m, start: string, end: string) => `${start}${canonical}${end}`
  );
  return out;
}

/**
 * The built index.html hardcodes DEFAULT_SITE_URL (homepage canonical, og:url, JSON-LD url).
 * Swap it for the configured origin so "/" and unmatched routes also follow PUBLIC_SITE_URL.
 */
export function applySiteUrlToHtml(html: string, siteUrl: string = DEFAULT_SITE_URL): string {
  if (siteUrl === DEFAULT_SITE_URL) return html;
  return html.split(DEFAULT_SITE_URL).join(siteUrl);
}

export function buildRobotsTxt(siteUrl: string = DEFAULT_SITE_URL): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

/** Homepage, the sample preview, the six legal documents, then each public guide once. No lastmod until real dates exist. */
export function buildSitemapXml(guideSlugs: Iterable<string>, siteUrl: string = DEFAULT_SITE_URL): string {
  const locations = [`${siteUrl}/`, `${siteUrl}${SAMPLE_PREVIEW_PATH}`, ...LEGAL_ROUTE_IDS.map((id) => `${siteUrl}${LEGAL_ROUTE_META[id].path}`)];
  const seen = new Set<string>();
  for (const raw of guideSlugs) {
    const slug = (raw || '').trim();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    locations.push(guideCanonicalUrl(slug, siteUrl));
  }
  const urls = locations.map((loc) => `  <url><loc>${escapeHtml(loc)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export interface RedirectRequest {
  method: string;
  path: string;
  originalUrl: string;
  host?: string;
  forwardedHost?: string;
}

/**
 * Where an alias host (www, and optionally the Cloud Run *.run.app URL) should permanently
 * redirect, or null to serve the request. The host a proxy forwarded wins over Host, so a
 * proxy that rewrites Host to the Cloud Run URL can't make whisk.travel redirect to itself.
 * API calls and the /live socket are never redirected.
 */
export function canonicalRedirectTarget(
  req: RedirectRequest,
  siteUrl: string = DEFAULT_SITE_URL,
  options: { redirectRunApp?: boolean } = {}
): string | null {
  if (req.method !== 'GET' && req.method !== 'HEAD') return null;
  if (req.path.startsWith('/api/') || req.path === '/live') return null;
  const rawHost = (req.forwardedHost || req.host || '').split(',')[0].trim().toLowerCase();
  const host = rawHost.replace(/:\d+$/, '');
  if (!host) return null;
  const canonicalHost = new URL(siteUrl).hostname.toLowerCase();
  if (host === canonicalHost) return null;
  const isWww = host === `www.${canonicalHost}`;
  const isRunApp = Boolean(options.redirectRunApp) && host.endsWith('.run.app');
  if (!isWww && !isRunApp) return null;
  const pathAndQuery = req.originalUrl.startsWith('/') ? req.originalUrl : `/${req.originalUrl}`;
  return `${siteUrl}${pathAndQuery}`;
}
