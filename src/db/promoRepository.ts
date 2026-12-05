import crypto from 'crypto';
import { and, desc, eq, isNull, lt, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { promoCodeRedemptions, promoCodes } from './schema.ts';

export type PromoGrantType = 'single_trip' | 'explorer' | 'cartographer' | 'lifetime';
export type PromoMembershipTier = 'Wanderer' | 'Explorer' | 'Cartographer';

export interface PromoCodeRecord {
  id: number;
  code: string;
  label: string;
  description: string;
  grantType: PromoGrantType;
  membershipTier: PromoMembershipTier;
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

export interface PromoRedemptionRecord {
  id: number;
  promoCodeId: number;
  code: string;
  userUid: string;
  userEmail: string | null;
  userDisplayName: string | null;
  grantType: PromoGrantType;
  membershipTier: PromoMembershipTier;
  isLifetime: boolean;
  itineraryId: string | null;
  accessExpiresAt: string | null;
  redeemedAt: string;
}

export interface UserPromoEntitlement {
  hasActivePromo: boolean;
  isLifetime: boolean;
  tier: PromoMembershipTier;
  activePlan: 'Single' | 'Monthly' | 'Annual' | 'Lifetime' | null;
  promoCode: string | null;
  promoLabel: string | null;
  grantType: PromoGrantType | null;
  accessExpiresAt: string | null;
  unlockedItineraryIds: string[];
  hasSingleTripCredit: boolean;
}

export interface RedeemPromoResult {
  code: string;
  label: string;
  grantType: PromoGrantType;
  plan: 'Single' | 'Monthly' | 'Annual' | 'Lifetime';
  tier: PromoMembershipTier;
  isLifetime: boolean;
  accessExpiresAt: string | null;
  itineraryId: string | null;
}

export const STARTER_BETA_PROMO_CODES: Array<{
  code: string;
  label: string;
  description: string;
  grantType: PromoGrantType;
  membershipTier: PromoMembershipTier;
  isLifetime: boolean;
  durationDays: number | null;
  maxRedemptions: number | null;
  notes: string;
}> = [
  {
    code: 'WHISK-BETA-SINGLE',
    label: 'Beta Tester — Single Trip Unlock',
    description:
      'Unlocks a full multi-day itinerary (all days, maps, and booking links) for beta testers evaluating the Single Trip tier.',
    grantType: 'single_trip',
    membershipTier: 'Wanderer',
    isLifetime: false,
    durationDays: null,
    maxRedemptions: 50,
    notes: 'Beta cohort starter code for Single Trip ($4.99) tier testing.',
  },
  {
    code: 'WHISK-BETA-EXPLORER',
    label: 'Beta Tester — Explorer (Monthly Passport)',
    description:
      'Grants 30 days of free Explorer (Monthly Passport) access with unlimited multi-day itineraries and full unlocks.',
    grantType: 'explorer',
    membershipTier: 'Explorer',
    isLifetime: false,
    durationDays: 30,
    maxRedemptions: 50,
    notes: 'Beta cohort starter code for Explorer ($9.99/mo) tier testing.',
  },
  {
    code: 'WHISK-BETA-CARTOGRAPHER',
    label: 'Beta Tester — Cartographer (Annual Passport)',
    description:
      'Grants 90 days of free Cartographer (Annual Passport) access with every itinerary, guide, and unlock included.',
    grantType: 'cartographer',
    membershipTier: 'Cartographer',
    isLifetime: false,
    durationDays: 90,
    maxRedemptions: 50,
    notes: 'Beta cohort starter code for Cartographer ($79.99/yr) tier testing.',
  },
  {
    code: 'WHISK-BETA-LIFETIME',
    label: 'Completed Beta Tester — Free Lifetime Access',
    description:
      'Thank-you reward for completed beta testers: permanent Cartographer-level Whisk Passport access free forever.',
    grantType: 'lifetime',
    membershipTier: 'Cartographer',
    isLifetime: true,
    durationDays: null,
    maxRedemptions: 50,
    notes: 'Finished beta tester perk — grants permanent free Lifetime Access. You can also mint 1-use personal Lifetime codes in Admin.',
  },
];

const PROMO_CODE_FORMAT_RE = /^[A-Z0-9][A-Z0-9_-]{2,47}$/;

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '-');
}

