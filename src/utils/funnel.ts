export type FunnelEventName =
  | 'homepage_visit'
  | 'trip_start'
  | 'signup'
  | 'checkout_started';

const SESSION_SENT_KEY = 'whisk_funnel_sent_v1';

function wasSentThisSession(key: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(SESSION_SENT_KEY);
    if (!raw) return false;
    const set = JSON.parse(raw) as string[];
    return Array.isArray(set) && set.includes(key);
  } catch {
    return false;
  }
}

function markSentThisSession(key: string): void {
  try {
    const raw = window.sessionStorage.getItem(SESSION_SENT_KEY);
    const prev = raw ? (JSON.parse(raw) as string[]) : [];
    const next = Array.isArray(prev) ? prev : [];
    if (!next.includes(key)) {
      next.push(key);
      window.sessionStorage.setItem(SESSION_SENT_KEY, JSON.stringify(next.slice(-30)));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * First-party anonymous funnel event recorder.
 * Never sends emails, names, destinations, or user IDs.
 */
export function recordFunnelEvent(
  event: FunnelEventName,
  options?: { oncePerSessionKey?: string }
): void {
  if (typeof window === 'undefined') return;
  if (options?.oncePerSessionKey) {
    if (wasSentThisSession(options.oncePerSessionKey)) return;
    markSentThisSession(options.oncePerSessionKey);
  }
  try {
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event }),
      keepalive: true,
    }).catch(() => {
      // Non-fatal analytics ping
    });
  } catch {
    // Ignore network errors
  }
}
