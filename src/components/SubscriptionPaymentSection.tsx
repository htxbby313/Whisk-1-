import * as React from 'react';
import {
  loadStripe,
  Stripe,
  StripeCheckoutElementsSdkOptions,
  StripeExpressCheckoutElementConfirmEvent,
} from '@stripe/stripe-js';
import {
  CheckoutElementsProvider,
  CurrencySelectorElement,
  ExpressCheckoutElement,
  PaymentElement,
  useCheckoutElements,
} from '@stripe/react-stripe-js/checkout';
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
  Tag,
  X,
} from 'lucide-react';
import { MembershipTier } from '../../types';
import { LegalDocId } from '../legal/catalog';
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

const WHISK_ELEMENTS_APPEARANCE = {
  theme: 'stripe' as const,
  variables: {
    colorPrimary: '#0F172A',
    colorBackground: '#FFFFFF',
    colorText: '#0F172A',
    colorDanger: '#DC2626',
    fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
    spacingUnit: '4px',
    borderRadius: '12px',
  },
};

interface WhiskElementsCheckoutFormProps {
  planName: string;
  planPrice: string;
  planCadence: string;
  billingDisclosure: string;
  onPaymentSuccess: () => Promise<void>;
  onSwitchToHosted: () => void;
  submittingHosted: boolean;
}