export function isValidPromoCodeFormat(code: string): boolean {
  return PROMO_CODE_FORMAT_RE.test(code);
}

export function resolveTierForGrant(grantType: PromoGrantType): {
  membershipTier: PromoMembershipTier;
  isLifetime: boolean;
  plan: 'Single' | 'Monthly' | 'Annual' | 'Lifetime';
} {
  switch (grantType) {
    case 'lifetime':
      return { membershipTier: 'Cartographer', isLifetime: true, plan: 'Lifetime' };
    case 'cartographer':
      return { membershipTier: 'Cartographer', isLifetime: false, plan: 'Annual' };
    case 'explorer':
      return { membershipTier: 'Explorer', isLifetime: false, plan: 'Monthly' };
    case 'single_trip':
    default:
      return { membershipTier: 'Wanderer', isLifetime: false, plan: 'Single' };
  }
}

function serializePromoCode(row: typeof promoCodes.$inferSelect): PromoCodeRecord {
  return {
    id: row.id,
    code: row.code,
    label: row.label,
    description: row.description,
    grantType: row.grantType as PromoGrantType,
    membershipTier: row.membershipTier as PromoMembershipTier,
    isLifetime: row.isLifetime,
    durationDays: row.durationDays ?? null,
    maxRedemptions: row.maxRedemptions ?? null,
    redemptionCount: row.redemptionCount,
    isActive: row.isActive,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdBy: row.createdBy ?? null,
    notes: row.notes ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeRedemption(row: typeof promoCodeRedemptions.$inferSelect): PromoRedemptionRecord {
  return {
    id: row.id,
    promoCodeId: row.promoCodeId,
    code: row.code,
    userUid: row.userUid,
    userEmail: row.userEmail ?? null,
    userDisplayName: row.userDisplayName ?? null,
    grantType: row.grantType as PromoGrantType,
    membershipTier: row.membershipTier as PromoMembershipTier,
    isLifetime: row.isLifetime,
    itineraryId: row.itineraryId ?? null,
    accessExpiresAt: row.accessExpiresAt ? row.accessExpiresAt.toISOString() : null,
    redeemedAt: row.redeemedAt.toISOString(),
  };
}

let starterSeedCompleted = false;

export async function ensureStarterBetaPromoCodes(): Promise<void> {
  if (starterSeedCompleted) return;
  try {
    for (const seed of STARTER_BETA_PROMO_CODES) {
      await db
        .insert(promoCodes)
        .values({
          code: seed.code,
          label: seed.label,
          description: seed.description,
          grantType: seed.grantType,
          membershipTier: seed.membershipTier,
          isLifetime: seed.isLifetime,
          durationDays: seed.durationDays,
          maxRedemptions: seed.maxRedemptions,
          redemptionCount: 0,
          isActive: true,
          createdBy: 'system_seed',
          notes: seed.notes,
        })
        .onConflictDoNothing({ target: promoCodes.code });
    }
    starterSeedCompleted = true;
  } catch (err) {
    console.warn('Non-fatal beta promo seed warning:', (err as Error)?.message || err);
  }
}

export async function listPromoCodes(): Promise<PromoCodeRecord[]> {
  await ensureStarterBetaPromoCodes();
  const rows = await db
    .select()
    .from(promoCodes)
    .orderBy(desc(promoCodes.isLifetime), desc(promoCodes.createdAt));
  return rows.map(serializePromoCode);
}

export async function listRecentPromoRedemptions(limit = 50): Promise<PromoRedemptionRecord[]> {
  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 200);
  const rows = await db
    .select()
    .from(promoCodeRedemptions)
    .orderBy(desc(promoCodeRedemptions.redeemedAt))
    .limit(safeLimit);
  return rows.map(serializeRedemption);
}

export async function createAdminPromoCode(input: {
  code?: string;
  label: string;
  description?: string;
  grantType: PromoGrantType;
  durationDays?: number | null;
  maxRedemptions?: number | null;
  expiresAt?: string | null;
  notes?: string | null;
  createdBy: string;
}): Promise<PromoCodeRecord> {
  await ensureStarterBetaPromoCodes();
  const grantInfo = resolveTierForGrant(input.grantType);

  let code = input.code ? normalizePromoCode(input.code) : '';
  if (!code) {
    const prefix =
      input.grantType === 'lifetime'
        ? 'WHISK-LIFE'
        : input.grantType === 'cartographer'
        ? 'WHISK-CART'
        : input.grantType === 'explorer'
        ? 'WHISK-EXPL'
        : 'WHISK-TRIP';
    const token = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
    code = `${prefix}-${token}`;
  }

  if (!isValidPromoCodeFormat(code)) {
    throw new Error(
      'Promo code must be 3–48 characters using letters, numbers, hyphens, or underscores.'
    );
  }

  const label = input.label.trim().slice(0, 120);
  if (!label) {
    throw new Error('Please provide a short label for this promo code.');
  }

  const description = (input.description || '').trim().slice(0, 500);
  const notes = input.notes ? input.notes.trim().slice(0, 400) : null;

  const durationDays =
    input.grantType === 'lifetime' || input.grantType === 'single_trip'
      ? null
      : typeof input.durationDays === 'number' && Number.isFinite(input.durationDays) && input.durationDays > 0
      ? Math.min(Math.floor(input.durationDays), 3650)
      : input.grantType === 'cartographer'
      ? 90
      : 30;

  const maxRedemptions =
    typeof input.maxRedemptions === 'number' &&
    Number.isFinite(input.maxRedemptions) &&
    input.maxRedemptions > 0
      ? Math.min(Math.floor(input.maxRedemptions), 100000)
      : null;

  let expiresAtDate: Date | null = null;
  if (input.expiresAt && input.expiresAt.trim()) {
    const parsed = new Date(input.expiresAt.trim());
    if (Number.isNaN(parsed.getTime())) {
      throw new Error('Invalid expiration date.');
    }
    expiresAtDate = parsed;
  }

  try {
    const [inserted] = await db
      .insert(promoCodes)
      .values({
        code,
        label,
        description,
        grantType: input.grantType,
        membershipTier: grantInfo.membershipTier,
        isLifetime: grantInfo.isLifetime,
        durationDays,
        maxRedemptions,
        redemptionCount: 0,
        isActive: true,
        expiresAt: expiresAtDate,
        createdBy: input.createdBy.slice(0, 160),
        notes,
      })
      .returning();

    return serializePromoCode(inserted);
  } catch (err: any) {
    if (err?.code === '23505' || String(err?.message || '').includes('promo_codes_code_unique')) {
      throw new Error(`Promo code "${code}" already exists. Choose a different code.`);
    }
    throw err;
  }
}

export async function generatePersonalLifetimeCode(input: {
  testerName?: string;
  createdBy: string;
}): Promise<PromoCodeRecord> {
  const safeName = (input.testerName || '').trim().slice(0, 80);
  const randomToken = crypto.randomBytes(5).toString('base64url').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6);
  const code = `WHISK-LIFE-${randomToken}`;
  return createAdminPromoCode({
    code,
    label: safeName
      ? `Lifetime Beta Perk — ${safeName}`
      : 'Completed Beta Tester — Personal Lifetime Perk',
    description:
      'Single-use free Lifetime Whisk Passport access awarded for completing the beta testing program.',
    grantType: 'lifetime',
    maxRedemptions: 1,
    notes: safeName
      ? `Issued to completed beta tester: ${safeName}`
      : 'Personal 1-use lifetime reward code for completed beta tester.',
    createdBy: input.createdBy,
  });
}

