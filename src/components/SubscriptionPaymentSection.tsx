import * as React from 'react';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Compass,
  CreditCard,
  Crown,
  ExternalLink,
  Gift,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { MembershipTier } from '../../types';
import { LegalDocId } from '../legal/catalog';
import { WHISK_CAPABILITY_MATRIX } from '../data/priorityGeoArticles';
import {
  BillingStatusResponse,
  createStripeBillingPortalSession,
  createStripeCheckoutSession,
  fetchBillingStatus,
  fetchPaymentConfig,
  PassportPlan,
  redeemPromoCode,
  VerifyCheckoutResponse,
  verifyStripeCheckoutSession,
} from '../services/paymentService';

// Keep Stripe.js promises cached outside React render to avoid recreating Stripe instances
const stripePromiseCache = new Map<string, Promise<Stripe | null>>();
function getStripePromise(publishableKey: string): Promise<Stripe | null> {
  let existing = stripePromiseCache.get(publishableKey);
  if (!existing) {
    existing = loadStripe(publishableKey);
    stripePromiseCache.set(publishableKey, existing);
  }
  return existing;
}

interface SubscriptionPaymentSectionProps {
  user: { uid: string; email?: string | null; displayName?: string | null } | null;
  membershipTier: MembershipTier;
  isAdmin?: boolean;
  itineraryId?: string | null;
  promptReason?: string | null;
  compact?: boolean;
  onRequireAuth: () => void;
  onOpenLegalDoc: (docId: LegalDocId) => void;
  onPaymentVerified?: (result: VerifyCheckoutResponse) => Promise<void> | void;
  onClose?: () => void;
}

const PLANS: Array<{
  key: PassportPlan;
  name: string;
  price: string;
  cadence: string;
  billingDisclosure: string;
  ctaLabel: string;
  accent: string;
  tierMatch?: MembershipTier;
  features: string[];
  icon: React.ReactNode;
}> = [
  {
    key: 'Single',
    name: 'Single Trip',
    price: '$4.99',
    cadence: 'once',
    billingDisclosure: 'One-time payment. No subscription.',
    ctaLabel: 'Unlock this trip — $4.99 once',
    accent: 'saffron-gradient',
    icon: <MapPin className="w-5 h-5" />,
    features: [
      'Unlock every day of one itinerary. No subscription.',
      'Full day-by-day route, local picks & map pins for 1 trip',
      'Commuter Hub transit & airport transfer links',
    ],
  },
  {
    key: 'Monthly',
    name: 'Monthly Passport',
    price: '$9.99',
    cadence: 'per month',
    billingDisclosure: 'Monthly Passport — $9.99/month, renews automatically until canceled.',
    ctaLabel: 'Choose Monthly — $9.99/mo',
    accent: 'cyan-gradient',
    tierMatch: 'Explorer',
    icon: <Compass className="w-5 h-5" />,
    features: [
      'Unlimited multi-day itineraries & saved routes',
      'Full access to all days, maps & partner booking links',
      'Canceling stops future renewals; active access continues through your paid period',
    ],
  },
  {
    key: 'Annual',
    name: 'Annual Passport',
    price: '$79.99',
    cadence: 'per year',
    billingDisclosure: 'Annual Passport — $79.99/year, renews automatically until canceled.',
    ctaLabel: 'Choose Annual — $79.99/yr',
    accent: 'vibrant-gradient',
    tierMatch: 'Cartographer',
    icon: <Crown className="w-5 h-5" />,
    features: [
      'Full year of unlimited itineraries & local guides',
      'Instant unlock on every day, map & booking link',
      'Canceling stops future renewals; active access continues through your paid year',
    ],
  },
];

