import { and, asc, desc, eq, ilike, inArray, ne, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { knowledgeRecallEvents, travelKnowledgeEntries } from './schema.ts';
import {
  STARTER_TRAVEL_KNOWLEDGE,
  type TravelKnowledgeCategory,
  type TravelKnowledgeSourceType,
  type TravelKnowledgeVerificationStatus,
} from '../data/travelKnowledgeSeed.ts';

export type {
  TravelKnowledgeCategory,
  TravelKnowledgeSourceType,
  TravelKnowledgeVerificationStatus,
};

export const VALID_KNOWLEDGE_CATEGORIES: TravelKnowledgeCategory[] = [
  'hotel',
  'dining',
  'park_landmark',
  'airline_transit',
  'tour_tip',
];

export const VALID_SOURCE_TYPES: TravelKnowledgeSourceType[] = [
  'seeded',
  'auto_learned',
  'admin',
  'migrated',
];

export const VALID_VERIFICATION_STATUSES: TravelKnowledgeVerificationStatus[] = [
  'suggested',
  'source_checked',
  'editor_reviewed',
  'recheck_needed',
];

export const CATEGORY_LABELS: Record<TravelKnowledgeCategory, string> = {
  hotel: 'Hotels & Stays',
  dining: 'Dining & Nightlife',
  park_landmark: 'Parks & Landmarks',
  airline_transit: 'Airlines & Transit',
  tour_tip: 'Tours & Seasonal Tips',
};

export interface TravelKnowledgeUpsertInput {
  name: string;
  category: TravelKnowledgeCategory;
  subcategory?: string;
  destination: string;
  region?: string | null;
  country?: string;
  summary: string;
  localTip?: string | null;
  priceBand?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  tags?: string[];
  metadata?: Record<string, string | number | boolean | string[]>;
  officialUrl?: string | null;
  mapsUrl?: string | null;
  sourceType?: TravelKnowledgeSourceType;
  verificationStatus?: TravelKnowledgeVerificationStatus;
  verifiedBy?: string | null;
}

export interface KnowledgeListFilters {
  search?: string;
  category?: string;
  verificationStatus?: string;
  sourceType?: string;
  includeArchived?: boolean;
  sortBy?: 'last_seen' | 'recalls' | 'discoveries' | 'rating' | 'name';
  limit?: number;
  offset?: number;
}

export function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 1000);
    }
    return null;
  } catch {
    return null;
  }
}

export function cleanText(raw?: string | null, maxLen = 500): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function normalizeTags(raw?: string[]): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const cleaned = item.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().slice(0, 40);
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    out.push(cleaned);
    if (out.length >= 16) break;
  }
  return out;
}

export function sanitizeMetadata(
  raw?: Record<string, unknown>
): Record<string, string | number | boolean | string[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string | number | boolean | string[]> = {};
  let count = 0;
  for (const [key, val] of Object.entries(raw)) {
    if (count >= 16) break;
    const cleanKey = key.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40);
    if (!cleanKey) continue;
    if (typeof val === 'string' && val.trim()) {
      out[cleanKey] = val.trim().slice(0, 240);
      count += 1;
    } else if (typeof val === 'number' && Number.isFinite(val)) {
      out[cleanKey] = val;
      count += 1;
    } else if (typeof val === 'boolean') {
      out[cleanKey] = val;
      count += 1;
    } else if (Array.isArray(val)) {
      const strs = val
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .map((v) => v.trim().slice(0, 80))
        .slice(0, 10);
      if (strs.length > 0) {
        out[cleanKey] = strs;
        count += 1;
      }
    }
  }
  return out;
}

export function makeKnowledgeCanonicalKey(
  category: TravelKnowledgeCategory,
  name: string,
  destination: string
): string {
  const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const primaryDest = destination.split(',')[0].toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return `${category}::${cleanName.slice(0, 90)}::${(primaryDest || 'global').slice(0, 60)}`;
}

export function inferKnowledgeCategory(
  rawTypeOrCategory?: string,
  name?: string,
  summary?: string
): TravelKnowledgeCategory {
  const combined = `${rawTypeOrCategory || ''} ${name || ''} ${summary || ''}`.toLowerCase();

  if (
    /\b(flight|airline|airways|airport|shinkansen|rail|railway|train|ferry|catamaran transfer|shuttle|metro|subway|tram|transit|airtrain|eurostar|iata)\b/.test(
      combined
    )
  ) {
    return 'airline_transit';
  }
  if (
    /\b(hotel|resort|ryokan|riad|lodge|inn|villa|hostel|boutique stay|airbnb|accommodation|suites?|palace hotel|glamping)\b/.test(
      combined
    )
  ) {
    return 'hotel';
  }
  if (
    /\b(restaurant|bistro|cafe|coffee|bakery|patisserie|bar|pub|izakaya|taverna|trattoria|osteria|ramen|sushi|brunch|dining|nightlife|rooftop bar|cocktail|winery|gelato|pizzeria|steakhouse|tacos?|eatery|food hall)\b/.test(
      combined
    )
  ) {
    return 'dining';
  }
  if (
    /\b(tour|guide|outfitter|charter|excursion|workshop|cooking class|sailing|cruise|scenic flight|kayak|safari|diving|season|timing tip|ticket strategy|etiquette|pass)\b/.test(
      combined
    )
  ) {
    return 'tour_tip';
  }
  if (
    /\b(park|garden|national park|trail|hike|hiking|beach|museum|temple|shrine|cathedral|castle|palace|monument|landmark|bridge|tower|viewpoint|lookout|lake|fjord|glacier|canyon|reef|island|waterfall|gallery|market|square|quarter|walk)\b/.test(
      combined
    )
  ) {
    return 'park_landmark';
  }
  return 'park_landmark';
}

