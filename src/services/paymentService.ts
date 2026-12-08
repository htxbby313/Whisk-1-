import { auth } from '../firebase';
import { MembershipTier } from '../../types';

export type PassportPlan = 'Single' | 'Monthly' | 'Annual';
export type ExtendedPassportPlan = PassportPlan | 'Lifetime';
export type PromoGrantType = 'single_trip' | 'explorer' | 'cartographer' | 'lifetime';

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
  elementsEnabled?: boolean;
  publishableKey: string | null;
  provider: 'stripe';
  plans: PaymentPlanInfo[];
}

export interface BillingStatusResponse {
  configured: boolean;
  hasStripeCustomer: boolean;
  activePlan: ExtendedPassportPlan | null;
  tier: MembershipTier;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'none';
  currentPeriodEnd: string | null;
  unlockedItineraryIds: string[];
  isLifetime?: boolean;
  promoCode?: string | null;
  promoLabel?: string | null;
  grantType?: PromoGrantType | null;
  hasSingleTripCredit?: boolean;
}

export interface CreateCheckoutResponse {
  uiMode: 'elements' | 'embedded' | 'hosted';
  url?: string;
  clientSecret?: string;
  sessionId: string;
  plan: PassportPlan;
}

export interface VerifyCheckoutResponse {
  verified: boolean;
  status?: string | null;
  paymentStatus?: string | null;
  plan: ExtendedPassportPlan;
  tier: MembershipTier;
  itineraryId?: string | null;
  receiptEmail?: string | null;
  amountTotal?: number | null;
  currency?: string;
  isLifetime?: boolean;
  promoCode?: string | null;
  promoLabel?: string | null;
  grantType?: PromoGrantType | null;
  accessExpiresAt?: string | null;
}

export interface AdminPromoCodeRecord {
  id: number;
  code: string;
  label: string;
  description: string;
  grantType: PromoGrantType;
  membershipTier: MembershipTier;
  isLifetime: boolean;
  durationDays: number | null;
  maxRedemptions: number | null;
  redemptionCount: number;
  isActive: boolean;
  expiresAt: string | null;
  createdBy: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPromoRedemptionRecord {
  id: number;
  promoCodeId: number;
  code: string;
  userUid: string;
  userEmail: string | null;
  userDisplayName: string | null;
  grantType: PromoGrantType;
  membershipTier: MembershipTier;
  isLifetime: boolean;
  itineraryId: string | null;
  accessExpiresAt: string | null;
  redeemedAt: string;
}

export interface AdminPromoListResponse {
  codes: AdminPromoCodeRecord[];
  redemptions: AdminPromoRedemptionRecord[];
  summary: {
    totalCodes: number;
    activeCodes: number;
    totalRedemptions: number;
    lifetimeGranted: number;
  };
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to continue.');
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
      elementsEnabled: false,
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
  uiMode?: 'elements' | 'embedded' | 'hosted';
}): Promise<CreateCheckoutResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/payments/create-checkout-session', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      plan: params.plan,
      itineraryId: params.itineraryId || undefined,
      uiMode: params.uiMode || 'elements',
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

export async function redeemPromoCode(params: {
  code: string;
  itineraryId?: string | null;
}): Promise<VerifyCheckoutResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/promo/redeem', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      code: params.code.trim(),
      itineraryId: params.itineraryId || undefined,
    }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || 'Unable to redeem that promo code.');
  }
  return payload;
}

export async function fetchAdminPromoCodes(): Promise<AdminPromoListResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/admin/promo-codes', { headers });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || 'Unable to load promo codes.');
  }
  return payload;
}

export async function createAdminPromoCodeApi(input: {
  code?: string;
  label: string;
  description?: string;
  grantType: PromoGrantType;
  durationDays?: number | null;
  maxRedemptions?: number | null;
  expiresAt?: string | null;
  notes?: string | null;
}): Promise<AdminPromoCodeRecord> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/admin/promo-codes', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || 'Unable to create promo code.');
  }
  return payload.promo;
}

export async function generatePersonalLifetimeCodeApi(
  testerName?: string
): Promise<AdminPromoCodeRecord> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/admin/promo-codes/generate-lifetime', {
    method: 'POST',
    headers,
    body: JSON.stringify({ testerName: testerName || '' }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || 'Unable to generate lifetime code.');
  }
  return payload.promo;
}

export async function updateAdminPromoCodeApi(
  id: number,
  patch: { isActive?: boolean; maxRedemptions?: number | null; label?: string; notes?: string | null }
): Promise<AdminPromoCodeRecord> {
  const headers = await getAuthHeaders();
  const res = await fetch(`/api/admin/promo-codes/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(patch),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || 'Unable to update promo code.');
  }
  return payload.promo;
}

export async function deleteAdminPromoCodeApi(id: number): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`/api/admin/promo-codes/${id}`, {
    method: 'DELETE',
    headers,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || 'Unable to delete promo code.');
  }
}
