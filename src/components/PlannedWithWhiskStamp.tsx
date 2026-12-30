import * as React from 'react';
import { PLANNED_WITH_STAMP } from '../lib/shareLinks';

interface PlannedWithWhiskStampProps {
  destination: string;
  ctaHref: string;
  ctaLabel?: string;
}

export const PlannedWithWhiskStamp: React.FC<PlannedWithWhiskStampProps> = ({
  destination,
  ctaHref,
  ctaLabel,
}) => {
  const city = destination.split(',')[0]?.trim() || destination;
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{PLANNED_WITH_STAMP}</p>
      <a
        href={ctaHref}
        className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl bg-[var(--whisk-navy)] text-white text-xs font-bold no-underline"
      >
        {ctaLabel || `Build your own ${city} Day 1`}
      </a>
    </aside>
  );
};
