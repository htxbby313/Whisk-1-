import * as React from 'react';
import { Globe, Plane } from 'lucide-react';
import { buildPlannerHref } from '../data/destinationCatalog';

interface WorldwidePlannerBarProps {
  onPlanDestination: (destination: string) => void;
  heading?: string;
  compact?: boolean;
}

export const WorldwidePlannerBar: React.FC<WorldwidePlannerBarProps> = ({
  onPlanDestination,
  heading = 'Plan anywhere in the world',
  compact = false,
}) => {
  const [query, setQuery] = React.useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const destination = query.trim();
    if (!destination) return;
    onPlanDestination(destination);
  };

  return (
    <form
      onSubmit={submit}
      className={`bg-white rounded-3xl border border-slate-200/80 shadow-sm ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } space-y-3`}
    >
      <div className="flex items-center gap-2 text-[var(--whisk-terracotta)] text-xs font-bold uppercase tracking-[0.18em]">
        <Globe className="w-4 h-4" />
        {heading}
      </div>
      <p className="text-sm text-slate-600 font-medium">
        Type any city, country, or region — Lisbon, Seoul, Patagonia, Banff — and Whisk will start a custom itinerary.
      </p>
      <div className={`flex gap-2 ${compact ? 'flex-col' : 'flex-col sm:flex-row'}`}>
        <label className="sr-only" htmlFor="whisk-worldwide-destination">
          Destination anywhere in the world
        </label>
        <input
          id="whisk-worldwide-destination"
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Lisbon, Portugal or Patagonia"
          className={`${compact ? 'w-full' : 'w-full sm:flex-1'} min-w-0 h-12 shrink-0 px-4 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-[var(--whisk-navy)] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[var(--whisk-terracotta)]`}
        />
        <button
          type="submit"
          className="vibrant-gradient text-white px-5 h-12 rounded-2xl text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plane className="w-3.5 h-3.5" />
          Plan this trip
        </button>
      </div>
      <a href={buildPlannerHref(query.trim())} className="sr-only">
        Plan {query.trim() || 'a destination'}
      </a>
    </form>
  );
};