function splitDestinationParts(rawDestination: string): {
  destination: string;
  country: string;
} {
  const parts = rawDestination
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return {
      destination: parts[0].slice(0, 120),
      country: parts[parts.length - 1].slice(0, 100),
    };
  }
  return {
    destination: (parts[0] || 'Global').slice(0, 120),
    country: '',
  };
}

function tokenizeQuery(input: string): string[] {
  const stopWords = new Set([
    'the',
    'and',
    'for',
    'with',
    'near',
    'from',
    'into',
    'best',
    'top',
    'local',
    'spots',
    'places',
    'trip',
    'travel',
    'city',
    'area',
    'region',
    'visit',
  ]);
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !stopWords.has(token));
}

export async function upsertTravelKnowledgeEntry(
  input: TravelKnowledgeUpsertInput
): Promise<{ id: number; created: boolean } | null> {
  const name = cleanText(input.name, 180);
  const rawDest = cleanText(input.destination, 160);
  const summary = cleanText(input.summary, 600);
  if (!name || !rawDest || !summary) return null;

  const category: TravelKnowledgeCategory = VALID_KNOWLEDGE_CATEGORIES.includes(input.category)
    ? input.category
    : inferKnowledgeCategory(input.subcategory, name, summary);

  const destParts = splitDestinationParts(rawDest);
  const destination = destParts.destination;
  const country = cleanText(input.country, 100) || destParts.country;
  const region = cleanText(input.region, 120) || null;
  const subcategory = cleanText(input.subcategory, 80) || CATEGORY_LABELS[category];
  const localTip = cleanText(input.localTip, 400) || null;
  const priceBand = cleanText(input.priceBand, 40) || null;
  const rating =
    typeof input.rating === 'number' && Number.isFinite(input.rating) && input.rating >= 1 && input.rating <= 5
      ? Number(input.rating.toFixed(1))
      : null;
  const reviewCount =
    typeof input.reviewCount === 'number' && Number.isFinite(input.reviewCount) && input.reviewCount > 0
      ? Math.round(input.reviewCount)
      : null;
  const tags = normalizeTags(input.tags);
  const metadata = sanitizeMetadata(input.metadata);
  const officialUrl = sanitizeHttpUrl(input.officialUrl);
  const mapsUrl = sanitizeHttpUrl(input.mapsUrl);
  const sourceType: TravelKnowledgeSourceType = VALID_SOURCE_TYPES.includes(
    input.sourceType as TravelKnowledgeSourceType
  )
    ? (input.sourceType as TravelKnowledgeSourceType)
    : 'auto_learned';
  const verificationStatus: TravelKnowledgeVerificationStatus = VALID_VERIFICATION_STATUSES.includes(
    input.verificationStatus as TravelKnowledgeVerificationStatus
  )
    ? (input.verificationStatus as TravelKnowledgeVerificationStatus)
    : 'suggested';

  const canonicalKey = makeKnowledgeCanonicalKey(category, name, destination);
  const now = new Date();

  const existingRows = await db
    .select()
    .from(travelKnowledgeEntries)
    .where(eq(travelKnowledgeEntries.canonicalKey, canonicalKey))
    .limit(1);

  if (existingRows.length === 0) {
    const [inserted] = await db
      .insert(travelKnowledgeEntries)
      .values({
        canonicalKey,
        name,
        category,
        subcategory,
        destination,
        region,
        country,
        summary,
        localTip,
        priceBand,
        rating,
        reviewCount,
        tags,
        metadata,
        officialUrl,
        mapsUrl,
        sourceType,
        verificationStatus,
        verifiedBy: cleanText(input.verifiedBy, 120) || null,
        verifiedAt:
          verificationStatus === 'source_checked' || verificationStatus === 'editor_reviewed'
            ? now
            : null,
        discoveryCount: 1,
        recallCount: 0,
        isActive: true,
        firstSeenAt: now,
        lastSeenAt: now,
        updatedAt: now,
      })
      .returning({ id: travelKnowledgeEntries.id });

    return inserted ? { id: inserted.id, created: true } : null;
  }

  // Non-destructive merge: never overwrite admin-curated or verified copy during auto-learning/seeding
  const existing = existingRows[0];
  const isProtectedByEditorial =
    existing.sourceType === 'admin' ||
    existing.verificationStatus === 'editor_reviewed' ||
    existing.verificationStatus === 'source_checked';

  const mergedTags = normalizeTags([...(existing.tags || []), ...tags]);
  const mergedMetadata = {
    ...metadata,
    ...(existing.metadata || {}),
  };

  await db
    .update(travelKnowledgeEntries)
    .set({
      discoveryCount: (existing.discoveryCount || 0) + 1,
      lastSeenAt: now,
      updatedAt: now,
      tags: mergedTags,
      metadata: mergedMetadata,
      region: existing.region || region,
      country: existing.country || country,
      localTip: existing.localTip || localTip,
      priceBand: existing.priceBand || priceBand,
      rating: existing.rating ?? rating,
      reviewCount: existing.reviewCount ?? reviewCount,
      officialUrl: existing.officialUrl || officialUrl,
      mapsUrl: existing.mapsUrl || mapsUrl,
      summary:
        !isProtectedByEditorial && summary.length > (existing.summary || '').length
          ? summary
          : existing.summary,
    })
    .where(eq(travelKnowledgeEntries.id, existing.id));

  return { id: existing.id, created: false };
}

