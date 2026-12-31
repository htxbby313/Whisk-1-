import * as React from 'react';
import { X } from 'lucide-react';
import { NativeDialog } from './NativeDialog';
import { useBookingExperience } from '../context/BookingExperienceContext';
import { trackAffiliateClick } from '../lib/funnelClient';
import { trackBookingEvent } from '../lib/bookingAnalytics';
import {
  isSafePartnerHttpsUrl,
  partnersForKind,
  planPartnerEmbed,
  type BookingPartnerId,
} from '../lib/bookingWidgets';

function partnerLabel(partner: BookingPartnerId): string {
  switch (partner) {
    case 'getyourguide':
      return 'GetYourGuide';
    case 'viator':
      return 'Viator';
    case 'stay22':
      return 'Stay22';
    case 'safetywing':
      return 'SafetyWing';
    case 'airalo':
      return 'Airalo';
    default:
      return partner;
  }
}

export const BookingExperienceHost: React.FC = () => {
  const { toastItem, sheetItem, liveMessage, config, trip, openBooking, dismissToast, closeSheet } =
    useBookingExperience();
  const toastRef = React.useRef<HTMLDivElement>(null);
  const [partner, setPartner] = React.useState<BookingPartnerId>('getyourguide');
  const [widgetReady, setWidgetReady] = React.useState(false);
  const [checkoutOpen, setCheckoutOpen] = React.useState(false);
  const popupRef = React.useRef<Window | null>(null);
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const partners = sheetItem ? partnersForKind(sheetItem.kind, config) : [];
  const plan = sheetItem && partners.includes(partner) ? planPartnerEmbed(partner, sheetItem, config) : null;

  React.useEffect(() => {
    if (!sheetItem) return;
    const next = partnersForKind(sheetItem.kind, config)[0] || 'getyourguide';
    setPartner(next);
    setWidgetReady(false);
    setCheckoutOpen(false);
  }, [sheetItem, config]);

  React.useEffect(() => {
    const toast = toastRef.current;
    if (!toast) return;
    if (toastItem) {
      if ('showPopover' in toast && !toast.matches(':popover-open')) {
        try {
          toast.showPopover();
        } catch {
          toast.setAttribute('data-open', 'true');
        }
      } else {
        toast.setAttribute('data-open', 'true');
      }
    } else if ('hidePopover' in toast && toast.matches(':popover-open')) {
      try {
        toast.hidePopover();
      } catch {
        toast.removeAttribute('data-open');
      }
    } else {
      toast.removeAttribute('data-open');
    }
  }, [toastItem]);

  const openCheckoutOverlay = () => {
    if (!plan || !isSafePartnerHttpsUrl(plan.checkoutUrl)) return;
    trackBookingEvent('partner_click', { provider: plan.partner, destination: trip.destination });
    trackAffiliateClick(plan.partner, trip.destination || 'unknown');
    setCheckoutOpen(true);
    const popup = window.open(
      plan.checkoutUrl,
      'whisk-partner-checkout',
      'popup=yes,width=480,height=760'
    );
    popupRef.current = popup;
    if (!popup) {
      setCheckoutOpen(true);
    }
  };

  React.useEffect(() => {
    if (!checkoutOpen) return;
    const timer = window.setInterval(() => {
      if (popupRef.current && popupRef.current.closed) {
        popupRef.current = null;
        setCheckoutOpen(false);
      }
    }, 400);
    return () => window.clearInterval(timer);
  }, [checkoutOpen]);

  return (
    <>
      <div className="whisk-booking-live" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>

      <div
        ref={toastRef}
        // Manual popover stays until dismissed and does not light-dismiss on itinerary taps.
        {...({ popover: 'manual' } as Record<string, string>)}
        className={`whisk-booking-toast${reduceMotion ? ' whisk-booking-toast--still' : ''}`}
        role="status"
      >
        {toastItem && (
          <div className="whisk-booking-toast-card">
            <div className="whisk-booking-toast-copy">
              <p className="whisk-booking-kicker">{toastItem.timeBlock}</p>
              <p className="whisk-booking-title">{toastItem.name}</p>
              <p className="whisk-booking-reason">{toastItem.reason}</p>
            </div>
            <div className="whisk-booking-toast-actions">
              <button
                type="button"
                className="whisk-booking-primary"
                onClick={() => openBooking(toastItem)}
              >
                Book it here
              </button>
              <button
                type="button"
                className="whisk-booking-dismiss"
                aria-label="Dismiss booking reminder"
                onClick={dismissToast}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <NativeDialog
        isOpen={Boolean(sheetItem)}
        onClose={closeSheet}
        closedBy="any"
        ariaLabelledBy="whisk-booking-sheet-title"
        className="whisk-booking-sheet"
        backdropColor="rgba(14, 48, 126, 0.45)"
      >
        {sheetItem && (
          <div className="whisk-booking-sheet-panel">
            <header className="whisk-booking-sheet-header">
              <div>
                <p className="whisk-booking-kicker">{sheetItem.timeBlock}</p>
                <h1 id="whisk-booking-sheet-title" className="whisk-booking-sheet-title">
                  {sheetItem.name}
                </h1>
                <p className="whisk-booking-reason">{sheetItem.reason}</p>
              </div>
              <button
                type="button"
                className="whisk-booking-dismiss"
                aria-label="Close booking sheet"
                onClick={closeSheet}
                autoFocus
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {partners.length > 1 && (
              <div className="whisk-booking-partner-tabs" role="tablist" aria-label="Booking partners">
                {partners.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={partner === id}
                    className={`whisk-booking-tab${partner === id ? ' is-active' : ''}`}
                    onClick={() => {
                      setPartner(id);
                      setWidgetReady(false);
                    }}
                  >
                    {partnerLabel(id)}
                  </button>
                ))}
              </div>
            )}

            {plan && (
              <div className="whisk-booking-widget-wrap">
                <p className="whisk-booking-note">{plan.note}</p>
                {plan.iframeSrc ? (
                  <iframe
                    key={plan.iframeSrc}
                    src={plan.iframeSrc}
                    title={`${partnerLabel(plan.partner)} booking options for ${sheetItem.name}`}
                    className="whisk-booking-iframe"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    onLoad={() => {
                      setWidgetReady(true);
                      trackBookingEvent('widget_loaded', {
                        provider: plan.partner,
                        destination: trip.destination,
                      });
                    }}
                  />
                ) : (
                  <div className="whisk-booking-fallback">
                    <p>this partner keeps checkout on their own site. stay in Whisk, then come right back.</p>
                  </div>
                )}
                {!widgetReady && plan.iframeSrc && (
                  <p className="whisk-booking-loading">loading partner options…</p>
                )}
                {plan.mode === 'full' && plan.partner === 'stay22' && (
                  <p className="whisk-booking-note">prices and open rooms come from Stay22, not Whisk.</p>
                )}
              </div>
            )}

            <div className="whisk-booking-sheet-footer">
              {plan && plan.mode !== 'full' && plan.checkoutUrl && (
                <button
                  type="button"
                  className="whisk-booking-primary whisk-booking-checkout-cta"
                  onClick={openCheckoutOverlay}
                >
                  {plan.checkoutLabel}
                </button>
              )}
              <p className="whisk-booking-disclosure">
                partner booking. Whisk may earn a commission if you book, at no extra cost to you.
              </p>
            </div>
          </div>
        )}
      </NativeDialog>

      <NativeDialog
        isOpen={checkoutOpen}
        onClose={() => {
          popupRef.current?.close();
          popupRef.current = null;
          setCheckoutOpen(false);
        }}
        closedBy="any"
        ariaLabel="Partner checkout"
        className="whisk-booking-checkout"
      >
        <div className="whisk-booking-checkout-panel">
          <h1 className="whisk-booking-sheet-title">partner checkout</h1>
          <p className="whisk-booking-reason">
            finish on the partner site, then close that window to land back on your plan.
          </p>
          {plan?.partner === 'safetywing' && plan.checkoutUrl && isSafePartnerHttpsUrl(plan.checkoutUrl) && (
            <iframe
              src={plan.checkoutUrl}
              title="SafetyWing checkout"
              className="whisk-booking-iframe"
              referrerPolicy="no-referrer-when-downgrade"
            />
          )}
          {plan && plan.partner !== 'safetywing' && (
            <button type="button" className="whisk-booking-primary" onClick={openCheckoutOverlay}>
              reopen partner window
            </button>
          )}
          <button
            type="button"
            className="whisk-booking-primary"
            onClick={() => {
              popupRef.current?.close();
              popupRef.current = null;
              setCheckoutOpen(false);
            }}
          >
            back to the plan
          </button>
        </div>
      </NativeDialog>
    </>
  );
};
