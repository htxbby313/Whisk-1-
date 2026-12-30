import * as React from 'react';
import { Mail } from 'lucide-react';

interface SavePlanEmailCaptureProps {
  destination: string;
  previewUrl: string;
  tripLength?: string;
  heading?: string;
  resolvePreviewUrl?: () => Promise<string>;
}

export const SavePlanEmailCapture: React.FC<SavePlanEmailCaptureProps> = ({
  destination,
  previewUrl,
  tripLength = 'Day 1',
  heading = 'Email me this Day 1 plan',
  resolvePreviewUrl,
}) => {
  const inputId = React.useId();
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const statusId = `${inputId}-status`;
  const [email, setEmail] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);
  const city = destination.split(',')[0]?.trim() || destination;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatus(null);
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Enter an email address in the format you@example.com.');
      return;
    }

    setSubmitting(true);
    try {
      const resolvedPreviewUrl = resolvePreviewUrl ? await resolvePreviewUrl() : previewUrl;
      const response = await fetch('/api/leads/save-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          destination,
          previewUrl: resolvedPreviewUrl,
          tripLength,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!response.ok) {
        setError(data.error || 'Could not save this plan just now. Try again in a minute.');
        return;
      }
      setStatus(data.message || `Saved. We will email this ${city} Day 1 plan to ${trimmed}.`);
      setEmail('');
    } catch {
      setError('Could not save this plan just now. Try again in a minute.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby={`${inputId}-heading`}
      className="rounded-3xl border border-slate-200 bg-[#faf8f5] p-5 sm:p-6 space-y-4"
    >
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--whisk-terracotta)]">
          Keep this plan
        </p>
        <h2 id={`${inputId}-heading`} className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight">
          {heading}
        </h2>
        <p id={hintId} className="text-sm text-slate-600 font-medium leading-relaxed">
          We will send the timed {city} stops, transit, and costs. No countdown, and you can unsubscribe anytime.
        </p>
      </div>

      <form
        action="/api/leads/save-plan"
        method="POST"
        aria-labelledby={`${inputId}-heading`}
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-3"
        noValidate
      >
        <div className="flex-1 space-y-1.5">
          <label htmlFor={inputId} className="block text-sm font-bold text-[var(--whisk-navy)]">
            Email address
          </label>
          <input
            id={inputId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            aria-invalid={error ? true : undefined}
            className="w-full min-h-12 rounded-2xl border border-slate-200 bg-white px-4 text-base text-[var(--whisk-navy)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--whisk-azure)]"
            placeholder="you@example.com"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="sm:self-end min-h-12 px-5 rounded-2xl bg-[var(--whisk-navy)] text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-70"
        >
          <Mail className="w-4 h-4" />
          {submitting ? 'Saving…' : 'Email me this plan'}
        </button>
      </form>

      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {status && (
        <p id={statusId} role="status" className="text-sm font-medium text-emerald-800">
          {status}
        </p>
      )}
    </section>
  );
};