export async function upsertTravelKnowledgeBatch(
  inputs: TravelKnowledgeUpsertInput[]
): Promise<{ created: number; updated: number }> {
  let created = 0;
  let updated = 0;
  for (const item of inputs) {
    try {
      const res = await upsertTravelKnowledgeEntry(item);
      if (res?.created) created += 1;
      else if (res) updated += 1;
    } catch (err) {
      console.warn('Non-fatal knowledge upsert skipped:', (err as Error)?.message || err);
    }
  }
  return { created, updated };
}

export interface RecalledKnowledgeEntry {
  id: number;
  name: string;
  category: TravelKnowledgeCategory;
  subcategory: string;
  destination: string;
  region: string | null;
  country: string;
  summary: string;
  localTip: string | null;
  priceBand: string | null;
  rating: number | null;
  tags: string[];
  metadata: Record<string, string | number | boolean | string[]>;
  officialUrl: string | null;
  mapsUrl: string | null;
  verificationStatus: TravelKnowledgeVerificationStatus;
  discoveryCount: number;
  recallCount: number;
}

const VERIFICATION_SCORE: Record<string, number> = {
  editor_reviewed: 20,
  source_checked: 13,
  suggested: 0,
  recheck_needed: -100,
};

const PER_CATEGORY_CAP: Record<TravelKnowledgeCategory, number> = {
  airline_transit: 3,
  hotel: 3,
  dining: 4,
  park_landmark: 4,
  tour_tip: 3,
};

export async function recallTravelKnowledgeForItinerary(
  destination: string,
  nicheFocus?: string,
  interests: string[] = [],
  maxTotal = 16
): Promise<RecalledKnowledgeEntry[]> {
  const cleanDest = cleanText(destination, 160);
  if (!cleanDest) return [];

  const destTokens = tokenizeQuery(cleanDest);
  const primaryCity = cleanDest.split(',')[0].trim();
  const searchTerms = Array.from(
    new Set([primaryCity, ...destTokens].filter((t) => t.length >= 3))
  ).slice(0, 5);

  if (searchTerms.length === 0) return [];

  const matchConditions = searchTerms.flatMap((term) => {
    const pattern = `%${term}%`;
    return [
      ilike(travelKnowledgeEntries.destination, pattern),
      ilike(travelKnowledgeEntries.region, pattern),
      ilike(travelKnowledgeEntries.country, pattern),
      ilike(travelKnowledgeEntries.name, pattern),
    ];
  });

  const candidates = await db
    .select()
    .from(travelKnowledgeEntries)
    .where(
      and(
        eq(travelKnowledgeEntries.isActive, true),
        ne(travelKnowledgeEntries.verificationStatus, 'recheck_needed'),
        or(...matchConditions)
      )
    )
    .limit(160);

  if (candidates.length === 0) return [];

  const interestTokens = tokenizeQuery(`${nicheFocus || ''} ${interests.join(' ')}`);

  const scored = candidates
    .map((entry) => {
      const placeHaystack = `${entry.destination} ${entry.region || ''} ${entry.country} ${entry.name}`.toLowerCase();
      let destMatches = 0;
      for (const token of destTokens) {
        if (placeHaystack.includes(token)) destMatches += 1;
      }
      const exactDestBonus = entry.destination.toLowerCase() === primaryCity.toLowerCase() ? 18 : 0;
      if (destMatches === 0 && exactDestBonus === 0) return null;

      let score = exactDestBonus + destMatches * 10;
      score += VERIFICATION_SCORE[entry.verificationStatus] ?? 0;

      const contentHaystack = `${entry.category} ${entry.subcategory} ${entry.summary} ${entry.localTip || ''} ${(entry.tags || []).join(' ')}`.toLowerCase();
      for (const token of interestTokens) {
        if (contentHaystack.includes(token)) score += 6;
      }

      if (typeof entry.rating === 'number' && entry.rating >= 4.5) score += 3;
      score += Math.min(entry.discoveryCount || 1, 5);

      return { entry, score };
    })
    .filter((item): item is { entry: (typeof candidates)[number]; score: number } => item !== null)
    .sort((a, b) => b.score - a.score);

  // Select a balanced multi-category spread so itineraries get airlines, stays, dining, parks, and tips
  const categoryCounts: Record<TravelKnowledgeCategory, number> = {
    airline_transit: 0,
    hotel: 0,
    dining: 0,
    park_landmark: 0,
    tour_tip: 0,
  };

  const selected: RecalledKnowledgeEntry[] = [];
  const usedIds = new Set<number>();

  for (const { entry } of scored) {
    if (selected.length >= maxTotal) break;
    const cat = VALID_KNOWLEDGE_CATEGORIES.includes(entry.category as TravelKnowledgeCategory)
      ? (entry.category as TravelKnowledgeCategory)
      : 'park_landmark';
    if (categoryCounts[cat] >= PER_CATEGORY_CAP[cat]) continue;

    categoryCounts[cat] += 1;
    usedIds.add(entry.id);
    selected.push({
      id: entry.id,
      name: entry.name,
      category: cat,
      subcategory: entry.subcategory,
      destination: entry.destination,
      region: entry.region,
      country: entry.country,
      summary: entry.summary,
      localTip: entry.localTip,
      priceBand: entry.priceBand,
      rating: entry.rating,
      tags: entry.tags || [],
      metadata: entry.metadata || {},
      officialUrl: entry.officialUrl,
      mapsUrl: entry.mapsUrl,
      verificationStatus: entry.verificationStatus as TravelKnowledgeVerificationStatus,
      discoveryCount: entry.discoveryCount,
      recallCount: entry.recallCount,
    });
  }

  // Fill any remaining slots with highest-scoring unused matches
  if (selected.length < maxTotal) {
    for (const { entry } of scored) {
      if (selected.length >= maxTotal) break;
      if (usedIds.has(entry.id)) continue;
      usedIds.add(entry.id);
      selected.push({
        id: entry.id,
        name: entry.name,
        category: (VALID_KNOWLEDGE_CATEGORIES.includes(entry.category as TravelKnowledgeCategory)
          ? entry.category
          : 'park_landmark') as TravelKnowledgeCategory,
        subcategory: entry.subcategory,
        destination: entry.destination,
        region: entry.region,
        country: entry.country,
        summary: entry.summary,
        localTip: entry.localTip,
        priceBand: entry.priceBand,
        rating: entry.rating,
        tags: entry.tags || [],
        metadata: entry.metadata || {},
        officialUrl: entry.officialUrl,
        mapsUrl: entry.mapsUrl,
        verificationStatus: entry.verificationStatus as TravelKnowledgeVerificationStatus,
        discoveryCount: entry.discoveryCount,
        recallCount: entry.recallCount,
      });
    }
  }

  // Increment recall counts & record recall event asynchronously (non-blocking)
  if (selected.length > 0) {
    const selectedIds = selected.map((s) => s.id);
    const categoriesMatched = Array.from(new Set(selected.map((s) => s.category)));
    void (async () => {
      try {
        await db
          .update(travelKnowledgeEntries)
          .set({
            recallCount: sql`${travelKnowledgeEntries.recallCount} + 1`,
          })
          .where(inArray(travelKnowledgeEntries.id, selectedIds));

        await db.insert(knowledgeRecallEvents).values({
          destination: cleanDest,
          nicheFocus: cleanText(nicheFocus, 160) || null,
          matchedCount: selected.length,
          categoriesMatched,
        });
      } catch (err) {
        console.warn('Non-fatal recall telemetry write failed:', (err as Error)?.message || err);
      }
    })();
  }

  return selected;
}

