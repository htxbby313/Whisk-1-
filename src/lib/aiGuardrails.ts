export type GeminiAction = 'itinerary' | 'chat' | 'places' | 'packing' | 'blog' | 'generate';
export type WhiskTier = 'Wanderer' | 'Explorer' | 'Cartographer' | 'anonymous';

export const GEMINI_COST_CENTS: Record<GeminiAction, number> = {
  itinerary: 4,
  chat: 1,
  places: 2,
  packing: 1,
  blog: 2,
  generate: 2,
};

export const GEMINI_WINDOW_MS = {
  itinerary: 24 * 60 * 60 * 1000,
  chat: 60 * 60 * 1000,
  places: 60 * 60 * 1000,
  packing: 60 * 60 * 1000,
  blog: 24 * 60 * 60 * 1000,
  generate: 60 * 60 * 1000,
} as const;

export function isPaidTier(tier: WhiskTier): boolean {
  return tier === 'Explorer' || tier === 'Cartographer';
}

export function geminiActionRequiresAuth(action: GeminiAction): boolean {
  return action === 'itinerary' || action === 'packing' || action === 'blog' || action === 'generate';
}

export function geminiActionRequiresAdmin(action: GeminiAction): boolean {
  return action === 'generate';
}

export function geminiUserCap(action: GeminiAction, tier: WhiskTier): number {
  if (action === 'itinerary') return isPaidTier(tier) ? 24 : 3;
  if (action === 'chat') return isPaidTier(tier) ? 80 : tier === 'anonymous' ? 8 : 30;
  if (action === 'places') return isPaidTier(tier) ? 40 : tier === 'anonymous' ? 6 : 16;
  if (action === 'packing') return isPaidTier(tier) ? 20 : 6;
  if (action === 'blog') return isPaidTier(tier) ? 12 : 3;
  return 4;
}

export function geminiIpCap(action: GeminiAction): number {
  if (action === 'itinerary') return 8;
  if (action === 'chat') return 20;
  if (action === 'places') return 12;
  if (action === 'packing') return 10;
  if (action === 'blog') return 6;
  return 4;
}

export function geminiLimitMessage(action: GeminiAction, tier: WhiskTier): string {
  if (action === 'itinerary' && !isPaidTier(tier)) {
    return 'Day 1 previews are capped for free accounts so Whisk can keep planning fast. Unlock a trip or come back tomorrow.';
  }
  if (tier === 'anonymous') {
    return 'Create a free account to keep using Whisk planning tools.';
  }
  return 'You have reached the planning limit for now. Try again in a bit.';
}

export function estimateGeminiCostCents(counts: Partial<Record<GeminiAction, number>>): number {
  return (Object.keys(GEMINI_COST_CENTS) as GeminiAction[]).reduce((sum, action) => {
    return sum + (counts[action] || 0) * GEMINI_COST_CENTS[action];
  }, 0);
}

export function marginHealthLabel(revenueCents: number, estimatedCostCents: number): {
  status: 'healthy' | 'watch' | 'tight';
  label: string;
} {
  if (estimatedCostCents <= 0) {
    return { status: 'healthy', label: 'No Gemini spend recorded yet' };
  }
  if (revenueCents >= estimatedCostCents * 3) {
    return { status: 'healthy', label: 'Paid revenue covers estimated Gemini cost' };
  }
  if (revenueCents >= estimatedCostCents) {
    return { status: 'watch', label: 'Revenue is ahead of Gemini cost, with a thin cushion' };
  }
  return { status: 'tight', label: 'Estimated Gemini cost is ahead of paid revenue' };
}
