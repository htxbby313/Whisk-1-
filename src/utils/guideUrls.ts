/**
 * Canonical public URLs for Whisk editorial field guides.
 * Query-parameter URLs (`/?guide=<slug>`) remain supported via 301 redirects.
 */

export const GUIDE_PATH_PREFIX = '/guides';

const GUIDE_SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,160}$/i;

export function normalizeGuideSlug(raw: string): string {
  let slug = (raw || '').trim();
  try {
    slug = decodeURIComponent(slug);
  } catch {
    // Keep the raw slug when it is not URI-encoded.
  }
  slug = slug.trim();
  if (!slug) return '';
  if (slug === 'sydney-australia-field-guide') {
    return 'three-days-in-sydney-without-a-car';
  }
  if (slug === 'rome' || slug === 'rome-field-guide') {
    return 'rome-trastevere-colosseum-golden-hour-guide';
  }
  return slug;
}

export function isSafeGuideSlug(slug: string): boolean {
  return GUIDE_SLUG_RE.test(slug);
}

export function buildGuidePath(slug: string): string {
  const normalized = normalizeGuideSlug(slug);
  return `${GUIDE_PATH_PREFIX}/${encodeURIComponent(normalized)}`;
}

export function parseGuideSlugFromPath(pathname: string): string | null {
  const match = (pathname || '').match(/^\/(?:guides|blog)\/([^/]+)\/?$/i);
  if (!match?.[1]) return null;
  const slug = normalizeGuideSlug(match[1]);
  return slug && isSafeGuideSlug(slug) ? slug : null;
}

export function parseGuideSlugFromSearch(search: string): string | null {
  const raw = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('guide');
  if (!raw) return null;
  const slug = normalizeGuideSlug(raw);
  return slug && isSafeGuideSlug(slug) ? slug : null;
}

export function parseGuideSlugFromLocation(pathname: string, search = ''): string | null {
  return parseGuideSlugFromPath(pathname) || parseGuideSlugFromSearch(search);
}

export function parseGuideSlugFromHref(href: string): string | null {
  const trimmed = (href || '').trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/?guide=')) {
    const raw = trimmed.slice('/?guide='.length).split(/[&#]/)[0] || '';
    const slug = normalizeGuideSlug(raw);
    return slug && isSafeGuideSlug(slug) ? slug : null;
  }

  try {
    const parsed = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? new URL(trimmed)
      : new URL(trimmed, 'https://whisk.travel');
    return parseGuideSlugFromLocation(parsed.pathname, parsed.search);
  } catch {
    return parseGuideSlugFromPath(trimmed.split(/[?#]/)[0] || '');
  }
}
