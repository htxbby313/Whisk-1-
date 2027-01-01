import * as React from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Gift,
  Infinity as InfinityIcon,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AdminPromoCodeRecord,
  AdminPromoListResponse,
  createAdminPromoCodeApi,
  deleteAdminPromoCodeApi,
  fetchAdminPromoCodes,
  generatePersonalLifetimeCodeApi,
  PromoGrantType,
  updateAdminPromoCodeApi,
} from '../services/paymentService';

const GRANT_TYPE_OPTIONS: Array<{
  value: PromoGrantType;
  label: string;
  tierSummary: string;
  defaultDuration: number | null;
}> = [
  {
    value: 'single_trip',
    label: 'Single Trip Unlock ($4.99 value)',
    tierSummary: 'Single Trip',
    defaultDuration: null,
  },
  {
    value: 'explorer',
    label: 'Explorer Monthly Passport ($9.99/mo value)',
    tierSummary: 'Explorer',
    defaultDuration: 30,
  },
  {
    value: 'cartographer',
    label: 'Cartographer Annual Passport ($79.99/yr value)',
    tierSummary: 'Cartographer',
    defaultDuration: 90,
  },
  {
    value: 'lifetime',
    label: 'Free Lifetime Access (Completed Tester Perk)',
    tierSummary: 'Lifetime Cartographer',
    defaultDuration: null,
  },
];