const WhiskElementsCheckoutForm: React.FC<WhiskElementsCheckoutFormProps> = ({
  planName,
  planPrice,
  planCadence,
  billingDisclosure,
  onPaymentSuccess,
  onSwitchToHosted,
  submittingHosted,
}) => {
  const checkoutState = useCheckoutElements();
  const [confirming, setConfirming] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [expressReady, setExpressReady] = React.useState(false);
  const [stripePromoInput, setStripePromoInput] = React.useState('');
  const [applyingStripePromo, setApplyingStripePromo] = React.useState(false);
  const [stripePromoError, setStripePromoError] = React.useState<string | null>(null);

  if (checkoutState.type === 'loading') {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-7 h-7 animate-spin text-[var(--whisk-terracotta)]" />
        <div className="text-sm font-bold text-[var(--whisk-navy)]">
          Loading secure Stripe payment form...
        </div>
      </div>
    );
  }

  if (checkoutState.type === 'error') {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 space-y-3">
        <div className="flex items-start gap-2.5 font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{checkoutState.error.message || 'Unable to load Stripe Elements checkout.'}</span>
        </div>
        <button
          type="button"
          onClick={onSwitchToHosted}
          disabled={submittingHosted}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--whisk-navy)] text-white text-xs font-bold cursor-pointer hover:bg-slate-800 disabled:opacity-60"
        >
          <span>Continue on Stripe-Hosted Checkout</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const { checkout } = checkoutState;
  const totalAmount = checkout.total?.total?.amount || planPrice;
  const subtotalAmount = checkout.total?.subtotal?.amount || planPrice;
  const discountAmount = checkout.total?.discount;
  const taxExclusiveAmount = checkout.total?.taxExclusive;
  const activeDiscount = checkout.discountAmounts?.[0] || null;
  const hasCurrencyOptions = Boolean(checkout.currencyOptions && checkout.currencyOptions.length > 1);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setConfirming(true);
    try {
      const result = await checkout.confirm({ redirect: 'if_required' });
      if (result.type === 'error') {
        setFormError(result.error.message || 'Your payment could not be confirmed. Please check your details.');
        return;
      }
      await onPaymentSuccess();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to complete payment right now. Please try again.');
    } finally {
      setConfirming(false);
    }
  };

  const handleExpressConfirm = async (event: StripeExpressCheckoutElementConfirmEvent) => {
    setFormError(null);
    setConfirming(true);
    try {
      const result = await checkout.confirm({
        expressCheckoutConfirmEvent: event,
        redirect: 'if_required',
      });
      if (result.type === 'error') {
        setFormError(result.error.message || 'Express payment could not be completed.');
        return;
      }
      await onPaymentSuccess();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to complete express payment right now.');
    } finally {
      setConfirming(false);
    }
  };

  const handleApplyStripePromo = async () => {
    const code = stripePromoInput.trim();
    if (!code) return;
    setStripePromoError(null);
    setApplyingStripePromo(true);
    try {
      const res = await checkout.applyPromotionCode(code);
      if (res.type === 'error') {
        setStripePromoError(res.error.message || 'That promotion code is not valid.');
      } else {
        setStripePromoInput('');
      }
    } catch (err: any) {
      setStripePromoError(err?.message || 'Could not apply promotion code.');
    } finally {
      setApplyingStripePromo(false);
    }
  };

  const handleRemoveStripePromo = async () => {
    setStripePromoError(null);
    setApplyingStripePromo(true);
    try {
      await checkout.removePromotionCode();
    } catch {
      // Non-fatal
    } finally {
      setApplyingStripePromo(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Stripe Web Elements Payment Form */}
      <form
        onSubmit={handleConfirm}
        className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/80 space-y-5"
      >
        <div className={expressReady ? 'space-y-3' : 'hidden'}>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Express Checkout
          </div>
          <ExpressCheckoutElement
            onReady={({ availablePaymentMethods }) => {
              setExpressReady(Boolean(availablePaymentMethods && Object.values(availablePaymentMethods).some(Boolean)));
            }}
            onConfirm={handleExpressConfirm}
          />
          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[11px] font-semibold uppercase tracking-wider">
              <span className="bg-white px-3 text-slate-400">Or pay with card / Link</span>
            </div>
          </div>
        </div>

        {hasCurrencyOptions && (
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Choose Currency
            </div>
            <CurrencySelectorElement />
          </div>
        )}

        <div>
          <PaymentElement
            options={{
              layout: 'tabs',
            }}
          />
        </div>

        {(formError || checkout.lastPaymentError?.message) && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-xs font-medium text-rose-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{formError || checkout.lastPaymentError?.message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={confirming || !checkout.canConfirm}
          className="w-full py-3.5 px-5 rounded-2xl vibrant-gradient text-white font-extrabold text-sm tracking-wide shadow-md hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-55 flex items-center justify-center gap-2"
        >
          {confirming ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Confirming Secure Payment...</span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>Pay {totalAmount}</span>
            </>
          )}
        </button>

        <p className="text-[11px] text-slate-500 leading-relaxed text-center">
          {billingDisclosure} Encrypted and processed by Stripe.
        </p>
      </form>

      {/* Right: Live Order Summary & Stripe Promotion Codes */}
      <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--whisk-terracotta)] mb-1">
              Order Summary
            </div>
            <div className="text-base font-black text-[var(--whisk-navy)]">{planName}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">{planCadence}</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-black text-[var(--whisk-navy)] tabular-nums">
              {subtotalAmount}
            </div>
          </div>
        </div>

        {/* Stripe Promotion Code Input */}
        <div className="space-y-2">
          {activeDiscount ? (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
              <span className="inline-flex items-center gap-1.5 font-bold">
                <Tag className="w-3.5 h-3.5 text-emerald-600" />
                {activeDiscount.displayName || activeDiscount.promotionCode || 'Discount applied'}
              </span>
              <button
                type="button"
                onClick={handleRemoveStripePromo}
                disabled={applyingStripePromo}
                className="text-emerald-700 hover:text-emerald-950 p-0.5 cursor-pointer"
                aria-label="Remove promotion code"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={stripePromoInput}
                onChange={(e) => {
                  setStripePromoInput(e.target.value);
                  if (stripePromoError) setStripePromoError(null);
                }}
                placeholder="Stripe promo code"
                aria-label="Stripe promotion code"
                disabled={applyingStripePromo}
                className="flex-1 h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-[var(--whisk-navy)]/15"
              />
              <button
                type="button"
                onClick={handleApplyStripePromo}
                disabled={applyingStripePromo || !stripePromoInput.trim()}
                className="h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[var(--whisk-navy)] transition-colors cursor-pointer disabled:opacity-50"
              >
                {applyingStripePromo ? 'Applying...' : 'Apply'}
              </button>
            </div>
          )}
          {stripePromoError && (
            <p className="text-[11px] font-medium text-rose-600">{stripePromoError}</p>
          )}
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center justify-between text-slate-600 font-medium">
            <span>Subtotal</span>
            <span className="tabular-nums">{subtotalAmount}</span>
          </div>
          {discountAmount && discountAmount.minorUnitsAmount > 0 && (
            <div className="flex items-center justify-between text-emerald-700 font-semibold">
              <span>Discount</span>
              <span className="tabular-nums">-{discountAmount.amount}</span>
            </div>
          )}
          {taxExclusiveAmount && taxExclusiveAmount.minorUnitsAmount > 0 && (
            <div className="flex items-center justify-between text-slate-600 font-medium">
              <span>Tax</span>
              <span className="tabular-nums">{taxExclusiveAmount.amount}</span>
            </div>
          )}
          <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-sm font-black text-[var(--whisk-navy)]">
            <span>Total due today</span>
            <span className="tabular-nums text-[var(--whisk-terracotta)]">{totalAmount}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Powered by Stripe Elements</span>
          </span>
          <button
            type="button"
            onClick={onSwitchToHosted}
            disabled={submittingHosted}
            className="font-bold text-slate-600 hover:text-[var(--whisk-navy)] underline cursor-pointer"
          >
            Hosted page
          </button>
        </div>
      </div>
    </div>
  );
};

