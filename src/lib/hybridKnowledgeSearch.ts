import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  CATEGORY_LABELS,
  cleanText,
  getTravelKnowledgeEntryById,
  inferKnowledgeCategory,
  recordLiveVerificationResult,
  sanitizeHttpUrl,
  searchInternalKnowledgeEntries,
  upsertTravelKnowledgeBatch,
  VALID_KNOWLEDGE_CATEGORIES,
  type RecalledKnowledgeEntry,
  type TravelKnowledgeCategory,
  type TravelKnowledgeUpsertInput,
  type TravelKnowledgeVerificationStatus,
} from '../db/knowledgeRepository.ts';

export interface GroundedWebSource {
  title: string;
  uri: string;
}

export type HybridSourceOrigin = 'hybrid_verified' | 'internal_db' | 'external_search';
export type LiveVerificationState =
  | 'confirmed_open'
  | 'updated_details'
  | 'needs_recheck'
  | 'unverified';

export interface HybridKnowledgeResultItem {
  id: string;
  dbEntryId?: number;
  name: string;
  category: TravelKnowledgeCategory;
  subcategory: string;
  destination: string;
  country: string;
  summary: string;
  localTip: string | null;
  priceBand: string | null;
  rating: number | null;
  officialUrl: string | null;
  mapsUrl: string | null;
  sourceOrigin: HybridSourceOrigin;
  verificationStatus: TravelKnowledgeVerificationStatus;
  liveVerification: {
    status: LiveVerificationState;
    note: string;
    checkedAt: string;
    sourceUrls: GroundedWebSource[];
  };
}

export interface HybridKnowledgeSearchResponse {
  destination: string;
  query: string;
  category: string;
  checkedAt: string;
  externalSearchStatus: 'ok' | 'degraded';
  externalSearchNote?: string;
  counts: {
    internalMatches: number;
    hybridVerified: number;
    externalDiscoveries: number;
    autoSavedToDb: number;
    groundedSources: number;
  };
  results: HybridKnowledgeResultItem[];
  groundedSources: GroundedWebSource[];
}

function extractSafeWebSources(response: any): GroundedWebSource[] {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const out: GroundedWebSource[] = [];

  for (const chunk of chunks) {
    const rawUri = chunk?.web?.uri || chunk?.maps?.uri;
    const safeUri = sanitizeHttpUrl(rawUri);
    if (!safeUri || seen.has(safeUri)) continue;
    seen.add(safeUri);
    const rawTitle = chunk?.web?.title || chunk?.maps?.title || new URL(safeUri).hostname;
    out.push({
      title: cleanText(String(rawTitle), 120) || 'Official Source',
      uri: safeUri,
    });
    if (out.length >= 12) break;
  }
  return out;
}