export function formatRecalledKnowledgeForPrompt(
  destination: string,
  entries: RecalledKnowledgeEntry[]
): string {
  if (entries.length === 0) return '';

  const categoryOrder: TravelKnowledgeCategory[] = [
    'airline_transit',
    'hotel',
    'dining',
    'park_landmark',
    'tour_tip',
  ];

  const sections: string[] = [];
  for (const cat of categoryOrder) {
    const group = entries.filter((e) => e.category === cat);
    if (group.length === 0) continue;
    const lines = group.map((item) => {
      const trustTag =
        item.verificationStatus === 'editor_reviewed'
          ? ' [Editor-reviewed]'
          : item.verificationStatus === 'source_checked'
          ? ' [Source-checked]'
          : '';
      const price = item.priceBand ? ` (${item.priceBand})` : '';
      const tip = item.localTip ? ` | Local Tip: ${item.localTip.slice(0, 120)}` : '';
      const metaEntries = Object.entries(item.metadata || {})
        .slice(0, 3)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
        .join(', ');
      const metaStr = metaEntries ? ` | Details: ${metaEntries}` : '';
      return `  - ${item.name}${price}${trustTag} — ${item.summary.slice(0, 170)}${tip}${metaStr}`;
    });
    sections.push(`${CATEGORY_LABELS[cat]}:\n${lines.join('\n')}`);
  }

  return `\n    Whisk Travel Knowledge Database Recall for ${destination} (structured memory across airlines/transit, stays, dining, parks/landmarks, and seasonal tips — weave the best matches into flights, hotels, daily stops, and insider guidance while prioritizing Editor-reviewed and Source-checked entries):\n    ${sections.join('\n    ')}`;
}

