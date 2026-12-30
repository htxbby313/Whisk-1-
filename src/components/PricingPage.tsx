import * as React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { MembershipTier } from '../../types';
import { LegalDocId } from '../legal/catalog';
const SubscriptionPaymentSection = React.lazy(() =>
  import('./SubscriptionPaymentSection').then((module) => ({
    default: module.SubscriptionPaymentSection,
  }))
);

interface PricingPageProps {
  user: { uid: string } | null;
  membershipTier: MembershipTier;
  isAdmin: boolean;
  itineraryId: string | null;
  onRequireAuth: (mode?: 'signin' | 'signup') => void;
  onOpenLegalDoc: (docId: LegalDocId) => void;
  onOpenFaq: () => void;
  onStartTrip: () => void;
  onPaymentVerified: (result: unknown) => void;
}

const TIERS = [
  {
    name: 'Free Public Sample',
    price: '$0',
    detail: 'Read a complete Day 1 sample for Sydney, Rome, or Tokyo. No account or card.',
  },
  {
    name: 'Wanderer',
    price: '$0 Day 1',
    detail: 'Create a free account and generate a custom trip with Day 1 unlocked.',
  },
  {
    name: 'Single Trip Unlock',
    price: '$4.99 once',
    detail: 'Unlock every remaining day of one itinerary. No subscription.',
  },
  {
    name: 'Monthly Passport / Explorer',
    price: '$9.99/mo',
    detail: 'Unlimited custom itineraries. Renews automatically until canceled.',
  },
  {
    name: 'Annual Passport / Cartographer',
    price: '$79.99/yr',
    detail: 'A full year of unlimited itineraries. Renews automatically until canceled.',
  },
];

export const PricingPage: React.FC<PricingPageProps> = ({
  user,
  membershipTier,
  isAdmin,
  itineraryId,
  onRequireAuth,
  onOpenLegalDoc,
  onOpenFaq,
  onStartTrip,
  onPaymentVerified,
}) => {
  const hasTrip = Boolean(itineraryId);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8">
      <header className="space-y-3 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--whisk-terracotta)]">
          Whisk pricing
        </p>
        <h1 className="text-3xl sm:text-5xl font-black text-[var(--whisk-navy)] tracking-tight">
          What Whisk costs
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
          Start free, unlock one trip for $4.99, or choose Monthly Passport Explorer at $9.99/month
          or Annual Passport Cartographer at $79.99/year. Charges appear as WHISK.TRAVEL.
        </p>
      </header>

      <section aria-label="Plan comparison" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        {TIERS.map((tier) => (
          <article key={tier.name} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-2">
            <h2 className="text-sm font-black text-[var(--whisk-navy)]">{tier.name}</h2>
            <p className="text-xl font-black text-[var(--whisk-navy)]">{tier.price}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{tier.detail}</p>
          </article>
        ))}
      </section>

      {!hasTrip && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm font-semibold text-amber-950">
            Start a trip, then unlock for $4.99. A Single Trip Unlock needs a generated itinerary.
          </p>
          <button
            type="button"
            onClick={onStartTrip}
            className="vibrant-gradient text-white px-5 py-3 rounded-2xl text-xs font-bold cursor-pointer"
          >
            Start a trip, then unlock for $4.99
          </button>
        </div>
      )}

      <section id="whisk-passport" aria-label="Checkout">
        <div id="passport-billing" className="scroll-mt-24" />
        <React.Suspense fallback={<div className="py-10 text-center text-sm font-bold text-[var(--whisk-navy)]">Loading checkout…</div>}>
          <SubscriptionPaymentSection
            user={user as any}
            membershipTier={membershipTier}
            isAdmin={isAdmin}
            itineraryId={itineraryId}
            onRequireAuth={onRequireAuth}
            onOpenLegalDoc={onOpenLegalDoc}
            onOpenFaq={onOpenFaq}
            onPaymentVerified={onPaymentVerified as any}
          />
        </React.Suspense>
      </section>

      <p className="text-xs text-slate-500 flex items-start gap-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        Passport plans renew automatically until canceled. Canceling stops future renewals. Refunds
        follow the published refund policy.
      </p>
    </main>
  );
};