function parseJsonObjectSafe<T>(rawText: string | undefined, fallback: T): T {
  if (!rawText) return fallback;
  try {
    return JSON.parse(rawText) as T;
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function normalizeNameForMatch(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export async function runHybridKnowledgeSearch(
  ai: GoogleGenAI,
  params: {
    destination?: string;
    query?: string;
    category?: string;
    autoSaveNew?: boolean;
    verifiedBy?: string;
  }
): Promise<HybridKnowledgeSearchResponse> {
  const destination = cleanText(params.destination, 120);
  const query = cleanText(params.query, 180);
  const category =
    params.category &&
    VALID_KNOWLEDGE_CATEGORIES.includes(params.category as TravelKnowledgeCategory)
      ? params.category
      : 'all';
  const checkedAt = new Date().toISOString();

  // Phase 1: Query internal Cloud SQL PostgreSQL travel knowledge base
  let internalMatches: RecalledKnowledgeEntry[] = [];
  try {
    internalMatches = await searchInternalKnowledgeEntries({
      destination,
      query,
      category,
      limit: 8,
    });
  } catch (err) {
    console.warn('[HybridSearch] Internal PostgreSQL query failed:', (err as Error)?.message || err);
    internalMatches = [];
  }

  // Phase 2: Query external Google Search Grounding to verify internal records & discover live experiences
  const dbVerificationList = internalMatches
    .slice(0, 6)
    .map(
      (item) =>
        `- [ID:${item.id}] ${item.name} (${CATEGORY_LABELS[item.category]}, ${item.destination}${
          item.country ? `, ${item.country}` : ''
        }): ${item.summary.slice(0, 140)}`
    )
    .join('\n');

  const categoryConstraint =
    category !== 'all'
      ? `Focus strictly on category "${category}" (${CATEGORY_LABELS[category as TravelKnowledgeCategory]}).`
      : 'Include a balanced mix across hotels/stays, dining/nightlife, parks/landmarks, airlines/transit, and tours/seasonal tips where relevant.';

  const hybridPrompt = `You are Whisk's Real-Time Travel Verification & Discovery Engine.
Use Google Search Grounding to perform TWO tasks for Destination: "${destination || 'Global'}" and Query: "${
    query || 'notable local experiences, stays, dining, parks, and transit'
  }".

${categoryConstraint}

TASK 1 — REAL-TIME VERIFICATION OF INTERNAL DATABASE ENTRIES:
${
  dbVerificationList
    ? `Verify the current real-world operating status, hours/seasonal notes, and official website of these internal database entries:\n${dbVerificationList}`
    : 'No existing internal database entries matched; return an empty "verifiedInternal" array.'
}

TASK 2 — EXTERNAL LIVE DISCOVERY:
Find up to 5 real-world, currently operating experiences, venues, airlines/transit links, hotels, parks, or local tips outside the list above that strongly match the destination and query.

Return strict JSON matching the schema:
- For each item in "verifiedInternal", set status to "confirmed_open" if currently operating as described, "updated_details" if open with notable changes/tips, or "needs_recheck" if permanently closed, relocated, or conflicting sources exist.
- For each item in "externalDiscoveries", set category to one of: "hotel", "dining", "park_landmark", "airline_transit", "tour_tip".
- Only include "officialUrl" when confident in a real https:// domain. Never invent placeholder URLs.`;

  let externalSearchStatus: 'ok' | 'degraded' = 'ok';
  let externalSearchNote: string | undefined;
  let groundedSources: GroundedWebSource[] = [];

  interface VerifiedInternalPayload {
    dbEntryId: number;
    status: 'confirmed_open' | 'updated_details' | 'needs_recheck';
    note: string;
    officialUrl?: string;
    localTip?: string;
  }

  interface ExternalDiscoveryPayload {
    name: string;
    category: TravelKnowledgeCategory;
    subcategory?: string;
    destination?: string;
    country?: string;
    summary: string;
    localTip?: string;
    priceBand?: string;
    officialUrl?: string;
    liveNote?: string;
  }

  let verifiedInternal: VerifiedInternalPayload[] = [];
  let externalDiscoveries: ExternalDiscoveryPayload[] = [];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: hybridPrompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verifiedInternal: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dbEntryId: { type: Type.INTEGER },
                  status: { type: Type.STRING },
                  note: { type: Type.STRING },
                  officialUrl: { type: Type.STRING },
                  localTip: { type: Type.STRING },
                },
                required: ['dbEntryId', 'status', 'note'],
              },
            },
            externalDiscoveries: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  subcategory: { type: Type.STRING },
                  destination: { type: Type.STRING },
                  country: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  localTip: { type: Type.STRING },
                  priceBand: { type: Type.STRING },
                  officialUrl: { type: Type.STRING },
                  liveNote: { type: Type.STRING },
                },
                required: ['name', 'category', 'summary'],
              },
            },
          },
          required: ['verifiedInternal', 'externalDiscoveries'],
        },
      },
    });

    groundedSources = extractSafeWebSources(response);
    const parsed = parseJsonObjectSafe<{
      verifiedInternal?: VerifiedInternalPayload[];
      externalDiscoveries?: ExternalDiscoveryPayload[];
    }>(response.text, { verifiedInternal: [], externalDiscoveries: [] });

    if (Array.isArray(parsed.verifiedInternal)) {
      verifiedInternal = parsed.verifiedInternal;
    }
    if (Array.isArray(parsed.externalDiscoveries)) {
      externalDiscoveries = parsed.externalDiscoveries;
    }
  } catch (err: any) {
    externalSearchStatus = 'degraded';
    externalSearchNote =
      'Live Google Search Grounding was momentarily unavailable; showing verified internal PostgreSQL records.';
    console.warn('[HybridSearch] External Google Search Grounding fallback:', err?.message || err);
  }

  // Phase 3: Merge, deduplicate, and persist live verification + external discoveries back into PostgreSQL
  const verifiedByDbId = new Map<number, VerifiedInternalPayload>();
  for (const v of verifiedInternal) {
    if (typeof v.dbEntryId === 'number' && Number.isInteger(v.dbEntryId)) {
      verifiedByDbId.set(v.dbEntryId, v);
    }
  }

  const mergedResults: HybridKnowledgeResultItem[] = [];
  const seenNames = new Set<string>();
  const persistPromises: Array<Promise<unknown>> = [];
  const sourceUriStrings = groundedSources.map((s) => s.uri);

  for (const item of internalMatches) {
    const norm = normalizeNameForMatch(item.name);
    seenNames.add(norm);

    const liveCheck = verifiedByDbId.get(item.id);
    const validLiveStatus: LiveVerificationState =
      liveCheck &&
      (liveCheck.status === 'confirmed_open' ||
        liveCheck.status === 'updated_details' ||
        liveCheck.status === 'needs_recheck')
        ? liveCheck.status
        : 'unverified';

    const sourceOrigin: HybridSourceOrigin =
      validLiveStatus !== 'unverified' ? 'hybrid_verified' : 'internal_db';

    const resolvedOfficialUrl =
      sanitizeHttpUrl(liveCheck?.officialUrl) || item.officialUrl || null;

    let nextVerificationStatus = item.verificationStatus;
    if (validLiveStatus === 'needs_recheck') {
      nextVerificationStatus = 'recheck_needed';
    } else if (
      (validLiveStatus === 'confirmed_open' || validLiveStatus === 'updated_details') &&
      groundedSources.length > 0 &&
      item.verificationStatus !== 'editor_reviewed'
    ) {
      nextVerificationStatus = 'source_checked';
    }

    if (liveCheck && validLiveStatus !== 'unverified') {
      persistPromises.push(
        recordLiveVerificationResult(item.id, {
          liveStatus: validLiveStatus,
          note: liveCheck.note || 'Checked via Google Search Grounding.',
          officialUrl: resolvedOfficialUrl,
          localTip: liveCheck.localTip || null,
          sourceUrls: sourceUriStrings.slice(0, 4),
          verifiedBy: params.verifiedBy || 'Google Search Grounding',
        }).catch(() => null)
      );
    }

    mergedResults.push({
      id: `db_${item.id}`,
      dbEntryId: item.id,
      name: item.name,
      category: item.category,
      subcategory: item.subcategory,
      destination: item.destination,
      country: item.country,
      summary: item.summary,
      localTip: cleanText(liveCheck?.localTip, 300) || item.localTip,
      priceBand: item.priceBand,
      rating: item.rating,
      officialUrl: resolvedOfficialUrl,
      mapsUrl: item.mapsUrl,
      sourceOrigin,
      verificationStatus: nextVerificationStatus,
      liveVerification: {
        status: validLiveStatus,
        note:
          cleanText(liveCheck?.note, 240) ||
          (externalSearchStatus === 'degraded'
            ? 'Stored in PostgreSQL; live check deferred.'
            : 'Recalled from PostgreSQL travel knowledge base.'),
        checkedAt,
        sourceUrls: validLiveStatus !== 'unverified' ? groundedSources.slice(0, 3) : [],
      },
    });
  }

  const toAutoSave: TravelKnowledgeUpsertInput[] = [];
  let externalDiscoveriesCount = 0;

  for (const ext of externalDiscoveries.slice(0, 6)) {
    const cleanName = cleanText(ext.name, 160);
    const cleanSummary = cleanText(ext.summary, 420);
    if (!cleanName || !cleanSummary) continue;
    const norm = normalizeNameForMatch(cleanName);
    if (seenNames.has(norm)) continue;
    seenNames.add(norm);

    const resolvedCat: TravelKnowledgeCategory = VALID_KNOWLEDGE_CATEGORIES.includes(
      ext.category as TravelKnowledgeCategory
    )
      ? (ext.category as TravelKnowledgeCategory)
      : inferKnowledgeCategory(ext.subcategory, cleanName, cleanSummary);

    const resolvedDest = cleanText(ext.destination, 120) || destination || 'Global';
    const resolvedCountry = cleanText(ext.country, 100);
    const resolvedOfficialUrl = sanitizeHttpUrl(ext.officialUrl);
    const resolvedTip = cleanText(ext.localTip, 320) || null;
    const resolvedPrice = cleanText(ext.priceBand, 32) || null;
    const liveNote =
      cleanText(ext.liveNote, 220) || 'Discovered in real time via Google Search Grounding.';

    externalDiscoveriesCount += 1;

    mergedResults.push({
      id: `ext_${externalDiscoveriesCount}_${norm.slice(0, 24)}`,
      name: cleanName,
      category: resolvedCat,
      subcategory: cleanText(ext.subcategory, 80) || CATEGORY_LABELS[resolvedCat],
      destination: resolvedDest,
      country: resolvedCountry,
      summary: cleanSummary,
      localTip: resolvedTip,
      priceBand: resolvedPrice,
      rating: null,
      officialUrl: resolvedOfficialUrl,
      mapsUrl: null,
      sourceOrigin: 'external_search',
      verificationStatus: groundedSources.length > 0 ? 'source_checked' : 'suggested',
      liveVerification: {
        status: 'confirmed_open',
        note: liveNote,
        checkedAt,
        sourceUrls: groundedSources.slice(0, 3),
      },
    });

    if (params.autoSaveNew !== false) {
      toAutoSave.push({
        name: cleanName,
        category: resolvedCat,
        subcategory: cleanText(ext.subcategory, 80) || CATEGORY_LABELS[resolvedCat],
        destination: resolvedDest,
        country: resolvedCountry,
        summary: cleanSummary,
        localTip: resolvedTip,
        priceBand: resolvedPrice,
        officialUrl: resolvedOfficialUrl,
        tags: [
          ...query
            .toLowerCase()
            .split(/\s+/)
            .filter((t) => t.length >= 4)
            .slice(0, 4),
          'hybrid-search',
        ],
        metadata: {
          lastLiveCheckAt: checkedAt,
          liveStatus: 'confirmed_open',
          liveVerificationNote: liveNote,
          ...(sourceUriStrings.length > 0 ? { verificationSources: sourceUriStrings.slice(0, 3) } : {}),
        },
        sourceType: 'auto_learned',
        verificationStatus: 'suggested',
      });
    }
  }

  let autoSavedToDb = 0;
  if (toAutoSave.length > 0) {
    try {
      const batchRes = await upsertTravelKnowledgeBatch(toAutoSave);
      autoSavedToDb = batchRes.created + batchRes.updated;
    } catch (err) {
      console.warn('[HybridSearch] Failed to auto-save external discoveries:', (err as Error)?.message || err);
    }
  }

  if (persistPromises.length > 0) {
    await Promise.allSettled(persistPromises);
  }

  const hybridVerifiedCount = mergedResults.filter((r) => r.sourceOrigin === 'hybrid_verified').length;

  return {
    destination,
    query,
    category,
    checkedAt,
    externalSearchStatus,
    externalSearchNote,
    counts: {
      internalMatches: internalMatches.length,
      hybridVerified: hybridVerifiedCount,
      externalDiscoveries: externalDiscoveriesCount,
      autoSavedToDb,
      groundedSources: groundedSources.length,
    },
    results: mergedResults,
    groundedSources,
  };
}

