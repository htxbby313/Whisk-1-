import * as React from 'react';
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Database,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { auth } from '../firebase';

export type TravelKnowledgeCategory =
  | 'hotel'
  | 'dining'
  | 'park_landmark'
  | 'airline_transit'
  | 'tour_tip';

export type TravelKnowledgeSourceType =
  | 'seeded'
  | 'auto_learned'
  | 'admin'
  | 'migrated';

export type TravelKnowledgeVerificationStatus =
  | 'suggested'
  | 'source_checked'
  | 'editor_reviewed'
  | 'recheck_needed';

export interface TravelKnowledgeRow {
  id: number;
  canonicalKey: string;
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
  reviewCount: number | null;
  tags: string[];
  metadata: Record<string, string | number | boolean | string[]>;
  officialUrl: string | null;
  mapsUrl: string | null;
  sourceType: TravelKnowledgeSourceType;
  verificationStatus: TravelKnowledgeVerificationStatus;
  verifiedBy: string | null;
  verifiedAt: string | null;
  discoveryCount: number;
  recallCount: number;
  isActive: boolean;
  firstSeenAt: string;
  lastSeenAt: string;
  updatedAt: string;
}

interface RecallEventRow {
  id: number;
  destination: string;
  nicheFocus: string | null;
  matchedCount: number;
  categoriesMatched: string[];
  createdAt: string;
}

interface KnowledgeStatsPayload {
  totalEntries: number;
  activeEntries: number;
  destinationsCount: number;
  verifiedCount: number;
  totalRecalls: number;
  totalDiscoveries: number;
  byCategory: Record<TravelKnowledgeCategory, number>;
  byVerification: Record<TravelKnowledgeVerificationStatus, number>;
  bySource: Record<TravelKnowledgeSourceType, number>;
  recentRecallEvents: RecallEventRow[];
}

interface GroundedWebSource {
  title: string;
  uri: string;
}

interface HybridSearchResultItem {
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
  sourceOrigin: 'hybrid_verified' | 'internal_db' | 'external_search';
  verificationStatus: TravelKnowledgeVerificationStatus;
  liveVerification: {
    status: 'confirmed_open' | 'updated_details' | 'needs_recheck' | 'unverified';
    note: string;
    checkedAt: string;
    sourceUrls: GroundedWebSource[];
  };
}

interface HybridSearchPayload {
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
  results: HybridSearchResultItem[];
  groundedSources: GroundedWebSource[];
}

const ORIGIN_META: Record<
  HybridSearchResultItem['sourceOrigin'],
  { label: string; textClass: string }
> = {
  hybrid_verified: { label: 'PostgreSQL + Live Verified', textClass: 'text-emerald-700' },
  internal_db: { label: 'PostgreSQL Catalog', textClass: 'text-slate-600' },
  external_search: { label: 'Live Google Search', textClass: 'text-sky-700' },
};

const LIVE_STATUS_META: Record<
  HybridSearchResultItem['liveVerification']['status'],
  { label: string; textClass: string }
> = {
  confirmed_open: { label: 'Confirmed open', textClass: 'text-emerald-700' },
  updated_details: { label: 'Open · details updated', textClass: 'text-sky-700' },
  needs_recheck: { label: 'Needs recheck', textClass: 'text-amber-700' },
  unverified: { label: 'Not live-checked', textClass: 'text-slate-500' },
};

const CATEGORY_META: Record<
  TravelKnowledgeCategory,
  {
    label: string;
    shortLabel: string;
    metadataFields: Array<{ key: string; label: string; placeholder: string }>;
  }
