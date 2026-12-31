import * as React from 'react';
import { Ticket } from 'lucide-react';
import { detectBookableItem } from '../lib/bookableItems';
import { useOptionalBookingExperience } from '../context/BookingExperienceContext';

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
  const booking = useOptionalBookingExperience();
  const item = detectBookableItem({
    id: `activity-link:${query}`,
    name: query,
    timeBlock: 'this stop',
    detail: query,
    destination,
  });
  const linkClass = compact
    ? 'inline-flex items-center gap-1.5 text-xs font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-4'
    : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-xs font-bold text-[var(--whisk-navy)] no-underline';

  if (!item || !booking || !booking.bookingEnabled) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        className={`${linkClass} cursor-pointer bg-transparent border-0 p-0`}
        onClick={() => booking.openBooking(item)}
      >
        <Ticket className="w-3.5 h-3.5" />
        Book it here
      </button>
      <span className="text-[11px] text-slate-500 font-medium">
        stays on your plan. partner options load in Whisk.
      </span>
    </div>
  );
};
