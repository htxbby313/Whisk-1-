import * as React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { NativeDialog } from './NativeDialog';
import { TripEssentials } from './TripEssentials';
import { useBookingExperience } from '../context/BookingExperienceContext';
import { trackBookingEvent, trackOutboundPartnerCheckout } from '../lib/bookingAnalytics';
import {
  isSafeCheckoutUrl,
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
  const {
    toastItem,
    sheetItem,
    liveMessage,
    config,
    trip,
    bookingEnabled,
    openBooking,
    dismissToast,
    closeSheet,
  } = useBookingExperience();
  const toastRef = React.useRef<HTMLDivElement>(null);
  const [partner, setPartner] = React.useState<BookingPartnerId>('getyourguide');
  const [widgetReady, setWidgetReady] = React.useState(false);
  const [checkoutOpen, setCheckoutOpen] = React.useState(false);
  const [isDesktop, setIsDesktop] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const popupRef = React.useRef<Window | null>(null);
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const partners = sheetItem ? partnersForKind(sheetItem.kind, config) : [];
  const plan = sheetItem && partners.includes(partner) ? planPartnerEmbed(partner, sheetItem, config) : null;

  React.useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  React.useEffect(() => {
    if (!bookingEnabled) return;
    if (isDesktop) setDrawerOpen(true);
  }, [bookingEnabled, isDesktop]);

  React.useEffect(() => {
    document.body.classList.toggle('whisk-booking-drawer-open', bookingEnabled && drawerOpen && isDesktop);
    return () => document.body.classList.remove('whisk-booking-drawer-open');
  }, [bookingEnabled, drawerOpen, isDesktop]);

  React.useEffect(() => {
    if (!sheetItem) return;
    setDrawerOpen(true);
    const next = partnersForKind(sheetItem.kind, config)[0] || 'getyourguide';
    setPartner(next);
    setWidgetReady(false);
    setCheckoutOpen(false);
  }, [sheetItem, config]);

  React.useEffect(() => {
    const toast = toastRef.current;
    if (!toast) return;
    if (toastItem && bookingEnabled) {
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
  }, [toastItem, bookingEnabled]);

  const openCheckoutOverlay = () => {
    if (!plan || !isSafeCheckoutUrl(plan.checkoutUrl, plan.partner, config)) return;
    trackOutboundPartnerCheckout(plan.partner, trip.destination || 'unknown');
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

  if (!bookingEnabled) {
    return (
      <div className="whisk-booking-live" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
    );
  }

  const drawerBody = (
    <div className="whisk-booking-sheet-panel">
      <header className="whisk-booking-sheet-header">
        <div>
          <p className="whisk-booking-kicker">{sheetItem ? sheetItem.timeBlock : 'your plan'}</p>
          <h2 id="whisk-booking-sheet-title" className="whisk-booking-sheet-title">
            {sheetItem ? sheetItem.name : 'booking drawer'}
          </h2>
          <p className="whisk-booking-reason">
            {sheetItem
              ? sheetItem.reason
              : 'partner options stay beside your itinerary. pick a stop or a trip essential.'}
          </p>
        </div>
        <button
          type="button"
          className="whisk-booking-dismiss"
          aria-label={isDesktop ? 'Collapse booking drawer' : 'Close booking sheet'}
          onClick={() => {
            closeSheet();
            setDrawerOpen(false);
          }}
        >
          <X className="w-4 h-4" />
        </button>
      </header>

      {sheetItem && partners.length > 1 && (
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

      {sheetItem && plan && (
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
          {!widgetReady && plan.iframeSrc && <p className="whisk-booking-loading">loading partner options…</p>}
          {plan.mode === 'full' && plan.partner === 'stay22' && (
            <p className="whisk-booking-note">prices and open rooms come from Stay22, not Whisk.</p>
          )}
        </div>
      )}

      {!sheetItem && trip.destination && <TripEssentials destination={trip.destination} />}

      {sheetItem && plan && (
        <div className="whisk-booking-sheet-footer">
          {plan.mode !== 'full' && plan.checkoutUrl && isSafeCheckoutUrl(plan.checkoutUrl, plan.partner, config) && (
            <button type="button" className="whisk-booking-primary whisk-booking-checkout-cta" onClick={openCheckoutOverlay}>
              {plan.checkoutLabel}
            </button>
          )}
          <p className="whisk-booking-disclosure">
            partner booking. Whisk may earn a commission if you book, at no extra cost to you.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="whisk-booking-live" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>

      <div
        ref={toastRef}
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
              <button type="button" className="whisk-booking-primary" onClick={() => { setDrawerOpen(true); openBooking(toastItem); }}>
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

      {isDesktop ? (
        <>
          <aside
            className={`whisk-booking-drawer${drawerOpen ? ' is-open' : ''}`}
            aria-labelledby="whisk-booking-sheet-title"
            aria-hidden={!drawerOpen}
          >
            {drawerBody}
          </aside>
          <button
            type="button"
            className="whisk-booking-drawer-toggle"
            aria-expanded={drawerOpen}
            aria-controls="whisk-booking-sheet-title"
            onClick={() => setDrawerOpen(!drawerOpen)}
          >
            {drawerOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{drawerOpen ? 'hide booking' : 'booking'}</span>
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className="whisk-booking-mobile-open"
            onClick={() => setDrawerOpen(true)}
          >
            booking
          </button>
          {drawerOpen && (
            <div className="whisk-booking-mobile-sheet" role="dialog" aria-modal="true" aria-labelledby="whisk-booking-sheet-title">
              <button
                type="button"
                className="whisk-booking-mobile-backdrop"
                aria-label="Close booking sheet"
                onClick={() => {
                  closeSheet();
                  setDrawerOpen(false);
                }}
              />
              <div className="whisk-booking-sheet">{drawerBody}</div>
            </div>
          )}
        </>
      )}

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
          {plan?.partner === 'safetywing' && plan.checkoutUrl && isSafeCheckoutUrl(plan.checkoutUrl, plan.partner, config) && (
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
