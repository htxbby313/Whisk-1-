import { VerificationStatus } from '../../types';

export interface VerificationDisplay {
  status: VerificationStatus;
  label: string;
  copy: string;
  badgeClasses: string;
}

export function getVerificationDisplay(options?: {
  status?: VerificationStatus;
  verifiedAt?: string;
  reviewedBy?: string;
}): VerificationDisplay {
  const status: VerificationStatus = options?.status || 'suggested';
  const verifiedAt = options?.verifiedAt?.trim();
  const reviewedBy = options?.reviewedBy?.trim();

  if (status === 'source_checked' && verifiedAt) {
    return {
      status: 'source_checked',
      label: 'Source-checked',
      copy: `Hours and location checked against official sources on ${verifiedAt}. Availability can change.`,
      badgeClasses: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  }

  if (status === 'editor_reviewed' && reviewedBy && verifiedAt) {
    return {
      status: 'editor_reviewed',
      label: 'Editor-reviewed',
      copy: `Route reviewed by ${reviewedBy} on ${verifiedAt}. This does not mean every venue was visited.`,
      badgeClasses: 'bg-sky-50 text-sky-800 border-sky-200',
    };
  }

  if (status === 'recheck_needed') {
    return {
      status: 'recheck_needed',
      label: 'Recheck needed',
      copy: 'Details need rechecking. Confirm directly before booking.',
      badgeClasses: 'bg-amber-50 text-amber-900 border-amber-200',
    };
  }

  return {
    status: 'suggested',
    label: 'Suggested',
    copy: 'AI-suggested · Confirm details before visiting',
    badgeClasses: 'bg-slate-100 text-slate-700 border-slate-200',
  };
}

/**
 * Ensures guide summary/meta descriptions never end mid-word (e.g. a hard slice ending in "wit").
 * Card views should visually clamp via CSS `line-clamp-*` rather than storing chopped text.
 */
export function cleanGuideSummaryText(
  rawText: string | undefined,
  fallbackDestination: string,
  geoSummary?: string
): string {
  const fallback = `Explore ${fallbackDestination} neighborhoods, dining suggestions, and practical local travel notes on Whisk.`;
  const trimmed = (rawText || '').replace(/\s+/g, ' ').trim();
  if (!trimmed) {
    return fallback;
  }

  // Detect mid-word truncation from older hard-sliced summaries (e.g., "... wit" or missing terminal punctuation near 150-160 chars)
  const looksMidWordTruncated =
    /\bwit$/i.test(trimmed) ||
    (trimmed.length >= 145 && trimmed.length <= 162 && !/[.!?…]$/.test(trimmed));

  if (looksMidWordTruncated) {
    const cleanGeo = (geoSummary || '').replace(/\s+/g, ' ').trim();
    if (cleanGeo) {
      const firstSentence = cleanGeo.match(/^[^.!?]+[.!?]/);
      if (firstSentence && firstSentence[0].length >= 45) {
        return firstSentence[0].trim();
      }
    }
    // Trim back to the last complete word before the truncated fragment and finish cleanly
    const withoutTail = trimmed.replace(/\s+\S*$/, '').replace(/[,;:\-–—]+$/, '').trim();
    if (withoutTail.length >= 40) {
      return `${withoutTail}.`;
    }
    return fallback;
  }

  return trimmed;
}

/**
 * Safely trims a sentence or paragraph to a maximum length at a word boundary without cutting mid-word.
 */
export function trimAtWordBoundary(input: string, maxLength: number): string {
  const cleaned = input.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = (lastSpace > Math.floor(maxLength * 0.5) ? sliced.slice(0, lastSpace) : sliced)
    .replace(/[,;:\-–—]+$/, '')
    .trim();
  return /[.!?…]$/.test(base) ? base : `${base}.`;
}
