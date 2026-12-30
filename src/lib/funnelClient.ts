export type FunnelEventName =
  | 'homepage_visit'
  | 'preview_view'
  | 'save_plan_email'
  | 'group_chat_share'
  | 'trip_start'
  | 'signup'
  | 'checkout_started'
  | 'purchase';

const SESSION_KEY = 'whisk.funnel.sid';

function createFunnelSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `s_${crypto.randomUUID().replace(/-/g, '')}`.slice(0, 32);
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return `s_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`.slice(0, 32);
  }
  return `s_${Date.now().toString(36)}anon`.slice(0, 32);
}

function getFunnelSessionId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const created = createFunnelSessionId();
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return 'anon';
  }
}

export function trackFunnelEvent(event: FunnelEventName): void {
  if (typeof window === 'undefined') return;
  const payload = JSON.stringify({
    event,
    sessionId: getFunnelSessionId(),
    path: window.location.pathname.slice(0, 120),
  });
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/funnel/event', blob);
      return;
    }
  } catch {
    // Fall through to fetch.
  }
  void fetch('/api/funnel/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {
    // Funnel counts are best-effort and must never block planning or checkout.
  });
}
