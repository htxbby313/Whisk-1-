import dns from 'dns/promises';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { Resend } from 'resend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const WHISK_DOMAIN = 'whisk.travel';

export type WhiskEmailAlias = 'hello' | 'support' | 'billing' | 'privacy';

export const WHISK_EMAIL_ALIASES: Record<
  WhiskEmailAlias,
  { address: string; displayName: string; purpose: string; inboxType: 'inbox' | 'send-only' }
> = {
  hello: {
    address: 'hello@whisk.travel',
    displayName: 'Whisk',
    purpose: 'Inbox #1 · Welcome emails, general traveler replies, and @whisk.travel social inquiries',
    inboxType: 'inbox',
  },
  support: {
    address: 'support@whisk.travel',
    displayName: 'Whisk Support',
    purpose: 'Inbox #2 · Reply-To on all emails, traveler help, billing questions, and cancellations',
    inboxType: 'inbox',
  },
  privacy: {
    address: 'privacy@whisk.travel',
    displayName: 'Whisk Privacy & Legal',
    purpose: 'Inbox #3 · Legal notices, Terms/Refund/GDPR/CCPA requests linked across all policies',
    inboxType: 'inbox',
  },
  billing: {
    address: 'billing@whisk.travel',
    displayName: 'Whisk Billing',
    purpose: 'Send-Only Alias · Sends Stripe Passport receipts with Reply-To routed to support@whisk.travel',
    inboxType: 'send-only',
  },
};

export interface EmailDeliveryLogEntry {
  id: string;
  timestamp: string;
  template: 'welcome' | 'receipt' | 'test' | 'day1' | 'guide';
  from: string;
  toMasked: string;
  subject: string;
  provider: 'resend' | 'smtp';
  status: 'sent' | 'failed';
  messageId?: string;
  error?: string;
  dedupeKey?: string;
}

interface EmailLogStore {
  entries: EmailDeliveryLogEntry[];
  sentDedupeKeys: string[];
}

const DATA_DIR = path.resolve(__dirname, '../../data');
const EMAIL_LOG_FILE = path.resolve(DATA_DIR, 'whisk-email-log.json');

const SAFE_EMAIL_REGEX = /^[^\s@<>(),;:"\\\[\]]+@[^\s@<>(),;:"\\\[\]]+\.[^\s@<>(),;:"\\\[\]]{2,}$/;

export function isValidRecipientEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  if (/[\r\n]/.test(trimmed)) return false;
  if (trimmed.toLowerCase().endsWith('@users.whisk.app')) return false;
  return SAFE_EMAIL_REGEX.test(trimmed);
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${visible}***@${domain}`;
}

function loadEmailLogStore(): EmailLogStore {
  try {
    if (!fs.existsSync(EMAIL_LOG_FILE)) {
      return { entries: [], sentDedupeKeys: [] };
    }
    const raw = fs.readFileSync(EMAIL_LOG_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      entries: Array.isArray(parsed?.entries) ? parsed.entries.slice(0, 50) : [],
      sentDedupeKeys: Array.isArray(parsed?.sentDedupeKeys)
        ? parsed.sentDedupeKeys.slice(-500)
        : [],
    };
  } catch {
    return { entries: [], sentDedupeKeys: [] };
  }
}

function saveEmailLogStore(store: EmailLogStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${EMAIL_LOG_FILE}.tmp`;
    fs.writeFileSync(
      tmp,
      JSON.stringify(
        {
          entries: store.entries.slice(0, 50),
          sentDedupeKeys: store.sentDedupeKeys.slice(-500),
        },
        null,
        2
      ),
      'utf-8'
    );
    fs.renameSync(tmp, EMAIL_LOG_FILE);
  } catch (err) {
    console.warn('Non-fatal email log write warning:', (err as Error)?.message || err);
  }
}