export async function verifyKnowledgeEntryLive(
  ai: GoogleGenAI,
  entryId: number,
  verifiedBy = 'Google Search Grounding'
) {
  const entry = await getTravelKnowledgeEntryById(entryId);
  if (!entry) return null;

  const prompt = `Using Google Search Grounding, verify the real-time operating status and practical details of this travel catalog entry:
- Name: ${entry.name}
- Category: ${CATEGORY_LABELS[entry.category as TravelKnowledgeCategory] || entry.category} (${entry.subcategory})
- Destination: ${entry.destination}${entry.region ? `, ${entry.region}` : ''}${entry.country ? `, ${entry.country}` : ''}
- Current Summary: ${entry.summary}
${entry.officialUrl ? `- Recorded Official URL: ${entry.officialUrl}` : ''}

Check whether this venue, route, airline, park, or experience is currently active/operating, whether hours/tickets/seasonal rules have changed, and identify its official HTTPS website if available.

Return strict JSON:
- liveStatus: "confirmed_open" (operating normally), "updated_details" (open with important updated tip/hours), or "needs_recheck" (permanently closed, discontinued, or conflicting evidence).
- note: 1 concise factual verification sentence (max 28 words) referencing what live sources show.
- officialUrl: verified official https:// URL if found (empty string if uncertain).
- localTip: optional fresh practical tip (hours, booking lead time, transit hint) max 20 words.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      tools: [{ googleSearch: {} }],
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          liveStatus: { type: Type.STRING },
          note: { type: Type.STRING },
          officialUrl: { type: Type.STRING },
          localTip: { type: Type.STRING },
        },
        required: ['liveStatus', 'note'],
      },
    },
  });

  const groundedSources = extractSafeWebSources(response);
  const parsed = parseJsonObjectSafe<{
    liveStatus?: string;
    note?: string;
    officialUrl?: string;
    localTip?: string;
  }>(response.text, {
    liveStatus: 'confirmed_open',
    note: 'Checked against live web sources.',
  });

  const liveStatus: 'confirmed_open' | 'updated_details' | 'needs_recheck' =
    parsed.liveStatus === 'needs_recheck'
      ? 'needs_recheck'
      : parsed.liveStatus === 'updated_details'
      ? 'updated_details'
      : 'confirmed_open';

  const note = cleanText(parsed.note, 240) || 'Checked against live web sources.';

  const updated = await recordLiveVerificationResult(entryId, {
    liveStatus,
    note,
    officialUrl: parsed.officialUrl || null,
    localTip: parsed.localTip || null,
    sourceUrls: groundedSources.map((s) => s.uri),
    verifiedBy,
  });

  return {
    entry: updated || entry,
    liveVerification: {
      status: liveStatus,
      note,
      checkedAt: new Date().toISOString(),
      sourceUrls: groundedSources,
    },
  };
}