export const SubscriptionPaymentSection: React.FC<SubscriptionPaymentSectionProps> = ({
  user,
  membershipTier,
  isAdmin = false,
  itineraryId = null,
  promptReason = null,
  compact = false,
  onRequireAuth,
  onOpenLegalDoc,
  onPaymentVerified,
}) => {
  const [stripeConfigured, setStripeConfigured] = React.useState<boolean | null>(null);
  const [embeddedEnabled, setEmbeddedEnabled] = React.useState(false);
  const [publishableKey, setPublishableKey] = React.useState<string | null>(null);
  const [billingStatus, setBillingStatus] = React.useState<BillingStatusResponse | null>(null);
  const [submittingPlan, setSubmittingPlan] = React.useState<PassportPlan | null>(null);
  const [openingPortal, setOpeningPortal] = React.useState(false);
  const [embeddedSession, setEmbeddedSession] = React.useState<{
    plan: PassportPlan;
    clientSecret: string;
    sessionId: string;
  } | null>(null);
  const [verifyingEmbedded, setVerifyingEmbedded] = React.useState(false);
  const [completedEmbedded, setCompletedEmbedded] = React.useState<VerifyCheckoutResponse | null>(null);
  const [readyCheckout, setReadyCheckout] = React.useState<{
    plan: PassportPlan;
    url: string;
  } | null>(null);
  const [readyPortalUrl, setReadyPortalUrl] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [promoCodeInput, setPromoCodeInput] = React.useState('');
  const [redeemingPromo, setRedeemingPromo] = React.useState(false);
  const [promoError, setPromoError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchPaymentConfig().then((cfg) => {
      if (!active) return;
      setStripeConfigured(cfg.configured);
      setEmbeddedEnabled(Boolean(cfg.embeddedEnabled && cfg.publishableKey));
      setPublishableKey(cfg.publishableKey || null);
    });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    let active = true;
    if (!user) {
      setBillingStatus(null);
      return;
    }
    fetchBillingStatus().then((status) => {
      if (active) setBillingStatus(status);
    });
    return () => {
      active = false;
    };
  }, [user, membershipTier]);

  const isFramed = React.useMemo(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const stripePromise = React.useMemo(
    () => (publishableKey ? getStripePromise(publishableKey) : null),
    [publishableKey]
  );

  const launchHostedCheckout = React.useCallback(
    async (planKey: PassportPlan) => {
      setErrorMessage(null);
      setReadyCheckout(null);
      setEmbeddedSession(null);
      setSubmittingPlan(planKey);
      try {
        const session = await createStripeCheckoutSession({
          plan: planKey,
          itineraryId,
          uiMode: 'hosted',
        });

        if (!session.url) {
          throw new Error('Stripe did not return a checkout URL. Please try again.');
        }

        if (!isFramed) {
          window.location.assign(session.url);
          return;
        }

        // Inside an embedded preview iframe, provide a direct verified checkout link
        setReadyCheckout({ plan: planKey, url: session.url });
      } catch (err: any) {
        setErrorMessage(
          err?.message || 'Unable to start secure checkout right now. Please try again.'
        );
      } finally {
        setSubmittingPlan(null);
      }
    },
    [isFramed, itineraryId]
  );

  const handleCheckout = async (planKey: PassportPlan) => {
    setErrorMessage(null);
    setReadyCheckout(null);
    setCompletedEmbedded(null);

    if (!user) {
      onRequireAuth();
      return;
    }

    if (embeddedEnabled && publishableKey) {
      setSubmittingPlan(planKey);
      try {
        const session = await createStripeCheckoutSession({
          plan: planKey,
          itineraryId,
          uiMode: 'embedded',
        });
        if (session.uiMode === 'embedded' && session.clientSecret) {
          setEmbeddedSession({
            plan: planKey,
            clientSecret: session.clientSecret,
            sessionId: session.sessionId,
          });
          return;
        }
        if (session.url) {
          if (!isFramed) {
            window.location.assign(session.url);
          } else {
            setReadyCheckout({ plan: planKey, url: session.url });
          }
          return;
        }
        throw new Error('Unable to initialize embedded checkout. Please try again.');
      } catch (err: any) {
        setErrorMessage(
          err?.message || 'Unable to launch embedded checkout right now. Please try again.'
        );
      } finally {
        setSubmittingPlan(null);
      }
      return;
    }

    await launchHostedCheckout(planKey);
  };

  const handleEmbeddedComplete = React.useCallback(async () => {
    if (!embeddedSession) return;
    const { sessionId } = embeddedSession;
    setVerifyingEmbedded(true);
    setErrorMessage(null);
    try {
      const verified = await verifyStripeCheckoutSession(sessionId);
      if (verified.verified) {
        setCompletedEmbedded(verified);
        setEmbeddedSession(null);
        const refreshed = await fetchBillingStatus();
        if (refreshed) setBillingStatus(refreshed);
        if (onPaymentVerified) {
          await onPaymentVerified(verified);
        }
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'We received your payment, but could not confirm your status yet. Please refresh the page.'
      );
    } finally {
      setVerifyingEmbedded(false);
    }
  }, [embeddedSession, onPaymentVerified]);

  const embeddedOptions = React.useMemo(() => {
    if (!embeddedSession) return null;
    return {
      clientSecret: embeddedSession.clientSecret,
      onComplete: handleEmbeddedComplete,
    };
  }, [embeddedSession, handleEmbeddedComplete]);

  const handleOpenPortal = async () => {
    setErrorMessage(null);
    setReadyPortalUrl(null);
    setOpeningPortal(true);
    try {
      const { url } = await createStripeBillingPortalSession();
      if (!isFramed) {
        window.location.assign(url);
        return;
      }
      setReadyPortalUrl(url);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to open the billing portal right now.');
    } finally {
      setOpeningPortal(false);
    }
  };

  const handleRedeemPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    setErrorMessage(null);
    const trimmed = promoCodeInput.trim();
    if (!trimmed) {
      setPromoError('Enter a beta tester or promo code first.');
      return;
    }
    if (!user) {
      setPromoError('Sign in first so your promo access attaches to your Whisk account.');
      onRequireAuth();
      return;
    }
    setRedeemingPromo(true);
    try {
      const result = await redeemPromoCode({
        code: trimmed,
        itineraryId,
      });
      setPromoCodeInput('');
      setCompletedEmbedded(result);
      const refreshed = await fetchBillingStatus();
      if (refreshed) setBillingStatus(refreshed);
      if (onPaymentVerified) {
        await onPaymentVerified(result);
      }
    } catch (err: any) {
      setPromoError(err?.message || 'Could not redeem that code. Please check the spelling and try again.');
    } finally {
      setRedeemingPromo(false);
    }
  };

  const isLifetimeMember = Boolean(billingStatus?.isLifetime);
  const activeTierLabel = isLifetimeMember
    ? 'Free Lifetime Access'
    : membershipTier === 'Cartographer'
    ? 'Annual Passport'
    : membershipTier === 'Explorer'
    ? 'Monthly Passport'
    : null;

  const selectedPlanDetails = embeddedSession
    ? PLANS.find((p) => p.key === embeddedSession.plan)
    : null;

  return (
    <div className={compact ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-10'}>
      <div
        className={
          compact
            ? ''
            : 'bg-white rounded-3xl sm:rounded-[2.75rem] border border-slate-200/80 shadow-xl p-6 sm:p-10 lg:p-12'
        }
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className={compact ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
            <div
              className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--whisk-terracotta)] mb-2.5 ${
                compact ? 'justify-center' : ''
              }`}
            >
              <Crown className="w-4 h-4" /> Whisk Passport &amp; Billing
            </div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[var(--whisk-navy)] tracking-tight text-balance mb-2.5">
              Unlock Every Day &amp; Local Booking
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              {promptReason ||
                'Start free, then upgrade whenever you want full multi-day itineraries, vetted local stays, dining picks, and Commuter Hub links.'}
            </p>
          </div>

          {!compact && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {embeddedEnabled
                    ? 'On-Page Encrypted Stripe Checkout'
                    : '256-bit Encrypted Stripe Checkout'}
                </span>
              </div>
              {user && billingStatus?.hasStripeCustomer && (
                <button
                  type="button"
                  onClick={handleOpenPortal}
                  disabled={openingPortal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {openingPortal ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CreditCard className="w-3.5 h-3.5" />
                  )}
                  <span>Manage Billing &amp; Invoices</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Active Membership Status Bar */}
        {user && activeTierLabel && (
          <div
            className={`mb-6 rounded-2xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isLifetimeMember
                ? 'bg-amber-50/90 border-amber-200/90'
                : 'bg-emerald-50 border-emerald-200/80'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 ${
                  isLifetimeMember ? 'bg-amber-500' : 'bg-emerald-600'
                }`}
              >
                {isLifetimeMember ? (
                  <Crown className="w-5 h-5" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
              </div>
              <div>
                <div
                  className={`text-sm font-extrabold ${
                    isLifetimeMember ? 'text-amber-950' : 'text-emerald-950'
                  }`}
                >
                  {isLifetimeMember
                    ? 'Free Lifetime Access Active'
                    : billingStatus?.promoCode
                    ? `${activeTierLabel} Active · Beta Tester`
                    : `${activeTierLabel} Active`}
                </div>
                <div
                  className={`text-xs font-medium ${
                    isLifetimeMember ? 'text-amber-900' : 'text-emerald-800'
                  }`}
                >
                  {isLifetimeMember
                    ? 'Permanent full Whisk Passport access · No renewal or charges, ever.'
                    : billingStatus?.promoCode && billingStatus?.currentPeriodEnd
                    ? `Beta access through ${new Date(billingStatus.currentPeriodEnd).toLocaleDateString()} · All itineraries unlocked`
                    : billingStatus?.currentPeriodEnd
                    ? `Renews ${new Date(billingStatus.currentPeriodEnd).toLocaleDateString()} · All itineraries unlocked`
                    : 'All multi-day itineraries and local booking links are unlocked.'}
                </div>
              </div>
            </div>
            {billingStatus?.hasStripeCustomer && (
              <button
                type="button"
                onClick={handleOpenPortal}
                disabled={openingPortal}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-emerald-100/60 text-emerald-900 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                {openingPortal ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5" />
                )}
                <span>Manage Subscription</span>
              </button>
            )}
          </div>
        )}

        {/* Inline Embedded Checkout / Promo Code Completion Banner */}
        {completedEmbedded && (
          <div className="mb-6 rounded-2xl bg-emerald-600 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <div>
                <div className="text-sm font-extrabold">
                  {completedEmbedded.promoCode ? 'Code applied — ' : 'Payment confirmed — '}
                  {completedEmbedded.plan === 'Lifetime'
                    ? 'Free Lifetime Access'
                    : completedEmbedded.plan === 'Annual'
                    ? 'Annual Passport'
                    : completedEmbedded.plan === 'Monthly'
                    ? 'Monthly Passport'
                    : 'Single Trip Unlock'}{' '}
                  is now active!
                </div>
                <div className="text-xs text-emerald-100">
                  {completedEmbedded.isLifetime
                    ? 'Permanent Cartographer access is unlocked on your account — thank you for beta testing Whisk.'
                    : completedEmbedded.promoCode && completedEmbedded.accessExpiresAt
                    ? `Code ${completedEmbedded.promoCode} active through ${new Date(completedEmbedded.accessExpiresAt).toLocaleDateString()}.`
                    : completedEmbedded.promoCode
                    ? `Code ${completedEmbedded.promoCode} unlocked your Whisk access immediately.`
                    : completedEmbedded.receiptEmail
                    ? `A confirmation receipt has been sent to ${completedEmbedded.receiptEmail}.`
                    : 'Your Whisk account has been unlocked immediately.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCompletedEmbedded(null)}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Ready-to-Open Checkout Link (used when hosted checkout runs inside an embedded preview iframe) */}
        {readyCheckout && (
          <div className="mb-6 rounded-2xl bg-slate-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <CreditCard className="w-5 h-5 text-[var(--whisk-orange)] shrink-0" />
              <div>
                <div className="text-sm font-extrabold">
                  Secure Stripe Checkout Ready ({readyCheckout.plan} Plan)
                </div>
                <div className="text-xs text-slate-300">
                  Complete payment on Stripe’s encrypted checkout page. Your Whisk account updates automatically when you return.
                </div>
              </div>
            </div>
            <a
              href={readyCheckout.url}
              target="_blank"
              rel="noopener noreferrer"
              className="vibrant-gradient text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity shrink-0"
            >
              <span>Continue to Stripe</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {readyPortalUrl && (
          <div className="mb-6 rounded-2xl bg-slate-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div className="text-sm font-bold">
              Your Stripe Billing Portal link is ready.
            </div>
            <a
              href={readyPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-[var(--whisk-navy)] px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors shrink-0"
            >
              <span>Open Billing Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 flex items-start gap-3 text-xs sm:text-sm font-medium text-rose-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {stripeConfigured === false && isAdmin && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs font-medium text-amber-900">
            <span className="font-bold">Creator setup note:</span> Add{' '}
            <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">STRIPE_SECRET_KEY</code>{' '}
            and{' '}
            <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">STRIPE_PUBLISHABLE_KEY</code>{' '}
            in Settings → Secrets to process embedded payments right on Whisk.
          </div>
        )}

        {stripeConfigured === true && !embeddedEnabled && isAdmin && (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-xs font-medium text-slate-700">
            <span className="font-bold text-[var(--whisk-navy)]">Enable Embedded Checkout:</span>{' '}
            Hosted Stripe Checkout is active. Add your public{' '}
            <code className="font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded">
              STRIPE_PUBLISHABLE_KEY
            </code>{' '}
            (<code className="font-mono">pk_test_...</code> or{' '}
            <code className="font-mono">pk_live_...</code>) in Settings → Secrets to embed the Stripe payment form directly inside this page.
          </div>
        )}

        {/* Full Embedded Stripe Checkout Container */}
        {embeddedSession && stripePromise && embeddedOptions ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEmbeddedSession(null);
                    setErrorMessage(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[var(--whisk-navy)] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Plan</span>
                </button>
                {selectedPlanDetails && (
                  <div className="text-xs sm:text-sm font-bold text-[var(--whisk-navy)]">
                    {selectedPlanDetails.name} ·{' '}
                    <span className="text-[var(--whisk-terracotta)]">
                      {selectedPlanDetails.price}
                    </span>{' '}
                    <span className="text-slate-500 font-medium">{selectedPlanDetails.cadence}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => launchHostedCheckout(embeddedSession.plan)}
                disabled={submittingPlan !== null}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[var(--whisk-navy)] underline cursor-pointer self-start sm:self-auto"
              >
                <span>Open Stripe in a new tab instead</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            {verifyingEmbedded ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-600">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--whisk-terracotta)]" />
                <div className="text-sm font-bold text-[var(--whisk-navy)]">
                  Confirming your Whisk Passport payment...
                </div>
              </div>
            ) : (
              <div id="checkout" className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 overflow-hidden">
                <EmbeddedCheckoutProvider
                  key={embeddedSession.sessionId}
                  stripe={stripePromise}
                  options={embeddedOptions}
                >
                  <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {PLANS.map((plan) => {
              const isCurrentTier = Boolean(plan.tierMatch && membershipTier === plan.tierMatch);
              return (
                <div
                  key={plan.key}
                  className="rounded-3xl p-6 sm:p-7 flex flex-col border transition-all bg-slate-50/90 border-slate-200/90"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className={`${plan.accent} text-white p-3 rounded-2xl shadow-md`}>
                      {plan.icon}
                    </div>
                    {isCurrentTier ? (
                      <span className="text-xs font-bold text-emerald-700">Current Plan</span>
                    ) : null}
                  </div>

                  <h3 className="text-xl font-black text-[var(--whisk-navy)] mb-1">{plan.name}</h3>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-black text-[var(--whisk-terracotta)] tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{plan.cadence}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-600 mb-5 leading-relaxed">
                    {plan.billingDisclosure}
                  </p>

                  <ul className="space-y-2.5 mb-7 flex-1">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm font-medium text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    disabled={submittingPlan !== null || isCurrentTier || isLifetimeMember}
                    onClick={() => handleCheckout(plan.key)}
                    className={`w-full py-3.5 px-4 rounded-2xl font-bold text-xs tracking-wide text-white ${plan.accent} shadow-md hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-55 flex items-center justify-center gap-2`}
                  >
                    {submittingPlan === plan.key ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CreditCard className="w-4 h-4" />
                    )}
                    <span>
                      {isLifetimeMember
                        ? 'Included in Lifetime Access'
                        : isCurrentTier
                        ? 'Active Plan'
                        : submittingPlan === plan.key
                        ? 'Loading Checkout...'
                        : user
                        ? plan.ctaLabel
                        : `Sign In to Choose ${plan.name}`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Beta Tester & Promo Code Redemption */}
        {!embeddedSession && (
          <div className="mt-6 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 sm:p-5">
            <form
              onSubmit={handleRedeemPromo}
              className="flex flex-col md:flex-row md:items-center justify-between gap-3.5"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--whisk-navy)] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Gift className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[var(--whisk-navy)]">
                    Have a Beta Tester or Lifetime Perk Code?
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    Enter your tester code to unlock your tier or claim free lifetime access — no card required.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto md:min-w-[360px]">
                <input
                  type="text"
                  value={promoCodeInput}
                  onChange={(e) => {
                    setPromoCodeInput(e.target.value.toUpperCase());
                    if (promoError) setPromoError(null);
                  }}
                  placeholder="WHISK-BETA-..."
                  aria-label="Beta tester or promo code"
                  maxLength={48}
                  autoCapitalize="characters"
                  spellCheck={false}
                  disabled={redeemingPromo}
                  className="flex-1 h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-mono font-bold tracking-wider uppercase text-[var(--whisk-navy)] placeholder:text-slate-400 placeholder:font-normal placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-[var(--whisk-navy)]/20"
                />
                <button
                  type="submit"
                  disabled={redeemingPromo}
                  className="h-11 px-5 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-bold tracking-wide inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60 transition-colors shrink-0"
                >
                  {redeemingPromo ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Gift className="w-4 h-4" />
                  )}
                  <span>{redeemingPromo ? 'Applying...' : 'Apply Code'}</span>
                </button>
              </div>
            </form>

            {promoError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{promoError}</span>
              </div>
            )}
          </div>
        )}

        {!compact && (
          <div className="mt-8 pt-6 border-t border-slate-100 space-y-6">
            {/* Pricing & Free-Sample FAQ */}
            <section aria-labelledby="whisk-pricing-faq-heading" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3
                  id="whisk-pricing-faq-heading"
                  className="text-base sm:text-lg font-black text-[var(--whisk-navy)] tracking-tight"
                >
                  Pricing, Free Sample &amp; Renewal FAQ
                </h3>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Last checked: December 6, 2026
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-slate-600 leading-relaxed">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
                  <div className="font-extrabold text-[var(--whisk-navy)]">
                    What does the Free Sample (/preview/sydney) include?
                  </div>
                  <p>
                    The free sample is $0 with no account or payment card required. It includes a complete Day 1 Sydney itinerary with Morning, Afternoon, and Evening stops, transit estimates, AUD budget hints, official source links, a Days 2–3 route outline, and an interactive Stay22 hotel map. Because it is a fixed example route, it is not personalized to your travel dates until you generate your own trip.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
                  <div className="font-extrabold text-[var(--whisk-navy)]">
                    What does the $4.99 Single Trip Unlock open?
                  </div>
                  <p>
                    A one-time $4.99 payment (no subscription, never auto-renews) unlocks every day, neighborhood walking loop, map pin, dining and hotel recommendation, Commuter Hub transit link, and print/PDF export for one tailored itinerary.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
                  <div className="font-extrabold text-[var(--whisk-navy)]">
                    How do Monthly ($9.99/mo) &amp; Annual ($79.99/yr) Passports renew and cancel?
                  </div>
                  <p>
                    Passport plans unlock unlimited multi-day itineraries and renew automatically via Stripe at the end of each monthly or annual billing cycle until canceled. Cancel anytime in one click via &ldquo;Manage Billing &amp; Invoices&rdquo; or by emailing <a href="mailto:privacy@whisk.travel" className="font-bold text-[var(--whisk-navy)] underline">privacy@whisk.travel</a>; canceling stops future charges while keeping active access through the end of your paid period.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
                  <div className="font-extrabold text-[var(--whisk-navy)]">
                    How do Commuter Hub &amp; partner booking links work?
                  </div>
                  <p>
                    Whisk is an itinerary planning and local-guide service, not a licensed travel agent or real-time transit telemetry feed. Commuter Hub provides outbound links to transit and airport transfer resources. Partner links (Stay22, Airalo, Priority Pass) may earn an affiliate commission at no extra cost to you without influencing which neighborhoods or public transit routes we recommend.
                  </p>
                </div>
              </div>
            </section>

            {/* Public Capability Matrix */}
            <details className="group rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5">
              <summary className="flex flex-wrap items-center justify-between gap-2 cursor-pointer list-none">
                <div>
                  <span className="text-sm font-black text-[var(--whisk-navy)]">
                    Public Capability Matrix — What Whisk Supports Today
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Transparent verification of Supported, Partner Link Only, Unsupported, and Not Yet Verified features (checked 2026-12-06).
                  </p>
                </div>
                <span className="text-xs font-bold text-[var(--whisk-terracotta)] group-open:rotate-180 transition-transform">
                  ▼
                </span>
              </summary>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                      <th className="py-2 pr-3">Capability</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Verification &amp; Scope Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 text-slate-600">
                    {WHISK_CAPABILITY_MATRIX.map((row) => (
                      <tr key={row.capability}>
                        <td className="py-2.5 pr-3 font-bold text-[var(--whisk-navy)] align-top">
                          {row.capability}
                        </td>
                        <td className="py-2.5 pr-3 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md font-bold text-[11px] ${
                              row.status === 'Supported'
                                ? 'bg-emerald-100 text-emerald-800'
                                : row.status === 'Partner Link Only'
                                ? 'bg-sky-100 text-sky-800'
                                : row.status === 'Not Yet Verified'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 align-top leading-relaxed">{row.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        )}

        <div className="mt-7 pt-5 border-t border-slate-100 space-y-2.5 text-xs text-slate-500 font-medium">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                Major cards, Apple Pay &amp; Google Pay accepted via Stripe · Whisk is operated by Coleman &amp; Co. Holdings LLC.
              </span>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <button
                type="button"
                onClick={() => onOpenLegalDoc('terms')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Terms
              </button>
              {' · '}
              <button
                type="button"
                onClick={() => onOpenLegalDoc('refunds')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Refund &amp; Cancellation Policy
              </button>
              {' · '}
              <button
                type="button"
                onClick={() => onOpenLegalDoc('privacy')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Privacy Policy
              </button>
              {' · '}
              <button
                type="button"
                onClick={() => onOpenLegalDoc('disclaimer')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Disclaimer
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Single Trip ($4.99) is a one-time payment with no subscription. Monthly ($9.99/month) and Annual ($79.99/year) Passports renew automatically until canceled; canceling stops future renewals. See our{' '}
            <button
              type="button"
              onClick={() => onOpenLegalDoc('refunds')}
              className="underline font-semibold text-slate-700 hover:text-[var(--whisk-terracotta)] cursor-pointer"
            >
              Refund &amp; Cancellation Policy
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => onOpenLegalDoc('disclaimer')}
              className="underline font-semibold text-slate-700 hover:text-[var(--whisk-terracotta)] cursor-pointer"
            >
              Travel &amp; Affiliate Disclaimer
            </button>{' '}
            for details.
          </p>
        </div>
      </div>
    </div>
  );
};
