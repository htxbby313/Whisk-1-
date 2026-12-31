import { getFunnelSessionIdForBooking } from './funnelClient';

export type BookingFunnelEvent =
  | 'toast_shown'
  | 'booking_opened'
  | 'widget_loaded'
  | 'partner_click';

/** Server records one affiliate click for partner_click. Send that event only. */
export const OUTBOUND_CHECKOUT_FUNNEL_EVENT: BookingFunnelEvent = 'partner_click';

export function trackOutboundPartnerCheckout(partner: string, destination: string): void {
  trackBookingEvent(OUTBOUND_CHECKOUT_FUNNEL_EVENT, { provider: partner, destination });
}

export function trackBookingEvent(
  event: BookingFunnelEvent,
  extras?: { provider?: string; destination?: string }
): void {
  if (typeof window === 'undefined') return;
  const payload: Record<string, string> = {
    event,
    sessionId: getFunnelSessionIdForBooking(),
    path: window.location.pathname.slice(0, 120),
  };
  if (extras?.provider) payload.provider = extras.provider.slice(0, 40);
  if (extras?.destination) {
    payload.destination = extras.destination.replace(/[<>]/g, '').trim().slice(0, 120) || 'unknown';
  }
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/funnel/event', blob);
      return;
    }
  } catch {
    // Fall through to fetch.
  }
  void fetch('/api/funnel/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {
    // Booking analytics must never block the plan.
  });
}
