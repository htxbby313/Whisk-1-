import * as React from 'react';
import { Ticket } from 'lucide-react';
import { detectBookableItem, type BookableDetectInput, type BookableItem } from '../lib/bookableItems';
import { useOptionalBookingExperience } from '../context/BookingExperienceContext';
import { itemHasConfiguredPartner } from '../lib/bookingWidgets';

interface BookableStopProps extends BookableDetectInput {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article';
}

export const BookChip: React.FC<{ item: BookableItem }> = ({ item }) => {
  const booking = useOptionalBookingExperience();
  if (!booking || !booking.bookingEnabled || !itemHasConfiguredPartner(item, booking.config)) return null;
  return (
    <button
      type="button"
      className="whisk-book-chip"
      onClick={(event) => {
        event.stopPropagation();
        booking.openBooking(item);
      }}
    >
      <Ticket className="w-3 h-3" aria-hidden="true" />
      Book
    </button>
  );
};

export const BookableStop: React.FC<BookableStopProps> = ({
  children,
  className,
  as = 'div',
  id,
  name,
  timeBlock,
  detail,
  destination,
  ticketSlots,
  lat,
  lng,
  address,
  checkin,
  checkout,
}) => {
  const booking = useOptionalBookingExperience();
  const item = React.useMemo(
    () =>
      detectBookableItem({
        id,
        name,
        timeBlock,
        detail,
        destination,
        ticketSlots,
        lat,
        lng,
        address,
        checkin,
        checkout,
      }),
    [id, name, timeBlock, detail, destination, ticketSlots, lat, lng, address, checkin, checkout]
  );
  const canBook = Boolean(
    booking && booking.bookingEnabled && item && itemHasConfiguredPartner(item, booking.config)
  );
  const ref = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!booking || !item || !canBook) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.45)) {
          booking.registerVisible(item);
        }
      },
      { threshold: [0.45, 0.7] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [booking, item, canBook]);

  const Tag = as;
  if (!item || !canBook) {
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Tag
      ref={ref as never}
      className={className}
      data-bookable-id={item.id}
      onClick={() => booking?.tapBlock(item)}
    >
      {children}
      <div className="whisk-book-chip-row">
        <BookChip item={item} />
      </div>
    </Tag>
  );
};
