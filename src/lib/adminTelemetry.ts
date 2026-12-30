import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from './firebase-admin.ts';

export type FunnelEventType =
  | 'homepage_visit'
  | 'trip_start'
  | 'signup'
  | 'checkout_started'
  | 'purchase';

export interface FunnelTotals {
  homepage_visit: number;
  trip_start: number;
  signup: number;
  checkout_started: number;
  purchase: number;
}

export interface BillingMetrics {
  completedSingleUnlocks: number;
  completedSubscriptions: number;
  cancellations: number;
  failedPayments: number;
  totalRevenueCents: number;
  lastEventAt: string | null;
}

export interface TelemetryAlert {
  id: string;
  kind: 'failed_payment' | 'email_failure';
  title: string;
  detail: string;
  createdAt: string;
}

const VALID_PUBLIC_FUNNEL_EVENTS = new Set<FunnelEventType>([
  'homepage_visit',
  'trip_start',
  'signup',
  'checkout_started',
]);

export function isValidPublicFunnelEvent(value: unknown): value is FunnelEventType {
  return typeof value === 'string' && VALID_PUBLIC_FUNNEL_EVENTS.has(value as FunnelEventType);
}

// In-memory fallback when Admin Firestore is unavailable in local dev/test
const memoryFunnel: FunnelTotals = {
  homepage_visit: 0,
  trip_start: 0,
  signup: 0,
  checkout_started: 0,
  purchase: 0,
};

const memoryBilling: BillingMetrics = {
  completedSingleUnlocks: 0,
  completedSubscriptions: 0,
  cancellations: 0,
  failedPayments: 0,
  totalRevenueCents: 0,
  lastEventAt: null,
};

const memoryAlerts: TelemetryAlert[] = [];
const memoryProcessedStripeEvents = new Set<string>();

