import {
  DEFAULT_GETYOURGUIDE_PARTNER_ID,
  DEFAULT_VIATOR_PID,
  stampPartnerParamsOnUrl,
} from '../utils/affiliates';

function restorePartnerHref(anchor: HTMLAnchorElement): void {
  const href = anchor.getAttribute('href') || '';
  if (!href) return;

  try {
    const parsed = new URL(href, window.location.origin);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'stay22.com' || host.endsWith('.stay22.com')) {
      const nested = parsed.searchParams.get('link');
      if (nested && /getyourguide\.com|viator\.com/i.test(nested)) {
        anchor.setAttribute('href', stampPartnerParamsOnUrl(nested));
        anchor.setAttribute('rel', 'sponsored noopener noreferrer');
        return;
      }
    }

    if (host === 'getyourguide.com' || host.endsWith('.getyourguide.com')) {
      if (parsed.searchParams.get('partner_id') !== DEFAULT_GETYOURGUIDE_PARTNER_ID) {
        parsed.searchParams.set('partner_id', DEFAULT_GETYOURGUIDE_PARTNER_ID);
        anchor.setAttribute('href', parsed.toString());
      }
      if (!/\bnoopener\b/.test(anchor.rel)) {
        anchor.setAttribute('rel', 'sponsored noopener noreferrer');
      }
    }

    if (host === 'viator.com' || host.endsWith('.viator.com')) {
      if (parsed.searchParams.get('pid') !== DEFAULT_VIATOR_PID) {
        parsed.searchParams.set('pid', DEFAULT_VIATOR_PID);
        anchor.setAttribute('href', parsed.toString());
      }
    }
  } catch {
    // Ignore malformed hrefs.
  }
}

export function preserveAffiliatePartnerLinks(root: ParentNode = document): void {
  root.querySelectorAll('a[href]').forEach((node) => {
    restorePartnerHref(node as HTMLAnchorElement);
  });
}

export function startAffiliateLinkPreservation(): void {
  if (typeof window === 'undefined' || typeof MutationObserver === 'undefined') return;
  let restoring = false;
  const run = () => {
    if (restoring) return;
    restoring = true;
    preserveAffiliatePartnerLinks();
    restoring = false;
  };
  run();
  const observer = new MutationObserver(() => {
    run();
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['href'],
  });
}