interface SubscriptionPaymentSectionProps {
  user: { uid: string; email?: string | null; displayName?: string | null } | null;
  membershipTier: MembershipTier;
  isAdmin?: boolean;
  itineraryId?: string | null;
  promptReason?: string | null;
  compact?: boolean;
  onRequireAuth: () => void;
  onOpenLegalDoc: (docId: LegalDocId) => void;
  onOpenFaq?: () => void;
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
  savingsNote?: string;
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
    savingsNote: 'Best for one trip · No subscription',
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
    savingsNote: 'Save $40/yr vs. monthly ($119.88/yr)',
    icon: <Crown className="w-5 h-5" />,
    features: [
      'Full year of unlimited itineraries, saved routes & local guides',
      'Instant unlock on every day, interactive Google Maps pins & print/PDF export',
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
  onOpenFaq,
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
  const [showPromoEntry, setShowPromoEntry] = React.useState(false);
  const [redeemingPromo, setRedeemingPromo] = React.useState(false);
  const [promoError, setPromoError] = React.useState<string | null>(null);
  const pendingCheckoutPlanRef = React.useRef<PassportPlan | null>(null);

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
      pendingCheckoutPlanRef.current = planKey;
      onRequireAuth();
      return;
    }

    if (embeddedEnabled && publishableKey) {
      setSubmittingPlan(planKey);
      try {
        const session = await createStripeCheckoutSession({
          plan: planKey,
          itineraryId,
          uiMode: 'elements',
        });
        if (session.uiMode === 'elements' && session.clientSecret) {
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
        throw new Error('Unable to initialize Stripe Elements checkout. Please try again.');
      } catch (err: any) {
        setErrorMessage(
          err?.message || 'Unable to launch on-page checkout right now. Please try again.'
        );
      } finally {
        setSubmittingPlan(null);
      }
      return;
    }

    await launchHostedCheckout(planKey);
  };

  React.useEffect(() => {
    if (!user || !pendingCheckoutPlanRef.current) return;
    const planKey = pendingCheckoutPlanRef.current;
    pendingCheckoutPlanRef.current = null;
    void handleCheckout(planKey);
  }, [user]);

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