function sanitizeAlertText(raw: string, maxLen = 140): string {
  // Never store raw email addresses in aggregate admin telemetry alerts
  return raw
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[recipient]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export async function recordFunnelEventServer(event: FunnelEventType): Promise<void> {
  memoryFunnel[event] = (memoryFunnel[event] || 0) + 1;
  try {
    const ref = adminDb.collection('admin_telemetry').doc('funnel');
    await ref.set(
      {
        [event]: FieldValue.increment(1),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch {
    // Fallback remains in memoryFunnel
  }
}

export async function claimStripeEventId(eventId: string): Promise<boolean> {
  const safeId = eventId.trim().slice(0, 128);
  if (!safeId) return true;
  if (memoryProcessedStripeEvents.has(safeId)) return false;
  try {
    const ref = adminDb.collection('admin_stripe_events').doc(safeId);
    const snap = await ref.get();
    if (snap.exists) {
      memoryProcessedStripeEvents.add(safeId);
      return false;
    }
    await ref.set({ processedAt: new Date().toISOString() });
  } catch {
    // Continue using memory deduplication if Firestore is unavailable
  }
  memoryProcessedStripeEvents.add(safeId);
  return true;
}

export async function recordStripeCompletedSale(options: {
  eventId: string;
  planKey: 'Single' | 'Monthly' | 'Annual' | string | null;
  amountCents: number;
}): Promise<void> {
  const isNew = await claimStripeEventId(options.eventId);
  if (!isNew) return;

  const isSingle = options.planKey === 'Single';
  const safeAmount = Number.isFinite(options.amountCents) && options.amountCents > 0
    ? Math.round(options.amountCents)
    : 0;
  const nowIso = new Date().toISOString();

  if (isSingle) {
    memoryBilling.completedSingleUnlocks += 1;
  } else {
    memoryBilling.completedSubscriptions += 1;
  }
  memoryBilling.totalRevenueCents += safeAmount;
  memoryBilling.lastEventAt = nowIso;

  await recordFunnelEventServer('purchase');

  try {
    const ref = adminDb.collection('admin_telemetry').doc('billing');
    await ref.set(
      {
        completedSingleUnlocks: FieldValue.increment(isSingle ? 1 : 0),
        completedSubscriptions: FieldValue.increment(isSingle ? 0 : 1),
        totalRevenueCents: FieldValue.increment(safeAmount),
        lastEventAt: nowIso,
      },
      { merge: true }
    );
  } catch {
    // In-memory fallback already updated
  }
}

export async function recordStripeCancellation(eventId: string): Promise<void> {
  const isNew = await claimStripeEventId(eventId);
  if (!isNew) return;

  const nowIso = new Date().toISOString();
  memoryBilling.cancellations += 1;
  memoryBilling.lastEventAt = nowIso;

  try {
    await adminDb
      .collection('admin_telemetry')
      .doc('billing')
      .set(
        {
          cancellations: FieldValue.increment(1),
          lastEventAt: nowIso,
        },
        { merge: true }
      );
  } catch {
    // Fallback already updated
  }
}

export async function recordTelemetryAlert(options: {
  kind: 'failed_payment' | 'email_failure';
  title: string;
  detail: string;
  dedupeKey?: string;
}): Promise<void> {
  if (options.dedupeKey) {
    const isNew = await claimStripeEventId(options.dedupeKey);
    if (!isNew) return;
  }

  const nowIso = new Date().toISOString();
  const alert: TelemetryAlert = {
    id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    kind: options.kind,
    title: sanitizeAlertText(options.title, 80),
    detail: sanitizeAlertText(options.detail, 160),
    createdAt: nowIso,
  };

  if (options.kind === 'failed_payment') {
    memoryBilling.failedPayments += 1;
    memoryBilling.lastEventAt = nowIso;
  }

  memoryAlerts.unshift(alert);
  if (memoryAlerts.length > 40) {
    memoryAlerts.length = 40;
  }

  try {
    await adminDb.collection('admin_telemetry_alerts').doc(alert.id).set(alert);
    if (options.kind === 'failed_payment') {
      await adminDb
        .collection('admin_telemetry')
        .doc('billing')
        .set(
          {
            failedPayments: FieldValue.increment(1),
            lastEventAt: nowIso,
          },
          { merge: true }
        );
    }
  } catch {
    // Fallback already updated
  }
}

export async function getAdminTelemetryOverview(): Promise<{
  funnel: FunnelTotals;
  billing: BillingMetrics;
  alerts: TelemetryAlert[];
}> {
  let funnel: FunnelTotals = { ...memoryFunnel };
  let billing: BillingMetrics = { ...memoryBilling };
  let alerts: TelemetryAlert[] = [...memoryAlerts].slice(0, 20);

  try {
    const [funnelSnap, billingSnap, alertsSnap] = await Promise.all([
      adminDb.collection('admin_telemetry').doc('funnel').get(),
      adminDb.collection('admin_telemetry').doc('billing').get(),
      adminDb.collection('admin_telemetry_alerts').orderBy('createdAt', 'desc').limit(20).get(),
    ]);

    if (funnelSnap.exists) {
      const d = funnelSnap.data() || {};
      funnel = {
        homepage_visit: Number(d.homepage_visit) || 0,
        trip_start: Number(d.trip_start) || 0,
        signup: Number(d.signup) || 0,
        checkout_started: Number(d.checkout_started) || 0,
        purchase: Number(d.purchase) || 0,
      };
    }

    if (billingSnap.exists) {
      const d = billingSnap.data() || {};
      billing = {
        completedSingleUnlocks: Number(d.completedSingleUnlocks) || 0,
        completedSubscriptions: Number(d.completedSubscriptions) || 0,
        cancellations: Number(d.cancellations) || 0,
        failedPayments: Number(d.failedPayments) || 0,
        totalRevenueCents: Number(d.totalRevenueCents) || 0,
        lastEventAt: typeof d.lastEventAt === 'string' ? d.lastEventAt : null,
      };
    }

    if (!alertsSnap.empty) {
      alerts = alertsSnap.docs.map((doc) => doc.data() as TelemetryAlert);
    }
  } catch {
    // Keep memory snapshot if Firestore query fails
  }

  return { funnel, billing, alerts };
}
