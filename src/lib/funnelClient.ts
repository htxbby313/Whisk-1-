export type FunnelEventName =
  | 'homepage_visit'
  | 'trip_start'
  | 'signup'
  | 'checkout_started'
  | 'purchase';

const SESSION_KEY = 'whisk.funnel.sid';

function getFunnelSessionId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const created = `s_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`.slice(0, 32);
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