function getSanitizedResendApiKey(): string {
  return (process.env.RESEND_API_KEY || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim();
}

export function getEmailProviderStatus() {
  const resendApiKey = getSanitizedResendApiKey();
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpPortRaw = Number(process.env.SMTP_PORT || 587);
  const smtpPort = Number.isFinite(smtpPortRaw) && smtpPortRaw > 0 ? smtpPortRaw : 587;
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const configuredFrom = (process.env.EMAIL_FROM || '').trim();
  const configuredReplyTo = (process.env.EMAIL_REPLY_TO || '').trim();

  const hasResend = Boolean(resendApiKey);
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);
  const activeProvider: 'resend' | 'smtp' | 'none' = hasResend
    ? 'resend'
    : hasSmtp
    ? 'smtp'
    : 'none';

  const defaultFrom = configuredFrom || `Whisk <${WHISK_EMAIL_ALIASES.hello.address}>`;
  const defaultReplyTo = configuredReplyTo || WHISK_EMAIL_ALIASES.support.address;

  const store = loadEmailLogStore();

  return {
    configured: activeProvider !== 'none',
    activeProvider,
    hasResendApiKey: hasResend,
    hasSmtpPass: Boolean(smtpPass),
    smtpHost: smtpHost || 'smtp.sendgrid.net',
    smtpPort,
    smtpUser: smtpUser || '',
    defaultFrom,
    defaultReplyTo,
    domain: WHISK_DOMAIN,
    aliases: Object.entries(WHISK_EMAIL_ALIASES).map(([key, val]) => ({
      key: key as WhiskEmailAlias,
      ...val,
    })),
    recentDeliveries: store.entries.slice(0, 20),
  };
}

function buildFromHeader(alias?: WhiskEmailAlias): string {
  if (alias && alias in WHISK_EMAIL_ALIASES) {
    const entry = WHISK_EMAIL_ALIASES[alias];
    return `${entry.displayName} <${entry.address}>`;
  }
  const configuredFrom = (process.env.EMAIL_FROM || '').trim();
  if (configuredFrom && !/[\r\n]/.test(configuredFrom)) {
    return configuredFrom;
  }
  return `Whisk <${WHISK_EMAIL_ALIASES.hello.address}>`;
}

function createSmtpTransporter() {
  const host = (process.env.SMTP_HOST || '').trim();
  const portRaw = Number(process.env.SMTP_PORT || 587);
  const port = Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 587;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function verifyEmailTransport(): Promise<{
  ok: boolean;
  provider: 'resend' | 'smtp' | 'none';
  message: string;
}> {
  const resendApiKey = getSanitizedResendApiKey();
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      const { data, error } = await resend.domains.list();
      if (!error) {
        const domains: any[] = Array.isArray(data?.data) ? data.data : [];
        const matched = domains.find(
          (d) => typeof d?.name === 'string' && d.name.toLowerCase() === WHISK_DOMAIN
        );
        if (matched) {
          return {
            ok: true,
            provider: 'resend',
            message: `Resend SDK connected! Domain "${WHISK_DOMAIN}" status: ${matched.status || 'found'}.`,
          };
        }
        return {
          ok: true,
          provider: 'resend',
          message: `Resend API key is valid. Make sure "${WHISK_DOMAIN}" is added & verified under Resend → Domains to send from @whisk.travel.`,
        };
      }

      const errMsg = String(error?.message || '');
      if (
        error?.name === 'restricted_api_key' ||
        errMsg.toLowerCase().includes('restricted to only send emails')
      ) {
        return {
          ok: true,
          provider: 'resend',
          message:
            'Resend sending-only API key detected (recommended least-privilege setup). Use the test sender on the right to confirm live @whisk.travel delivery.',
        };
      }

      return {
        ok: false,
        provider: 'resend',
        message: `Resend rejected RESEND_API_KEY: ${errMsg || 'Check that your key in Settings → Secrets is active.'}`,
      };
    } catch (err: any) {
      return {
        ok: false,
        provider: 'resend',
        message: `Could not reach Resend API: ${err?.message || 'network error'}.`,
      };
    }
  }

  const transporter = createSmtpTransporter();
  if (!transporter) {
    return {
      ok: false,
      provider: 'none',
      message:
        'No outgoing email credentials configured yet. Add either RESEND_API_KEY or SMTP_HOST, SMTP_USER, and SMTP_PASS in Settings → Secrets.',
    };
  }

  try {
    await transporter.verify();
    return {
      ok: true,
      provider: 'smtp',
      message: `SMTP connection verified on ${(process.env.SMTP_HOST || '').trim()}:${process.env.SMTP_PORT || '587'}. Ready to send @whisk.travel emails!`,
    };
  } catch (err: any) {
    return {
      ok: false,
      provider: 'smtp',
      message: `SMTP handshake failed: ${err?.message || 'Unable to authenticate with SMTP server.'}`,
    };
  }
}