export async function updateAdminPromoCode(
  id: number,
  patch: {
    isActive?: boolean;
    maxRedemptions?: number | null;
    label?: string;
    notes?: string | null;
  }
): Promise<PromoCodeRecord | null> {
  const updates: Partial<typeof promoCodes.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (typeof patch.isActive === 'boolean') updates.isActive = patch.isActive;
  if (patch.maxRedemptions !== undefined) {
    updates.maxRedemptions =
      patch.maxRedemptions === null
        ? null
        : Math.min(Math.max(1, Math.floor(patch.maxRedemptions)), 100000);
  }
  if (typeof patch.label === 'string' && patch.label.trim()) {
    updates.label = patch.label.trim().slice(0, 120);
  }
  if (patch.notes !== undefined) {
    updates.notes = patch.notes ? patch.notes.trim().slice(0, 400) : null;
  }

  const [updated] = await db
    .update(promoCodes)
    .set(updates)
    .where(eq(promoCodes.id, id))
    .returning();

  return updated ? serializePromoCode(updated) : null;
}

export async function deleteAdminPromoCode(id: number): Promise<boolean> {
  const deleted = await db
    .delete(promoCodes)
    .where(eq(promoCodes.id, id))
    .returning({ id: promoCodes.id });
  return deleted.length > 0;
}