export async function listTravelKnowledge(filters: KnowledgeListFilters = {}) {
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 40));
  const offset = Math.max(0, Number(filters.offset) || 0);

  const conditions = [];

  if (!filters.includeArchived) {
    conditions.push(eq(travelKnowledgeEntries.isActive, true));
  }

  if (
    filters.category &&
    filters.category !== 'all' &&
    VALID_KNOWLEDGE_CATEGORIES.includes(filters.category as TravelKnowledgeCategory)
  ) {
    conditions.push(eq(travelKnowledgeEntries.category, filters.category));
  }

  if (
    filters.verificationStatus &&
    filters.verificationStatus !== 'all' &&
    VALID_VERIFICATION_STATUSES.includes(
      filters.verificationStatus as TravelKnowledgeVerificationStatus
    )
  ) {
    conditions.push(eq(travelKnowledgeEntries.verificationStatus, filters.verificationStatus));
  }

  if (
    filters.sourceType &&
    filters.sourceType !== 'all' &&
    VALID_SOURCE_TYPES.includes(filters.sourceType as TravelKnowledgeSourceType)
  ) {
    conditions.push(eq(travelKnowledgeEntries.sourceType, filters.sourceType));
  }

  const search = cleanText(filters.search, 120);
  if (search) {
    const pattern = `%${search}%`;
    conditions.push(
      or(
        ilike(travelKnowledgeEntries.name, pattern),
        ilike(travelKnowledgeEntries.destination, pattern),
        ilike(travelKnowledgeEntries.region, pattern),
        ilike(travelKnowledgeEntries.country, pattern),
        ilike(travelKnowledgeEntries.subcategory, pattern),
        ilike(travelKnowledgeEntries.summary, pattern)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const orderByClause =
    filters.sortBy === 'recalls'
      ? [desc(travelKnowledgeEntries.recallCount), desc(travelKnowledgeEntries.lastSeenAt)]
      : filters.sortBy === 'discoveries'
      ? [desc(travelKnowledgeEntries.discoveryCount), desc(travelKnowledgeEntries.lastSeenAt)]
      : filters.sortBy === 'rating'
      ? [desc(sql`COALESCE(${travelKnowledgeEntries.rating}, 0)`), desc(travelKnowledgeEntries.lastSeenAt)]
      : filters.sortBy === 'name'
      ? [asc(travelKnowledgeEntries.name)]
      : [desc(travelKnowledgeEntries.lastSeenAt), desc(travelKnowledgeEntries.id)];

  const [entries, countRows] = await Promise.all([
    db
      .select()
      .from(travelKnowledgeEntries)
      .where(whereClause)
      .orderBy(...orderByClause)
      .limit(limit)
      .offset(offset),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(travelKnowledgeEntries)
      .where(whereClause),
  ]);

  return {
    entries,
    total: countRows[0]?.total ?? 0,
    limit,
    offset,
  };
}

export async function getTravelKnowledgeStats() {
  const [summaryRows, categoryRows, verificationRows, sourceRows, recentEvents] =
    await Promise.all([
      db
        .select({
          totalEntries: sql<number>`count(*)::int`,
          activeEntries: sql<number>`count(*) FILTER (WHERE ${travelKnowledgeEntries.isActive} = true)::int`,
          destinationsCount: sql<number>`count(DISTINCT lower(${travelKnowledgeEntries.destination})) FILTER (WHERE ${travelKnowledgeEntries.isActive} = true)::int`,
          verifiedCount: sql<number>`count(*) FILTER (WHERE ${travelKnowledgeEntries.isActive} = true AND ${travelKnowledgeEntries.verificationStatus} IN ('source_checked', 'editor_reviewed'))::int`,
          totalRecalls: sql<number>`COALESCE(SUM(${travelKnowledgeEntries.recallCount}), 0)::int`,
          totalDiscoveries: sql<number>`COALESCE(SUM(${travelKnowledgeEntries.discoveryCount}), 0)::int`,
        })
        .from(travelKnowledgeEntries),
      db
        .select({
          category: travelKnowledgeEntries.category,
          count: sql<number>`count(*)::int`,
        })
        .from(travelKnowledgeEntries)
        .where(eq(travelKnowledgeEntries.isActive, true))
        .groupBy(travelKnowledgeEntries.category),
      db
        .select({
          verificationStatus: travelKnowledgeEntries.verificationStatus,
          count: sql<number>`count(*)::int`,
        })
        .from(travelKnowledgeEntries)
        .where(eq(travelKnowledgeEntries.isActive, true))
        .groupBy(travelKnowledgeEntries.verificationStatus),
      db
        .select({
          sourceType: travelKnowledgeEntries.sourceType,
          count: sql<number>`count(*)::int`,
        })
        .from(travelKnowledgeEntries)
        .where(eq(travelKnowledgeEntries.isActive, true))
        .groupBy(travelKnowledgeEntries.sourceType),
      db
        .select()
        .from(knowledgeRecallEvents)
        .orderBy(desc(knowledgeRecallEvents.createdAt))
        .limit(8),
    ]);

  const byCategory: Record<TravelKnowledgeCategory, number> = {
    hotel: 0,
    dining: 0,
    park_landmark: 0,
    airline_transit: 0,
    tour_tip: 0,
  };
  for (const row of categoryRows) {
    if (VALID_KNOWLEDGE_CATEGORIES.includes(row.category as TravelKnowledgeCategory)) {
      byCategory[row.category as TravelKnowledgeCategory] = row.count;
    }
  }

  const byVerification: Record<TravelKnowledgeVerificationStatus, number> = {
    suggested: 0,
    source_checked: 0,
    editor_reviewed: 0,
    recheck_needed: 0,
  };
  for (const row of verificationRows) {
    if (
      VALID_VERIFICATION_STATUSES.includes(
        row.verificationStatus as TravelKnowledgeVerificationStatus
      )
    ) {
      byVerification[row.verificationStatus as TravelKnowledgeVerificationStatus] = row.count;
    }
  }

  const bySource: Record<TravelKnowledgeSourceType, number> = {
    seeded: 0,
    auto_learned: 0,
    admin: 0,
    migrated: 0,
  };
  for (const row of sourceRows) {
    if (VALID_SOURCE_TYPES.includes(row.sourceType as TravelKnowledgeSourceType)) {
      bySource[row.sourceType as TravelKnowledgeSourceType] = row.count;
    }
  }

  return {
    ...(summaryRows[0] || {
      totalEntries: 0,
      activeEntries: 0,
      destinationsCount: 0,
      verifiedCount: 0,
      totalRecalls: 0,
      totalDiscoveries: 0,
    }),
    byCategory,
    byVerification,
    bySource,
    recentRecallEvents: recentEvents,
  };
}

export async function createAdminKnowledgeEntry(
  input: TravelKnowledgeUpsertInput,
  adminActor: string
) {
  const name = cleanText(input.name, 180);
  const destination = cleanText(input.destination, 120);
  const summary = cleanText(input.summary, 600);
  if (!name || !destination || !summary) {
    throw new Error('Name, destination, and summary are required.');
  }
  const category: TravelKnowledgeCategory = VALID_KNOWLEDGE_CATEGORIES.includes(input.category)
    ? input.category
    : 'park_landmark';
  const verificationStatus: TravelKnowledgeVerificationStatus = VALID_VERIFICATION_STATUSES.includes(
    input.verificationStatus as TravelKnowledgeVerificationStatus
  )
    ? (input.verificationStatus as TravelKnowledgeVerificationStatus)
    : 'suggested';

  const canonicalKey = makeKnowledgeCanonicalKey(category, name, destination);
  const now = new Date();
  const isVerified =
    verificationStatus === 'source_checked' || verificationStatus === 'editor_reviewed';

  const [created] = await db
    .insert(travelKnowledgeEntries)
    .values({
      canonicalKey,
      name,
      category,
      subcategory: cleanText(input.subcategory, 80) || CATEGORY_LABELS[category],
      destination,
      region: cleanText(input.region, 120) || null,
      country: cleanText(input.country, 100),
      summary,
      localTip: cleanText(input.localTip, 400) || null,
      priceBand: cleanText(input.priceBand, 40) || null,
      rating:
        typeof input.rating === 'number' && Number.isFinite(input.rating) && input.rating >= 1 && input.rating <= 5
          ? Number(input.rating.toFixed(1))
          : null,
      reviewCount:
        typeof input.reviewCount === 'number' && Number.isFinite(input.reviewCount) && input.reviewCount > 0
          ? Math.round(input.reviewCount)
          : null,
      tags: normalizeTags(input.tags),
      metadata: sanitizeMetadata(input.metadata),
      officialUrl: sanitizeHttpUrl(input.officialUrl),
      mapsUrl: sanitizeHttpUrl(input.mapsUrl),
      sourceType: 'admin',
      verificationStatus,
      verifiedBy: isVerified ? cleanText(input.verifiedBy || adminActor, 120) : null,
      verifiedAt: isVerified ? now : null,
      discoveryCount: 1,
      recallCount: 0,
      isActive: true,
      firstSeenAt: now,
      lastSeenAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: travelKnowledgeEntries.canonicalKey,
      set: {
        name,
        subcategory: cleanText(input.subcategory, 80) || CATEGORY_LABELS[category],
        destination,
        region: cleanText(input.region, 120) || null,
        country: cleanText(input.country, 100),
        summary,
        localTip: cleanText(input.localTip, 400) || null,
        priceBand: cleanText(input.priceBand, 40) || null,
        rating:
          typeof input.rating === 'number' && Number.isFinite(input.rating) && input.rating >= 1 && input.rating <= 5
            ? Number(input.rating.toFixed(1))
            : null,
        tags: normalizeTags(input.tags),
        metadata: sanitizeMetadata(input.metadata),
        officialUrl: sanitizeHttpUrl(input.officialUrl),
        mapsUrl: sanitizeHttpUrl(input.mapsUrl),
        sourceType: 'admin',
        verificationStatus,
        verifiedBy: isVerified ? cleanText(input.verifiedBy || adminActor, 120) : null,
        verifiedAt: isVerified ? now : null,
        isActive: true,
        updatedAt: now,
      },
    })
    .returning();

  return created;
}

export async function updateAdminKnowledgeEntry(
  id: number,
  input: Partial<TravelKnowledgeUpsertInput> & { isActive?: boolean },
  adminActor: string
) {
  const existingRows = await db
    .select()
    .from(travelKnowledgeEntries)
    .where(eq(travelKnowledgeEntries.id, id))
    .limit(1);

  if (existingRows.length === 0) return null;
  const existing = existingRows[0];

  const nextCategory: TravelKnowledgeCategory =
    input.category && VALID_KNOWLEDGE_CATEGORIES.includes(input.category)
      ? input.category
      : (existing.category as TravelKnowledgeCategory);
  const nextName = input.name !== undefined ? cleanText(input.name, 180) : existing.name;
  const nextDestination =
    input.destination !== undefined ? cleanText(input.destination, 120) : existing.destination;
  const nextSummary =
    input.summary !== undefined ? cleanText(input.summary, 600) : existing.summary;

  if (!nextName || !nextDestination || !nextSummary) {
    throw new Error('Name, destination, and summary cannot be empty.');
  }

  const nextVerification: TravelKnowledgeVerificationStatus =
    input.verificationStatus &&
    VALID_VERIFICATION_STATUSES.includes(input.verificationStatus)
      ? input.verificationStatus
      : (existing.verificationStatus as TravelKnowledgeVerificationStatus);

  const now = new Date();
  const isVerified =
    nextVerification === 'source_checked' || nextVerification === 'editor_reviewed';
  const nextCanonicalKey = makeKnowledgeCanonicalKey(nextCategory, nextName, nextDestination);

  const [updated] = await db
    .update(travelKnowledgeEntries)
    .set({
      canonicalKey: nextCanonicalKey,
      name: nextName,
      category: nextCategory,
      subcategory:
        input.subcategory !== undefined
          ? cleanText(input.subcategory, 80) || CATEGORY_LABELS[nextCategory]
          : existing.subcategory,
      destination: nextDestination,
      region:
        input.region !== undefined ? cleanText(input.region, 120) || null : existing.region,
      country:
        input.country !== undefined ? cleanText(input.country, 100) : existing.country,
      summary: nextSummary,
      localTip:
        input.localTip !== undefined ? cleanText(input.localTip, 400) || null : existing.localTip,
      priceBand:
        input.priceBand !== undefined ? cleanText(input.priceBand, 40) || null : existing.priceBand,
      rating:
        input.rating !== undefined
          ? typeof input.rating === 'number' &&
            Number.isFinite(input.rating) &&
            input.rating >= 1 &&
            input.rating <= 5
            ? Number(input.rating.toFixed(1))
            : null
          : existing.rating,
      tags: input.tags !== undefined ? normalizeTags(input.tags) : existing.tags,
      metadata:
        input.metadata !== undefined ? sanitizeMetadata(input.metadata) : existing.metadata,
      officialUrl:
        input.officialUrl !== undefined
          ? sanitizeHttpUrl(input.officialUrl)
          : existing.officialUrl,
      mapsUrl:
        input.mapsUrl !== undefined ? sanitizeHttpUrl(input.mapsUrl) : existing.mapsUrl,
      verificationStatus: nextVerification,
      verifiedBy: isVerified
        ? cleanText(input.verifiedBy || existing.verifiedBy || adminActor, 120)
        : null,
      verifiedAt: isVerified ? existing.verifiedAt || now : null,
      isActive: typeof input.isActive === 'boolean' ? input.isActive : existing.isActive,
      updatedAt: now,
    })
    .where(eq(travelKnowledgeEntries.id, id))
    .returning();

  return updated;
}

export async function deleteAdminKnowledgeEntry(id: number): Promise<boolean> {
  const deleted = await db
    .delete(travelKnowledgeEntries)
    .where(eq(travelKnowledgeEntries.id, id))
    .returning({ id: travelKnowledgeEntries.id });
  return deleted.length > 0;
}

export async function getTravelKnowledgeEntryById(id: number) {
  const rows = await db
    .select()
    .from(travelKnowledgeEntries)
    .where(eq(travelKnowledgeEntries.id, id))
    .limit(1);
  return rows[0] || null;
}

export async function searchInternalKnowledgeEntries(params: {
  destination?: string;
  query?: string;
  category?: string;
  limit?: number;
}): Promise<RecalledKnowledgeEntry[]> {
  const cleanDest = cleanText(params.destination, 140);
  const cleanQuery = cleanText(params.query, 180);
  const limit = Math.min(20, Math.max(1, Number(params.limit) || 8));

  const destTokens = tokenizeQuery(cleanDest);
  const queryTokens = tokenizeQuery(cleanQuery);
  const primaryCity = cleanDest.split(',')[0].trim();

  const searchTerms = Array.from(
    new Set([primaryCity, ...destTokens, ...queryTokens].filter((t) => t.length >= 3))
  ).slice(0, 8);

  const conditions = [
    eq(travelKnowledgeEntries.isActive, true),
    ne(travelKnowledgeEntries.verificationStatus, 'recheck_needed'),
  ];

  if (
    params.category &&
    params.category !== 'all' &&
    VALID_KNOWLEDGE_CATEGORIES.includes(params.category as TravelKnowledgeCategory)
  ) {
    conditions.push(eq(travelKnowledgeEntries.category, params.category));
  }

  if (searchTerms.length > 0) {
    const matchOr = searchTerms.flatMap((term) => {
      const pattern = `%${term}%`;
      return [
        ilike(travelKnowledgeEntries.destination, pattern),
        ilike(travelKnowledgeEntries.region, pattern),
        ilike(travelKnowledgeEntries.country, pattern),
        ilike(travelKnowledgeEntries.name, pattern),
        ilike(travelKnowledgeEntries.subcategory, pattern),
        ilike(travelKnowledgeEntries.summary, pattern),
      ];
    });
    conditions.push(or(...matchOr)!);
  }

  const candidates = await db
    .select()
    .from(travelKnowledgeEntries)
    .where(and(...conditions))
    .limit(120);

  if (candidates.length === 0) return [];

  const scored = candidates
    .map((entry) => {
      const placeHaystack = `${entry.destination} ${entry.region || ''} ${entry.country} ${entry.name}`.toLowerCase();
      const contentHaystack = `${entry.name} ${entry.category} ${entry.subcategory} ${entry.summary} ${entry.localTip || ''} ${(entry.tags || []).join(' ')}`.toLowerCase();

      let score = 0;
      if (primaryCity && entry.destination.toLowerCase() === primaryCity.toLowerCase()) {
        score += 24;
      }
      let destMatches = 0;
      for (const token of destTokens) {
        if (placeHaystack.includes(token)) {
          destMatches += 1;
          score += 12;
        }
      }
      if (destTokens.length > 0 && destMatches === 0) {
        return null;
      }

      let queryMatches = 0;
      for (const token of queryTokens) {
        if (contentHaystack.includes(token)) {
          queryMatches += 1;
          score += 9;
        }
      }

      score += VERIFICATION_SCORE[entry.verificationStatus] ?? 0;
      if (typeof entry.rating === 'number' && entry.rating >= 4.5) score += 3;
      score += Math.min(entry.discoveryCount || 1, 4);

      if (destTokens.length === 0 && queryTokens.length > 0 && queryMatches === 0) {
        return null;
      }

      return { entry, score };
    })
    .filter((item): item is { entry: (typeof candidates)[number]; score: number } => item !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ entry }) => ({
    id: entry.id,
    name: entry.name,
    category: (VALID_KNOWLEDGE_CATEGORIES.includes(entry.category as TravelKnowledgeCategory)
      ? entry.category
      : 'park_landmark') as TravelKnowledgeCategory,
    subcategory: entry.subcategory,
    destination: entry.destination,
    region: entry.region,
    country: entry.country,
    summary: entry.summary,
    localTip: entry.localTip,
    priceBand: entry.priceBand,
    rating: entry.rating,
    tags: entry.tags || [],
    metadata: entry.metadata || {},
    officialUrl: entry.officialUrl,
    mapsUrl: entry.mapsUrl,
    verificationStatus: entry.verificationStatus as TravelKnowledgeVerificationStatus,
    discoveryCount: entry.discoveryCount,
    recallCount: entry.recallCount,
  }));
}