> = {
  hotel: {
    label: 'Hotels & Stays',
    shortLabel: 'Hotels',
    metadataFields: [
      { key: 'neighborhood', label: 'Neighborhood', placeholder: 'e.g. Surry Hills' },
      { key: 'style', label: 'Property Style', placeholder: 'e.g. Boutique Design Hotel' },
      { key: 'suitability', label: 'Best For', placeholder: 'e.g. Couples & Solo' },
    ],
  },
  dining: {
    label: 'Dining & Nightlife',
    shortLabel: 'Dining',
    metadataFields: [
      { key: 'neighborhood', label: 'Neighborhood', placeholder: 'e.g. 11th Arrondissement' },
      { key: 'cuisine', label: 'Cuisine', placeholder: 'e.g. Contemporary French' },
      { key: 'mealFocus', label: 'Meal Focus', placeholder: 'e.g. Breakfast & Brunch' },
    ],
  },
  park_landmark: {
    label: 'Parks & Landmarks',
    shortLabel: 'Parks & Sights',
    metadataFields: [
      { key: 'outdoorType', label: 'Outdoor / Sight Type', placeholder: 'e.g. National Park & Trail' },
      { key: 'duration', label: 'Typical Duration', placeholder: 'e.g. 2–3 hours' },
      { key: 'entryNotes', label: 'Entry / Pass Notes', placeholder: 'e.g. Timed tickets online' },
    ],
  },
  airline_transit: {
    label: 'Airlines & Transit',
    shortLabel: 'Airlines & Transit',
    metadataFields: [
      { key: 'iataCode', label: 'Airline / Carrier Code', placeholder: 'e.g. QF, NH, AF' },
      { key: 'airportCode', label: 'Airport / Station Code', placeholder: 'e.g. SYD, HND, ZQN' },
      { key: 'transitMode', label: 'Transit Mode', placeholder: 'e.g. Direct Flight & Rail' },
      { key: 'hubRoutes', label: 'Key Hub Routes', placeholder: 'e.g. LAX, LHR, SIN' },
    ],
  },
  tour_tip: {
    label: 'Tours & Seasonal Tips',
    shortLabel: 'Tours & Tips',
    metadataFields: [
      { key: 'bestSeason', label: 'Best Season / Months', placeholder: 'e.g. May–Jun & Sep–Oct' },
      { key: 'duration', label: 'Typical Duration', placeholder: 'e.g. Half day' },
      { key: 'leadTime', label: 'Booking Lead Time', placeholder: 'e.g. Book 2 weeks ahead' },
    ],
  },
};

const VERIFICATION_META: Record<
  TravelKnowledgeVerificationStatus,
  { label: string; textClass: string }
> = {
  editor_reviewed: { label: 'Editor-reviewed', textClass: 'text-emerald-700' },
  source_checked: { label: 'Source-checked', textClass: 'text-sky-700' },
  suggested: { label: 'Suggested', textClass: 'text-slate-500' },
  recheck_needed: { label: 'Recheck needed', textClass: 'text-amber-700' },
};

const SOURCE_LABELS: Record<TravelKnowledgeSourceType, string> = {
  seeded: 'Starter catalog',
  auto_learned: 'Auto-learned',
  admin: 'Admin curated',
  migrated: 'Migrated',
};

const PRICE_BAND_OPTIONS = ['', 'Free', '$', '$$', '$$$', '$$$$', 'Varies'];

async function getAdminAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in as administrator first.');
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return 'n/a';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'n/a';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function isSafeExternalUrl(raw?: string | null): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface EntryEditorModalProps {
  entry: TravelKnowledgeRow | null;
  defaultReviewer: string;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: Record<string, unknown>, id?: number) => Promise<void>;
}

