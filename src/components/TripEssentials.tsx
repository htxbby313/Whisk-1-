import * as React from 'react';
import { ExternalLink, Shield, Ticket, Wifi, Crown } from 'lucide-react';
import { trackAffiliateClick, type AffiliateClickProvider } from '../lib/funnelClient';
import {
  buildTripEssentialsPartners,
  type TripEssentialPartner,
  type TripEssentialPartnerId,
} from '../utils/tripEssentials';
import { detectBookableItem, type BookableKind } from '../lib/bookableItems';
import { useOptionalBookingExperience } from '../context/BookingExperienceContext';

interface TripEssentialsProps {
  destination: string;
  heading?: string;
}

const ICONS: Record<TripEssentialPartnerId, React.ReactNode> = {
  getyourguide: <Ticket className="w-4 h-4" />,
  viator: <Ticket className="w-4 h-4" />,
  airalo: <Wifi className="w-4 h-4" />,
  safetywing: <Shield className="w-4 h-4" />,
  prioritypass: <Crown className="w-4 h-4" />,
  stay22: <Ticket className="w-4 h-4" />,
};

export const TripEssentials: React.FC<TripEssentialsProps> = ({
  destination,
  heading = 'Trip Essentials',
}) => {
  const fallbackPartners = React.useMemo(
    () => buildTripEssentialsPartners(destination),
    [destination]
  );
  const [partners, setPartners] = React.useState<TripEssentialPartner[]>(fallbackPartners);
  const booking = useOptionalBookingExperience();

  React.useEffect(() => {
    let cancelled = false;
    const city = destination.trim();
    fetch(`/api/public/trip-essentials?destination=${encodeURIComponent(city)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (cancelled || !payload || !Array.isArray(payload.partners)) return;
        const next = payload.partners.filter(
          (item: TripEssentialPartner) =>
            item && typeof item.href === 'string' && item.href.startsWith('https://')
        );
        if (next.length > 0) setPartners(next);
      })
      .catch(() => {
        // Keep founder-default partner links if the public API is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [destination]);

  if (partners.length === 0) return null;
  if (!booking?.bookingEnabled) return null;

  return (
    <section
      aria-label={`${heading} partner links`}
      className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4"
    >
      <div>
        <h3 className="text-base sm:text-lg font-black text-[var(--whisk-navy)] tracking-tight">
          {heading}
        </h3>
        <p className="text-xs text-slate-500 font-medium mt-1">
          Optional partner links. Whisk may earn a commission if you book, at no extra cost to you.
        </p>
        <p className="text-xs text-slate-500 font-medium">
          Bookings, permits, and travel activities are subject to the local laws and regulations of the destination country or jurisdiction. Verify official local requirements before booking.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {partners
          .filter((partner) => partner.id !== 'airalo' || !partner.envGated)
          .map((partner) => {
            const kind: BookableKind | null =
              partner.id === 'safetywing'
                ? 'insurance'
                : partner.id === 'airalo'
                ? 'esim'
                : partner.id === 'stay22'
                ? 'stay'
                : partner.id === 'getyourguide' || partner.id === 'viator'
                ? 'tour'
                : null;
            const item = kind
              ? detectBookableItem({
                  id: `essentials:${partner.id}`,
                  name: partner.label,
                  timeBlock: 'trip essential',
                  detail:
                    kind === 'insurance'
                      ? 'travel insurance'
                      : kind === 'esim'
                      ? 'esim'
                      : kind === 'stay'
                      ? 'hotel stay'
                      : 'tour tickets',
                  destination,
                })
              : null;
            if (!kind) {
              return (
                <a
                  key={partner.id}
                  href={partner.href}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  onClick={() => trackAffiliateClick(partner.id as AffiliateClickProvider, destination)}
                  className="group block p-3.5 rounded-2xl bg-slate-50 hover:bg-sky-50 border border-slate-100 hover:border-sky-200 transition-all no-underline"
                >
                  <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-[var(--whisk-navy)] mb-1">
                    <span className="inline-flex items-center gap-1.5">
                      {ICONS[partner.id]}
                      {partner.label}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[var(--whisk-navy)]" />
                  </div>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">{partner.description}</p>
                </a>
              );
            }
            return (
              <button
                key={partner.id}
                type="button"
                onClick={() => {
                  if (item && booking) booking.openBooking(item);
                }}
                className="group block w-full text-left p-3.5 rounded-2xl bg-slate-50 hover:bg-sky-50 border border-slate-100 hover:border-sky-200 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-[var(--whisk-navy)] mb-1">
                  <span className="inline-flex items-center gap-1.5">
                    {ICONS[partner.id]}
                    {partner.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">{partner.description}</p>
              </button>
            );
          })}
      </div>
    </section>
  );
};