export async function recordLiveVerificationResult(
  id: number,
  input: {
    liveStatus: 'confirmed_open' | 'updated_details' | 'needs_recheck';
    note: string;
    officialUrl?: string | null;
    localTip?: string | null;
    sourceUrls?: string[];
    verifiedBy?: string;
  }
) {
  const existing = await getTravelKnowledgeEntryById(id);
  if (!existing) return null;

  const now = new Date();
  const safeOfficialUrl = sanitizeHttpUrl(input.officialUrl) || existing.officialUrl;
  const safeSources = (input.sourceUrls || [])
    .map((u) => sanitizeHttpUrl(u))
    .filter((u): u is string => Boolean(u))
    .slice(0, 5);

  let nextStatus = existing.verificationStatus as TravelKnowledgeVerificationStatus;
  let nextVerifiedBy = existing.verifiedBy;
  let nextVerifiedAt = existing.verifiedAt;

  if (input.liveStatus === 'needs_recheck') {
    nextStatus = 'recheck_needed';
  } else if (
    (input.liveStatus === 'confirmed_open' || input.liveStatus === 'updated_details') &&
    safeSources.length > 0 &&
    existing.verificationStatus !== 'editor_reviewed'
  ) {
    nextStatus = 'source_checked';
    nextVerifiedBy = cleanText(input.verifiedBy || 'Google Search Grounding', 120);
    nextVerifiedAt = now;
  }

  const nextMetadata = sanitizeMetadata({
    ...(existing.metadata || {}),
    lastLiveCheckAt: now.toISOString(),
    liveStatus: input.liveStatus,
    liveVerificationNote: cleanText(input.note, 220),
    ...(safeSources.length > 0 ? { verificationSources: safeSources } : {}),
  });

  const nextTip =
    !existing.localTip && input.localTip ? cleanText(input.localTip, 400) : existing.localTip;

  const [updated] = await db
    .update(travelKnowledgeEntries)
    .set({
      officialUrl: safeOfficialUrl,
      localTip: nextTip,
      verificationStatus: nextStatus,
      verifiedBy: nextVerifiedBy,
      verifiedAt: nextVerifiedAt,
      metadata: nextMetadata,
      lastSeenAt: now,
      updatedAt: now,
    })
    .where(eq(travelKnowledgeEntries.id, id))
    .returning();

  return updated || null;
}

