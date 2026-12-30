const LOOPS_API_BASE = 'https://app.loops.so/api/v1';
const SYNTHETIC_EMAIL_SUFFIXES = ['@users.whisk.app', '@whisk.local', '@users.local'];

export interface LoopsResponse {
  ok: boolean;
  skippedReason?: string;
  status?: number;
  data?: unknown;
}

export function isDeliverableEmail(email: unknown): email is string {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim().toLowerCase();
  if (!trimmed.includes('@') || trimmed.length < 5) return false;
  return !SYNTHETIC_EMAIL_SUFFIXES.some((suffix) => trimmed.endsWith(suffix));
}

export function splitDisplayName(displayName?: string | null): {
  firstName?: string;
  lastName?: string;
} {
  if (typeof displayName !== 'string') return {};
  const cleaned = displayName.trim();
  if (!cleaned) return {};
  const parts = cleaned.split(/\s+/);
  return {
    firstName: parts[0],
    lastName: parts.length > 1 ? parts.slice(1).join(' ') : undefined,
  };
}

export function getConfiguredMailingLists(marketingOptIn: boolean): Record<string, boolean> | undefined {
  const listIds = [
    process.env.LOOPS_LIST_PRODUCT_UPDATES_ID,
    process.env.LOOPS_LIST_FIELD_GUIDE_ID,
  ]
    .map((id) => (typeof id === 'string' ? id.trim() : ''))
    .filter(Boolean);

  if (listIds.length === 0) return undefined;
  const lists: Record<string, boolean> = {};
  for (const id of listIds) {
    lists[id] = marketingOptIn;
  }
  return lists;
}

async function callLoopsApi(
  method: 'POST' | 'PUT',
  path: string,
  payload: Record<string, unknown>,
  idempotencyKey?: string
): Promise<LoopsResponse> {
  const apiKey = process.env.LOOPS_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, skippedReason: 'LOOPS_API_KEY_NOT_CONFIGURED' };
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey.slice(0, 100);
  }

  try {
    const response = await fetch(`${LOOPS_API_BASE}${path}`, {
      method,
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      console.warn(`Loops API ${method} ${path} failed (${response.status})`);
      return { ok: false, status: response.status, data };
    }
    return { ok: true, status: response.status, data };
  } catch (err: any) {
    console.warn(`Loops API ${method} ${path} error:`, err?.message || err);
    return { ok: false, skippedReason: 'NETWORK_ERROR' };
  }
}

export async function upsertLoopsContact(params: {
  email: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  subscribed?: boolean;
  userGroup?: string;
  source?: string;
  mailingLists?: Record<string, boolean>;
  properties?: Record<string, string | number | boolean | null>;
}): Promise<LoopsResponse> {
  if (!isDeliverableEmail(params.email)) {
    return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
  }

  const safeFirstName =
    typeof params.firstName === 'string' && params.firstName.trim()
      ? params.firstName.trim()
      : undefined;

  const payload: Record<string, unknown> = {
    email: params.email.trim().toLowerCase(),
    ...(params.userId ? { userId: params.userId } : {}),
    ...(safeFirstName ? { firstName: safeFirstName } : {}),
    ...(params.lastName ? { lastName: params.lastName } : {}),
    ...(typeof params.subscribed === 'boolean' ? { subscribed: params.subscribed } : {}),
    ...(params.userGroup ? { userGroup: params.userGroup } : {}),
    ...(params.source ? { source: params.source } : {}),
    ...(params.mailingLists ? { mailingLists: params.mailingLists } : {}),
    ...(params.properties || {}),
  };

  return callLoopsApi('PUT', '/contacts/update', payload);
}

export async function sendLoopsEvent(params: {
  email: string;
  eventName: string;
  userId?: string;
  eventProperties?: Record<string, string | number | boolean>;
  contactProperties?: Record<string, string | number | boolean | null>;
  mailingLists?: Record<string, boolean>;
  idempotencyKey?: string;
}): Promise<LoopsResponse> {
  if (!isDeliverableEmail(params.email)) {
    return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
  }

  const payload: Record<string, unknown> = {
    email: params.email.trim().toLowerCase(),
    eventName: params.eventName,
    ...(params.userId ? { userId: params.userId } : {}),
    ...(params.eventProperties ? { eventProperties: params.eventProperties } : {}),
    ...(params.mailingLists ? { mailingLists: params.mailingLists } : {}),
    ...(params.contactProperties || {}),
  };

  return callLoopsApi('POST', '/events/send', payload, params.idempotencyKey);
}

export async function sendLoopsTransactional(params: {
  email: string;
  transactionalId: string;
  dataVariables?: Record<string, string | number>;
  addToAudience?: boolean;
  idempotencyKey?: string;
}): Promise<LoopsResponse> {
  if (!isDeliverableEmail(params.email)) {
    return { ok: false, skippedReason: 'NON_DELIVERABLE_EMAIL' };
  }
  if (!params.transactionalId?.trim()) {
    return { ok: false, skippedReason: 'TRANSACTIONAL_ID_MISSING' };
  }

  const payload: Record<string, unknown> = {
    email: params.email.trim().toLowerCase(),
    transactionalId: params.transactionalId.trim(),
    ...(typeof params.addToAudience === 'boolean' ? { addToAudience: params.addToAudience } : {}),
    ...(params.dataVariables ? { dataVariables: params.dataVariables } : {}),
  };

  return callLoopsApi('POST', '/transactional', payload, params.idempotencyKey);
}