async function dispatchEmail(params: {
  to: string;
  fromAlias?: WhiskEmailAlias;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  template: 'welcome' | 'receipt' | 'test' | 'day1' | 'guide';
  dedupeKey?: string;
}): Promise<{ ok: boolean; skipped?: boolean; provider?: 'resend' | 'smtp'; messageId?: string; error?: string }> {
  const recipient = params.to.trim();
  if (!isValidRecipientEmail(recipient)) {
    return { ok: false, error: 'Invalid recipient email address.' };
  }

  const store = loadEmailLogStore();
  if (params.dedupeKey && store.sentDedupeKeys.includes(params.dedupeKey)) {
    return { ok: true, skipped: true };
  }

  const from = buildFromHeader(params.fromAlias);
  const replyTo =
    params.replyTo ||
    (process.env.EMAIL_REPLY_TO || '').trim() ||
    WHISK_EMAIL_ALIASES.support.address;

  const resendApiKey = getSanitizedResendApiKey();
  const transporter = resendApiKey ? null : createSmtpTransporter();

  if (!resendApiKey && !transporter) {
    return {
      ok: false,
      skipped: true,
      error:
        'Outgoing email provider is not configured yet. Add RESEND_API_KEY or SMTP credentials in Settings → Secrets.',
    };
  }

  const provider: 'resend' | 'smtp' = resendApiKey ? 'resend' : 'smtp';

  try {
    let messageId: string | undefined;

    if (resendApiKey) {
      const resend = new Resend(resendApiKey);
      const sendOptions = params.dedupeKey ? { idempotencyKey: params.dedupeKey } : undefined;
      let lastError: string | null = null;

      for (let attempt = 0; attempt < 3; attempt++) {
        const { data, error } = await resend.emails.send(
          {
            from,
            to: [recipient],
            replyTo,
            subject: params.subject,
            html: params.html,
            text: params.text,
          },
          sendOptions
        );

        if (!error && data?.id) {
          messageId = data.id;
          lastError = null;
          console.info(`[Resend] Dispatched ${params.template} email (${data.id})`);
          break;
        }

        const errMsg = error?.message || 'Resend delivery failed';
        lastError = errMsg;
        const statusCode = (error as any)?.statusCode;
        const isTransient =
          !statusCode || statusCode === 429 || statusCode >= 500;
        if (!isTransient || attempt === 2) {
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }

      if (lastError) {
        throw new Error(lastError);
      }
    } else if (transporter) {
      const info = await transporter.sendMail({
        from,
        to: recipient,
        replyTo,
        subject: params.subject,
        html: params.html,
        text: params.text,
      });
      messageId = info.messageId;
    }

    const entry: EmailDeliveryLogEntry = {
      id: `mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      template: params.template,
      from,
      toMasked: maskEmail(recipient),
      subject: params.subject,
      provider,
      status: 'sent',
      messageId,
      dedupeKey: params.dedupeKey,
    };

    store.entries.unshift(entry);
    if (params.dedupeKey) {
      store.sentDedupeKeys.push(params.dedupeKey);
    }
    saveEmailLogStore(store);

    return { ok: true, provider, messageId };
  } catch (err: any) {
    const errorMsg = String(err?.message || 'Email delivery failed').slice(0, 300);
    const entry: EmailDeliveryLogEntry = {
      id: `mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      template: params.template,
      from,
      toMasked: maskEmail(recipient),
      subject: params.subject,
      provider,
      status: 'failed',
      error: errorMsg,
      dedupeKey: params.dedupeKey,
    };
    store.entries.unshift(entry);
    saveEmailLogStore(store);

    return { ok: false, provider, error: errorMsg };
  }
}

function wrapEditorialEmailLayout(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): string {
  const safeEyebrow = escapeHtml(params.eyebrow);
  const safeHeading = escapeHtml(params.heading);
  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `<div style="margin:28px 0 8px;">
           <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background:#E05A47;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 26px;border-radius:12px;">
             ${escapeHtml(params.ctaLabel)}
           </a>
         </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F8F5F0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:24px;border:1px solid #E5E7EB;overflow:hidden;">
          <tr>
            <td style="height:4px;font-size:0;line-height:0;background-color:#FF3B30;background-image:linear-gradient(90deg,#FF3B30 0%,#FF6B2B 50%,#00B4FF 100%);">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:26px 32px 20px;border-bottom:1px solid #F1F5F9;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding-right:10px;vertical-align:middle;">
                    <img src="https://whisk.travel/img/whisk-travel-logo.png" alt="Whisk" width="32" height="32" style="display:block;border:0;border-radius:8px;" />
                  </td>
                  <td style="vertical-align:middle;">
                    <div style="font-size:20px;font-weight:900;letter-spacing:-0.02em;color:#0F172A;line-height:1;">Whisk</div>
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#E05A47;margin-top:4px;">${safeEyebrow}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 32px;">
              <h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;font-weight:800;color:#0F172A;">${safeHeading}</h1>
              <div style="font-size:15px;line-height:1.65;color:#475569;">
                ${params.bodyHtml}
              </div>
              ${ctaBlock}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#F8FAFC;border-top:1px solid #F1F5F9;font-size:12px;line-height:1.6;color:#64748B;">
              Sent from <strong>whisk.travel</strong> · Follow <strong>@whisk.travel</strong><br />
              Need help? Reply to <a href="mailto:support@whisk.travel" style="color:#0F172A;font-weight:600;">support@whisk.travel</a> · Privacy inquiries: <a href="mailto:privacy@whisk.travel" style="color:#0F172A;font-weight:600;">privacy@whisk.travel</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendWelcomeEmail(params: {
  to: string;
  displayName?: string | null;
  uid?: string;
  isTest?: boolean;
}) {
  const firstName = (params.displayName || '').trim().split(/\s+/)[0] || 'Traveler';
  const safeName = escapeHtml(firstName);
  const appUrl = (process.env.APP_URL || 'https://whisk.travel').trim();

  const html = wrapEditorialEmailLayout({
    eyebrow: 'Welcome to Whisk',
    heading: `Your passport is ready, ${firstName}.`,
    bodyHtml: `
      <p style="margin:0 0 14px;">Hi ${safeName},</p>
      <p style="margin:0 0 14px;">Welcome to <strong>Whisk</strong> — thoughtful, walkable day-by-day travel planning built around your dates, your pace, and the real-world spots locals actually return to.</p>
      <p style="margin:0;">Save favorite spots directly from the homepage, explore niche seasonal experiences, and build your first custom itinerary free whenever you're ready.</p>
    `,
    ctaLabel: 'Start Planning on Whisk',
    ctaUrl: appUrl,
  });

  const text = `Hi ${firstName},\n\nWelcome to Whisk (${appUrl}) — thoughtful, walkable day-by-day travel planning built around your dates, your pace, and real-world local spots.\n\nReply anytime to support@whisk.travel.\n— The Whisk Team`;

  return dispatchEmail({
    to: params.to,
    fromAlias: 'hello',
    replyTo: WHISK_EMAIL_ALIASES.support.address,
    subject: params.isTest ? '[Test] Welcome to Whisk — Your Passport Is Ready' : 'Welcome to Whisk — Your Passport Is Ready',
    html,
    text,
    template: params.isTest ? 'test' : 'welcome',
    dedupeKey: !params.isTest && params.uid ? `welcome:${params.uid}` : undefined,
  });
}

export async function sendPaymentReceiptEmail(params: {
  to: string;
  planName: string;
  amountFormatted: string;
  sessionId?: string;
  isTest?: boolean;
}) {
  const appUrl = (process.env.APP_URL || 'https://whisk.travel').trim();
  const safePlan = escapeHtml(params.planName);
  const safeAmount = escapeHtml(params.amountFormatted);
  const safeSession = params.sessionId ? escapeHtml(params.sessionId.slice(0, 32)) : 'Verified via Stripe';

  const html = wrapEditorialEmailLayout({
    eyebrow: 'Whisk Passport Receipt',
    heading: `Payment confirmed — ${params.planName}`,
    bodyHtml: `
      <p style="margin:0 0 16px;">Thank you for upgrading with Whisk! Your account has been unlocked and is ready for your next trip.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:16px;margin-bottom:16px;">
        <tr>
          <td style="font-size:13px;color:#64748B;padding:4px 0;">Plan</td>
          <td align="right" style="font-size:13px;font-weight:700;color:#0F172A;padding:4px 0;">${safePlan}</td>
        </tr>
        <tr>
          <td style="font-size:13px;color:#64748B;padding:4px 0;">Amount Paid</td>
          <td align="right" style="font-size:13px;font-weight:700;color:#0F172A;padding:4px 0;">${safeAmount}</td>
        </tr>
        <tr>
          <td style="font-size:13px;color:#64748B;padding:4px 0;">Reference</td>
          <td align="right" style="font-size:12px;font-family:monospace;color:#475569;padding:4px 0;">${safeSession}</td>
        </tr>
      </table>
      <p style="margin:0;font-size:13px;color:#64748B;">You can update your card, download invoices, or cancel a recurring subscription anytime from <strong>Passport &amp; Billing</strong> on whisk.travel, or by replying to support@whisk.travel.</p>
    `,
    ctaLabel: 'Open Whisk',
    ctaUrl: appUrl,
  });

  const text = `Payment confirmed — ${params.planName}\n\nAmount Paid: ${params.amountFormatted}\nReference: ${params.sessionId || 'Verified via Stripe'}\n\nYour Whisk Passport is active now at ${appUrl}. Manage billing anytime or reply to support@whisk.travel.`;

  return dispatchEmail({
    to: params.to,
    fromAlias: 'billing',
    replyTo: WHISK_EMAIL_ALIASES.support.address,
    subject: params.isTest
      ? `[Test] Whisk Passport Receipt — ${params.planName}`
      : `Whisk Passport Receipt — ${params.planName}`,
    html,
    text,
    template: params.isTest ? 'test' : 'receipt',
    dedupeKey: !params.isTest && params.sessionId ? `receipt:${params.sessionId}` : undefined,
  });
}

function clipPlainText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

const ITINERARY_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export function sanitizeCheckoutItineraryId(raw?: string | null): string {
  const id = typeof raw === 'string' ? raw.trim() : '';
  return ITINERARY_ID_RE.test(id) ? id : '';
}

export function buildDay1UnlockUrl(appUrl: string, itineraryId?: string | null): string {
  const base = (appUrl || 'https://whisk.travel').trim().replace(/\/+$/, '') || 'https://whisk.travel';
  const safeId = sanitizeCheckoutItineraryId(itineraryId);
  return safeId
    ? `${base}/pricing?itineraryId=${encodeURIComponent(safeId)}`
    : `${base}/pricing`;
}

export function isOutboundEmailConfigured(): boolean {
  return getEmailProviderStatus().activeProvider !== 'none';
}

export async function sendDay1ItineraryEmail(params: {
  to: string;
  displayName?: string | null;
  destination: string;
  tripTitle?: string;
  itineraryId?: string;
  dayTheme?: string;
  stops?: Array<{ time?: string; location?: string }>;
  unlocked?: boolean;
}) {
  if (!isOutboundEmailConfigured()) {
    return { ok: true, skipped: true as const };
  }

  const firstName = (params.displayName || '').trim().split(/\s+/)[0] || 'Traveler';
  const destination = clipPlainText(params.destination, 120) || 'your destination';
  const city = destination.split(',')[0]?.trim() || destination;
  const tripTitle = clipPlainText(params.tripTitle, 140) || `${city} itinerary`;
  const dayTheme = clipPlainText(params.dayTheme, 140);
  const appUrl = (process.env.APP_URL || 'https://whisk.travel').trim().replace(/\/+$/, '');
  const unlockUrl = buildDay1UnlockUrl(appUrl, params.itineraryId);
  const stops = (params.stops || [])
    .map((stop) => ({
      time: clipPlainText(stop.time, 40),
      location: clipPlainText(stop.location, 80),
    }))
    .filter((stop) => stop.location)
    .slice(0, 8);

  const stopsHtml =
    stops.length > 0
      ? `<ul style="margin:0 0 14px;padding-left:18px;">${stops
          .map(
            (stop) =>
              `<li style="margin:0 0 6px;">${stop.time ? `<strong>${escapeHtml(stop.time)}</strong> · ` : ''}${escapeHtml(stop.location)}</li>`
          )
          .join('')}</ul>`
      : `<p style="margin:0 0 14px;">Your Day 1 route for <strong>${escapeHtml(city)}</strong> is ready in Whisk.</p>`;

  const unlockCopy = params.unlocked
    ? `<p style="margin:0;">Every day of this itinerary is already unlocked on your account.</p>`
    : `<p style="margin:0 0 14px;">Day 1 is yours to keep. Unlock every remaining day of this trip for <strong>$4.99 once</strong> (no subscription), or save <strong>$40/yr</strong> with Annual Passport at $79.99/year.</p>`;

  const html = wrapEditorialEmailLayout({
    eyebrow: 'Your Day 1 itinerary',
    heading: `${city} Day 1 is ready, ${firstName}.`,
    bodyHtml: `
      <p style="margin:0 0 14px;">Hi ${escapeHtml(firstName)},</p>
      <p style="margin:0 0 14px;"><strong>${escapeHtml(tripTitle)}</strong>${dayTheme ? ` · ${escapeHtml(dayTheme)}` : ''}</p>
      ${stopsHtml}
      ${unlockCopy}
      <p style="margin:0;">Partner hotel maps on Whisk may earn a commission if you book, at no extra cost to you.</p>
    `,
    ctaLabel: params.unlocked ? 'Open your itinerary' : 'Unlock this trip — $4.99 once',
    ctaUrl: params.unlocked ? appUrl : unlockUrl,
  });

  const stopsText = stops.map((stop) => `- ${stop.time ? `${stop.time} · ` : ''}${stop.location}`).join('\n');
  const text = `Hi ${firstName},\n\nYour Day 1 itinerary for ${city} is ready.\n${tripTitle}${dayTheme ? ` · ${dayTheme}` : ''}\n\n${stopsText}\n\n${
    params.unlocked
      ? `Open Whisk: ${appUrl}`
      : `Unlock every remaining day for $4.99 once, or save $40/yr with Annual Passport: ${unlockUrl}`
  }\n\n— The Whisk Team`;

  return dispatchEmail({
    to: params.to,
    fromAlias: 'hello',
    replyTo: WHISK_EMAIL_ALIASES.support.address,
    subject: `Your ${city} Day 1 itinerary is ready`,
    html,
    text,
    template: 'day1',
    dedupeKey: params.itineraryId ? `day1:${params.itineraryId}` : undefined,
  });
}

export async function sendGuidePlannerEmail(params: {
  to: string;
  destination: string;
  guideSlug: string;
  guideTitle?: string;
}) {
  if (!isOutboundEmailConfigured()) {
    return { ok: true, skipped: true as const };
  }

  const destination = clipPlainText(params.destination, 120) || 'your destination';
  const city = destination.split(',')[0]?.trim() || destination;
  const slug = clipPlainText(params.guideSlug, 160);
  const title = clipPlainText(params.guideTitle, 160) || `${city} field guide`;
  const appUrl = (process.env.APP_URL || 'https://whisk.travel').trim().replace(/\/+$/, '');
  const guideUrl = `${appUrl}/guides/${encodeURIComponent(slug)}`;
  const plannerUrl = `${appUrl}/?destination=${encodeURIComponent(destination)}`;

  const html = wrapEditorialEmailLayout({
    eyebrow: 'Field guide + planner',
    heading: `Build your custom ${city} itinerary free.`,
    bodyHtml: `
      <p style="margin:0 0 14px;">Here is the Whisk guide you asked for: <a href="${escapeHtml(guideUrl)}" style="color:#0F172A;font-weight:700;">${escapeHtml(title)}</a>.</p>
      <p style="margin:0 0 14px;">When you are ready, generate a private day-by-day ${escapeHtml(city)} itinerary around your dates, budget, and pace. Day 1 is free on a Whisk account.</p>
      <p style="margin:0;">You received this because you asked Whisk to email this guide. Reply to support@whisk.travel if you want it removed.</p>
    `,
    ctaLabel: `Build your custom ${city} itinerary free`,
    ctaUrl: plannerUrl,
  });

  const text = `Here is the Whisk guide you asked for: ${title}\n${guideUrl}\n\nBuild your custom ${city} itinerary free: ${plannerUrl}\nDay 1 is free on a Whisk account.\n\n— The Whisk Team`;

  return dispatchEmail({
    to: params.to,
    fromAlias: 'hello',
    replyTo: WHISK_EMAIL_ALIASES.support.address,
    subject: `Your ${city} field guide + free itinerary starter`,
    html,
    text,
    template: 'guide',
    dedupeKey: `guide-capture:${params.to.trim().toLowerCase()}:${slug}`,
  });
}

export async function sendAdminTestEmail(params: {
  to: string;
  fromAlias: WhiskEmailAlias;
  template: 'test' | 'welcome' | 'receipt';
}) {
  if (params.template === 'welcome') {
    return sendWelcomeEmail({
      to: params.to,
      displayName: 'Whisk Founder',
      isTest: true,
    });
  }
  if (params.template === 'receipt') {
    return sendPaymentReceiptEmail({
      to: params.to,
      planName: 'Whisk Annual Passport',
      amountFormatted: '$79.99 USD',
      sessionId: 'cs_test_preview_receipt',
      isTest: true,
    });
  }

  const aliasInfo = WHISK_EMAIL_ALIASES[params.fromAlias] || WHISK_EMAIL_ALIASES.hello;
  const html = wrapEditorialEmailLayout({
    eyebrow: '@whisk.travel Email Check',
    heading: `Live delivery confirmed from ${aliasInfo.address}`,
    bodyHtml: `
      <p style="margin:0 0 14px;">This is a live test message sent from <strong>${escapeHtml(aliasInfo.address)}</strong> through your Whisk Admin Console.</p>
      <p style="margin:0;">Your outgoing <strong>@whisk.travel</strong> email pipeline is working cleanly. Reply to this email to test your incoming <strong>${escapeHtml(WHISK_EMAIL_ALIASES.support.address)}</strong> forwarding too!</p>
    `,
    ctaLabel: 'Open Whisk Admin',
    ctaUrl: `${(process.env.APP_URL || 'https://whisk.travel').trim()}/admin`,
  });

  const text = `Live delivery confirmed from ${aliasInfo.address}.\n\nYour outgoing @whisk.travel email pipeline is working cleanly. Reply to this email to confirm incoming forwarding on support@whisk.travel.`;

  return dispatchEmail({
    to: params.to,
    fromAlias: params.fromAlias,
    replyTo: WHISK_EMAIL_ALIASES.support.address,
    subject: `Test Email from ${aliasInfo.address} — Whisk`,
    html,
    text,
    template: 'test',
  });
}

export interface DnsCheckResult {
  domain: string;
  checkedAt: string;
  mx: {
    configured: boolean;
    records: Array<{ exchange: string; priority: number }>;
    detectedProvider: string | null;
  };
  spf: {
    configured: boolean;
    record: string | null;
  };
  dmarc: {
    configured: boolean;
    record: string | null;
  };
  dkim: {
    configured: boolean;
    matchedSelectors: Array<{ selector: string; record: string }>;
  };
}

function detectMailProviderFromMx(records: Array<{ exchange: string; priority: number }>): string | null {
  const joined = records.map((r) => r.exchange.toLowerCase()).join(' ');
  if (!joined) return null;
  if (joined.includes('rmta.net') || joined.includes('resend.com')) return 'Resend Receiving';
  if (joined.includes('google.com') || joined.includes('googlemail.com')) return 'Google Workspace';
  if (joined.includes('mx.cloudflare.net')) return 'Cloudflare Email Routing';
  if (joined.includes('zoho.com')) return 'Zoho Mail';
  if (joined.includes('improvmx.com')) return 'ImprovMX';
  if (joined.includes('forwardemail.net')) return 'ForwardEmail';
  if (joined.includes('registrar-servers.com') || joined.includes('privateemail.com')) return 'Namecheap Private Email';
  if (joined.includes('outlook.com') || joined.includes('protection.outlook.com')) return 'Microsoft 365';
  if (joined.includes('fastmail.com') || joined.includes('messagingengine.com')) return 'Fastmail';
  return 'Custom Mail Host';
}

export async function checkWhiskTravelDns(customDkimSelector?: string): Promise<DnsCheckResult> {
  const checkedAt = new Date().toISOString();

  // 1. MX Records (Receiving @whisk.travel mail)
  let mxRecords: Array<{ exchange: string; priority: number }> = [];
  try {
    const resolved = await dns.resolveMx(WHISK_DOMAIN);
    mxRecords = resolved
      .map((r) => ({ exchange: r.exchange, priority: r.priority }))
      .sort((a, b) => a.priority - b.priority);
  } catch {
    mxRecords = [];
  }

  // 2. SPF TXT Record
  let spfRecord: string | null = null;
  try {
    const txtRows = await dns.resolveTxt(WHISK_DOMAIN);
    const flat = txtRows.map((parts) => parts.join(''));
    spfRecord = flat.find((t) => t.toLowerCase().startsWith('v=spf1')) || null;
  } catch {
    spfRecord = null;
  }

  // 3. DMARC TXT Record
  let dmarcRecord: string | null = null;
  try {
    const dmarcRows = await dns.resolveTxt(`_dmarc.${WHISK_DOMAIN}`);
    const flat = dmarcRows.map((parts) => parts.join(''));
    dmarcRecord = flat.find((t) => t.toLowerCase().startsWith('v=dmarc1')) || null;
  } catch {
    dmarcRecord = null;
  }

  // 4. Common DKIM Selectors
  const selectorsToCheck = ['resend', 'google', 's1', 's2', 'k1', 'default', 'zmail'];
  if (
    customDkimSelector &&
    /^[a-zA-Z0-9._-]{1,63}$/.test(customDkimSelector.trim()) &&
    !selectorsToCheck.includes(customDkimSelector.trim())
  ) {
    selectorsToCheck.unshift(customDkimSelector.trim());
  }

  const matchedSelectors: Array<{ selector: string; record: string }> = [];
  await Promise.all(
    selectorsToCheck.map(async (selector) => {
      try {
        const rows = await dns.resolveTxt(`${selector}._domainkey.${WHISK_DOMAIN}`);
        const joined = rows.map((p) => p.join('')).join(' ');
        if (joined && (joined.toLowerCase().includes('v=dkim1') || joined.includes('p='))) {
          matchedSelectors.push({ selector, record: joined.slice(0, 220) });
        }
      } catch {
        // selector not present
      }
    })
  );

  return {
    domain: WHISK_DOMAIN,
    checkedAt,
    mx: {
      configured: mxRecords.length > 0,
      records: mxRecords,
      detectedProvider: detectMailProviderFromMx(mxRecords),
    },
    spf: {
      configured: Boolean(spfRecord),
      record: spfRecord,
    },
    dmarc: {
      configured: Boolean(dmarcRecord),
      record: dmarcRecord,
    },
    dkim: {
      configured: matchedSelectors.length > 0,
      matchedSelectors,
    },
  };
}
