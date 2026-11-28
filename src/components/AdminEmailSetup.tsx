import * as React from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Inbox,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '../firebase';

type WhiskEmailAlias = 'hello' | 'support' | 'billing' | 'privacy';

interface EmailDeliveryEntry {
  id: string;
  timestamp: string;
  template: 'welcome' | 'receipt' | 'test';
  from: string;
  toMasked: string;
  subject: string;
  provider: 'resend' | 'smtp';
  status: 'sent' | 'failed';
  messageId?: string;
  error?: string;
}

interface EmailStatusPayload {
  configured: boolean;
  activeProvider: 'resend' | 'smtp' | 'none';
  hasResendApiKey: boolean;
  hasSmtpPass: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  defaultFrom: string;
  defaultReplyTo: string;
  domain: string;
  aliases: Array<{
    key: WhiskEmailAlias;
    address: string;
    displayName: string;
    purpose: string;
    inboxType?: 'inbox' | 'send-only';
  }>;
  recentDeliveries: EmailDeliveryEntry[];
}

interface DnsCheckPayload {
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

async function getAdminAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in as administrator first.');
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export const AdminEmailSetup: React.FC<{ ownerEmail?: string | null }> = ({ ownerEmail }) => {
  const [status, setStatus] = React.useState<EmailStatusPayload | null>(null);
  const [dnsData, setDnsData] = React.useState<DnsCheckPayload | null>(null);
  const [loadingStatus, setLoadingStatus] = React.useState(true);
  const [checkingDns, setCheckingDns] = React.useState(false);
  const [verifyingConn, setVerifyingConn] = React.useState(false);
  const [sendingTest, setSendingTest] = React.useState(false);

  const [verifyBanner, setVerifyBanner] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [testBanner, setTestBanner] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [errorBanner, setErrorBanner] = React.useState<string | null>(null);

  const [testTo, setTestTo] = React.useState(ownerEmail || 'colemanantheus@gmail.com');
  const [testAlias, setTestAlias] = React.useState<WhiskEmailAlias>('hello');
  const [testTemplate, setTestTemplate] = React.useState<'test' | 'welcome' | 'receipt'>('test');
  const [customSelector, setCustomSelector] = React.useState('');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const copyValue = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const loadEmailStatus = React.useCallback(async () => {
    setLoadingStatus(true);
    setErrorBanner(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/admin/email/status', { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not load email configuration status.');
      setStatus(data);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Unable to fetch @whisk.travel email status.');
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  const runDnsCheck = React.useCallback(async (selectorOverride?: string) => {
    setCheckingDns(true);
    setErrorBanner(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/admin/email/check-dns', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          dkimSelector: (selectorOverride ?? customSelector).trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Live DNS check failed.');
      setDnsData(data);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Unable to inspect whisk.travel DNS records right now.');
    } finally {
      setCheckingDns(false);
    }
  }, [customSelector]);

  React.useEffect(() => {
    loadEmailStatus();
    runDnsCheck('');
  }, [loadEmailStatus, runDnsCheck]);

  const handleVerifyConnection = async () => {
    setVerifyingConn(true);
    setVerifyBanner(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/admin/email/verify', { method: 'POST', headers });
      const data = await res.json().catch(() => ({}));
      setVerifyBanner({
        ok: Boolean(data?.ok),
        text: data?.message || data?.error || 'Connection test finished.',
      });
    } catch (err: any) {
      setVerifyBanner({
        ok: false,
        text: err?.message || 'Connection check failed.',
      });
    } finally {
      setVerifyingConn(false);
    }
  };

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTest(true);
    setTestBanner(null);
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch('/api/admin/email/test', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          to: testTo.trim(),
          fromAlias: testAlias,
          template: testTemplate,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setTestBanner({
          ok: false,
          text: data?.error || 'Test email could not be sent.',
        });
      } else {
        setTestBanner({
          ok: true,
          text: `Sent "${testTemplate}" email from ${testAlias}@whisk.travel to ${testTo.trim()} via ${String(data.provider || '').toUpperCase()}.`,
        });
        await loadEmailStatus();
      }
    } catch (err: any) {
      setTestBanner({
        ok: false,
        text: err?.message || 'Failed to send test email.',
      });
    } finally {
      setSendingTest(false);
    }
  };

