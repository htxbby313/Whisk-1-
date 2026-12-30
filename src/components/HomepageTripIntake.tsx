import * as React from 'react';
import { Compass, Plane } from 'lucide-react';
import type { PlannerDraft } from '../lib/plannerDraft';

interface HomepageTripIntakeProps {
  initialDestination?: string;
  initialDraft?: PlannerDraft | null;
  onPlanTrip: (draft: PlannerDraft) => void;
  onOpenSample: () => void;
  onSignIn: () => void;
}

export const HomepageTripIntake: React.FC<HomepageTripIntakeProps> = ({
  initialDestination = '',
  initialDraft,
  onPlanTrip,
  onOpenSample,
  onSignIn,
}) => {
  const [destination, setDestination] = React.useState(
    initialDraft?.destination || initialDestination || ''
  );
  const [duration, setDuration] = React.useState(initialDraft?.duration || '3 days');
  const [budget, setBudget] = React.useState<PlannerDraft['budget']>(
    initialDraft?.budget || 'Mid-range'
  );
  const [pace, setPace] = React.useState<PlannerDraft['pace']>(initialDraft?.pace || 'Moderate');
  const [startDate, setStartDate] = React.useState(initialDraft?.startDate || '');
  const [endDate, setEndDate] = React.useState(initialDraft?.endDate || '');

  React.useEffect(() => {
    if (initialDestination) setDestination(initialDestination);
  }, [initialDestination]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextDestination = destination.trim();
    if (!nextDestination) return;
    onPlanTrip({
      destination: nextDestination,
      duration,
      budget,
      pace,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      readyToGenerate: true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-3 text-left">
      <div className="space-y-1.5">
        <label htmlFor="homepage-destination" className="block text-xs font-bold text-[var(--whisk-navy)]">
          Destination
        </label>
        <input
          id="homepage-destination"
          name="destination"
          type="text"
          autoComplete="off"
          required
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          placeholder="Rome, Tokyo, Lisbon..."
          className="w-full h-12 px-4 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-[var(--whisk-navy)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--whisk-terracotta)]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <label htmlFor="homepage-start-date" className="block text-xs font-bold text-[var(--whisk-navy)]">
            Start date
          </label>
          <input
            id="homepage-start-date"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-[var(--whisk-terracotta)]"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="homepage-end-date" className="block text-xs font-bold text-[var(--whisk-navy)]">
            End date
          </label>
          <input
            id="homepage-end-date"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[var(--whisk-navy)] focus:outline-none focus:border-[var(--whisk-terracotta)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1.5">
          <label htmlFor="homepage-duration" className="block text-xs font-bold text-[var(--whisk-navy)]">
            Length
          </label>
          <select
            id="homepage-duration"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            className="w-full h-11 px-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[var(--whisk-navy)]"
          >
            <option>2 days</option>
            <option>3 days</option>
            <option>5 days</option>
            <option>7 days</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="homepage-budget" className="block text-xs font-bold text-[var(--whisk-navy)]">
            Budget
          </label>
          <select
            id="homepage-budget"
            value={budget}
            onChange={(event) => setBudget(event.target.value as PlannerDraft['budget'])}
            className="w-full h-11 px-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[var(--whisk-navy)]"
          >
            <option>Budget</option>
            <option>Mid-range</option>
            <option>Luxury</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="homepage-pace" className="block text-xs font-bold text-[var(--whisk-navy)]">
            Pace
          </label>
          <select
            id="homepage-pace"
            value={pace}
            onChange={(event) => setPace(event.target.value as PlannerDraft['pace'])}
            className="w-full h-11 px-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[var(--whisk-navy)]"
          >
            <option>Relaxed</option>
            <option>Moderate</option>
            <option>Fast-paced</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="vibrant-gradient w-full text-white py-3.5 px-5 rounded-2xl text-sm font-bold tracking-wide shadow-[var(--shadow-orange)] cursor-pointer hover:opacity-95 inline-flex items-center justify-center gap-2"
      >
        <Plane className="w-4 h-4" />
        Plan my trip
      </button>

      <a
        href="/preview/sydney"
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            onOpenSample();
          }
        }}
        className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-2xl border border-slate-200 bg-white text-[var(--whisk-navy)] text-xs font-bold no-underline"
      >
        <Compass className="w-4 h-4" />
        See a free sample itinerary
      </a>
      <p className="text-[11px] font-semibold text-slate-500 text-center">
        Enter your trip first. Whisk asks for an account only when it is time to generate the plan.
      </p>
      <button
        type="button"
        onClick={onSignIn}
        className="w-full text-xs font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-4 cursor-pointer"
      >
        Already have an account? Sign in
      </button>
    </form>
  );
};
