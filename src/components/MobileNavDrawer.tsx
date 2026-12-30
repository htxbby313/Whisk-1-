import * as React from 'react';
import { Menu, X } from 'lucide-react';
import { NativeDialog } from './NativeDialog';

interface MobileNavDrawerProps {
  onHome: () => void;
  onOpenDestinations: () => void;
  onOpenBlog?: () => void;
  onOpenFaq?: () => void;
  onOpenPricing: () => void;
  onPlanTrip: () => void;
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({
  onHome,
  onOpenDestinations,
  onOpenBlog,
  onOpenFaq,
  onOpenPricing,
  onPlanTrip,
}) => {
  const [open, setOpen] = React.useState(false);

  const closeThen = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="whisk-mobile-nav"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-xl border border-slate-200 bg-white text-[var(--whisk-navy)] cursor-pointer"
      >
        <Menu className="w-5 h-5" />
      </button>

      <NativeDialog
        isOpen={open}
        onClose={() => setOpen(false)}
        closedBy="any"
        ariaLabel="Site navigation"
        className="whisk-mobile-drawer m-0 ml-auto h-dvh max-h-dvh w-[min(20rem,88vw)] max-w-none rounded-none border-0 bg-white p-0 shadow-2xl"
      >
        <div id="whisk-mobile-nav" className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <p className="text-sm font-black text-[var(--whisk-navy)]">Whisk</p>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-xl text-slate-500 hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex flex-col p-3 gap-1">
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                closeThen(onHome);
              }}
              className="min-h-11 px-3 py-3 rounded-xl text-sm font-bold text-[var(--whisk-navy)] hover:bg-slate-50 no-underline"
            >
              Discover
            </a>
            <a
              href="/destinations"
              onClick={(event) => {
                event.preventDefault();
                closeThen(onOpenDestinations);
              }}
              className="min-h-11 px-3 py-3 rounded-xl text-sm font-bold text-[var(--whisk-navy)] hover:bg-slate-50 no-underline"
            >
              Destinations
            </a>
            {onOpenBlog && (
              <a
                href="/blog"
                onClick={(event) => {
                  event.preventDefault();
                  closeThen(onOpenBlog);
                }}
                className="min-h-11 px-3 py-3 rounded-xl text-sm font-bold text-[var(--whisk-navy)] hover:bg-slate-50 no-underline"
              >
                Blog &amp; Guides
              </a>
            )}
            {onOpenFaq && (
              <a
                href="/faq"
                onClick={(event) => {
                  event.preventDefault();
                  closeThen(onOpenFaq);
                }}
                className="min-h-11 px-3 py-3 rounded-xl text-sm font-bold text-[var(--whisk-navy)] hover:bg-slate-50 no-underline"
              >
                FAQ
              </a>
            )}
            <a
              href="/pricing"
              onClick={(event) => {
                event.preventDefault();
                closeThen(onOpenPricing);
              }}
              className="min-h-11 px-3 py-3 rounded-xl text-sm font-bold text-[var(--whisk-navy)] hover:bg-slate-50 no-underline"
            >
              Passport &amp; Billing
            </a>
            <button
              type="button"
              onClick={() => closeThen(onPlanTrip)}
              className="mt-2 min-h-11 vibrant-gradient text-white px-4 py-3 rounded-xl text-sm font-bold cursor-pointer"
            >
              Plan a trip
            </button>
          </nav>
        </div>
      </NativeDialog>
    </div>
  );
};