export async function redeemPromoCodeAtomic(params: {
  rawCode: string;
  userUid: string;
  userEmail?: string | null;
  userDisplayName?: string | null;
  itineraryId?: string | null;
}): Promise<RedeemPromoResult> {
  await ensureStarterBetaPromoCodes();

  const normalized = normalizePromoCode(params.rawCode || '');
  if (!isValidPromoCodeFormat(normalized)) {
    throw Object.assign(new Error('Please enter a valid promo code.'), { statusCode: 400 });
  }

  return db.transaction(async (tx) => {
    const [promo] = await tx
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.code, normalized))
      .limit(1);

    if (!promo) {
      throw Object.assign(new Error('That promo code was not recognized. Check the spelling and try again.'), {
        statusCode: 404,
      });
    }

    if (!promo.isActive) {
      throw Object.assign(new Error('This promo code is currently paused or no longer active.'), {
        statusCode: 400,
      });
    }

    const now = new Date();
    if (promo.expiresAt && promo.expiresAt.getTime() < now.getTime()) {
      throw Object.assign(new Error('This promo code has expired.'), { statusCode: 400 });
    }

    // Prevent duplicate redemption of the same promo code by the same account
    const [existingRedemption] = await tx
      .select()
      .from(promoCodeRedemptions)
      .where(
        and(
          eq(promoCodeRedemptions.promoCodeId, promo.id),
          eq(promoCodeRedemptions.userUid, params.userUid)
        )
      )
      .limit(1);

    if (existingRedemption) {
      throw Object.assign(new Error('You have already redeemed this promo code on your account.'), {
        statusCode: 409,
      });
    }

    // Atomically claim a redemption slot (guards against concurrent races)
    const [claimed] = await tx
      .update(promoCodes)
      .set({
        redemptionCount: sql`${promoCodes.redemptionCount} + 1`,
        updatedAt: now,
      })
      .where(
        and(
          eq(promoCodes.id, promo.id),
          eq(promoCodes.isActive, true),
          or(
            isNull(promoCodes.maxRedemptions),
            lt(promoCodes.redemptionCount, promoCodes.maxRedemptions)
          )
        )
      )
      .returning();

    if (!claimed) {
      throw Object.assign(new Error('This promo code has reached its redemption limit.'), {
        statusCode: 400,
      });
    }

    const grantType = claimed.grantType as PromoGrantType;
    const grantInfo = resolveTierForGrant(grantType);

    const accessExpiresAt =
      !claimed.isLifetime && typeof claimed.durationDays === 'number' && claimed.durationDays > 0
        ? new Date(now.getTime() + claimed.durationDays * 24 * 60 * 60 * 1000)
        : null;

    const cleanItineraryId =
      grantType === 'single_trip' &&
      params.itineraryId &&
      /^[a-zA-Z0-9_-]{1,128}$/.test(params.itineraryId)
        ? params.itineraryId
        : null;

    await tx.insert(promoCodeRedemptions).values({
      promoCodeId: claimed.id,
      code: claimed.code,
      userUid: params.userUid,
      userEmail: params.userEmail ? params.userEmail.slice(0, 200) : null,
      userDisplayName: params.userDisplayName ? params.userDisplayName.slice(0, 120) : null,
      grantType,
      membershipTier: grantInfo.membershipTier,
      isLifetime: claimed.isLifetime,
      itineraryId: cleanItineraryId,
      accessExpiresAt,
    });

    return {
      code: claimed.code,
      label: claimed.label,
      grantType,
      plan: grantInfo.plan,
      tier: grantInfo.membershipTier,
      isLifetime: claimed.isLifetime,
      accessExpiresAt: accessExpiresAt ? accessExpiresAt.toISOString() : null,
      itineraryId: cleanItineraryId,
    };
  });
}

