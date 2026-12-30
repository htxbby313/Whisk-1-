import * as React from 'react';
import { ExternalLink, Ticket } from 'lucide-react';
import { trackAffiliateClick } from '../lib/funnelClient';
import { getClientAffiliateConfig, loadClientAffiliateConfig } from '../lib/affiliateClient';
import {
  buildGetYourGuideSearchUrl,
  buildViatorSearchUrl,
  cityLabelFromDestination,
} from '../utils/affiliates';

interface ActivityBookingLinksProps {
  query: string;
  destination: string;
  compact?: boolean;
}

export const ActivityBookingLinks: React.FC<ActivityBookingLinksProps> = ({
  query,
  destination,
  compact = false,
}) => {
  const [config, setConfig] = React.useState(getClientAffiliateConfig);

  React.useEffect(() => {
    let cancelled = false;
    void loadClientAffiliateConfig().then((next) => {
      if (!cancelled) setConfig(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const city = cityLabelFromDestination(destination);
  const search = `${query} ${city}`.trim();
  const gygHref = buildGetYourGuideSearchUrl(search, config.getYourGuidePartnerId);
  const viatorHref = buildViatorSearchUrl(search, config.viatorPid);
  const linkClass = compact
    ? 'inline-flex items-center gap-1.5 text-xs font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-4'
    : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-xs font-bold text-[var(--whisk-navy)] no-underline';

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <a
        href={gygHref}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className={linkClass}
        onClick={() => trackAffiliateClick('getyourguide', destination)}
      >
        <Ticket className="w-3.5 h-3.5" />
        GetYourGuide tickets
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
      <a
        href={viatorHref}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className={linkClass}
        onClick={() => trackAffiliateClick('viator', destination)}
      >
        Viator tours
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
      <span className="text-[11px] text-slate-500 font-medium">
        Partner links. Confirm hours on the official site.
      </span>
    </div>
  );
};
