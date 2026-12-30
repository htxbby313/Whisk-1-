import * as React from 'react';
import {
  loadStripe,
  type Stripe,
  type StripeCheckoutElementsSdkOptions,
  type StripeExpressCheckoutElementConfirmEvent,
} from '@stripe/stripe-js';
import {
  CheckoutElementsProvider,
  CurrencySelectorElement,
  ExpressCheckoutElement,
  PaymentElement,
  useCheckoutElements,
} from '@stripe/react-stripe-js/checkout';
import { AlertCircle, CheckCircle2, ExternalLink, Loader2, Lock, Tag } from 'lucide-react';

const stripePromiseCache = new Map<string, Promise<Stripe | null>>();
export function getLazyStripePromise(publishableKey: string): Promise<Stripe | null> {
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
          Loading secure payment form...
        </div>
      </div>
    );
  }

  if (checkoutState.type === 'error') {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-4">
        <div className="flex items-start gap-3 text-sm text-rose-800 font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <div className="font-bold">Unable to load embedded payment form</div>
            <div className="text-xs mt-1">{checkoutState.error.message}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchToHosted}
          disabled={submittingHosted}
          className="vibrant-gradient text-white px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Open Stripe Checkout Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const { checkout } = checkoutState;
  const totalFormatted = checkout.total?.total?.amount || `${planPrice} ${planCadence}`;
  const discountAmount = checkout.total?.discount?.minorUnitsAmount || 0;
  const hasDiscount = discountAmount > 0;
  const appliedPromos = checkout.discountAmounts || [];

  const handleApplyStripePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = stripePromoInput.trim();
    if (!code) return;
    setApplyingStripePromo(true);
    setStripePromoError(null);
    try {
      const result = await checkout.applyPromotionCode(code);
      if (result.type === 'error') {
        setStripePromoError(result.error.message || 'That promo code is invalid or expired.');
      } else {
        setStripePromoInput('');
      }
    } catch (err: any) {
      setStripePromoError(err?.message || 'Unable to apply promo code right now.');
    } finally {
      setApplyingStripePromo(false);
    }
  };

  const handleRemoveStripePromo = async () => {
    setApplyingStripePromo(true);
    setStripePromoError(null);
    try {
      await checkout.removePromotionCode();
    } catch {
      // Ignore clear error
    } finally {
      setApplyingStripePromo(false);
    }
  };

  const handleConfirm = async (expressEvent?: StripeExpressCheckoutElementConfirmEvent) => {
    setConfirming(true);
    setFormError(null);
    try {
      const returnUrl = `${window.location.origin}${window.location.pathname}?checkout=success&session_id=${encodeURIComponent(
        checkout.id
      )}`;
      const confirmResult = await checkout.confirm({
        redirect: 'if_required',
        returnUrl,
        ...(expressEvent ? { expressCheckoutConfirmEvent: expressEvent } : {}),
      });
      if (confirmResult.type === 'error') {
        setFormError(confirmResult.error.message || 'Payment could not be confirmed.');
        return;
      }
      await onPaymentSuccess();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to complete payment right now.');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Selected Plan
              </div>
              <div className="text-lg font-black text-[var(--whisk-navy)]">{planName}</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-black text-[var(--whisk-terracotta)] tabular-nums">
                {totalFormatted}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">{planCadence}</div>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">{billingDisclosure}</p>

          <div className="border-t border-slate-100 pt-3">
            <CurrencySelectorElement />
          </div>

          <form onSubmit={handleApplyStripePromo} className="border-t border-slate-100 pt-3 space-y-2">
            <label
              htmlFor="stripe-promo-input"
              className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600"
            >
              <Tag className="w-3.5 h-3.5 text-[var(--whisk-terracotta)]" />
              Promo or beta discount code
            </label>
            <div className="flex items-center gap-2">
              <input
                id="stripe-promo-input"
                type="text"
                value={stripePromoInput}
                onChange={(e) => setStripePromoInput(e.target.value.toUpperCase())}
                placeholder="Enter code"
                className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-200 text-xs font-mono font-bold text-[var(--whisk-navy)]"
              />
              <button
                type="submit"
                disabled={applyingStripePromo || !stripePromoInput.trim()}
                className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {applyingStripePromo ? '...' : 'Apply'}
              </button>
            </div>
            {stripePromoError && (
              <p className="text-[11px] text-rose-600 font-medium">{stripePromoError}</p>
            )}
            {hasDiscount && appliedPromos.length > 0 && (
              <div className="flex items-center justify-between text-[11px] bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg px-2.5 py-1.5">
                <span className="inline-flex items-center gap-1 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Discount applied
                </span>
                <button
                  type="button"
                  onClick={handleRemoveStripePromo}
                  className="underline font-bold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className={expressReady ? 'space-y-2' : 'hidden'}>
            <ExpressCheckoutElement
              onReady={({ availablePaymentMethods }) => {
                setExpressReady(Boolean(availablePaymentMethods));
              }}
              onConfirm={(event) => {
                handleConfirm(event);
              }}
            />
            <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider pt-1">
              <div className="h-px flex-1 bg-slate-200" />
              <span>Or pay with card</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
          </div>

          <PaymentElement />

          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={confirming}
            onClick={() => handleConfirm()}
            className="w-full vibrant-gradient text-white py-3.5 px-5 rounded-2xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-[var(--shadow-orange)] hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
          >
            {confirming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>{confirming ? 'Confirming Payment...' : `Pay ${totalFormatted}`}</span>
          </button>

          <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1.5">
            <Lock className="w-3 h-3" />
            Encrypted and processed securely by Stripe
          </p>
        </div>
      </div>
    </div>
  );
};

export interface LazyStripeCheckoutMountProps {
  publishableKey: string;
  sessionId: string;
  clientSecret: string;
  customerEmail?: string;
  planName: string;
  planPrice: string;
  planCadence: string;
  billingDisclosure: string;
  onPaymentSuccess: () => Promise<void>;
  onSwitchToHosted: () => void;
  submittingHosted: boolean;
}

export const LazyStripeCheckoutMount: React.FC<LazyStripeCheckoutMountProps> = ({
  publishableKey,
  sessionId,
  clientSecret,
  customerEmail,
  planName,
  planPrice,
  planCadence,
  billingDisclosure,
  onPaymentSuccess,
  onSwitchToHosted,
  submittingHosted,
}) => {
  const stripePromise = React.useMemo(
    () => getLazyStripePromise(publishableKey),
    [publishableKey]
  );

  const elementsCheckoutOptions = React.useMemo<StripeCheckoutElementsSdkOptions>(
    () => ({
      clientSecret,
      elementsOptions: {
        appearance: WHISK_ELEMENTS_APPEARANCE,
      },
      ...(customerEmail ? { defaultValues: { email: customerEmail } } : {}),
    }),
    [clientSecret, customerEmail]
  );

  return (
    <CheckoutElementsProvider key={sessionId} stripe={stripePromise} options={elementsCheckoutOptions}>
      <WhiskElementsCheckoutForm
        planName={planName}
        planPrice={planPrice}
        planCadence={planCadence}
        billingDisclosure={billingDisclosure}
        onPaymentSuccess={onPaymentSuccess}
        onSwitchToHosted={onSwitchToHosted}
        submittingHosted={submittingHosted}
      />
    </CheckoutElementsProvider>
  );
};
