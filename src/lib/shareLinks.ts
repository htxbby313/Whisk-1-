export const WHISK_SHARE_ORIGIN = 'https://whisk.travel';
export const PLANNED_WITH_STAMP = 'Planned with whisk.travel';

export function absoluteWhiskUrl(pathOrUrl: string, origin = WHISK_SHARE_ORIGIN): string {
  const raw = (pathOrUrl || '').trim();
  if (!raw) return `${origin}/`;
  try {
    const parsed = new URL(raw, origin);
    if (parsed.hostname === 'www.whisk.travel') parsed.hostname = 'whisk.travel';
    return parsed.toString();
  } catch {
    const path = raw.startsWith('/') ? raw : `/${raw}`;
    return `${origin}${path}`;
  }
}

export function withShareStamp(url: string): string {
  try {
    const parsed = new URL(absoluteWhiskUrl(url));
    parsed.searchParams.set('from', 'share');
    return parsed.toString();
  } catch {
    return url;
  }
}

export function buildPreviewShareUrl(slug: string): string {
  const clean = (slug || 'sydney').trim().toLowerCase() || 'sydney';
  return withShareStamp(`${WHISK_SHARE_ORIGIN}/preview/${encodeURIComponent(clean)}`);
}

export function buildGuideShareUrl(slug: string): string {
  const clean = (slug || '').trim();
  return withShareStamp(`${WHISK_SHARE_ORIGIN}/guides/${encodeURIComponent(clean)}`);
}

export function buildTripShareUrl(destination: string): string {
  const dest = (destination || '').trim();
  const base = dest
    ? `${WHISK_SHARE_ORIGIN}/?destination=${encodeURIComponent(dest)}`
    : `${WHISK_SHARE_ORIGIN}/`;
  return withShareStamp(base);
}

export function buildShareMessage(params: {
  title: string;
  destination?: string;
  url: string;
}): string {
  const city = (params.destination || '').split(',')[0]?.trim();
  const headline = city ? `${params.title} for ${city}` : params.title;
  return `${headline}\n${params.url}\n${PLANNED_WITH_STAMP}`;
}

export function canUseWebShare(nav: Navigator | undefined = typeof navigator === 'undefined' ? undefined : navigator): boolean {
  return Boolean(nav && typeof nav.share === 'function');
}