  const elementsCheckoutOptions = React.useMemo<StripeCheckoutElementsSdkOptions | null>(() => {
    if (!embeddedSession) return null;
    return {
      clientSecret: embeddedSession.clientSecret,
      elementsOptions: {
        appearance: WHISK_ELEMENTS_APPEARANCE,
      },
      ...(user?.email ? { defaultValues: { email: user.email } } : {}),
    };
  }, [embeddedSession, user?.email]);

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
                'Day 1 is free. Unlock this trip for $4.99 once, or save $40/yr with Annual Passport at $79.99/year.'}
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

        {/* Past-Due Payment Recovery Alert */}
        {user && billingStatus?.status === 'past_due' && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold text-amber-950">
                  Action needed: subscription renewal payment failed
                </div>
                <div className="text-xs font-medium text-amber-900">
                  Update your payment method in the Stripe Billing Portal to keep uninterrupted Whisk Passport access.
                </div>
              </div>
            </div>
            {billingStatus.hasStripeCustomer && (
              <button
                type="button"
                onClick={handleOpenPortal}
                disabled={openingPortal}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                {openingPortal ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5" />
                )}
                <span>Update Payment Method</span>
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

        {/* Stripe Web Elements Checkout (Checkout Sessions API with ui_mode: 'elements') */}
        {embeddedSession && stripePromise && elementsCheckoutOptions && selectedPlanDetails ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200/80">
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
                <div className="text-xs sm:text-sm font-bold text-[var(--whisk-navy)]">
                  {selectedPlanDetails.name} ·{' '}
                  <span className="text-[var(--whisk-terracotta)]">
                    {selectedPlanDetails.price}
                  </span>{' '}
                  <span className="text-slate-500 font-medium">{selectedPlanDetails.cadence}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => launchHostedCheckout(embeddedSession.plan)}
                disabled={submittingPlan !== null}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[var(--whisk-navy)] underline cursor-pointer self-start sm:self-auto"
              >
                <span>Open Stripe-hosted page instead</span>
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
              <div id="checkout">
                <CheckoutElementsProvider
                  key={embeddedSession.sessionId}
                  stripe={stripePromise}
                  options={elementsCheckoutOptions}
                >
                  <WhiskElementsCheckoutForm
                    planName={selectedPlanDetails.name}
                    planPrice={selectedPlanDetails.price}
                    planCadence={selectedPlanDetails.cadence}
                    billingDisclosure={selectedPlanDetails.billingDisclosure}
                    onPaymentSuccess={handleEmbeddedComplete}
                    onSwitchToHosted={() => launchHostedCheckout(embeddedSession.plan)}
                    submittingHosted={submittingPlan !== null}
                  />
                </CheckoutElementsProvider>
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
                  className={`rounded-3xl p-6 sm:p-7 flex flex-col border transition-all ${
                    plan.key === 'Single'
                      ? 'bg-amber-50/80 border-amber-300 shadow-md'
                      : plan.key === 'Annual'
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-slate-50/90 border-slate-200/90'
                  }`}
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
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-3xl font-black text-[var(--whisk-terracotta)] tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{plan.cadence}</span>
                  </div>
                  {'savingsNote' in plan && plan.savingsNote ? (
                    <div className="text-xs font-bold text-emerald-700 mb-2">
                      {plan.savingsNote}
                    </div>
                  ) : (
                    <div className="mb-2" />
                  )}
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
                        : plan.ctaLabel}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Subtle collapsible promo/invite code entry (expanded only on click) */}
        {!embeddedSession && showPromoEntry && (
          <div className="mt-5 pt-4 border-t border-slate-100">
            <form
              onSubmit={handleRedeemPromo}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 max-w-md"
            >
              <input
                type="text"
                value={promoCodeInput}
                onChange={(e) => {
                  setPromoCodeInput(e.target.value.toUpperCase());
                  if (promoError) setPromoError(null);
                }}
                placeholder="Enter invite or access code"
                aria-label="Invite or access code"
                maxLength={48}
                autoCapitalize="characters"
                spellCheck={false}
                disabled={redeemingPromo}
                className="flex-1 h-9 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs font-mono font-semibold tracking-wider uppercase text-[var(--whisk-navy)] placeholder:text-slate-400 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-[var(--whisk-navy)]/15"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={redeemingPromo}
                  className="h-9 px-4 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {redeemingPromo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Gift className="w-3.5 h-3.5" />
                  )}
                  <span>{redeemingPromo ? 'Applying...' : 'Apply'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPromoEntry(false);
                    setPromoError(null);
                  }}
                  className="h-9 px-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>

            {promoError && (
              <div
                role="alert"
                className="mt-2.5 max-w-md rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 flex items-center gap-2 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                <span>{promoError}</span>
              </div>
            )}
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
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-left sm:text-right shrink-0">
              {onOpenFaq && (
                <>
                  <a
                    href="/faq"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        onOpenFaq();
                      }
                    }}
                    className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
                  >
                    Pricing &amp; Capability FAQ
                  </a>
                  <span className="text-slate-300">·</span>
                </>
              )}
              <button
                type="button"
                onClick={() => onOpenLegalDoc('terms')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Terms
              </button>
              <span className="text-slate-300">·</span>
              <button
                type="button"
                onClick={() => onOpenLegalDoc('refunds')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Refund Policy
              </button>
              <span className="text-slate-300">·</span>
              <button
                type="button"
                onClick={() => onOpenLegalDoc('privacy')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Privacy
              </button>
              <span className="text-slate-300">·</span>
              <button
                type="button"
                onClick={() => onOpenLegalDoc('disclaimer')}
                className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
              >
                Disclaimer
              </button>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Single Trip ($4.99) is a one-time payment with no subscription. Monthly ($9.99/month) and Annual ($79.99/year) Passports renew automatically until canceled; canceling stops future renewals.
            </p>
            {!embeddedSession && !showPromoEntry && (
              <button
                type="button"
                onClick={() => setShowPromoEntry(true)}
                className="text-[11px] font-medium text-slate-400 hover:text-slate-600 underline underline-offset-2 cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                Have an access code?
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
