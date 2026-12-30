import { getClientAffiliateConfig, loadClientAffiliateConfig } from './affiliateClient';
import {
  resolveGetYourGuidePartnerId,
  resolveViatorPid,
  stampPartnerParamsOnUrl,
} from '../utils/affiliates';

function hostnameOf(rawUrl: string): string {
  try {
    return new URL(rawUrl, typeof window === 'undefined' ? 'https://whisk.travel' : window.location.origin)
      .hostname.replace(/^www\./, '')
      .toLowerCase();
  } catch {
    return '';
  }
}

function isHost(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

function restorePartnerHref(anchor: HTMLAnchorElement): void {
  const href = anchor.getAttribute('href') || '';
  if (!href) return;
  const config = getClientAffiliateConfig();
  const gygId = resolveGetYourGuidePartnerId(config.getYourGuidePartnerId);
  const viatorPid = resolveViatorPid(config.viatorPid);

  try {
    const parsed = new URL(href, window.location.origin);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (isHost(host, 'stay22.com')) {
      const nested = parsed.searchParams.get('link');
      if (nested) {
        const nestedHost = hostnameOf(nested);
        if (isHost(nestedHost, 'getyourguide.com') || isHost(nestedHost, 'viator.com')) {
          anchor.setAttribute('href', stampPartnerParamsOnUrl(nested, config));
          anchor.setAttribute('rel', 'sponsored noopener noreferrer');
          return;
        }
      }
    }

    if (isHost(host, 'getyourguide.com')) {
      if (parsed.searchParams.get('partner_id') !== gygId) {
        parsed.searchParams.set('partner_id', gygId);
        anchor.setAttribute('href', parsed.toString());
      }
      if (!/\bnoopener\b/.test(anchor.rel)) {
        anchor.setAttribute('rel', 'sponsored noopener noreferrer');
      }
    }

    if (isHost(host, 'viator.com')) {
      if (parsed.searchParams.get('pid') !== viatorPid) {
        parsed.searchParams.set('pid', viatorPid);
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
  void loadClientAffiliateConfig().then(() => {
    run();
  });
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