export async function getUserActivePromoEntitlement(userUid: string): Promise<UserPromoEntitlement> {
  const empty: UserPromoEntitlement = {
    hasActivePromo: false,
    isLifetime: false,
    tier: 'Wanderer',
    activePlan: null,
    promoCode: null,
    promoLabel: null,
    grantType: null,
    accessExpiresAt: null,
    unlockedItineraryIds: [],
    hasSingleTripCredit: false,
  };

  if (!userUid) return empty;

  try {
    const rows = await db
      .select({
        redemption: promoCodeRedemptions,
        promoLabel: promoCodes.label,
      })
      .from(promoCodeRedemptions)
      .leftJoin(promoCodes, eq(promoCodeRedemptions.promoCodeId, promoCodes.id))
      .where(eq(promoCodeRedemptions.userUid, userUid))
      .orderBy(desc(promoCodeRedemptions.redeemedAt));

    if (rows.length === 0) return empty;

    const nowMs = Date.now();
    const unlockedIds = new Set<string>();
    let hasSingleTripCredit = false;

    const rankOf = (r: typeof promoCodeRedemptions.$inferSelect): number => {
      if (r.isLifetime || r.grantType === 'lifetime') return 4;
      if (r.accessExpiresAt && r.accessExpiresAt.getTime() < nowMs) return 0;
      if (r.grantType === 'cartographer' || r.membershipTier === 'Cartographer') return 3;
      if (r.grantType === 'explorer' || r.membershipTier === 'Explorer') return 2;
      if (r.grantType === 'single_trip') return 1;
      return 0;
    };

    let bestRow: (typeof rows)[number] | null = null;
    let bestRank = 0;

    for (const item of rows) {
      const r = item.redemption;
      if (r.grantType === 'single_trip') {
        if (r.itineraryId) {
          unlockedIds.add(r.itineraryId);
        } else {
          hasSingleTripCredit = true;
        }
      }
      const rank = rankOf(r);
      if (rank > bestRank) {
        bestRank = rank;
        bestRow = item;
      }
    }

    if (!bestRow || bestRank === 0) {
      return {
        ...empty,
        unlockedItineraryIds: Array.from(unlockedIds),
        hasSingleTripCredit,
      };
    }

    const winner = bestRow.redemption;
    const grantType = winner.grantType as PromoGrantType;
    const grantInfo = resolveTierForGrant(grantType);

    return {
      hasActivePromo: true,
      isLifetime: Boolean(winner.isLifetime || grantType === 'lifetime'),
      tier: grantInfo.membershipTier,
      activePlan: grantInfo.plan,
      promoCode: winner.code,
      promoLabel: bestRow.promoLabel || winner.code,
      grantType,
      accessExpiresAt: winner.accessExpiresAt ? winner.accessExpiresAt.toISOString() : null,
      unlockedItineraryIds: Array.from(unlockedIds),
      hasSingleTripCredit,
    };
  } catch (err) {
    console.warn('Non-fatal promo entitlement lookup warning:', (err as Error)?.message || err);
    return empty;
  }
}