export interface LegacySpotRecord {
  name: string;
  category?: string;
  destination?: string;
  location?: string;
  summary?: string;
  conciergeNote?: string;
  rating?: number;
  reviewCount?: number;
  mapsUri?: string;
  websiteUrl?: string;
  nicheQueries?: string[];
}

export async function seedStarterTravelKnowledge(legacySpots: LegacySpotRecord[] = []) {
  const starterInputs: TravelKnowledgeUpsertInput[] = STARTER_TRAVEL_KNOWLEDGE.map((item) => ({
    ...item,
    sourceType: 'seeded',
    verificationStatus: 'suggested',
  }));

  const starterResult = await upsertTravelKnowledgeBatch(starterInputs);

  const legacyInputs: TravelKnowledgeUpsertInput[] = legacySpots
    .filter((spot) => spot && typeof spot.name === 'string' && spot.name.trim())
    .map((spot) => ({
      name: spot.name,
      category: inferKnowledgeCategory(spot.category, spot.name, spot.summary),
      subcategory: spot.category || 'Curated Spot',
      destination: spot.destination || spot.location || 'Global',
      summary: spot.summary || `Discovered local place in ${spot.destination || spot.location || 'Global'}.`,
      localTip: spot.conciergeNote || null,
      rating: typeof spot.rating === 'number' ? spot.rating : null,
      reviewCount: typeof spot.reviewCount === 'number' ? spot.reviewCount : null,
      tags: Array.isArray(spot.nicheQueries) ? spot.nicheQueries : [],
      officialUrl: spot.websiteUrl || null,
      mapsUrl: spot.mapsUri || null,
      sourceType: 'migrated',
      verificationStatus: 'suggested',
    }));

  const legacyResult =
    legacyInputs.length > 0
      ? await upsertTravelKnowledgeBatch(legacyInputs)
      : { created: 0, updated: 0 };

  return {
    starterCreated: starterResult.created,
    starterUpdated: starterResult.updated,
    legacyCreated: legacyResult.created,
    legacyUpdated: legacyResult.updated,
  };
}