const EntryEditorModal: React.FC<EntryEditorModalProps> = ({
  entry,
  defaultReviewer,
  saving,
  onClose,
  onSave,
}) => {
  const [name, setName] = React.useState(entry?.name || '');
  const [category, setCategory] = React.useState<TravelKnowledgeCategory>(
    entry?.category || 'hotel'
  );
  const [subcategory, setSubcategory] = React.useState(entry?.subcategory || '');
  const [destination, setDestination] = React.useState(entry?.destination || '');
  const [region, setRegion] = React.useState(entry?.region || '');
  const [country, setCountry] = React.useState(entry?.country || '');
  const [summary, setSummary] = React.useState(entry?.summary || '');
  const [localTip, setLocalTip] = React.useState(entry?.localTip || '');
  const [priceBand, setPriceBand] = React.useState(entry?.priceBand || '');
  const [rating, setRating] = React.useState(
    typeof entry?.rating === 'number' ? String(entry.rating) : ''
  );
  const [tagsText, setTagsText] = React.useState((entry?.tags || []).join(', '));
  const [officialUrl, setOfficialUrl] = React.useState(entry?.officialUrl || '');
  const [mapsUrl, setMapsUrl] = React.useState(entry?.mapsUrl || '');
  const [verificationStatus, setVerificationStatus] =
    React.useState<TravelKnowledgeVerificationStatus>(entry?.verificationStatus || 'suggested');
  const [verifiedBy, setVerifiedBy] = React.useState(entry?.verifiedBy || defaultReviewer);
  const [metadataFields, setMetadataFields] = React.useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (entry?.metadata && typeof entry.metadata === 'object') {
      for (const [k, v] of Object.entries(entry.metadata)) {
        initial[k] = Array.isArray(v) ? v.join(', ') : String(v);
      }
    }
    return initial;
  });
  const [formError, setFormError] = React.useState<string | null>(null);

  const activeCategoryMeta = CATEGORY_META[category];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !destination.trim() || !summary.trim()) {
      setFormError('Name, destination, and summary are required.');
      return;
    }

    if (officialUrl.trim() && !isSafeExternalUrl(officialUrl.trim())) {
      setFormError('Official URL must start with https:// or http://.');
      return;
    }

    if (mapsUrl.trim() && !isSafeExternalUrl(mapsUrl.trim())) {
      setFormError('Google Maps URL must start with https:// or http://.');
      return;
    }

    const parsedRating = rating.trim() ? Number(rating.trim()) : null;
    if (parsedRating !== null && (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5)) {
      setFormError('Rating must be between 1.0 and 5.0.');
      return;
    }

    const cleanMetadata: Record<string, string> = {};
    for (const [k, v] of Object.entries(metadataFields)) {
      if (typeof v === 'string' && v.trim()) {
        cleanMetadata[k] = v.trim();
      }
    }

    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await onSave(
        {
          name: name.trim(),
          category,
          subcategory: subcategory.trim() || activeCategoryMeta.label,
          destination: destination.trim(),
          region: region.trim() || null,
          country: country.trim(),
          summary: summary.trim(),
          localTip: localTip.trim() || null,
          priceBand: priceBand.trim() || null,
          rating: parsedRating,
          tags,
          metadata: cleanMetadata,
          officialUrl: officialUrl.trim() || null,
          mapsUrl: mapsUrl.trim() || null,
          verificationStatus,
          verifiedBy:
            verificationStatus === 'source_checked' || verificationStatus === 'editor_reviewed'
              ? verifiedBy.trim() || defaultReviewer
              : null,
        },
        entry?.id
      );
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save entry.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="knowledge-editor-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="knowledge-editor-title"
              className="text-base font-bold text-[var(--whisk-navy)]"
            >
              {entry ? 'Edit Travel Knowledge Entry' : 'Add Travel Knowledge Entry'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Stored in Cloud SQL PostgreSQL and quietly recalled during itinerary planning.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Close editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Place, Carrier, or Tip Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paramount House Hotel or Qantas Airways (SYD Hub)"
                required
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TravelKnowledgeCategory)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              >
                {(Object.keys(CATEGORY_META) as TravelKnowledgeCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Subcategory
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. Boutique Hotel, Direct Flight, Coastal Walk"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Destination City / Area *
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Sydney, Tokyo, Queenstown"
                required
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Australia, Japan, New Zealand"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Region / Neighborhood
              </label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g. New South Wales, Surry Hills"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Price Band
                </label>
                <select
                  value={priceBand}
                  onChange={(e) => setPriceBand(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                >
                  {PRICE_BAND_OPTIONS.map((opt) => (
                    <option key={opt || 'none'} value={opt}>
                      {opt || 'Not set'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Rating (1–5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  placeholder="4.8"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Summary *
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise factual summary Whisk should recall when building itineraries..."
              required
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Local Insider Tip
            </label>
            <input
              type="text"
              value={localTip}
              onChange={(e) => setLocalTip(e.target.value)}
              placeholder="e.g. Arrive before 8:30 AM on weekends or sit on the right side going up."
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          {/* Category-Specific Structured Metadata */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="text-xs font-semibold text-slate-700">
              {activeCategoryMeta.label} Details
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeCategoryMeta.metadataFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={metadataFields[field.key] || ''}
                    onChange={(e) =>
                      setMetadataFields((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    placeholder={field.placeholder}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Official Source URL
              </label>
              <input
                type="url"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="https://..."
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Google Maps URL
              </label>
              <input
                type="url"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="boutique, walkable, sunset, direct-flight"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Verification Status
              </label>
              <select
                value={verificationStatus}
                onChange={(e) =>
                  setVerificationStatus(e.target.value as TravelKnowledgeVerificationStatus)
                }
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              >
                <option value="suggested">Suggested (Unverified)</option>
                <option value="source_checked">Source-checked (Official source verified)</option>
                <option value="editor_reviewed">Editor-reviewed (Vetted by editor)</option>
                <option value="recheck_needed">Recheck needed (Excluded from recall)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reviewer Name
              </label>
              <input
                type="text"
                value={verifiedBy}
                onChange={(e) => setVerifiedBy(e.target.value)}
                disabled={
                  verificationStatus !== 'source_checked' &&
                  verificationStatus !== 'editor_reviewed'
                }
                placeholder="Editor name"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-[var(--whisk-navy)] disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 px-4 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{entry ? 'Save Changes' : 'Create Entry'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AdminTravelKnowledge: React.FC<{ reviewerName?: string | null }> = ({
  reviewerName,
}) => {
  const [stats, setStats] = React.useState<KnowledgeStatsPayload | null>(null);
  const [entries, setEntries] = React.useState<TravelKnowledgeRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [seeding, setSeeding] = React.useState(false);
  const [savingEntry, setSavingEntry] = React.useState(false);
  const [rowBusyId, setRowBusyId] = React.useState<number | null>(null);
  const [verifyingLiveId, setVerifyingLiveId] = React.useState<number | null>(null);

  // Hybrid Search (PostgreSQL + Google Search Grounding) state
  const [hybridDestination, setHybridDestination] = React.useState('');
  const [hybridQuery, setHybridQuery] = React.useState('');
  const [hybridCategory, setHybridCategory] = React.useState<'all' | TravelKnowledgeCategory>('all');
  const [hybridAutoSave, setHybridAutoSave] = React.useState(true);
  const [hybridRunning, setHybridRunning] = React.useState(false);
  const [hybridResult, setHybridResult] = React.useState<HybridSearchPayload | null>(null);

  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<'all' | TravelKnowledgeCategory>(
    'all'
  );
  const [verificationFilter, setVerificationFilter] = React.useState<
    'all' | TravelKnowledgeVerificationStatus
  >('all');
  const [sourceFilter, setSourceFilter] = React.useState<'all' | TravelKnowledgeSourceType>('all');
  const [sortBy, setSortBy] = React.useState<'last_seen' | 'recalls' | 'discoveries' | 'rating' | 'name'>(
    'last_seen'
  );
  const [includeArchived, setIncludeArchived] = React.useState(false);
  const [offset, setOffset] = React.useState(0);
  const pageSize = 25;

  const [editorState, setEditorState] = React.useState<{
    open: boolean;
    entry: TravelKnowledgeRow | null;
  }>({ open: false, entry: null });
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setOffset(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadStats = React.useCallback(async () => {
    const headers = await getAdminAuthHeaders();
    const res = await fetch('/api/admin/knowledge/stats', { headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Failed to load knowledge metrics.');
    setStats(data);
  }, []);

  const loadEntries = React.useCallback(async () => {
    const headers = await getAdminAuthHeaders();
    const qs = new URLSearchParams({
      search: debouncedSearch,
      category: categoryFilter,
      verificationStatus: verificationFilter,
      sourceType: sourceFilter,
      sortBy,
      includeArchived: String(includeArchived),
      limit: String(pageSize),
      offset: String(offset),
    });
    const res = await fetch(`/api/admin/knowledge?${qs.toString()}`, { headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Failed to load knowledge entries.');
    setEntries(Array.isArray(data.entries) ? data.entries : []);
    setTotal(typeof data.total === 'number' ? data.total : 0);
  }, [
    debouncedSearch,
    categoryFilter,
    verificationFilter,
    sourceFilter,
    sortBy,
    includeArchived,
    offset,
  ]);

  const refreshAll = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([loadStats(), loadEntries()]);
    } catch (err: any) {
      setError(err?.message || 'Unable to load travel knowledge database.');
    } finally {
      setLoading(false);
    }
  }, [loadStats, loadEntries]);

  React.useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/admin/knowledge/seed', {
        method: 'POST',
        headers,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to sync starter catalog.');
      const r = data.result || {};
      setNotice(
        `Starter catalog synced: ${r.starterCreated || 0} new starter entries, ${r.starterUpdated || 0} refreshed, ${r.legacyCreated || 0} legacy spots migrated.`
      );
      await Promise.all([loadStats(), loadEntries()]);
    } catch (err: any) {
      setError(err?.message || 'Starter catalog sync failed.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveEntry = async (payload: Record<string, unknown>, id?: number) => {
    setSavingEntry(true);
    setError(null);
    setNotice(null);
    try {
      const headers = await getAdminAuthHeaders();
      const url = id ? `/api/admin/knowledge/${id}` : '/api/admin/knowledge';
      const method = id ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save entry.');
      setEditorState({ open: false, entry: null });
      setNotice(id ? 'Knowledge entry updated.' : 'New knowledge entry added to PostgreSQL.');
      await Promise.all([loadStats(), loadEntries()]);
    } finally {
      setSavingEntry(false);
    }
  };

  const handleQuickVerify = async (
    entry: TravelKnowledgeRow,
    nextStatus: TravelKnowledgeVerificationStatus
  ) => {
    setRowBusyId(entry.id);
    setError(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/admin/knowledge/${entry.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          verificationStatus: nextStatus,
          verifiedBy: reviewerName || 'Whisk Editor',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to update verification status.');
      setNotice(`Marked "${entry.name}" as ${VERIFICATION_META[nextStatus].label}.`);
      await Promise.all([loadStats(), loadEntries()]);
    } catch (err: any) {
      setError(err?.message || 'Status update failed.');
    } finally {
      setRowBusyId(null);
    }
  };

  const handleToggleArchive = async (entry: TravelKnowledgeRow) => {
    setRowBusyId(entry.id);
    setError(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/admin/knowledge/${entry.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ isActive: !entry.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to update archive state.');
      setNotice(
        entry.isActive
          ? `Archived "${entry.name}" (excluded from itinerary recall).`
          : `Restored "${entry.name}" to active itinerary recall.`
      );
      await Promise.all([loadStats(), loadEntries()]);
    } catch (err: any) {
      setError(err?.message || 'Failed to update entry state.');
    } finally {
      setRowBusyId(null);
    }
  };

  const handleDeleteEntry = async (entry: TravelKnowledgeRow) => {
    setRowBusyId(entry.id);
    setError(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/admin/knowledge/${entry.id}`, {
        method: 'DELETE',
        headers,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to delete entry.');
      setNotice(`Deleted "${entry.name}" from PostgreSQL.`);
      await Promise.all([loadStats(), loadEntries()]);
    } catch (err: any) {
      setError(err?.message || 'Delete failed.');
    } finally {
      setRowBusyId(null);
    }
  };

  const handleRunHybridSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hybridDestination.trim() && !hybridQuery.trim()) {
      setError('Enter a destination or travel experience query to run hybrid search.');
      return;
    }
    setHybridRunning(true);
    setError(null);
    setNotice(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/admin/knowledge/hybrid-search', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          destination: hybridDestination.trim(),
          query: hybridQuery.trim(),
          category: hybridCategory,
          autoSaveNew: hybridAutoSave,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Hybrid search failed.');
      setHybridResult(data as HybridSearchPayload);
      if (data?.counts?.autoSavedToDb > 0 || data?.counts?.hybridVerified > 0) {
        setNotice(
          `Hybrid search finished: ${data.counts.hybridVerified || 0} catalog records live-verified and ${data.counts.autoSavedToDb || 0} new experiences synced to PostgreSQL.`
        );
        await Promise.all([loadStats(), loadEntries()]);
      }
    } catch (err: any) {
      setError(err?.message || 'Hybrid search failed.');
    } finally {
      setHybridRunning(false);
    }
  };

  const handleVerifyEntryLive = async (entry: TravelKnowledgeRow) => {
    setVerifyingLiveId(entry.id);
    setRowBusyId(entry.id);
    setError(null);
    setNotice(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/admin/knowledge/${entry.id}/verify-live`, {
        method: 'POST',
        headers,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Live verification failed.');
      const lv = data?.liveVerification;
      const statusLabel =
        LIVE_STATUS_META[lv?.status as keyof typeof LIVE_STATUS_META]?.label || 'Checked live';
      setNotice(
        `Live check for "${entry.name}": ${statusLabel}${lv?.note ? `: ${lv.note}` : ''}`
      );
      await Promise.all([loadStats(), loadEntries()]);
    } catch (err: any) {
      setError(err?.message || 'Real-time Google Search verification failed.');
    } finally {
      setVerifyingLiveId(null);
      setRowBusyId(null);
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategoryFilter('all');
    setVerificationFilter('all');
    setSourceFilter('all');
    setIncludeArchived(false);
    setSortBy('last_seen');
    setOffset(0);
  };

  const showingStart = total === 0 ? 0 : offset + 1;
  const showingEnd = Math.min(offset + pageSize, total);

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-center justify-between gap-3 text-xs font-medium text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="p-1 hover:bg-rose-100 rounded-md cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center justify-between gap-3 text-xs font-medium text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="p-1 hover:bg-emerald-100 rounded-md cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Catalog Entries</span>
            <Database className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2 text-[var(--whisk-navy)]">
            {stats?.activeEntries ?? 'n/a'}
          </div>
          <div className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {stats ? `${stats.bySource.seeded} starter · ${stats.bySource.auto_learned} auto-learned` : 'Loading...'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Destinations Covered</span>
            <MapPin className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2 text-[var(--whisk-navy)]">
            {stats?.destinationsCount ?? 'n/a'}
          </div>
          <div className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {stats ? `Across 5 travel categories` : 'Loading...'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Verified Records</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2 text-[var(--whisk-navy)]">
            {stats?.verifiedCount ?? 'n/a'}
          </div>
          <div className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {stats
              ? `${stats.byVerification.editor_reviewed} editor · ${stats.byVerification.source_checked} source`
              : 'Loading...'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Itinerary Recalls</span>
            <RefreshCw className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2 text-[var(--whisk-navy)]">
            {stats?.totalRecalls ?? 'n/a'}
          </div>
          <div className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {stats ? `${stats.totalDiscoveries} cumulative discoveries` : 'Loading...'}
          </div>
        </div>
      </div>

      {/* Hybrid Search & Real-Time Experience Verification */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[var(--whisk-navy)] flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-600" />
              <span>Hybrid Search & Real-Time Verification</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Queries internal PostgreSQL records and Google Search Grounding together to verify operating status and discover live experiences outside the catalog.
            </p>
          </div>
          {hybridResult && (
            <button
              type="button"
              onClick={() => setHybridResult(null)}
              className="text-xs font-semibold text-slate-500 hover:text-[var(--whisk-navy)] cursor-pointer self-start sm:self-center whitespace-nowrap"
            >
              Clear Results
            </button>
          )}
        </div>

        <form
          onSubmit={handleRunHybridSearch}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center"
        >
          <div className="lg:col-span-3">
            <input
              type="text"
              value={hybridDestination}
              onChange={(e) => setHybridDestination(e.target.value)}
              placeholder="Destination (e.g. Sydney, Kyoto)"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>
          <div className="lg:col-span-4">
            <input
              type="text"
              value={hybridQuery}
              onChange={(e) => setHybridQuery(e.target.value)}
              placeholder="Experience, airline, hotel, park, or local dining..."
              className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>
          <div className="lg:col-span-2">
            <select
              aria-label="Hybrid search category"
              value={hybridCategory}
              onChange={(e) => setHybridCategory(e.target.value as 'all' | TravelKnowledgeCategory)}
              className="w-full h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="all">All categories</option>
              {(Object.keys(CATEGORY_META) as TravelKnowledgeCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-3">
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer whitespace-nowrap select-none">
              <input
                type="checkbox"
                checked={hybridAutoSave}
                onChange={(e) => setHybridAutoSave(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Auto-save new</span>
            </label>
            <button
              type="submit"
              disabled={hybridRunning}
              className="h-9 px-3.5 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {hybridRunning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5" />
              )}
              <span>{hybridRunning ? 'Verifying...' : 'Run Hybrid Search'}</span>
            </button>
          </div>
        </form>

        {hybridResult && (
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
              <div>
                <span className="font-semibold text-[var(--whisk-navy)]">
                  {hybridResult.results.length} combined results
                </span>
                {' · '}
                {hybridResult.counts.internalMatches} PostgreSQL matches
                {' · '}
                {hybridResult.counts.hybridVerified} hybrid-verified
                {' · '}
                {hybridResult.counts.externalDiscoveries} live web discoveries
                {' · '}
                {hybridResult.counts.autoSavedToDb} synced to DB
              </div>
              <div className="text-[11px] text-slate-400">
                {hybridResult.counts.groundedSources} grounded web sources
              </div>
            </div>

            {hybridResult.externalSearchStatus === 'degraded' && hybridResult.externalSearchNote && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
                {hybridResult.externalSearchNote}
              </div>
            )}

            {hybridResult.results.length === 0 ? (
              <div className="text-xs text-slate-500 py-3">
                No matching records or external results found for that query.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {hybridResult.results.map((item) => {
                  const originMeta = ORIGIN_META[item.sourceOrigin];
                  const liveMeta = LIVE_STATUS_META[item.liveVerification.status];
                  const catMeta = CATEGORY_META[item.category] || CATEGORY_META.park_landmark;
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-3 bg-white hover:bg-slate-50/60 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-semibold text-[var(--whisk-navy)]">
                            {item.name}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-600">{catMeta.shortLabel}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500">
                            {item.destination}
                            {item.country ? `, ${item.country}` : ''}
                          </span>
                          {isSafeExternalUrl(item.officialUrl) && (
                            <a
                              href={item.officialUrl!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sky-700 hover:underline inline-flex items-center gap-1"
                            >
                              <span>Official site</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{item.summary}</p>
                        <div className="text-[11px] text-slate-500">
                          <span className={`font-semibold ${liveMeta.textClass}`}>
                            {liveMeta.label}
                          </span>
                          {': '}
                          <span>{item.liveVerification.note}</span>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0 space-y-1">
                        <div className={`text-[11px] font-semibold ${originMeta.textClass}`}>
                          {originMeta.label}
                        </div>
                        {item.liveVerification.sourceUrls.length > 0 && (
                          <div className="flex flex-wrap sm:justify-end gap-x-2 gap-y-0.5 text-[10px] text-slate-500">
                            {item.liveVerification.sourceUrls.slice(0, 2).map((src) =>
                              isSafeExternalUrl(src.uri) ? (
                                <a
                                  key={src.uri}
                                  href={src.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:text-[var(--whisk-navy)] underline decoration-slate-300 max-w-[140px] truncate"
                                >
                                  {src.title}
                                </a>
                              ) : null
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Tabs & Primary Actions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter by travel category"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'all'}
              onClick={() => {
                setCategoryFilter('all');
                setOffset(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-white text-[var(--whisk-navy)] shadow-xs'
                  : 'text-slate-600 hover:text-[var(--whisk-navy)]'
              }`}
            >
              All <span className="text-slate-400 tabular-nums ml-1">{stats?.activeEntries ?? 0}</span>
            </button>

            {(Object.keys(CATEGORY_META) as TravelKnowledgeCategory[]).map((cat) => {
              const active = categoryFilter === cat;
              const count = stats?.byCategory?.[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategoryFilter(cat);
                    setOffset(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[var(--whisk-navy)] shadow-xs'
                      : 'text-slate-600 hover:text-[var(--whisk-navy)]'
                  }`}
                >
                  {CATEGORY_META[cat].shortLabel}{' '}
                  <span className="text-slate-400 tabular-nums ml-1">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSeedCatalog}
              disabled={seeding}
              className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              <span>Sync Starter Catalog</span>
            </button>

            <button
              type="button"
              onClick={() => setEditorState({ open: true, entry: null })}
              className="h-9 px-3.5 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Entry</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search place, city, airline, country..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 text-xs text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by verification status"
              value={verificationFilter}
              onChange={(e) => {
                setVerificationFilter(e.target.value as 'all' | TravelKnowledgeVerificationStatus);
                setOffset(0);
              }}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="all">All verification statuses</option>
              <option value="editor_reviewed">Editor-reviewed</option>
              <option value="source_checked">Source-checked</option>
              <option value="suggested">Suggested</option>
              <option value="recheck_needed">Recheck needed</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value as 'all' | TravelKnowledgeSourceType);
                setOffset(0);
              }}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="all">All sources</option>
              <option value="seeded">Starter catalog</option>
              <option value="auto_learned">Auto-learned</option>
              <option value="admin">Admin curated</option>
              <option value="migrated">Migrated</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Sort entries"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as typeof sortBy);
                setOffset(0);
              }}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="last_seen">Recently updated</option>
              <option value="recalls">Most recalled</option>
              <option value="discoveries">Most discovered</option>
              <option value="rating">Highest rated</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>

          <div className="lg:col-span-1 flex items-center justify-end">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer whitespace-nowrap select-none">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(e) => {
                  setIncludeArchived(e.target.checked);
                  setOffset(0);
                }}
                className="rounded border-slate-300"
              />
              <span>Archived</span>
            </label>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="divide-y divide-slate-100">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="px-5 py-4 flex items-center justify-between gap-4 animate-pulse">
                <div className="space-y-2 flex-1">
                  <div className="h-3.5 w-52 bg-slate-200 rounded" />
                  <div className="h-3 w-80 bg-slate-100 rounded" />
                </div>
                <div className="h-3 w-24 bg-slate-100 rounded" />
                <div className="h-3 w-20 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-3">
            <div className="text-sm font-semibold text-[var(--whisk-navy)]">
              No travel knowledge entries match these filters
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Clear your search filters, add a curated entry manually, or sync the starter catalog to populate flagship destinations.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={resetFilters}
                className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => setEditorState({ open: true, entry: null })}
                className="h-9 px-3.5 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Add First Entry
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-5">Place / Route</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4 text-right">Recalls / Seen</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {entries.map((entry) => {
                    const busy = rowBusyId === entry.id;
                    const vMeta = VERIFICATION_META[entry.verificationStatus] || VERIFICATION_META.suggested;
                    const catMeta = CATEGORY_META[entry.category] || CATEGORY_META.park_landmark;
                    return (
                      <tr
                        key={entry.id}
                        className={`hover:bg-slate-50/70 align-top ${
                          !entry.isActive ? 'opacity-60 bg-slate-50/40' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5 max-w-[360px]">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[var(--whisk-navy)] truncate">
                              {entry.name}
                            </span>
                            {isSafeExternalUrl(entry.officialUrl) && (
                              <a
                                href={entry.officialUrl!}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open official website for ${entry.name}`}
                                className="text-slate-400 hover:text-[var(--whisk-navy)] shrink-0"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {entry.destination}
                            {entry.country ? ` · ${entry.country}` : ''}
                            {entry.priceBand ? ` · ${entry.priceBand}` : ''}
                            {typeof entry.rating === 'number' ? ` · ${entry.rating.toFixed(1)}★` : ''}
                            {!entry.isActive ? ' · Archived' : ''}
                          </div>
                          <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                            {entry.summary}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-medium text-slate-800">{catMeta.shortLabel}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 max-w-[150px] truncate">
                            {entry.subcategory}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Verification status for ${entry.name}`}
                            disabled={busy}
                            value={entry.verificationStatus}
                            onChange={(e) =>
                              handleQuickVerify(
                                entry,
                                e.target.value as TravelKnowledgeVerificationStatus
                              )
                            }
                            className={`h-7 px-2 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${vMeta.textClass}`}
                          >
                            <option value="suggested">Suggested</option>
                            <option value="source_checked">Source-checked</option>
                            <option value="editor_reviewed">Editor-reviewed</option>
                            <option value="recheck_needed">Recheck needed</option>
                          </select>
                          {entry.verifiedBy && (
                            <div className="text-[10px] text-slate-400 mt-1 truncate max-w-[140px]">
                              By {entry.verifiedBy}
                            </div>
                          )}
                          {typeof entry.metadata?.lastLiveCheckAt === 'string' && (
                            <div className="text-[10px] text-sky-700 mt-0.5 tabular-nums">
                              Live checked {formatShortDate(entry.metadata.lastLiveCheckAt)}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                          <div>{SOURCE_LABELS[entry.sourceType] || entry.sourceType}</div>
                          <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                            {formatShortDate(entry.lastSeenAt)}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums">
                          <div className="font-semibold text-[var(--whisk-navy)]">
                            {entry.recallCount}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {entry.discoveryCount} seen
                          </div>
                        </td>

                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleVerifyEntryLive(entry)}
                              title="Verify live with Google Search Grounding"
                              className="p-1.5 rounded-lg text-sky-600 hover:text-sky-800 hover:bg-sky-50 cursor-pointer disabled:opacity-50"
                            >
                              {verifyingLiveId === entry.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Globe className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setEditorState({ open: true, entry })}
                              title="Edit entry"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[var(--whisk-navy)] hover:bg-slate-100 cursor-pointer disabled:opacity-50"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleArchive(entry)}
                              title={entry.isActive ? 'Archive entry' : 'Restore entry'}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer disabled:opacity-50"
                            >
                              {entry.isActive ? (
                                <Archive className="w-3.5 h-3.5" />
                              ) : (
                                <RotateCcw className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteEntry(entry)}
                              title="Delete permanently"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between gap-4 text-xs text-slate-600">
              <div className="tabular-nums">
                Showing {showingStart}–{showingEnd} of {total} entries
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={offset === 0}
                  onClick={() => setOffset(Math.max(0, offset - pageSize))}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={offset + pageSize >= total}
                  onClick={() => setOffset(offset + pageSize)}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recent Recall Log */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--whisk-navy)]">
              Recent Itinerary Recalls
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Destinations where Whisk quietly pulled structured records from PostgreSQL during trip generation.
            </p>
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            {stats?.recentRecallEvents?.length || 0} recent
          </span>
        </div>

        {!stats?.recentRecallEvents?.length ? (
          <div className="text-xs text-slate-500 py-3">
            No itinerary recall events logged yet. Generate any trip to see live recall telemetry here.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {stats.recentRecallEvents.map((ev) => (
              <div
                key={ev.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-[var(--whisk-navy)]">{ev.destination}</span>
                  {ev.nicheFocus && (
                    <span className="text-slate-500"> · {ev.nicheFocus}</span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-slate-500 tabular-nums">
                  <span>{ev.matchedCount} matched</span>
                  <span>·</span>
                  <span>
                    {(ev.categoriesMatched || [])
                      .map((c) => CATEGORY_META[c as TravelKnowledgeCategory]?.shortLabel || c)
                      .join(', ')}
                  </span>
                  <span>·</span>
                  <span>{formatShortDate(ev.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editorState.open && (
        <EntryEditorModal
          entry={editorState.entry}
          defaultReviewer={reviewerName || 'Whisk Editor'}
          saving={savingEntry}
          onClose={() => setEditorState({ open: false, entry: null })}
          onSave={handleSaveEntry}
        />
      )}
    </div>
  );
};