function formatDateShort(iso?: string | null): string {
  if (!iso) return 'n/a';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'n/a';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatGrantSummary(grantType: PromoGrantType, isLifetime: boolean): string {
  if (isLifetime || grantType === 'lifetime') return 'Free Lifetime Access';
  if (grantType === 'cartographer') return 'Cartographer Annual';
  if (grantType === 'explorer') return 'Explorer Monthly';
  return 'Single Trip Unlock';
}

function formatDurationSummary(promo: AdminPromoCodeRecord): string {
  if (promo.isLifetime || promo.grantType === 'lifetime') return 'Forever';
  if (promo.grantType === 'single_trip') return '1 trip';
  if (promo.durationDays) return `${promo.durationDays} days`;
  return 'Indefinite';
}

export const AdminPromoCodes: React.FC = () => {
  const [data, setData] = React.useState<AdminPromoListResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  // Quick 1-use Lifetime Perk Generator
  const [testerName, setTesterName] = React.useState('');
  const [mintingLifetime, setMintingLifetime] = React.useState(false);
  const [lastMintedCode, setLastMintedCode] = React.useState<AdminPromoCodeRecord | null>(null);

  // Custom Promo Code Form
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const [customGrantType, setCustomGrantType] = React.useState<PromoGrantType>('explorer');
  const [customCode, setCustomCode] = React.useState('');
  const [customLabel, setCustomLabel] = React.useState('');
  const [customDurationDays, setCustomDurationDays] = React.useState('30');
  const [customMaxRedemptions, setCustomMaxRedemptions] = React.useState('25');
  const [customNotes, setCustomNotes] = React.useState('');
  const [creatingCustom, setCreatingCustom] = React.useState(false);

  // Row states
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);
  const [togglingId, setTogglingId] = React.useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<number | null>(null);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);

  const showTransientNotice = React.useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const loadData = React.useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await fetchAdminPromoCodes();
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to load beta promo codes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadData(false);
  }, [loadData]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2200);
    } catch {
      setError('Could not copy automatically: highlight and copy the code manually.');
    }
  };

  const handleMintLifetime = async (e: React.FormEvent) => {
    e.preventDefault();
    setMintingLifetime(true);
    setError(null);
    try {
      const created = await generatePersonalLifetimeCodeApi(testerName.trim());
      setLastMintedCode(created);
      setTesterName('');
      showTransientNotice(`Generated single-use Lifetime code ${created.code}.`);
      await loadData(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to generate lifetime code.');
    } finally {
      setMintingLifetime(false);
    }
  };

  const handleGrantTypeChange = (next: PromoGrantType) => {
    setCustomGrantType(next);
    const meta = GRANT_TYPE_OPTIONS.find((o) => o.value === next);
    setCustomDurationDays(meta?.defaultDuration ? String(meta.defaultDuration) : '');
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const label =
      customLabel.trim() ||
      GRANT_TYPE_OPTIONS.find((o) => o.value === customGrantType)?.tierSummary ||
      'Beta Promo';

    const parsedDuration =
      customGrantType === 'lifetime' || customGrantType === 'single_trip' || !customDurationDays.trim()
        ? null
        : Number(customDurationDays);
    const parsedMax = customMaxRedemptions.trim() ? Number(customMaxRedemptions) : null;

    if (parsedDuration !== null && (!Number.isFinite(parsedDuration) || parsedDuration <= 0)) {
      setError('Duration days must be a positive number or left blank.');
      return;
    }
    if (parsedMax !== null && (!Number.isFinite(parsedMax) || parsedMax <= 0)) {
      setError('Max redemptions must be a positive number or left blank for unlimited.');
      return;
    }

    setCreatingCustom(true);
    try {
      const created = await createAdminPromoCodeApi({
        code: customCode.trim() || undefined,
        label,
        grantType: customGrantType,
        durationDays: parsedDuration,
        maxRedemptions: parsedMax,
        notes: customNotes.trim() || null,
      });
      setCustomCode('');
      setCustomLabel('');
      setCustomNotes('');
      setShowCreateForm(false);
      showTransientNotice(`Created promo code ${created.code}.`);
      await loadData(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to create promo code.');
    } finally {
      setCreatingCustom(false);
    }
  };

  const handleToggleActive = async (promo: AdminPromoCodeRecord) => {
    setTogglingId(promo.id);
    setError(null);
    try {
      await updateAdminPromoCodeApi(promo.id, { isActive: !promo.isActive });
      showTransientNotice(
        promo.isActive
          ? `Paused promo code ${promo.code}.`
          : `Re-activated promo code ${promo.code}.`
      );
      await loadData(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to update promo code.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (promo: AdminPromoCodeRecord) => {
    setDeletingId(promo.id);
    setError(null);
    try {
      await deleteAdminPromoCodeApi(promo.id);
      setConfirmDeleteId(null);
      if (lastMintedCode?.id === promo.id) {
        setLastMintedCode(null);
      }
      showTransientNotice(`Deleted promo code ${promo.code}.`);
      await loadData(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to delete promo code.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 h-28 animate-pulse" />
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-6 h-64 animate-pulse" />
      </div>
    );
  }

  const summary = data?.summary || {
    totalCodes: 0,
    activeCodes: 0,
    totalRedemptions: 0,
    lifetimeGranted: 0,
  };
  const codes = data?.codes || [];
  const redemptions = data?.redemptions || [];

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

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Promo Codes</span>
            <Ticket className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2">
            {summary.totalCodes}
          </div>
          <div className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {summary.activeCodes} active · {Math.max(0, summary.totalCodes - summary.activeCodes)} paused
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Codes</span>
            <Gift className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2">
            {summary.activeCodes}
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            Ready for tester redemption
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Redemptions</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2">
            {summary.totalRedemptions}
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            Unique beta tester claims
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Lifetime Perks Claimed</span>
            <Crown className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold tracking-tight tabular-nums mt-2">
            {summary.lifetimeGranted}
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            Permanent Cartographer accounts
          </div>
        </div>
      </div>

      {/* Finished Beta Tester: Quick Mint 1-Use Lifetime Perk */}
      <div className="bg-white border border-amber-200/90 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--whisk-navy)]">
                Issue Personal 1-Use Lifetime Code (Finished Beta Tester Perk)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Mint an unguessable single-use <span className="font-mono font-semibold text-slate-700">WHISK-LIFE-XXXXXX</span> code for each tester who completes feedback so the reward cannot be leaked or shared.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleMintLifetime} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={testerName}
            onChange={(e) => setTesterName(e.target.value)}
            placeholder="Tester name or email (optional, e.g. Alex Rivera: Feedback #12)"
            maxLength={120}
            className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-[var(--whisk-navy)] focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:bg-white"
          />
          <button
            type="submit"
            disabled={mintingLifetime}
            className="h-10 px-4 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60 shrink-0"
          >
            {mintingLifetime ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Crown className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>Generate 1-Use Lifetime Code</span>
          </button>
        </form>

        {lastMintedCode && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                New Single-Use Lifetime Code Ready
              </div>
              <div className="flex items-center gap-2.5">
                <code className="text-sm font-mono font-extrabold text-[var(--whisk-navy)] tracking-wider">
                  {lastMintedCode.code}
                </code>
                <span className="text-xs text-slate-600">{lastMintedCode.label}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopyCode(lastMintedCode.code)}
              className="h-8 px-3 rounded-lg bg-white hover:bg-amber-100/70 border border-amber-300 text-xs font-semibold text-amber-950 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              {copiedCode === lastMintedCode.code ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Promo Codes Table Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--whisk-navy)]">
              Beta &amp; Promo Codes
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Share tier codes with incoming beta testers. Pause or delete any code instantly.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Reload</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="h-9 px-3.5 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showCreateForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showCreateForm ? 'Close Form' : 'New Custom Code'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Custom Code Creator */}
        {showCreateForm && (
          <form
            onSubmit={handleCreateCustom}
            className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Tier / Grant Type
                </label>
                <select
                  value={customGrantType}
                  onChange={(e) => handleGrantTypeChange(e.target.value as PromoGrantType)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[var(--whisk-navy)]"
                >
                  {GRANT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Custom Code (blank = auto)
                </label>
                <input
                  type="text"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WHISK-VIP-SPRING"
                  maxLength={48}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-mono uppercase text-[var(--whisk-navy)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Display Label
                </label>
                <input
                  type="text"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="e.g. Cohort 2 Beta Tester"
                  maxLength={100}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-[var(--whisk-navy)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Max Redemptions (blank = unlimited)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={customMaxRedemptions}
                  onChange={(e) => setCustomMaxRedemptions(e.target.value)}
                  placeholder="25"
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs tabular-nums text-[var(--whisk-navy)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Access Duration (days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={3650}
                  disabled={customGrantType === 'lifetime' || customGrantType === 'single_trip'}
                  value={customDurationDays}
                  onChange={(e) => setCustomDurationDays(e.target.value)}
                  placeholder={
                    customGrantType === 'lifetime'
                      ? 'Forever'
                      : customGrantType === 'single_trip'
                      ? '1 trip'
                      : '30'
                  }
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs tabular-nums text-[var(--whisk-navy)] disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Internal Notes (optional)
                </label>
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g. Reddit travel testers batch"
                  maxLength={240}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-[var(--whisk-navy)]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingCustom}
                className="h-9 px-4 rounded-xl bg-[var(--whisk-navy)] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {creatingCustom ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>Create Code</span>
              </button>
            </div>
          </form>
        )}

        {codes.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No promo codes configured yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Code</th>
                  <th className="py-3 px-4">Tier Grant</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Claims</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {codes.map((promo) => {
                  const exhausted =
                    promo.maxRedemptions !== null && promo.redemptionCount >= promo.maxRedemptions;
                  return (
                    <tr key={promo.id} className="hover:bg-slate-50/70 align-middle">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-bold text-[var(--whisk-navy)] tracking-wide">
                            {promo.code}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(promo.code)}
                            title="Copy code"
                            className="p-1 rounded-md text-slate-400 hover:text-[var(--whisk-navy)] hover:bg-slate-100 cursor-pointer"
                          >
                            {copiedCode === promo.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 max-w-[260px] truncate">
                          {promo.label}
                          {promo.notes ? ` · ${promo.notes}` : ''}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {promo.isLifetime ? (
                            <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          ) : null}
                          <span>{formatGrantSummary(promo.grantType, promo.isLifetime)}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {promo.isLifetime ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                            <InfinityIcon className="w-3.5 h-3.5" />
                            <span>Forever</span>
                          </span>
                        ) : (
                          formatDurationSummary(promo)
                        )}
                      </td>

                      <td className="py-3.5 px-4 tabular-nums text-slate-700 whitespace-nowrap">
                        <span className="font-semibold">{promo.redemptionCount}</span>
                        <span className="text-slate-400">
                          {' '}
                          / {promo.maxRedemptions === null ? '∞' : promo.maxRedemptions}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {exhausted ? (
                          <span className="font-semibold text-slate-500">Maxed Out</span>
                        ) : promo.isActive ? (
                          <span className="font-semibold text-emerald-700">Active</span>
                        ) : (
                          <span className="font-semibold text-amber-700">Paused</span>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {confirmDeleteId === promo.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === promo.id}
                              onClick={() => handleDelete(promo)}
                              className="h-7 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {deletingId === promo.id ? 'Deleting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-7 px-2 rounded-lg border border-slate-200 bg-white text-slate-600 text-[11px] font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={togglingId === promo.id}
                              onClick={() => handleToggleActive(promo)}
                              title={promo.isActive ? 'Pause code' : 'Activate code'}
                              className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              {togglingId === promo.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : promo.isActive ? (
                                <Pause className="w-3 h-3" />
                              ) : (
                                <Play className="w-3 h-3" />
                              )}
                              <span>{promo.isActive ? 'Pause' : 'Resume'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(promo.id)}
                              title="Delete code"
                              className="h-7 w-7 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-500 inline-flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Redemptions Audit Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-[var(--whisk-navy)]">
            Recent Beta Tester Redemptions
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track which testers redeemed each tier code or claimed their free lifetime perk.
          </p>
        </div>

        {redemptions.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No codes have been redeemed yet. Share a beta code above to see live claims here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Tester</th>
                  <th className="py-3 px-4">Code Used</th>
                  <th className="py-3 px-4">Access Granted</th>
                  <th className="py-3 px-4">Valid Until</th>
                  <th className="py-3 px-5 text-right">Redeemed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {redemptions.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5">
                      <div className="font-semibold text-[var(--whisk-navy)]">
                        {row.userDisplayName || row.userEmail || row.userUid}
                      </div>
                      {row.userEmail && row.userDisplayName && (
                        <div className="text-[11px] text-slate-500">{row.userEmail}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <code className="font-mono font-bold text-slate-700">{row.code}</code>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {formatGrantSummary(row.grantType, row.isLifetime)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums">
                      {row.isLifetime
                        ? 'Forever'
                        : row.accessExpiresAt
                        ? formatDateShort(row.accessExpiresAt)
                        : 'Single Trip'}
                    </td>
                    <td className="py-3 px-5 text-right text-slate-500 tabular-nums whitespace-nowrap">
                      {formatDateShort(row.redeemedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
