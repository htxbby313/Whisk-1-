import { auth } from '../firebase';
import { MembershipTier } from '../../types';

export type PassportPlan = 'Single' | 'Monthly' | 'Annual';

export interface PaymentPlanInfo {
  key: PassportPlan;
  name: string;
  priceCents: number;
  priceLabel: string;
  cadence: string;
  mode: 'payment' | 'subscription';
  tier?: MembershipTier;
}

export interface PaymentConfigResponse {
  configured: boolean;
  embeddedEnabled: boolean;
  publishableKey: string | null;
  provider: 'stripe';
  plans: PaymentPlanInfo[];
}

export interface BillingStatusResponse {
  configured: boolean;
  hasStripeCustomer: boolean;
  activePlan: PassportPlan | null;
  tier: MembershipTier;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'none';
  currentPeriodEnd: string | null;
  unlockedItineraryIds: string[];
}

export interface CreateCheckoutResponse {
  uiMode: 'embedded' | 'hosted';
  url?: string;
  clientSecret?: string;
  sessionId: string;
  plan: PassportPlan;
}

export interface VerifyCheckoutResponse {
  verified: boolean;
  status?: string | null;
  paymentStatus?: string | null;
  plan: PassportPlan;
  tier: MembershipTier;
  itineraryId?: string | null;
  receiptEmail?: string | null;
  amountTotal?: number | null;
  currency?: string;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to continue to checkout.');
  }
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchPaymentConfig(): Promise<PaymentConfigResponse> {
  const res = await fetch('/api/payments/config');
  if (!res.ok) {
    return {
      configured: false,
      embeddedEnabled: false,
      publishableKey: null,
      provider: 'stripe',
      plans: [],
    };
  }
  return res.json();
}

export async function fetchBillingStatus(): Promise<BillingStatusResponse | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/payments/status', { headers });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function createStripeCheckoutSession(params: {
  plan: PassportPlan;
  itineraryId?: string | null;
  uiMode?: 'embedded' | 'hosted';
}): Promise<CreateCheckoutResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/payments/create-checkout-session', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      plan: params.plan,
      itineraryId: params.itineraryId || undefined,
      uiMode: params.uiMode || 'hosted',
    }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      payload?.error || 'Could not start secure checkout. Please try again.'
    ) as Error & { code?: string };
    err.code = payload?.code;
    throw err;
  }
  return payload;
}

export async function verifyStripeCheckoutSession(
  sessionId: string
): Promise<VerifyCheckoutResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/payments/verify-session', {
    method: 'POST',
    headers,
    body: JSON.stringify({ sessionId }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || 'Could not verify your payment session.');
  }
  return payload;
}

export async function createStripeBillingPortalSession(): Promise<{ url: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/payments/portal', {
    method: 'POST',
    headers,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      payload?.error || 'Could not open the billing portal right now.'
    );
  }
  return payload;
}