  const recommendedDmarc = 'v=DMARC1; p=quarantine; rua=mailto:privacy@whisk.travel; adkim=r; aspf=r';
  const recommendedSpf = 'v=spf1 include:_spf.resend.com include:sendgrid.net include:_spf.google.com ~all';

  return (
    <div className="space-y-6">
      {errorBanner && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Top Readiness Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>Receiving Mail (MX)</span>
            <Inbox className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-2">
            {dnsData?.mx.configured ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-sm font-extrabold text-emerald-800">
                  {dnsData.mx.detectedProvider || 'Configured'}
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                <span className="text-sm font-extrabold text-amber-800">Needs MX Setup</span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            {dnsData?.mx.configured
              ? `${dnsData.mx.records.length} live MX record(s) found on whisk.travel`
              : 'Set up Cloudflare Email Routing or Google Workspace to receive @whisk.travel mail.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>SPF &amp; DMARC Auth</span>
            <ShieldCheck className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-2">
            {dnsData?.spf.configured && dnsData?.dmarc.configured ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-sm font-extrabold text-emerald-800">Both Active</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                <span className="text-sm font-extrabold text-amber-800">
                  {dnsData?.spf.configured || dnsData?.dmarc.configured ? '1 of 2 Missing' : 'Not Found Yet'}
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            SPF: {dnsData?.spf.configured ? 'Found' : 'Missing'} · DMARC: {dnsData?.dmarc.configured ? 'Found' : 'Missing'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>Outgoing Sender</span>
            <KeyRound className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-2">
            {status?.configured ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-sm font-extrabold text-emerald-800">
                  {status.activeProvider === 'resend' ? 'Resend Connected' : 'SMTP Connected'}
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                <span className="text-sm font-extrabold text-amber-800">Add Secret Key</span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            {status?.configured
              ? `Sending as ${status.defaultFrom}`
              : 'Add RESEND_API_KEY or SMTP_PASS in Settings → Secrets.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>Auto Transactional</span>
            <Mail className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-sm font-extrabold text-[var(--whisk-navy)]">Wired &amp; Ready</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            Welcome emails &amp; Stripe Passport receipts trigger automatically.
          </p>
        </div>
      </div>

      {/* Step 1: Live whisk.travel DNS Checker */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--whisk-terracotta)]">
              Step 1 · Domain DNS (whisk.travel)
            </div>
            <h3 className="text-base font-extrabold text-[var(--whisk-navy)] mt-0.5">
              Live DNS Inspection for Receiving &amp; Sending
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={customSelector}
              onChange={(e) => setCustomSelector(e.target.value)}
              placeholder="DKIM selector (optional)"
              className="h-9 px-3 rounded-xl border border-slate-200 text-xs text-[var(--whisk-navy)] placeholder:text-slate-400 w-44 focus:outline-none focus:border-slate-400"
            />
            <button
              type="button"
              onClick={() => runDnsCheck()}
              disabled={checkingDns}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {checkingDns ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>Check Live DNS</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* MX Status */}
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[var(--whisk-navy)] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                MX Records (Receive @whisk.travel)
              </span>
              <span
                className={`text-[11px] font-bold ${
                  dnsData?.mx.configured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {dnsData?.mx.configured ? 'Live' : 'Not Detected'}
              </span>
            </div>
            {dnsData?.mx.records.length ? (
              <ul className="space-y-1 text-xs font-mono text-slate-700">
                {dnsData.mx.records.map((r, i) => (
                  <li key={i} className="truncate">
                    [{r.priority}] {r.exchange}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                No MX records detected on <span className="font-mono font-semibold">whisk.travel</span> yet. For free receiving, enable{' '}
                <strong>Cloudflare Email Routing</strong> (forwards all <span className="font-mono">@whisk.travel</span> addresses straight to{' '}
                <span className="font-mono">{ownerEmail || 'colemanantheus@gmail.com'}</span>) or connect <strong>Google Workspace</strong>.
              </p>
            )}
          </div>

          {/* SPF Status */}
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[var(--whisk-navy)]">
                SPF TXT Record (Host: @)
              </span>
              <span
                className={`text-[11px] font-bold ${
                  dnsData?.spf.configured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {dnsData?.spf.configured ? 'Found' : 'Missing'}
              </span>
            </div>
            {dnsData?.spf.record ? (
              <div className="text-xs font-mono text-slate-700 break-all bg-white border border-slate-200 rounded-lg p-2.5">
                {dnsData.spf.record}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-600">
                  Add a <span className="font-mono font-semibold">TXT</span> record on <span className="font-mono">@</span> so Gmail/Apple Mail trust your emails:
                </p>
                <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-2">
                  <code className="text-[11px] font-mono text-slate-800 break-all">{recommendedSpf}</code>
                  <button
                    type="button"
                    onClick={() => copyValue('spf', recommendedSpf)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0 cursor-pointer"
                    title="Copy SPF record"
                  >
                    {copiedId === 'spf' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* DMARC Status */}
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[var(--whisk-navy)]">
                DMARC TXT Record (Host: _dmarc)
              </span>
              <span
                className={`text-[11px] font-bold ${
                  dnsData?.dmarc.configured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {dnsData?.dmarc.configured ? 'Found' : 'Missing'}
              </span>
            </div>
            {dnsData?.dmarc.record ? (
              <div className="text-xs font-mono text-slate-700 break-all bg-white border border-slate-200 rounded-lg p-2.5">
                {dnsData.dmarc.record}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-600">
                  Add a <span className="font-mono font-semibold">TXT</span> record on <span className="font-mono">_dmarc</span>:
                </p>
                <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-2">
                  <code className="text-[11px] font-mono text-slate-800 break-all">{recommendedDmarc}</code>
                  <button
                    type="button"
                    onClick={() => copyValue('dmarc', recommendedDmarc)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0 cursor-pointer"
                    title="Copy DMARC record"
                  >
                    {copiedId === 'dmarc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* DKIM Status */}
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[var(--whisk-navy)]">
                DKIM Signing Key
              </span>
              <span
                className={`text-[11px] font-bold ${
                  dnsData?.dkim.configured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {dnsData?.dkim.configured ? 'Verified' : 'Add Provider DKIM'}
              </span>
            </div>
            {dnsData?.dkim.matchedSelectors.length ? (
              <ul className="space-y-1.5 text-xs">
                {dnsData.dkim.matchedSelectors.map((item) => (
                  <li key={item.selector} className="bg-white border border-slate-200 rounded-lg p-2">
                    <div className="font-mono font-bold text-emerald-800">
                      {item.selector}._domainkey.whisk.travel
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
                      {item.record}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                When you verify <span className="font-mono font-semibold">whisk.travel</span> inside{' '}
                <strong>Resend</strong> or <strong>SendGrid</strong>, paste the DKIM CNAME/TXT record they generate into your DNS registrar, then re-run this check.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Step 2 & 3: Provider Secrets + Live Test Sender */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Step 2: Outgoing Provider Credentials */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--whisk-terracotta)]">
                Step 2 · Outgoing Email Provider
              </div>
              <h3 className="text-base font-extrabold text-[var(--whisk-navy)] mt-0.5">
                Server Secrets &amp; Handshake Check
              </h3>
            </div>
            <button
              type="button"
              onClick={handleVerifyConnection}
              disabled={verifyingConn || loadingStatus}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--whisk-navy)] transition-colors cursor-pointer disabled:opacity-60 shrink-0"
            >
              {verifyingConn ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>Verify Connection</span>
            </button>
          </div>

          {verifyBanner && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium flex items-start gap-2 ${
                verifyBanner.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              {verifyBanner.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              )}
              <span>{verifyBanner.text}</span>
            </div>
          )}

          <div className="space-y-2 text-xs">
            <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-1.5">
              <div className="font-bold text-[var(--whisk-navy)] flex items-center justify-between">
                <span>Option A (Recommended): Resend Official SDK</span>
                <span className={status?.hasResendApiKey ? 'text-emerald-700' : 'text-slate-400'}>
                  {status?.hasResendApiKey ? 'Configured' : 'Not set'}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Verify <span className="font-mono">whisk.travel</span> at resend.com, create a{' '}
                <strong>Sending-only</strong> API key restricted to{' '}
                <span className="font-mono">whisk.travel</span>, and save it as{' '}
                <code className="font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded">RESEND_API_KEY</code>{' '}
                in <strong>Settings → Secrets</strong>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70 space-y-1.5">
              <div className="font-bold text-[var(--whisk-navy)] flex items-center justify-between">
                <span>Option B: Standard SMTP (SendGrid / Google / Zoho)</span>
                <span className={status?.hasSmtpPass ? 'text-emerald-700' : 'text-slate-400'}>
                  {status?.hasSmtpPass ? 'Configured' : 'Not set'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 font-mono text-[11px] text-slate-600">
                <div>SMTP_HOST: <span className="text-[var(--whisk-navy)]">{status?.smtpHost || 'smtp.sendgrid.net'}</span></div>
                <div>SMTP_PORT: <span className="text-[var(--whisk-navy)]">{status?.smtpPort || 587}</span></div>
                <div>SMTP_USER: <span className="text-[var(--whisk-navy)]">{status?.smtpUser || '(not set)'}</span></div>
                <div>SMTP_PASS: <span className="text-[var(--whisk-navy)]">{status?.hasSmtpPass ? '••••••••' : '(not set)'}</span></div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 bg-white space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Default From</span>
                <span className="font-mono text-[11px] font-semibold text-[var(--whisk-navy)]">
                  {status?.defaultFrom || 'Whisk <hello@whisk.travel>'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Default Reply-To</span>
                <span className="font-mono text-[11px] font-semibold text-[var(--whisk-navy)]">
                  {status?.defaultReplyTo || 'support@whisk.travel'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Live Test Email Sender */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--whisk-terracotta)]">
              Step 3 · Verify Delivery
            </div>
            <h3 className="text-base font-extrabold text-[var(--whisk-navy)] mt-0.5">
              Send a Live @whisk.travel Test Email
            </h3>
          </div>

          {testBanner && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium flex items-start gap-2 ${
                testBanner.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {testBanner.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              )}
              <span>{testBanner.text}</span>
            </div>
          )}

          <form onSubmit={handleSendTest} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Send From Alias
                </label>
                <select
                  value={testAlias}
                  onChange={(e) => setTestAlias(e.target.value as WhiskEmailAlias)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-slate-500"
                >
                  <option value="hello">hello@whisk.travel</option>
                  <option value="support">support@whisk.travel</option>
                  <option value="billing">billing@whisk.travel</option>
                  <option value="privacy">privacy@whisk.travel</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Template
                </label>
                <select
                  value={testTemplate}
                  onChange={(e) => setTestTemplate(e.target.value as 'test' | 'welcome' | 'receipt')}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-slate-500"
                >
                  <option value="test">Connection Test</option>
                  <option value="welcome">Welcome Traveler Email</option>
                  <option value="receipt">Whisk Passport Receipt</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recipient Email
              </label>
              <input
                type="email"
                required
                value={testTo}
                onChange={(e) => setTestTo(e.target.value)}
                placeholder="colemanantheus@gmail.com"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-300 bg-white text-xs text-[var(--whisk-navy)] placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
              />
            </div>

            <button
              type="submit"
              disabled={sendingTest || !testTo.trim()}
              className="w-full h-10 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {sendingTest ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{sendingTest ? 'Sending Test Email...' : `Send Test from ${testAlias}@whisk.travel`}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Branded @whisk.travel Inbox Directory */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--whisk-terracotta)]">
            Your @whisk.travel Addresses
          </div>
          <h3 className="text-base font-extrabold text-[var(--whisk-navy)] mt-0.5">
            3 Recommended Resend Inboxes + Send-Only Billing Alias
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Create these <strong>3 Inboxes</strong> in Resend (for receiving replies on{' '}
            <span className="font-mono font-semibold text-slate-700">whisk.travel</span>):{' '}
            <span className="font-mono font-semibold text-slate-700">hello@</span>,{' '}
            <span className="font-mono font-semibold text-slate-700">support@</span>, and{' '}
            <span className="font-mono font-semibold text-slate-700">privacy@</span>. Outgoing receipts can still send from{' '}
            <span className="font-mono font-semibold text-slate-700">billing@whisk.travel</span> with replies automatically routed to{' '}
            <span className="font-mono font-semibold text-slate-700">support@whisk.travel</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(status?.aliases || [
            { key: 'hello', address: 'hello@whisk.travel', displayName: 'Whisk', purpose: 'Inbox #1 · Welcome emails, general traveler replies, and @whisk.travel social inquiries', inboxType: 'inbox' as const },
            { key: 'support', address: 'support@whisk.travel', displayName: 'Whisk Support', purpose: 'Inbox #2 · Reply-To on all emails, traveler help, billing questions, and cancellations', inboxType: 'inbox' as const },
            { key: 'privacy', address: 'privacy@whisk.travel', displayName: 'Whisk Privacy & Legal', purpose: 'Inbox #3 · Legal notices, Terms/Refund/GDPR/CCPA requests linked across all policies', inboxType: 'inbox' as const },
            { key: 'billing', address: 'billing@whisk.travel', displayName: 'Whisk Billing', purpose: 'Send-Only Alias · Sends Stripe Passport receipts with Reply-To routed to support@whisk.travel', inboxType: 'send-only' as const },
          ]).map((alias) => (
            <div
              key={alias.key}
              className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="text-sm font-extrabold text-[var(--whisk-navy)] font-mono truncate">
                    {alias.address}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      alias.inboxType === 'send-only'
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {alias.inboxType === 'send-only' ? 'Send-Only' : 'Resend Inbox'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{alias.purpose}</p>
              </div>
              <button
                type="button"
                onClick={() => copyValue(`alias-${alias.key}`, alias.address)}
                className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-500 shrink-0 cursor-pointer"
                title={`Copy ${alias.address}`}
              >
                {copiedId === `alias-${alias.key}` ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Delivery Log */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-extrabold text-[var(--whisk-navy)]">
            Recent Transactional Deliveries
          </h3>
          <button
            type="button"
            onClick={loadEmailStatus}
            disabled={loadingStatus}
            className="text-xs font-semibold text-slate-500 hover:text-[var(--whisk-navy)] inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {status?.recentDeliveries?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Time</th>
                  <th className="py-2 pr-3 font-semibold">Type</th>
                  <th className="py-2 pr-3 font-semibold">From</th>
                  <th className="py-2 pr-3 font-semibold">To</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {status.recentDeliveries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-3 text-slate-500 whitespace-nowrap tabular-nums">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold capitalize text-[var(--whisk-navy)]">
                      {entry.template}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-600">
                      {entry.from}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-600">
                      {entry.toMasked}
                    </td>
                    <td className="py-2.5">
                      {entry.status === 'sent' ? (
                        <span className="font-bold text-emerald-700">
                          Sent ({entry.provider.toUpperCase()})
                        </span>
                      ) : (
                        <span className="font-bold text-rose-700" title={entry.error}>
                          Failed{entry.error ? `: ${entry.error.slice(0, 60)}` : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            No emails have been dispatched yet. Once you add your secret key and send a test above, deliveries appear here.
          </p>
        )}
      </div>
    </div>
  );
};
